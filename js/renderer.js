(function () {
  'use strict';
  window.XT = window.XT || {};

  var C = window.XT.CONFIG;
  var COLORS = window.XT.COLORS;

  var board = null;
  var hold = null;
  var next = null;

  function setup(canvas, w, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { canvas: canvas, ctx: ctx, w: w, h: h, dpr: dpr };
  }

  function init() {
    board = setup(document.getElementById('canvas-board'), C.BOARD_W, C.BOARD_H);
    hold = setup(document.getElementById('canvas-hold'), 88, 88);
    next = setup(document.getElementById('canvas-next'), 88, 228);
  }

  function drawCell(ctx, px, py, size, color, opts) {
    opts = opts || {};
    if (opts.ghost) {
      ctx.save();
      ctx.globalAlpha = 0.13;
      ctx.fillStyle = color;
      ctx.fillRect(px + 2, py + 2, size - 4, size - 4);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 2.5, py + 2.5, size - 5, size - 5);
      ctx.restore();
      return;
    }

    var dim = opts.dim ? 0.4 : 1;
    ctx.save();
    ctx.globalAlpha = dim;

    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(px, py, size, size);

    ctx.fillStyle = color;
    ctx.fillRect(px + 1, py + 1, size - 2, size - 2);

    ctx.fillStyle = 'rgba(255,255,255,.34)';
    ctx.fillRect(px + 2, py + 2, size - 4, Math.max(2, size * 0.12));
    ctx.fillRect(px + 2, py + 2, Math.max(2, size * 0.12), size - 4);

    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(px + 2, py + size - 2 - Math.max(2, size * 0.12), size - 4, Math.max(2, size * 0.12));
    ctx.fillRect(px + size - 2 - Math.max(2, size * 0.12), py + 2, Math.max(2, size * 0.12), size - 4);

    ctx.fillStyle = 'rgba(255,255,255,.08)';
    ctx.fillRect(px + size * 0.24, py + size * 0.24, size * 0.52, size * 0.52);

    ctx.restore();
  }

  function drawGrid(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,.045)';
    ctx.lineWidth = 1;
    for (var x = 1; x < C.COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * C.CELL + 0.5, 0);
      ctx.lineTo(x * C.CELL + 0.5, C.BOARD_H);
      ctx.stroke();
    }
    for (var y = 1; y < C.ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * C.CELL + 0.5);
      ctx.lineTo(C.BOARD_W, y * C.CELL + 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPiece(ctx, active) {
    for (var y = 0; y < active.matrix.length; y++) {
      for (var x = 0; x < active.matrix[y].length; x++) {
        if (!active.matrix[y][x]) continue;
        var px = (active.x + x) * C.CELL;
        var py = (active.y + y) * C.CELL;
        if (active.y + y < 0) continue;
        drawCell(ctx, px, py, C.CELL, COLORS[active.type] || '#ffffff');
      }
    }
  }

  function draw(state) {
    if (!board) return;
    var ctx = board.ctx;

    ctx.setTransform(board.dpr, 0, 0, board.dpr, 0, 0);
    ctx.clearRect(0, 0, C.BOARD_W, C.BOARD_H);

    var shake = window.XT.Effects.getShake();
    var sx = shake ? (Math.random() * 2 - 1) * shake : 0;
    var sy = shake ? (Math.random() * 2 - 1) * shake : 0;

    ctx.save();
    ctx.translate(sx, sy);

    var grad = ctx.createLinearGradient(0, 0, 0, C.BOARD_H);
    grad.addColorStop(0, '#0d0d18');
    grad.addColorStop(1, '#07070d');
    ctx.fillStyle = grad;
    ctx.fillRect(-12, -12, C.BOARD_W + 24, C.BOARD_H + 24);

    drawGrid(ctx);

    var clearing = state.clearing;
    var hidden = null;
    if (clearing && clearing.shattered) {
      hidden = {};
      clearing.rows.forEach(function (r) { hidden[r] = true; });
    }

    for (var y = 0; y < C.ROWS; y++) {
      if (hidden && hidden[y]) continue;
      for (var x = 0; x < C.COLS; x++) {
        var type = state.board[y][x];
        if (!type) continue;
        drawCell(ctx, x * C.CELL, y * C.CELL, C.CELL, COLORS[type] || '#ffffff');
      }
    }

    if (state.active) {
      var ghostY = state.active.y;
      while (!window.XT.Board.collides(state.board, state.active.matrix, state.active.x, ghostY + 1)) {
        ghostY++;
      }
      if (ghostY > state.active.y) {
        for (var gy = 0; gy < state.active.matrix.length; gy++) {
          for (var gx = 0; gx < state.active.matrix[gy].length; gx++) {
            if (!state.active.matrix[gy][gx]) continue;
            if (state.active.y + gy < 0) continue;
            drawCell(
              ctx,
              (state.active.x + gx) * C.CELL,
              (ghostY + gy) * C.CELL,
              C.CELL,
              COLORS[state.active.type] || '#ffffff',
              { ghost: true }
            );
          }
        }
      }
      drawPiece(ctx, state.active);
    }

    if (clearing && clearing.elapsed < C.CLEAR_FLASH_MS) {
      var pulse = 0.42 + 0.38 * Math.sin(clearing.elapsed / 22);
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,' + pulse.toFixed(3) + ')';
      for (var i = 0; i < clearing.rows.length; i++) {
        ctx.fillRect(0, clearing.rows[i] * C.CELL, C.BOARD_W, C.CELL);
      }
      ctx.restore();
    }

    window.XT.Effects.draw(ctx);

    ctx.restore();

    ctx.strokeStyle = 'rgba(255,255,255,.1)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, C.BOARD_W - 2, C.BOARD_H - 2);
  }

  function drawMiniPiece(ctx, type, x, y, w, h, dim) {
    var matrix = window.XT.Pieces.rotations[type][0];
    var b = window.XT.Pieces.bounds(matrix);
    var cw = b.maxX - b.minX + 1;
    var ch = b.maxY - b.minY + 1;
    var cell = Math.min((w - 14) / cw, (h - 14) / ch, 19);
    var ox = x + (w - cw * cell) / 2 - b.minX * cell;
    var oy = y + (h - ch * cell) / 2 - b.minY * cell;

    for (var my = 0; my < matrix.length; my++) {
      for (var mx = 0; mx < matrix[my].length; mx++) {
        if (!matrix[my][mx]) continue;
        drawCell(ctx, ox + mx * cell, oy + my * cell, cell, COLORS[type] || '#ffffff', { dim: dim });
      }
    }
  }

  function drawMini(container, types, slotH) {
    var ctx = container.ctx;
    ctx.setTransform(container.dpr, 0, 0, container.dpr, 0, 0);
    ctx.clearRect(0, 0, container.w, container.h);

    for (var i = 0; i < types.length; i++) {
      if (!types[i]) continue;
      drawMiniPiece(ctx, types[i], 0, i * slotH, container.w, slotH, false);
    }
  }

  function drawHold(state) {
    if (!hold) return;
    var ctx = hold.ctx;
    ctx.setTransform(hold.dpr, 0, 0, hold.dpr, 0, 0);
    ctx.clearRect(0, 0, hold.w, hold.h);

    if (!state.hold) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,.14)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(8.5, 8.5, hold.w - 17, hold.h - 17);
      ctx.restore();
      return;
    }

    drawMiniPiece(ctx, state.hold, 0, 0, hold.w, hold.h, !state.canHold);
  }

  function drawNext(state) {
    if (!next) return;
    drawMini(next, state.next.slice(0, 3), 76);
  }

  function drawSide(state) {
    drawHold(state);
    drawNext(state);
  }

  window.XT.Renderer = {
    init: init,
    draw: draw,
    drawSide: drawSide,
    resize: function () { init(); }
  };
})();
