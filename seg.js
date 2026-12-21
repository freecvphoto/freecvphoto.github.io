/* Background removal with MediaPipe ImageSegmenter (pinned version, jsDelivr).
   Shared loading promise, timeout + one retry, person-category mask,
   coverage check, optional invert, max-dimension cap, race-token support.
   The photo itself is processed locally and never uploaded. */
(function () {
  'use strict';
  window.FCP = window.FCP || {};
  var VERSION = '0.10.14';
  var BUNDLE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + VERSION + '/vision_bundle.mjs';
  var WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + VERSION + '/wasm';
  var MODEL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite';
  // selfie_multiclass categories: 0 background, 1 hair, 2 body-skin, 3 face-skin, 4 clothes, 5 others.
  var PERSON_CATEGORIES = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 };

  var segmenterPromise = null;

  function withTimeout(promise, ms, label) {
    return Promise.race([
      promise,
      new Promise(function (_, reject) {
        setTimeout(function () { reject(new Error(label + ' timed out. Check your connection and try again.')); }, ms);
      })
    ]);
  }

  function loadSegmenterOnce(onStatus) {
    if (onStatus) onStatus('Loading AI model (first time only)… / AI মডেল লোড হচ্ছে…');
    return withTimeout(import(/* @vite-ignore */ BUNDLE), 45000, 'AI library download')
      .then(function (vision) {
        return withTimeout(vision.FilesetResolver.forVisionTasks(WASM), 45000, 'AI runtime download')
          .then(function (fileset) {
            return withTimeout(vision.ImageSegmenter.createFromOptions(fileset, {
              baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
              runningMode: 'IMAGE',
              outputCategoryMask: true,
              outputConfidenceMasks: false
            }), 60000, 'AI model download');
          })
          .catch(function (gpuErr) {
            // GPU delegate unavailable on some devices: retry on CPU once.
            return vision.FilesetResolver.forVisionTasks(WASM).then(function (fileset) {
              return vision.ImageSegmenter.createFromOptions(fileset, {
                baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' },
                runningMode: 'IMAGE',
                outputCategoryMask: true,
                outputConfidenceMasks: false
              });
            });
          });
      });
  }

  function getSegmenter(onStatus) {
    if (!segmenterPromise) {
      segmenterPromise = loadSegmenterOnce(onStatus).catch(function (firstErr) {
        if (onStatus) onStatus('Retrying AI model download…');
        return loadSegmenterOnce(onStatus).catch(function () {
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

  /**
   * FCP.cutout(file, {onStatus, token, isStale, invert, maxDimension})
   * -> Promise<{canvas, origCanvas, coverage, warning, width, height}>
   * canvas = person on transparency; origCanvas = (possibly downscaled) original.
   */
  FCP.cutout = function (file, opts) {
    opts = opts || {};
    var onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : null;
    var maxDim = opts.maxDimension || 2048;
    if (isStale(opts)) return Promise.reject(staleError());

    return FCP.loadImageFile(file).then(function (loaded) {
      var scale = Math.min(1, maxDim / Math.max(loaded.width, loaded.height));
      var w = Math.max(1, Math.round(loaded.width * scale));
      var h = Math.max(1, Math.round(loaded.height * scale));
      var orig = document.createElement('canvas');
      orig.width = w; orig.height = h;
      orig.getContext('2d').drawImage(loaded.source, 0, 0, w, h);
      loaded.close(); // revokes object URL / closes bitmap

      return getSegmenter(onStatus).then(function (segmenter) {
        if (isStale(opts)) throw staleError();
        if (onStatus) onStatus('Removing background… / ব্যাকগ্রাউন্ড সরানো হচ্ছে…');
        return new Promise(function (resolve, reject) {
          try {
            segmenter.segment(orig, function (result) {
              try {
                if (isStale(opts)) { reject(staleError()); return; }
                if (!result || !result.categoryMask) {
                  reject(new Error('Background removal returned no result. Please try another photo.'));
                  return;
                }
                var mask = result.categoryMask;
                var mw = mask.width, mh = mask.height;
                var cats = mask.getAsUint8Array();
                // Build alpha at mask resolution, then scale to photo size.
                var maskCanvas = document.createElement('canvas');
                maskCanvas.width = mw; maskCanvas.height = mh;
                var mctx = maskCanvas.getContext('2d');
                var img = mctx.createImageData(mw, mh);
                var personCount = 0;
                for (var i = 0; i < cats.length; i++) {
                  var person = !!PERSON_CATEGORIES[cats[i]];
                  if (person) personCount++;
                  var alpha = person ? 255 : 0;
                  if (opts.invert) alpha = 255 - alpha;
                  var j = i * 4;
                  img.data[j] = 255; img.data[j + 1] = 255; img.data[j + 2] = 255;
                  img.data[j + 3] = alpha;
                }
                mctx.putImageData(img, 0, 0);
                var coverage = cats.length ? personCount / cats.length : 0;

                var out = document.createElement('canvas');
                out.width = w; out.height = h;
                var ctx = out.getContext('2d');
                ctx.drawImage(orig, 0, 0);
                ctx.globalCompositeOperation = 'destination-in';
                ctx.imageSmoothingEnabled = true;
                ctx.drawImage(maskCanvas, 0, 0, w, h);
                ctx.globalCompositeOperation = 'source-over';
                if (mask.close) mask.close();

                var warning = null;
                if (coverage < 0.02) {
                  warning = 'No clear person was found in this photo. Try a clearer photo, or use “Invert mask” / brush touch-up. / ছবিতে স্পষ্ট মানুষ পাওয়া যায়নি।';
                } else if (coverage > 0.97) {
                  warning = 'Almost the whole photo was kept as “person”. The background may not have been removed — try “Invert mask” or brush touch-up.';
                }
                resolve({ canvas: out, origCanvas: orig, coverage: coverage,
                  warning: warning, width: w, height: h });
              } catch (e) { reject(e); }
            });
          } catch (e) { reject(e); }
        });
      });
    });
  };

  FCP.SEG_VERSION = VERSION;
})();
