(function () {
  'use strict';
  window.XT = window.XT || {};

  var C = window.XT.CONFIG;

  var particles = [];
  var popups = [];
  var shake = 0;

  function reset() {
    particles = [];
    popups = [];
    shake = 0;
  }

  function shakeScreen(amount) {
    shake = Math.max(shake, amount);
  }

  function addPopup(text, x, y, color) {
    popups.push({
      text: text,
      x: x,
      y: y,
      color: color || '#ffffff',
      life: 0,
      max: 950
    });
  }

  function shatterRows(board, rows, cell) {
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      for (var col = 0; col < C.COLS; col++) {
        var type = board[row][col];
        if (!type) continue;
        var color = window.XT.COLORS[type] || '#ffffff';
        for (var i = 0; i < 6; i++) {
          particles.push({
            x: col * cell + cell / 2,
            y: row * cell + cell / 2,
            vx: (Math.random() - 0.5) * 240,
            vy: -40 - Math.random() * 260,
            gravity: 950,
            size: cell * (0.16 + Math.random() * 0.28),
            color: color,
            life: 0,
            max: 480 + Math.random() * 380,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 12
          });
        }
      }
    }
    shakeScreen(3 + rows.length * 2.2);
  }

  function update(dt) {
    var s = dt / 1000;

    shake *= Math.pow(0.0025, s);
    if (shake < 0.08) shake = 0;

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.vy += p.gravity * s;
      p.x += p.vx * s;
      p.y += p.vy * s;
      p.rot += p.vr * s;
      p.life += dt;
    }
    particles = particles.filter(function (p) {
      return p.life < p.max && p.y < C.BOARD_H + 120;
    });

    for (var j = 0; j < popups.length; j++) {
      popups[j].life += dt;
      popups[j].y -= 22 * s;
    }
    popups = popups.filter(function (p) {
      return p.life < p.max;
    });
  }

  function draw(ctx) {
    ctx.save();

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var alpha = 1 - p.life / p.max;
      if (alpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    for (var j = 0; j < popups.length; j++) {
      var pop = popups[j];
      var t = pop.life / pop.max;
      if (t >= 1) continue;
      ctx.save();
      ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      ctx.font = 'bold 19px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0,0,0,.85)';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore();
  }

  window.XT.Effects = {
    reset: reset,
    shake: shakeScreen,
    addPopup: addPopup,
    shatterRows: shatterRows,
    update: update,
    draw: draw,
    getShake: function () { return shake; }
  };
})();
