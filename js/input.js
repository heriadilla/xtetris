(function () {
  'use strict';
  window.XT = window.XT || {};

  var held = {};
  var gesture = null;

  function phase() {
    return window.XT.Game.getState().phase;
  }

  function doAction(action) {
    var G = window.XT.Game;
    switch (action) {
      case 'left': G.move(-1); break;
      case 'right': G.move(1); break;
      case 'softdrop': G.softDropStep(); break;
      case 'rotate': G.rotate(1); break;
      case 'rotateccw': G.rotate(-1); break;
      case 'harddrop': G.hardDrop(); break;
      case 'hold': G.holdPiece(); break;
      default: break;
    }
  }

  function startHold(action) {
    stopHold(action);
    if (action === 'left') stopHold('right');
    if (action === 'right') stopHold('left');
    doAction(action);
    var st = { delay: null, interval: null };
    st.delay = window.setTimeout(function () {
      st.interval = window.setInterval(function () {
        doAction(action);
      }, 55);
    }, 165);
    held[action] = st;
  }

  function stopHold(action) {
    var st = held[action];
    if (!st) return;
    if (st.delay) window.clearTimeout(st.delay);
    if (st.interval) window.clearInterval(st.interval);
    delete held[action];
  }

  function releaseAll() {
    Object.keys(held).forEach(stopHold);
    window.XT.Game.setSoftDrop(false);
  }

  var KEY_ACTIONS = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowDown: 'soft',
    ArrowUp: 'rotate',
    KeyX: 'rotate',
    KeyZ: 'rotateccw',
    Space: 'harddrop',
    KeyC: 'hold',
    ShiftLeft: 'hold',
    ShiftRight: 'hold',
    KeyP: 'pause',
    Escape: 'pause',
    KeyM: 'mute',
    Enter: 'enter'
  };

  var SCROLL_KEYS = {
    ArrowLeft: true,
    ArrowRight: true,
    ArrowDown: true,
    ArrowUp: true,
    Space: true
  };

  function startFromFront() {
    window.XT.Audio.unlock();
    window.XT.Game.start();
  }

  function onKeyDown(e) {
    var action = KEY_ACTIONS[e.code];
    if (!action) return;

    if (SCROLL_KEYS[e.code]) e.preventDefault();
    if (e.repeat) return;

    window.XT.Audio.unlock();
    var p = phase();

    if (p === 'menu') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        startFromFront();
      }
      return;
    }

    if (p === 'gameover') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        startFromFront();
      }
      return;
    }

    if (action === 'mute') {
      window.XT.UI.toggleSound();
      return;
    }

    if (action === 'pause') {
      window.XT.Game.togglePause();
      return;
    }

    if (action === 'enter') {
      e.preventDefault();
      if (p === 'paused') window.XT.Game.resume();
      return;
    }

    if (p !== 'playing') return;

    if (action === 'left' || action === 'right') {
      startHold(action);
    } else if (action === 'soft') {
      window.XT.Game.setSoftDrop(true);
      window.XT.Game.softDropStep();
    } else {
      doAction(action);
    }
  }

  function onKeyUp(e) {
    var action = KEY_ACTIONS[e.code];
    if (!action) return;
    if (action === 'left' || action === 'right') stopHold(action);
    if (action === 'soft') window.XT.Game.setSoftDrop(false);
  }

  function bindTouchButtons() {
    var buttons = document.querySelectorAll('#touch-controls [data-action]');
    Array.prototype.forEach.call(buttons, function (btn) {
      var action = btn.getAttribute('data-action');

      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        window.XT.Audio.unlock();
        if (phase() !== 'playing') return;

        btn.classList.add('pressed');
        if (action === 'left' || action === 'right') {
          startHold(action);
        } else if (action === 'softdrop') {
          window.XT.Game.setSoftDrop(true);
          window.XT.Game.softDropStep();
        } else {
          doAction(action);
        }
      });

      function release(e) {
        if (e) e.preventDefault();
        btn.classList.remove('pressed');
        stopHold(action);
        if (action === 'softdrop') window.XT.Game.setSoftDrop(false);
      }

      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }

  function bindBoardGestures() {
    var canvas = document.getElementById('canvas-board');
    if (!canvas) return;

    canvas.addEventListener('pointerdown', function (e) {
      if (phase() !== 'playing') return;
      gesture = { x: e.clientX, y: e.clientY, id: e.pointerId };
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
      }
    });

    canvas.addEventListener('pointerup', function (e) {
      if (!gesture || gesture.id !== e.pointerId) return;
      var dx = e.clientX - gesture.x;
      var dy = e.clientY - gesture.y;
      gesture = null;
      if (phase() !== 'playing') return;

      var ax = Math.abs(dx);
      var ay = Math.abs(dy);

      if (ax < 22 && ay < 22) {
        doAction('rotate');
      } else if (ax > ay) {
        var steps = Math.min(4, Math.max(1, Math.round(ax / 34)));
        var dir = dx > 0 ? 'right' : 'left';
        for (var i = 0; i < steps; i++) doAction(dir);
      } else if (dy > 28) {
        doAction('harddrop');
      } else if (dy < -28) {
        doAction('hold');
      }
    });

    canvas.addEventListener('pointercancel', function () {
      gesture = null;
    });

    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function init() {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', function () {
      releaseAll();
      window.XT.Game.autoPause();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        releaseAll();
        window.XT.Game.autoPause();
      }
    });

    window.XT.Game.on('pause', releaseAll);
    window.XT.Game.on('gameover', releaseAll);
    window.XT.Game.on('menu', releaseAll);

    bindTouchButtons();
    bindBoardGestures();
  }

  window.XT.Input = {
    init: init,
    releaseAll: releaseAll
  };
})();
