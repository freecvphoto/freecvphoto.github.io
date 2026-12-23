/* Free CV Photo - common helpers. No photo/CV data is uploaded. */
(function () {
  'use strict';
  var FCP = window.FCP = window.FCP || {};

  FCP.$ = function (sel, root) { return (root || document).querySelector(sel); };
  FCP.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  FCP.el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  };

  var toastTimer = null;
  FCP.toast = function (msg) {
    var t = FCP.$('.toast');
    if (!t) {
      t = FCP.el('div', 'toast');
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = String(msg);
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3600);
  };

  FCP.formatBytes = function (bytes) {
    if (!isFinite(bytes) || bytes < 0) return '—';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  FCP.downloadBlob = function (blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name || 'download';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  };

  FCP.canvasToBlob = function (canvas, type, quality) {
    return new Promise(function (resolve, reject) {
      if (!canvas || !canvas.toBlob) { reject(new Error('Canvas is not available.')); return; }
      canvas.toBlob(function (b) {
        if (b) resolve(b); else reject(new Error('Could not create the image file.'));
      }, type || 'image/png', quality);
    });
  };

  /* Patch JFIF APP0 density to dpi (units=1, dots per inch). Inserts APP0 if absent. */
  FCP.setJpegDpi = function (blob, dpi) {
    dpi = dpi || 300;
    return blob.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf);
      if (bytes.length < 2 || bytes[0] !== 0xFF || bytes[1] !== 0xD8) return blob;
      var hi = (dpi >> 8) & 0xFF, lo = dpi & 0xFF;
      // Look for existing JFIF APP0 in first segments.
      var i = 2;
      while (i + 4 <= bytes.length && bytes[i] === 0xFF) {
        var marker = bytes[i + 1];
        if (marker === 0xDA || marker === 0xD9) break; // SOS / EOI
        var len = (bytes[i + 2] << 8) | bytes[i + 3];
        if (len < 2 || i + 2 + len > bytes.length) break;
        if (marker === 0xE0 && len >= 16 &&
            bytes[i + 4] === 0x4A && bytes[i + 5] === 0x46 && bytes[i + 6] === 0x49 &&
            bytes[i + 7] === 0x46 && bytes[i + 8] === 0x00) {
          var out = new Uint8Array(bytes);
          out[i + 11] = 1; // units: dpi
          out[i + 12] = hi; out[i + 13] = lo;
          out[i + 14] = hi; out[i + 15] = lo;
          return new Blob([out], { type: 'image/jpeg' });
        }
        i += 2 + len;
      }
      // Insert a JFIF APP0 segment right after SOI.
      var app0 = new Uint8Array([0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00,
        0x01, 0x01, 0x01, hi, lo, hi, lo, 0x00, 0x00]);
      var merged = new Uint8Array(bytes.length + app0.length);
      merged.set(bytes.subarray(0, 2), 0);
      merged.set(app0, 2);
      merged.set(bytes.subarray(2), 2 + app0.length);
      return new Blob([merged], { type: 'image/jpeg' });
    });
  };

  var OK_TYPES = { 'image/jpeg': 1, 'image/png': 1, 'image/webp': 1 };
  FCP.validateImageFile = function (file) {
    if (!file) throw new Error('No file selected. / কোনো ফাইল বেছে নেওয়া হয়নি।');
    var type = (file.type || '').toLowerCase();
    // Some browsers report empty type for .jpg; fall back to extension.
    if (!type) {
      var ext = (file.name || '').toLowerCase().split('.').pop();
      if (ext === 'jpg' || ext === 'jpeg') type = 'image/jpeg';
      else if (ext === 'png') type = 'image/png';
      else if (ext === 'webp') type = 'image/webp';
    }
    if (!OK_TYPES[type]) {
      throw new Error('Please choose a JPG, PNG or WebP image. / JPG, PNG বা WebP ছবি দিন।');
    }
    if (file.size > 15 * 1024 * 1024) {
      throw new Error('Image is too large (' + FCP.formatBytes(file.size) + '). Maximum is 15 MB. / ছবি সর্বোচ্চ 15 MB হতে পারবে।');
    }
    if (file.size === 0) throw new Error('That file is empty. / ফাইলটি খালি।');
    return true;
  };

  /* Returns {bitmap|image, width, height, url, close()} honouring EXIF orientation. */
  FCP.loadImageFile = function (file) {
    FCP.validateImageFile(file);
    var url = URL.createObjectURL(file);
    function viaImg() {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () {
          resolve({ source: img, width: img.naturalWidth, height: img.naturalHeight, url: url,
            close: function () { URL.revokeObjectURL(url); } });
        };
        img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Could not read that image. It may be damaged. / ছবিটি পড়া যায়নি।')); };
        img.src = url;
      });
    }
    if (window.createImageBitmap) {
      // imageOrientation:'from-image' applies EXIF rotation where supported.
      return createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (bmp) {
        return { source: bmp, width: bmp.width, height: bmp.height, url: url,
          close: function () { if (bmp.close) bmp.close(); URL.revokeObjectURL(url); } };
      }).catch(function () { return viaImg(); });
    }
    return viaImg();
  };

  FCP.fileInputReset = function (input) {
    if (!input) return;
    try { input.value = ''; } catch (e) { /* older browsers */ }
  };

  FCP.attachDropPaste = function (element, onFile) {
    if (!element || typeof onFile !== 'function') return function () {};
    function pick(files) {
      if (files && files.length) onFile(files[0]);
    }
    function onDragOver(e) { e.preventDefault(); element.classList.add('drag'); }
    function onDragLeave() { element.classList.remove('drag'); }
    function onDrop(e) {
      e.preventDefault(); element.classList.remove('drag');
      if (e.dataTransfer) pick(e.dataTransfer.files);
    }
    function onPaste(e) {
      var items = (e.clipboardData && e.clipboardData.files) || null;
      if (items && items.length) { e.preventDefault(); pick(items); }
    }
    element.addEventListener('dragover', onDragOver);
    element.addEventListener('dragleave', onDragLeave);
    element.addEventListener('drop', onDrop);
    document.addEventListener('paste', onPaste);
    return function detach() {
      element.removeEventListener('dragover', onDragOver);
      element.removeEventListener('dragleave', onDragLeave);
      element.removeEventListener('drop', onDrop);
      document.removeEventListener('paste', onPaste);
    };
  };

  /* opts values are percentages: 100 = unchanged. sharpness 0..100. */
  FCP.enhanceCanvas = function (canvas, opts) {
    opts = opts || {};
    var b = opts.brightness == null ? 100 : opts.brightness;
    var c = opts.contrast == null ? 100 : opts.contrast;
    var s = opts.saturation == null ? 100 : opts.saturation;
    var sharp = opts.sharpness || 0;
    if (b === 100 && c === 100 && s === 100 && !sharp) return canvas;
    var out = document.createElement('canvas');
    out.width = canvas.width; out.height = canvas.height;
    var ctx = out.getContext('2d');
    ctx.filter = 'brightness(' + b + '%) contrast(' + c + '%) saturate(' + s + '%)';
    ctx.drawImage(canvas, 0, 0);
    ctx.filter = 'none';
    if (sharp > 0 && out.width > 2 && out.height > 2) {
      try { sharpen(ctx, out.width, out.height, Math.min(1, sharp / 100)); }
      catch (e) { /* tainted/oversized: keep filtered result */ }
    }
    return out;
  };

  function sharpen(ctx, w, h, amount) {
    var src = ctx.getImageData(0, 0, w, h);
    var dst = ctx.createImageData(w, h);
    var d = src.data, o = dst.data;
    var k = amount; // kernel centre 1+4k, neighbours -k
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var i = (y * w + x) * 4;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
          o[i] = d[i]; o[i + 1] = d[i + 1]; o[i + 2] = d[i + 2]; o[i + 3] = d[i + 3];
          continue;
        }
        for (var ch = 0; ch < 3; ch++) {
          var v = d[i + ch] * (1 + 4 * k)
            - k * (d[i - 4 + ch] + d[i + 4 + ch] + d[i - w * 4 + ch] + d[i + w * 4 + ch]);
          o[i + ch] = v < 0 ? 0 : v > 255 ? 255 : v;
        }
        o[i + 3] = d[i + 3];
      }
    }
    ctx.putImageData(dst, 0, 0);
  }

  /* Minimal single-page PDF embedding a JPEG at exact physical size. */
  FCP.makePdfFromJpeg = function (jpegBytes, widthMm, heightMm) {
    var bytes = jpegBytes instanceof Uint8Array ? jpegBytes : new Uint8Array(jpegBytes);
    // Parse JPEG SOF for pixel dimensions.
    var pw = 0, ph = 0, i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xFF) break;
      var marker = bytes[i + 1];
      var len = (bytes[i + 2] << 8) | bytes[i + 3];
      if (marker >= 0xC0 && marker <= 0xCF && marker !== 0xC4 && marker !== 0xC8 && marker !== 0xCC) {
        ph = (bytes[i + 5] << 8) | bytes[i + 6];
        pw = (bytes[i + 7] << 8) | bytes[i + 8];
        break;
      }
      if (marker === 0xDA) break;
      i += 2 + len;
    }
    if (!pw || !ph) throw new Error('Could not read JPEG dimensions for PDF.');
    var wPt = (widthMm / 25.4 * 72).toFixed(2);
    var hPt = (heightMm / 25.4 * 72).toFixed(2);
    var enc = new TextEncoder();
    var parts = [], offsets = [], pos = 0;
    function push(data) {
      var b = typeof data === 'string' ? enc.encode(data) : data;
      parts.push(b); pos += b.length;
    }
    function obj(n, body) { offsets[n] = pos; push(n + ' 0 obj\n'); push(body); push('\nendobj\n'); }
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + wPt + ' ' + hPt +
      '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    offsets[4] = pos;
    push('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + pw + ' /Height ' + ph +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n');
    push(bytes);
    push('\nendstream\nendobj\n');
    var content = 'q ' + wPt + ' 0 0 ' + hPt + ' 0 0 cm /Im0 Do Q';
    obj(5, '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
    var xrefPos = pos;
    var xref = 'xref\n0 6\n0000000000 65535 f \n';
    for (var n = 1; n <= 5; n++) {
      xref += String(offsets[n]).padStart(10, '0') + ' 00000 n \n';
    }
    push(xref + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  };

  /* Binary-search JPEG quality toward targetKB. Resolves {blob,bytes,quality,format}. */
  FCP.targetSizeEncode = function (canvas, opts) {
    opts = opts || {};
    var target = Math.max(1, opts.targetKB || 100) * 1024;
    var format = opts.format || 'image/jpeg';
    if (format !== 'image/jpeg' && format !== 'image/webp') {
      return FCP.canvasToBlob(canvas, format).then(function (blob) {
        return { blob: blob, bytes: blob.size, quality: null, format: format };
      });
    }
    var lo = 0.05, hi = 0.98, best = null, tries = 0;
    function step() {
      var q = (lo + hi) / 2;
      return FCP.canvasToBlob(canvas, format, q).then(function (blob) {
        tries++;
        if (!best || Math.abs(blob.size - target) < Math.abs(best.blob.size - target)) {
          best = { blob: blob, bytes: blob.size, quality: q, format: format };
        }
        if (blob.size > target) hi = q; else lo = q;
        if (tries >= 9 || hi - lo < 0.01) return best;
        return step();
      });
    }
    return step();
  };

  /* ---- Theme + header helpers shared by every page ---- */
  FCP.initTheme = function () {
    var saved = null;
    try { saved = localStorage.getItem('fcp-theme'); } catch (e) {}
    var dark = saved ? saved === 'dark'
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    FCP.$$('.theme-toggle').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.textContent = dark ? '☀️ Light' : '🌙 Dark';
      btn.addEventListener('click', function () {
        var nowDark = document.documentElement.getAttribute('data-theme') !== 'dark';
        document.documentElement.setAttribute('data-theme', nowDark ? 'dark' : 'light');
        try { localStorage.setItem('fcp-theme', nowDark ? 'dark' : 'light'); } catch (e) {}
        FCP.$$('.theme-toggle').forEach(function (b) {
          b.setAttribute('aria-pressed', nowDark ? 'true' : 'false');
          b.textContent = nowDark ? '☀️ Light' : '🌙 Dark';
        });
      });
    });
  };

  FCP.markCurrentNav = function () {
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    FCP.$$('nav.main-nav a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').toLowerCase();
      if (href === page || (page === '' && href === 'index.html')) a.setAttribute('aria-current', 'page');
    });
  };


  /* ---- Pinned live Bangladesh clock in the header ---- */
  FCP.initClock = function () {
    var host = FCP.$('.header-tools') || FCP.$('header.site nav') || FCP.$('header nav') || FCP.$('header');
    if (!host || document.getElementById('fcp-clock')) return;
    var elx = document.createElement('span');
    elx.id = 'fcp-clock';
    elx.setAttribute('role', 'timer');
    elx.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:3px 6px;font-size:.8rem;font-weight:600;white-space:nowrap;color:var(--muted,#526078)';
    host.appendChild(elx);
    var BN_D = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    var BN_M = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
    function bnNum(v) { return String(v).replace(/[0-9]/g, function (d) { return BN_D[Number(d)]; }); }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function tick() {
      var now = new Date();
      var parts = {};
      try {
        new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
          .formatToParts(now).forEach(function (p) { parts[p.type] = p.value; });
      } catch (e) {
        parts = { day: pad(now.getDate()), month: pad(now.getMonth() + 1), year: now.getFullYear(), hour: pad(now.getHours()), minute: pad(now.getMinutes()), second: pad(now.getSeconds()) };
      }
      var saved = null; try { saved = localStorage.getItem('fcp-lang'); } catch (e) {}
      var isBn = document.documentElement.lang === 'bn' || saved === 'bn';
      if (isBn) {
        elx.textContent = '🕐 বাংলাদেশ সময়: ' + bnNum(Number(parts.day)) + ' ' + BN_M[Number(parts.month) - 1] + ' ' + bnNum(parts.year) + ', ' + bnNum(parts.hour) + ':' + bnNum(parts.minute) + ':' + bnNum(parts.second);
        elx.setAttribute('aria-label', 'বাংলাদেশের বর্তমান সময়');
      } else {
        var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        elx.textContent = '🕐 Bangladesh time: ' + Number(parts.day) + ' ' + months[Number(parts.month) - 1] + ' ' + parts.year + ', ' + parts.hour + ':' + parts.minute + ':' + parts.second;
        elx.setAttribute('aria-label', 'Current Bangladesh time');
      }
    }
    tick();
    setInterval(tick, 1000);
  };


  /* ---- Silent anonymous view counter (owner-only stats page) ----
     Counts page views via Abacus (abacus.jasoncameron.dev): only the page
     name is sent; no cookies, no photo/CV data, nothing shown to visitors.
     Once per page per browser session to avoid reload spam. */
  FCP.initCounter = function () {
    try {
      var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (page === 'stats.html') return; // owner's stats page is not counted
      var key = 'page-' + page.replace(/\.html$/, '').replace(/[^a-z0-9-]/g, '-') ;
      if (key === 'page-') key = 'page-index';
      var seenKey = 'fcp-counted-' + key;
      try {
        if (sessionStorage.getItem(seenKey)) return;
        sessionStorage.setItem(seenKey, '1');
      } catch (e) { /* sessionStorage unavailable: count anyway */ }
      var NS = 'freecvphoto-bd-7k4m9';
      ['total-visits', key].forEach(function (name) {
        fetch('https://abacus.jasoncameron.dev/hit/' + NS + '/' + name, { method: 'GET', credentials: 'omit', referrerPolicy: 'no-referrer' })
          .catch(function () { /* silent: never bother visitors */ });
      });
    } catch (e) { /* silent */ }
  };

  document.addEventListener('DOMContentLoaded', function () {
    FCP.initTheme();
    FCP.markCurrentNav();
    FCP.initClock();
    FCP.initCounter();
  });

  /* In-page confirm dialog. The browser's own confirm() shows the
     site address (freecvphoto.github.io) above the message, which
     looks like a warning; this shows only the message and buttons.
     -> Promise<boolean> */
  FCP.confirmModal = function (message, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var prevFocus = document.activeElement;
      var overlay = FCP.el('div', 'fcp-modal-overlay');
      overlay.setAttribute('style',
        'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.55);' +
        'display:flex;align-items:center;justify-content:center;padding:20px');
      var box = FCP.el('div', 'fcp-modal');
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('style',
        'background:#fff;color:#172033;border-radius:14px;max-width:420px;width:100%;' +
        'padding:22px;box-shadow:0 18px 50px rgba(0,0,0,.35);font:inherit');
      var text = FCP.el('p', null, message);
      text.setAttribute('style', 'margin:0 0 18px;font-size:1.02rem;line-height:1.55');
      var row = FCP.el('div');
      row.setAttribute('style', 'display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap');
      var cancelBtn = FCP.el('button', null, opts.cancelText || 'Cancel');
      cancelBtn.type = 'button';
      cancelBtn.setAttribute('style',
        'border:1px solid #cbd5e1;background:#fff;color:#172033;border-radius:9px;' +
        'padding:11px 20px;font:inherit;font-weight:700;cursor:pointer;min-height:46px');
      var okBtn = FCP.el('button', null, opts.okText || 'OK');
      okBtn.type = 'button';
      okBtn.setAttribute('style',
        'border:0;background:' + (opts.danger === false ? '#0b6e4f' : '#b3261e') +
        ';color:#fff;border-radius:9px;padding:11px 20px;font:inherit;' +
        'font-weight:700;cursor:pointer;min-height:46px');
      row.appendChild(cancelBtn); row.appendChild(okBtn);
      box.appendChild(text); box.appendChild(row);
      overlay.appendChild(box);
      document.body.appendChild(overlay);
      function done(v) {
        document.removeEventListener('keydown', onKey, true);
        overlay.remove();
        if (prevFocus && prevFocus.focus) prevFocus.focus();
        resolve(v);
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); done(false); }
        if (e.key === 'Tab') {
          e.preventDefault();
          (document.activeElement === okBtn ? cancelBtn : okBtn).focus();
        }
      }
      document.addEventListener('keydown', onKey, true);
      cancelBtn.addEventListener('click', function () { done(false); });
      okBtn.addEventListener('click', function () { done(true); });
      overlay.addEventListener('click', function (e) { if (e.target === overlay) done(false); });
      cancelBtn.focus();
    });
  };

  /* Multi-page PDF: one JPEG per A4 page. pages = [Uint8Array,...] */
  FCP.makePdfFromJpegs = function (pages, widthMm, heightMm) {
    var enc = new TextEncoder();
    var parts = [], offsets = [], pos = 0;
    function push(data) {
      var b = typeof data === 'string' ? enc.encode(data) : data;
      parts.push(b); pos += b.length;
    }
    function obj(n, body) { offsets[n] = pos; push(n + ' 0 obj\n'); push(body); push('\nendobj\n'); }
    function jpegDims(bytes) {
      var i = 2;
      while (i + 9 < bytes.length) {
        if (bytes[i] !== 0xFF) break;
        var marker = bytes[i + 1];
        var len = (bytes[i + 2] << 8) | bytes[i + 3];
        if (marker >= 0xC0 && marker <= 0xCF && marker !== 0xC4 && marker !== 0xC8 && marker !== 0xCC) {
          return { ph: (bytes[i + 5] << 8) | bytes[i + 6], pw: (bytes[i + 7] << 8) | bytes[i + 8] };
        }
        if (marker === 0xDA) break;
        i += 2 + len;
      }
      throw new Error('Could not read JPEG dimensions for PDF.');
    }
    var wPt = (widthMm / 25.4 * 72).toFixed(2);
    var hPt = (heightMm / 25.4 * 72).toFixed(2);
    var kids = pages.map(function (_, i) { return (3 + i * 3) + ' 0 R'; }).join(' ');
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [' + kids + '] /Count ' + pages.length + ' >>');
    pages.forEach(function (bytes, i) {
      var pageObj = 3 + i * 3, imgObj = pageObj + 1, contentObj = pageObj + 2;
      var dims = jpegDims(bytes);
      obj(pageObj, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + wPt + ' ' + hPt +
        '] /Resources << /XObject << /Im0 ' + imgObj + ' 0 R >> >> /Contents ' + contentObj + ' 0 R >>');
      offsets[imgObj] = pos;
      push(imgObj + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + dims.pw +
        ' /Height ' + dims.ph + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 ' +
        '/Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n');
      push(bytes);
      push('\nendstream\nendobj\n');
      var content = 'q ' + wPt + ' 0 0 ' + hPt + ' 0 0 cm /Im0 Do Q';
      obj(contentObj, '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
    });
    var total = 2 + pages.length * 3;
    var xrefPos = pos;
    var xref = 'xref\n0 ' + (total + 1) + '\n0000000000 65535 f \n';
    for (var n = 1; n <= total; n++) {
      xref += String(offsets[n]).padStart(10, '0') + ' 00000 n \n';
    }
    push(xref + 'trailer\n<< /Size ' + (total + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  };
})();
