/* Shared coat-tie engine for dress.html + passport-pro.html.
   Photographic suit, mesh-warped to the body on-device:
   - collar narrows to the neck while the shoulders stay wide
     (edge-preserving warp, so original clothes do not peek out);
   - shoulder line lifts to follow the person's own shoulders;
   - a fabric underlay, clipped to the person silhouette when a
     segmentation mask is available, covers any original clothing
     still visible beside/under the coat;
   - no shadow is cast over the face: the only contact shadow sits
     on the shirt under the chin, below the collar line. */
(function () {
  'use strict';
  var COATS = {
    navy: { h: 222, s: 0.52 }, black: { h: 222, s: 0.06, l: 0.55 },
    charcoal: { h: 220, s: 0.10, l: 0.85 }, grey: { h: 220, s: 0.08, l: 1.55 },
    brown: { h: 24, s: 0.48, l: 1.05 }, shirt: { h: 212, s: 0.35, shirt: true },
    none: { none: true }
  };
  var TIES = {
    maroon: { h: 348, s: 0.62 }, blue: { h: 222, s: 0.72 },
    black: { h: 220, s: 0.05, l: 0.5 }, green: { h: 145, s: 0.55 },
    striped: { h: 348, s: 0.62, pattern: 'striped' },
    dotted: { h: 214, s: 0.62, pattern: 'dotted' }, none: { none: true }
  };
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    function f(t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    if (!s) return [l * 255, l * 255, l * 255];
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
  }

  /* Clean the cut-out edge: semi-transparent fringe pixels let the
     original shirt show through as a pale outline, so push alpha
     decisively to 0 or 255 instead of feathering it softer. */
  function prepareBase(img) {
    var c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    var ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    try {
      var data = ctx.getImageData(0, 0, c.width, c.height), px = data.data;
      for (var i = 3; i < px.length; i += 4) {
        px[i] = px[i] < 70 ? 0 : Math.min(255, (px[i] - 70) * 2.2);
      }
      ctx.putImageData(data, 0, 0);
    } catch (e) { /* keep the drawn copy */ }
    return c;
  }

  /* Recolour coat and tie separately, keeping real fabric shading. */
  function makeVariant(baseSuit, coatName, tieName, cache) {
    if (!baseSuit || coatName === 'none') return null;
    if (coatName === 'navy' && tieName === 'maroon') return baseSuit;
    var key = coatName + '-' + tieName;
    if (cache[key]) return cache[key];
    var w = baseSuit.width, h = baseSuit.height;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var ctx = c.getContext('2d'); ctx.drawImage(baseSuit, 0, 0);
    var data = ctx.getImageData(0, 0, w, h), px = data.data;
    var coat = COATS[coatName], tie = TIES[tieName];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4;
      if (px[i + 3] < 12) continue;
      var r = px[i], g = px[i + 1], b = px[i + 2];
      var hsl = rgbToHsl(r, g, b), out = null;
      var isShirt = hsl[2] > 0.60;
      var isTie = x > w * 0.40 && x < w * 0.60 && y > h * 0.03 && r > g + 18 && r > b + 18;
      if (isTie) {
        if (tie.none) {
          out = hslToRgb(210, 0.03, 0.95 - hsl[2] * 0.04);
        } else {
          var tl = Math.max(0.04, Math.min(0.62, hsl[2] * (tie.l || 1.15)));
          if (tie.pattern === 'striped' && ((x + y) % 46) < 13) tl = Math.min(0.72, tl + 0.26);
          if (tie.pattern === 'dotted') {
            var dx = (x % 44) - 22, dy = (y % 44) - 22;
            if (dx * dx + dy * dy < 52) tl = Math.min(0.75, tl + 0.30);
          }
          out = hslToRgb(tie.h, tie.s, tl);
        }
      } else if (!isShirt) {
        if (coat.shirt) out = hslToRgb(coat.h, coat.s, Math.min(0.93, 0.80 + hsl[2] * 0.45));
        else out = hslToRgb(coat.h, coat.s, Math.max(0.02, Math.min(0.72, hsl[2] * (coat.l || 1))));
      }
      if (out) { px[i] = out[0]; px[i + 1] = out[1]; px[i + 2] = out[2]; }
    }
    ctx.putImageData(data, 0, 0);
    cache[key] = c;
    return c;
  }

  /* Fabric texture for the underlay: a plain chest panel of the same
     (already recoloured) suit, stretched and shaded. */
  var fabricCache = {};
  function fabricFor(suitImg, light) {
    var key = (suitImg.__fcpId || (suitImg.__fcpId = Math.random())) + '|' + Math.round(light / 5);
    if (fabricCache[key]) return fabricCache[key];
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.filter = 'brightness(' + light + '%) contrast(102%) saturate(98%)';
    var sw = suitImg.width, sh = suitImg.height;
    ctx.drawImage(suitImg, sw * 0.10, sh * 0.38, sw * 0.20, sh * 0.55, 0, 0, 256, 256);
    ctx.filter = 'none';
    var grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(255,255,255,0.06)');
    grad.addColorStop(1, 'rgba(0,0,0,0.16)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
    fabricCache = {}; fabricCache[key] = c;
    return c;
  }

  var suitOff = null, fillOff = null, filteredSuit = null, filteredKey = '';

  /* opts: {suitImg, W, H, widthFactor, vals:{size,x,y,shoulder,neck,
     lift,rot,light}, mask:{canvas,ox,oy,dw,dh}|null} */
  function drawSuit(ctx, o) {
    var suitImg = o.suitImg;
    if (!suitImg) return;
    var W = o.W, H = o.H, v = o.vals;
    var size = v.size / 100;
    var cx = W * v.x / 100;
    var top = H * v.y / 100;
    var sw = Math.max(40, Math.round(W * o.widthFactor * size));
    var sh = Math.max(40, Math.round(sw * suitImg.height / suitImg.width));
    var neckF = v.neck / 100, shF = v.shoulder / 100;
    var lift = v.lift / 100 * sh;
    var rot = v.rot * Math.PI / 180;

    /* Mesh warp into an offscreen: x-mapping compresses only the
       collar zone near the centre at the top rows; the shoulder
       edges keep their full width at every row. y-mapping lifts the
       outer shoulder line, fading out down the body so the coat
       bottom does not rise with it. */
    if (!suitOff) suitOff = document.createElement('canvas');
    if (suitOff.width !== sw || suitOff.height !== sh) { suitOff.width = sw; suitOff.height = sh; }
    var octx = suitOff.getContext('2d');
    octx.clearRect(0, 0, sw, sh);
    var fKey = (suitImg.__fcpId || (suitImg.__fcpId = Math.random())) + '|' + Math.round(v.light);
    if (!filteredSuit || filteredKey !== fKey) {
      filteredSuit = document.createElement('canvas');
      filteredSuit.width = suitImg.width; filteredSuit.height = suitImg.height;
      var fctx2 = filteredSuit.getContext('2d');
      fctx2.filter = 'brightness(' + v.light + '%) contrast(102%) saturate(98%)';
      fctx2.drawImage(suitImg, 0, 0);
      filteredKey = fKey;
    }
    var warpSrc = filteredSuit;
    var COLS = 160, ROWS = 28;
    function mapX(u, t) {
      /* u in [-1,1] across the suit, t in [0,1] down it. */
      var au = Math.abs(u);
      var collar = neckF + (shF - neckF) * Math.min(1, t * 3.2);
      var edge = shF;
      var f;
      if (au < 0.34) f = collar + (edge - collar) * (au / 0.34) * 0.55;
      else f = collar + (edge - collar) * (0.55 + 0.45 * Math.min(1, (au - 0.34) / 0.3));
      return u * f;
    }
    function mapY(u, t) {
      var au = Math.abs(u);
      var lx = clamp((au - 0.22) / 0.5, 0, 1);
      lx = lx * lx * (3 - 2 * lx);
      var edgeDrop = clamp((au - 0.8) / 0.2, 0, 1);
      lx *= 1 - 0.38 * edgeDrop * edgeDrop;
      var fade = Math.max(0, 1 - t * 1.7);
      return t * sh - lift * lx * fade;
    }
    var srcW = suitImg.width / COLS, srcH = suitImg.height / ROWS;
    for (var r = 0; r < ROWS; r++) {
      var t0 = r / ROWS, t1 = (r + 1) / ROWS;
      for (var ci = 0; ci < COLS; ci++) {
        var u0 = ci / COLS * 2 - 1, u1 = (ci + 1) / COLS * 2 - 1;
        var dx0 = sw / 2 + mapX(u0, t0) * sw / 2;
        var dx1 = sw / 2 + mapX(u1, t0) * sw / 2;
        var dy0 = mapY((u0 + u1) / 2, t0);
        var dy1 = mapY((u0 + u1) / 2, t1);
        octx.drawImage(warpSrc, ci * srcW, r * srcH, srcW, srcH,
          dx0, dy0, Math.max(1, dx1 - dx0 + 2), Math.max(1, dy1 - dy0 + 3));
      }
    }

    ctx.save();
    ctx.translate(cx, top + sh * 0.18); ctx.rotate(rot);
    ctx.translate(-cx, -(top + sh * 0.18));

    /* Fabric underlay: covers original clothing beside and below
       the coat. With a person mask it follows the real silhouette;
       without one it stays inside the coat's own footprint. The top
       edge follows the shoulder slope and dips at the neck, so it
       never touches the face. */
    var neckHalf = sw * 0.17 * neckF;
    var shoulderY = top + sh * 0.215 - lift * 0.5;
    var neckY = top + sh * 0.17;
    var fillTop = Math.min(shoulderY, neckY);
    var fillBottom = Math.min(H + sh * 0.1, top + sh * 1.02);
    if (fillBottom > fillTop + 4) {
      if (!fillOff) fillOff = document.createElement('canvas');
      if (fillOff.width !== W || fillOff.height !== H) { fillOff.width = W; fillOff.height = H; }
      var fctx = fillOff.getContext('2d');
      fctx.clearRect(0, 0, W, H);
      fctx.save();
      fctx.beginPath();
      var leftX = cx - sw * 0.54 * shF, rightX = cx + sw * 0.54 * shF;
      fctx.moveTo(leftX, shoulderY + sh * 0.05);
      fctx.quadraticCurveTo(cx - sw * 0.34, shoulderY - sh * 0.01, cx - neckHalf, neckY);
      fctx.quadraticCurveTo(cx, neckY + sh * 0.035, cx + neckHalf, neckY);
      fctx.quadraticCurveTo(cx + sw * 0.34, shoulderY - sh * 0.01, rightX, shoulderY + sh * 0.05);
      fctx.lineTo(rightX + sw * 0.03, fillBottom);
      fctx.lineTo(leftX - sw * 0.03, fillBottom);
      fctx.closePath();
      fctx.clip();
      var fabric = fabricFor(suitImg, v.light);
      var pat = fctx.createPattern(fabric, 'repeat');
      fctx.fillStyle = pat;
      fctx.fillRect(0, fillTop - 2, W, fillBottom - fillTop + 4);
      /* Side shading so the fill reads as cloth, not a flat block. */
      var side = fctx.createLinearGradient(cx - sw / 2, 0, cx + sw / 2, 0);
      side.addColorStop(0, 'rgba(0,0,0,0.20)');
      side.addColorStop(0.5, 'rgba(0,0,0,0)');
      side.addColorStop(1, 'rgba(0,0,0,0.20)');
      fctx.fillStyle = side;
      fctx.fillRect(0, fillTop - 2, W, fillBottom - fillTop + 4);
      fctx.restore();
      if (o.mask && o.mask.canvas) {
        fctx.globalCompositeOperation = 'destination-in';
        fctx.drawImage(o.mask.canvas, o.mask.ox, o.mask.oy, o.mask.dw, o.mask.dh);
        fctx.globalCompositeOperation = 'source-over';
      }
      ctx.drawImage(fillOff, 0, 0);
    }

    ctx.drawImage(suitOff, cx - sw / 2, top, sw, sh);

    /* Chin contact shadow on the shirt only, clipped below the
       collar line so nothing ever crosses the face. */
    ctx.save();
    var shGrad = ctx.createRadialGradient(cx, top + sh * 0.125, 2, cx, top + sh * 0.125, neckHalf * 1.35);
    shGrad.addColorStop(0, 'rgba(30,20,10,0.20)');
    shGrad.addColorStop(1, 'rgba(30,20,10,0)');
    ctx.fillStyle = shGrad;
    ctx.save();
    ctx.translate(cx, top + sh * 0.125);
    ctx.scale(1, 0.42);
    ctx.translate(-cx, -(top + sh * 0.125));
    ctx.beginPath();
    ctx.arc(cx, top + sh * 0.125, neckHalf * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    ctx.restore();
  }

  /* Pure geometry: mapped landmark points -> slider values.
     pt(i) returns {x,y,v} in canvas pixels. */
  function autofit(lm, pt, W, H, widthFactor, suitAspect, maxWidthF) {
    function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    var nose = pt(0), eyeL = pt(2), eyeR = pt(5), earL = pt(7), earR = pt(8),
      mouthL = pt(9), mouthR = pt(10), shL = pt(11), shR = pt(12);
    var faceW = dist(earL, earR);
    if (!(faceW > W * 0.03)) faceW = dist(eyeL, eyeR) * 1.8;
    if (!(faceW > W * 0.03)) faceW = Math.max(W * 0.05, dist(mouthL, mouthR) * 2.4);
    var mouthY = (mouthL.y + mouthR.y) / 2;
    var left = shL.x < shR.x ? shL : shR, right = shL.x < shR.x ? shR : shL;
    var d = dist(left, right);
    var shouldersOk = left.v > 0.35 && right.v > 0.35 && d > faceW * 1.2 && d < W * 1.9;
    var width, mx, tilt, liftPct = 4;
    if (shouldersOk) {
      /* Pose joints sit well inside the body; the coat must be much
         wider than the joint span to cover shoulders and arms. */
      width = clamp(d * 1.95, faceW * 3.8, faceW * 5.8);
      mx = (left.x + right.x) / 2 * 0.6 + nose.x * 0.4;
      tilt = Math.atan2(right.y - left.y, right.x - left.x) * 180 / Math.PI;
    } else {
      width = faceW * 4.7;
      mx = nose.x;
      tilt = Math.atan2(earR.y - earL.y, earR.x - earL.x) * 180 / Math.PI;
    }
    width = clamp(width, W * 0.5, W * maxWidthF);
    var sh = width * suitAspect;
    /* Collar peaks beside the jaw, knot at the base of the neck. */
    var top = mouthY + faceW * 0.16;
    if (shouldersOk) {
      var shMy = (left.y + right.y) / 2;
      top = clamp(top, shMy - faceW * 1.15, shMy - faceW * 0.35);
      var liftPx = clamp(top + 0.155 * sh - (shMy - faceW * 0.16), sh * 0.01, sh * 0.085);
      liftPct = liftPx / sh * 100;
    }
    return {
      size: clamp(width / (W * widthFactor) * 100, 40, 220),
      x: clamp(mx / W * 100, 10, 90),
      y: clamp(top / H * 100, 8, 92),
      shoulder: 100,
      neck: clamp(3.1 * faceW / width * 100, 58, 112),
      lift: clamp(liftPct, 0, 10),
      rot: clamp(tilt * 0.6, -6, 6)
    };
  }

  window.FCP_DRESS = {
    COATS: COATS, TIES: TIES, clamp: clamp,
    prepareBase: prepareBase, makeVariant: makeVariant,
    drawSuit: drawSuit, autofit: autofit
  };
})();
