(function () {
  'use strict';
  window.XT = window.XT || {};

  var el = {};
  var lastHud = { score: null, level: null, lines: null, best: null };
  var recordTimer = null;

  function pad(n, len) {
    return String(n).padStart(len, '0');
  }

  function cache() {
    [
      'screen-menu', 'screen-game', 'screen-gameover',
      'btn-play', 'btn-sound-menu',
      'btn-sound', 'btn-pause',
      'hud-score', 'hud-level', 'hud-lines', 'hud-best',
      'menu-best-score', 'menu-best-level',
      'record-badge',
      'overlay-pause', 'btn-resume', 'btn-restart', 'btn-menu', 'btn-sound-pause',
      'result-score', 'result-level', 'result-lines', 'result-best',
      'new-record-banner', 'gameover-kicker',
      'btn-again', 'btn-menu-over'
    ].forEach(function (id) {
      el[id] = document.getElementById(id);
    });
  }

  function updateSoundButtons() {
    var on = window.XT.Audio.isEnabled();
    if (el['btn-sound-menu']) el['btn-sound-menu'].textContent = 'SUARA: ' + (on ? 'ON' : 'OFF');
    if (el['btn-sound-pause']) el['btn-sound-pause'].textContent = 'SUARA: ' + (on ? 'ON' : 'OFF');
    if (el['btn-sound']) {
      el['btn-sound'].textContent = on ? '🔊' : '🔇';
      el['btn-sound'].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (el['btn-sound-menu']) el['btn-sound-menu'].setAttribute('aria-pressed', on ? 'true' : 'false');
    if (el['btn-sound-pause']) el['btn-sound-pause'].setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function toggleSound() {
    var on = !window.XT.Audio.isEnabled();
    window.XT.Audio.setEnabled(on);
    var settings = window.XT.Storage.loadSettings();
    settings.sound = on;
    window.XT.Storage.saveSettings(settings);
    updateSoundButtons();
    if (on) window.XT.Audio.play('click');
  }

  function updateMenuBest() {
    var r = window.XT.Storage.loadRecords();
    if (el['menu-best-score']) el['menu-best-score'].textContent = pad(r.bestScore, 6);
    if (el['menu-best-level']) el['menu-best-level'].textContent = pad(r.bestLevel, 2);
  }

  function showMenu() {
    el['screen-menu'].classList.remove('hidden');
    el['screen-game'].classList.add('hidden');
    el['screen-gameover'].classList.add('hidden');
    el['overlay-pause'].classList.add('hidden');
    updateMenuBest();
  }

  function showGame() {
    el['screen-menu'].classList.add('hidden');
    el['screen-gameover'].classList.add('hidden');
    el['screen-game'].classList.remove('hidden');
    el['overlay-pause'].classList.add('hidden');
    if (recordTimer) {
      window.clearTimeout(recordTimer);
      recordTimer = null;
    }
    setRecordBadge(false);
    lastHud = { score: null, level: null, lines: null, best: null };
    window.scrollTo(0, 0);
  }

  function showPause() {
    el['overlay-pause'].classList.remove('hidden');
  }

  function hidePause() {
    el['overlay-pause'].classList.add('hidden');
  }

  function setRecordBadge(show) {
    if (!el['record-badge']) return;
    el['record-badge'].classList.toggle('hidden', !show);
  }

  function flashRecordBadge() {
    setRecordBadge(true);
    if (recordTimer) window.clearTimeout(recordTimer);
    recordTimer = window.setTimeout(function () {
      setRecordBadge(false);
      recordTimer = null;
    }, 3500);
  }

  function showGameOver(data) {
    el['overlay-pause'].classList.add('hidden');
    if (recordTimer) {
      window.clearTimeout(recordTimer);
      recordTimer = null;
    }
    setRecordBadge(false);
    el['result-score'].textContent = pad(data.score, 6);
    el['result-level'].textContent = pad(data.level, 2);
    el['result-lines'].textContent = pad(data.lines, 3);
    el['result-best'].textContent = pad(data.bestScore, 6);
    el['new-record-banner'].classList.toggle('hidden', !data.isRecord);
    el['gameover-kicker'].textContent = data.isRecord ? 'REKOR BARU!' : 'GAME OVER';
    el['screen-gameover'].classList.remove('hidden');
  }

  function bump(id) {
    var node = el[id];
    if (!node) return;
    node.classList.remove('bump');
    void node.offsetWidth;
    node.classList.add('bump');
  }

  function tick(state) {
    if (!el['hud-score']) return;
    if (state.phase === 'menu') return;

    var best = Math.max(state.runBestScore, state.score);
    if (lastHud.score !== state.score) {
      el['hud-score'].textContent = pad(state.score, 6);
      lastHud.score = state.score;
    }
    if (lastHud.level !== state.level) {
      el['hud-level'].textContent = pad(state.level, 2);
      lastHud.level = state.level;
    }
    if (lastHud.lines !== state.lines) {
      el['hud-lines'].textContent = pad(state.lines, 3);
      lastHud.lines = state.lines;
    }
    if (lastHud.best !== best) {
      el['hud-best'].textContent = pad(best, 6);
      lastHud.best = best;
    }

    var playing = state.phase === 'playing' || state.phase === 'clearing' || state.phase === 'paused';
    if (!playing) setRecordBadge(false);
  }

  function init() {
    cache();

    var settings = window.XT.Storage.loadSettings();
    window.XT.Audio.setEnabled(settings.sound);
    updateSoundButtons();
    updateMenuBest();

    el['btn-play'].addEventListener('click', function () {
      window.XT.Audio.unlock();
      window.XT.Game.start();
    });

    [el['btn-sound-menu'], el['btn-sound'], el['btn-sound-pause']].forEach(function (btn) {
      if (!btn) return;
      btn.addEventListener('click', toggleSound);
    });

    el['btn-pause'].addEventListener('click', function () {
      window.XT.Game.togglePause();
    });
    el['btn-resume'].addEventListener('click', function () {
      window.XT.Game.resume();
    });
    el['btn-restart'].addEventListener('click', function () {
      window.XT.Audio.play('click');
      window.XT.Game.start();
    });
    el['btn-menu'].addEventListener('click', function () {
      window.XT.Audio.play('click');
      window.XT.Game.quitToMenu();
    });
    el['btn-again'].addEventListener('click', function () {
      window.XT.Audio.unlock();
      window.XT.Game.start();
    });
    el['btn-menu-over'].addEventListener('click', function () {
      window.XT.Audio.play('click');
      window.XT.Game.quitToMenu();
    });

    window.XT.Game.on('start', showGame);
    window.XT.Game.on('pause', showPause);
    window.XT.Game.on('resume', hidePause);
    window.XT.Game.on('menu', showMenu);
    window.XT.Game.on('gameover', showGameOver);
    window.XT.Game.on('levelup', function () { bump('hud-level'); });
    window.XT.Game.on('newrecord', flashRecordBadge);

    document.addEventListener('pointerdown', function () {
      window.XT.Audio.unlock();
    }, { once: true });

    showMenu();
  }

  window.XT.UI = {
    init: init,
    tick: tick,
    toggleSound: toggleSound,
    updateSoundButtons: updateSoundButtons,
    updateMenuBest: updateMenuBest,
    showMenu: showMenu,
    showGame: showGame,
    showPause: showPause,
    hidePause: hidePause,
    showGameOver: showGameOver
  };
})();
