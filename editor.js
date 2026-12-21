/* Brush erase/restore editor. Undo stack capped at 5 snapshots;
   large canvases are snapshotted downscaled to bound memory. Touch supported. */
(function () {
  'use strict';
  window.FCP = window.FCP || {};
  var MAX_UNDO = 5;
  var SNAP_MAX = 1024; // max dimension of an undo snapshot

  /**
   * FCP.createBrushEditor(canvas, origCanvas, {brushSize})
   * canvas shows the cutout; erase paints transparency, restore paints
   * back pixels from origCanvas. Returns controller.
   */
  FCP.createBrushEditor = function (canvas, origCanvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    var mode = 'erase';
    var brushSize = opts.brushSize || 40;
    var drawing = false;
    var last = null;
    var undoStack = [];

    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Photo editor canvas. Use the erase or restore brush buttons, then drag on the photo.');
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'crosshair';

    function snapshot() {
      var scale = Math.min(1, SNAP_MAX / Math.max(canvas.width, canvas.height));
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(canvas.width * scale));
      c.height = Math.max(1, Math.round(canvas.height * scale));
      c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
      undoStack.push(c);
      while (undoStack.length > MAX_UNDO) undoStack.shift();
    }

    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (canvas.width / r.width),
        y: (e.clientY - r.top) * (canvas.height / r.height)
      };
    }

    function stamp(p) {
      var radius = brushSize / 2 * (canvas.width / Math.max(1, canvas.getBoundingClientRect().width));
      radius = Math.max(1, radius);
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.clip();
      if (mode === 'erase') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,1)';
        ctx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);
      } else if (origCanvas) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(origCanvas, 0, 0, canvas.width, canvas.height);
      }
      ctx.restore();
    }

    function line(from, to) {
      var dist = Math.hypot(to.x - from.x, to.y - from.y);
      var steps = Math.max(1, Math.ceil(dist / 4));
      for (var i = 0; i <= steps; i++) {
        stamp({ x: from.x + (to.x - from.x) * i / steps, y: from.y + (to.y - from.y) * i / steps });
      }
    }

    function down(e) {
      e.preventDefault();
      snapshot();
      drawing = true;
      last = pos(e);
      stamp(last);
      if (canvas.setPointerCapture && e.pointerId != null) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      }
    }
    function move(e) {
      if (!drawing) return;
      e.preventDefault();
      var p = pos(e);
      line(last, p);
      last = p;
      if (opts.onChange) opts.onChange();
    }
    function up() {
      if (drawing && opts.onChange) opts.onChange();
      drawing = false; last = null;
    }
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);

    return {
      setMode: function (m) { mode = m === 'restore' ? 'restore' : 'erase'; },
      getMode: function () { return mode; },
      setBrushSize: function (n) { brushSize = Math.max(2, Math.min(300, Number(n) || 40)); },
      getBrushSize: function () { return brushSize; },
      canUndo: function () { return undoStack.length > 0; },
      undo: function () {
        var snap = undoStack.pop();
        if (!snap) return false;
        ctx.save();
        ctx.globalCompositeOperation = 'copy';
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(snap, 0, 0, canvas.width, canvas.height);
        ctx.restore();
        if (opts.onChange) opts.onChange();
        return true;
      },
      reset: function (newOrig) {
        if (newOrig) origCanvas = newOrig;
        undoStack = [];
      },
      setOriginal: function (c) { origCanvas = c; },
      destroy: function () {
        canvas.removeEventListener('pointerdown', down);
        canvas.removeEventListener('pointermove', move);
        canvas.removeEventListener('pointerup', up);
        canvas.removeEventListener('pointercancel', up);
        undoStack = [];
      }
    };
  };
})();
