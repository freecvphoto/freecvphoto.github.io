/* Background removal (MediaPipe ImageSegmenter, pinned version, jsDelivr).
   Photo-first design: the chosen photo is loaded and shown immediately;
   background removal is only an enhancement and NEVER gates the photo.
   If the model fails, is slow, or finds no clear person, callers keep the
   original photo fully usable. CPU delegate is used first because the GPU
   delegate is known to scramble categories on some devices.
   The photo itself is processed locally and never uploaded. */
(function () {
  'use strict';
  window.FCP = window.FCP || {};
  var VERSION = '0.10.14';
  var BUNDLE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + VERSION + '/vision_bundle.mjs';
  var WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + VERSION + '/wasm';
  var MODEL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite';
  // selfie_multiclass categories: 0 background, 1 hair, 2 body-skin,
  // 3 face-skin, 4 clothes, 5 others (accessories). 1..5 = person.
  var PERSON_CATEGORIES = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 };

  var segmenterPromise = null;

  function withTimeout(promise, ms, label) {
    return Promise.race([
      promise,
      new Promise(function (_, reject) {
        setTimeout(function () { reject(new Error(label + ' timed out.')); }, ms);
      })
    ]);
  }

  function createSegmenter(vision, delegate) {
    return vision.FilesetResolver.forVisionTasks(WASM).then(function (fileset) {
      return vision.ImageSegmenter.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL, delegate: delegate },
        runningMode: 'IMAGE',
        outputCategoryMask: true,
        outputConfidenceMasks: true
      });
    });
  }

  function loadSegmenterOnce() {
    return withTimeout(import(/* @vite-ignore */ BUNDLE), 45000, 'Library download')
      .then(function (vision) {
        // CPU first: small 256x256 model, and GPU delegate scrambles
        // categories on some phones. Fall back to GPU only if CPU fails.
        return withTimeout(createSegmenter(vision, 'CPU'), 60000, 'Model download')
          .catch(function () {
            return withTimeout(createSegmenter(vision, 'GPU'), 60000, 'Model download');
          });
      });
  }

  function getSegmenter() {
    if (!segmenterPromise) {
      segmenterPromise = loadSegmenterOnce().catch(function (firstErr) {
        return loadSegmenterOnce().catch(function () {
          segmenterPromise = null; // allow a later manual retry
          throw firstErr;
        });
      });
    }
    return segmenterPromise;
  }

  function isStale(opts) {
    if (!opts) return false;
    if (typeof opts.isStale === 'function') return !!opts.isStale(opts.token);
    return false;
  }
  function staleError() {
    var e = new Error('Superseded by a newer photo.');
    e.code = 'STALE';
    return e;
  }

  /* Pure decision helper (unit-tested): what to do with a mask coverage.
     'ok' use cutout; 'no-person'/'full' keep original photo instead. */
  FCP.segDecision = function (coverage) {
    if (typeof coverage !== 'number' || isNaN(coverage)) return 'no-person';
    if (coverage < 0.02) return 'no-person';
    if (coverage > 0.985) return 'full';
    return 'ok';
  };

  /* Load a chosen photo into a canvas immediately (no model involved).
     -> Promise<{canvas, width, height}> */
  FCP.loadPhotoCanvas = function (file, maxDimension) {
    var maxDim = maxDimension || 2048;
    return FCP.loadImageFile(file).then(function (loaded) {
      var scale = Math.min(1, maxDim / Math.max(loaded.width, loaded.height));
      var w = Math.max(1, Math.round(loaded.width * scale));
      var h = Math.max(1, Math.round(loaded.height * scale));
      var canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(loaded.source, 0, 0, w, h);
      loaded.close();
      return { canvas: canvas, width: w, height: h };
    });
  };

  function cloneCanvas(src) {
    var c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    c.getContext('2d').drawImage(src, 0, 0);
    return c;
  }

  /**
   * FCP.removeBackground(origCanvas, {token, isStale, invert})
   * -> Promise<{canvas, origCanvas, coverage, status, warning, width, height}>
   * status: 'ok' | 'no-person' | 'full' | 'model-failed'.
   * On any non-'ok' status, canvas IS the original photo (fully usable),
   * never an empty/transparent result. Only rejects when superseded.
   */
  FCP.removeBackground = function (orig, opts) {
    opts = opts || {};
    var w = orig.width, h = orig.height;
    function fallback(status) {
      return {
        canvas: cloneCanvas(orig), origCanvas: orig, coverage: 0,
        status: status, width: w, height: h,
        warning: 'ছবি যোগ হয়েছে ✓ ব্যাকগ্রাউন্ড সরানো যায়নি, তাই আপনার আসল ছবিটাই রাখা হয়েছে। চাইলে আবার চেষ্টা করুন। / Photo added. Background could not be removed, so your original photo is kept. You can retry.'
      };
    }
    if (isStale(opts)) return Promise.reject(staleError());

    return getSegmenter().then(function (segmenter) {
      if (isStale(opts)) throw staleError();
      return new Promise(function (resolve, reject) {
        try {
          segmenter.segment(orig, function (result) {
            try {
              if (isStale(opts)) { reject(staleError()); return; }
              if (!result || (!result.categoryMask && !result.confidenceMasks)) {
                resolve(fallback('model-failed'));
                return;
              }
              var alpha = null, mw = 0, mh = 0, personCount = 0, total = 0;

              // Preferred: confidence masks. Person probability =
              // 1 - background probability (category 0).
              var conf = result.confidenceMasks;
              if (conf && conf.length && conf[0]) {
                mw = conf[0].width; mh = conf[0].height;
                var bgProb = conf[0].getAsFloat32Array();
                total = bgProb.length;
                alpha = new Uint8ClampedArray(total);
                for (var i = 0; i < total; i++) {
                  var p = 1 - bgProb[i];
                  if (opts.invert) p = 1 - p;
                  var a = Math.round(Math.max(0, Math.min(1, p)) * 255);
                  alpha[i] = a;
                  if (a > 128) personCount++;
                }
              } else {
                var mask = result.categoryMask;
                mw = mask.width; mh = mask.height;
                var cats = mask.getAsUint8Array();
                total = cats.length;
                alpha = new Uint8ClampedArray(total);
                for (var k = 0; k < total; k++) {
                  var person = !!PERSON_CATEGORIES[cats[k]];
                  var av = person ? 255 : 0;
                  if (opts.invert) av = 255 - av;
                  alpha[k] = av;
                  if (av > 128) personCount++;
                }
              }
              var coverage = total ? personCount / total : 0;
              var decision = FCP.segDecision(coverage);
              if (decision !== 'ok') {
                var fb = fallback(decision);
                fb.coverage = coverage;
                resolve(fb);
                return;
              }

              var maskCanvas = document.createElement('canvas');
              maskCanvas.width = mw; maskCanvas.height = mh;
              var mctx = maskCanvas.getContext('2d');
              var img = mctx.createImageData(mw, mh);
              for (var j = 0; j < total; j++) {
                var o = j * 4;
                img.data[o] = 255; img.data[o + 1] = 255; img.data[o + 2] = 255;
                img.data[o + 3] = alpha[j];
              }
              mctx.putImageData(img, 0, 0);

              var out = document.createElement('canvas');
              out.width = w; out.height = h;
              var ctx = out.getContext('2d');
              ctx.drawImage(orig, 0, 0);
              ctx.globalCompositeOperation = 'destination-in';
              ctx.imageSmoothingEnabled = true;
              ctx.drawImage(maskCanvas, 0, 0, w, h);
              ctx.globalCompositeOperation = 'source-over';
              resolve({ canvas: out, origCanvas: orig, coverage: coverage,
                status: 'ok', warning: null, width: w, height: h });
            } catch (e) {
              if (e && e.code === 'STALE') reject(e);
              else resolve(fallback('model-failed'));
            }
          });
        } catch (e) {
          resolve(fallback('model-failed'));
        }
      });
    }).catch(function (err) {
      if (err && err.code === 'STALE') throw err;
      return fallback('model-failed');
    });
  };

  /* Back-compat wrapper: load photo, then try removal. Never rejects for
     model problems; result.canvas is always a usable photo. */
  FCP.cutout = function (file, opts) {
    opts = opts || {};
    return FCP.loadPhotoCanvas(file, opts.maxDimension).then(function (loaded) {
      return FCP.removeBackground(loaded.canvas, opts);
    });
  };

  FCP.SEG_VERSION = VERSION;
})();
