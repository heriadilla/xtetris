(function () {
  'use strict';
  window.XT = window.XT || {};

  var C = window.XT.CONFIG;
  var Board = window.XT.Board;
  var Pieces = window.XT.Pieces;

  var handlers = {};

  function on(name, fn) {
    if (!handlers[name]) handlers[name] = [];
    handlers[name].push(fn);
  }

  function emit(name, payload) {
    var list = handlers[name];
    if (!list) return;
    for (var i = 0; i < list.length; i++) {
      try { list[i](payload); } catch (e) { /* jangan hentikan game */ }
    }
  }

  var state = {
    board: Board.create(),
    active: null,
    next: [],
    bag: [],
    hold: null,
    canHold: true,

    score: 0,
    level: 1,
    lines: 0,
    combo: -1,

    phase: 'menu',
    prevPhase: null,
    dropAcc: 0,
    lockTimer: 0,
    lockResets: 0,
    softDrop: false,
    clearing: null,

    records: { bestScore: 0, bestLevel: 1, bestLines: 0 },
    runBestScore: 0,
    runBestLevel: 1,
    newRecord: false
  };

  function init() {
    state.records = window.XT.Storage.loadRecords();
    state.runBestScore = state.records.bestScore;
    state.runBestLevel = state.records.bestLevel;
    state.board = Board.create();
  }

  function fillQueue() {
    while (state.next.length < 5) {
      if (!state.bag.length) state.bag = Pieces.newBag();
      state.next.push(state.bag.pop());
    }
  }

  function makeSpawn(type) {
    return Pieces.create(type);
  }

  function spawnPiece(type, resetHold) {
    var active = makeSpawn(type);
    state.active = active;
    state.lockTimer = 0;
    state.lockResets = 0;
    state.dropAcc = 0;
    if (resetHold) state.canHold = true;

    if (Board.collides(state.board, active.matrix, active.x, active.y)) {
      state.active = null;
      gameOver();
      return false;
    }
    return true;
  }

  function spawnNext(resetHold) {
    fillQueue();
    var type = state.next.shift();
    fillQueue();
    return spawnPiece(type, resetHold);
  }

  function canMoveDown() {
    var a = state.active;
    if (!a) return false;
    return !Board.collides(state.board, a.matrix, a.x, a.y + 1);
  }

  function isGrounded() {
    return !canMoveDown();
  }

  function resetLockTimer() {
    if (state.lockResets < C.MAX_LOCK_RESETS) {
      state.lockTimer = 0;
      state.lockResets++;
    }
  }

  function getDropInterval() {
    return Math.max(C.MIN_DROP_MS, C.BASE_DROP_MS * Math.pow(C.SPEED_FACTOR, state.level - 1));
  }

  function addScore(points) {
    if (!points) return;
    state.score += points;

    var newLevel = Math.floor(state.score / C.LEVEL_SCORE_STEP) + 1;
    if (newLevel > state.level) {
      state.level = newLevel;
      window.XT.Audio.play('levelup');
      window.XT.Effects.addPopup('LEVEL ' + newLevel, C.BOARD_W / 2, C.BOARD_H / 2, '#f7d64a');
      emit('levelup', newLevel);
    }

    if (!state.newRecord && (state.score > state.runBestScore || state.level > state.runBestLevel)) {
      state.newRecord = true;
      emit('newrecord');
    }
  }

  function persistRecords() {
    var r = state.records;
    var changed = false;
    if (state.score > r.bestScore) { r.bestScore = state.score; changed = true; }
    if (state.level > r.bestLevel) { r.bestLevel = state.level; changed = true; }
    if (state.lines > r.bestLines) { r.bestLines = state.lines; changed = true; }
    if (changed) window.XT.Storage.saveRecords(r);
    return changed;
  }

  function startClear(rows) {
    var n = rows.length;
    state.combo += 1;

    var gained = (C.SCORE_TABLE[n] || 0) * state.level;
    if (state.combo > 0) {
      gained += C.COMBO_BONUS * state.combo * state.level;
    }
    addScore(gained);
    state.lines += n;

    state.phase = 'clearing';
    state.clearing = {
      rows: rows.slice(),
      elapsed: 0,
      shattered: false,
      gained: gained,
      n: n
    };

    var topRow = Math.min.apply(null, rows);
    window.XT.Effects.addPopup('+' + gained, C.BOARD_W / 2, topRow * C.CELL + C.CELL / 2, '#f7d64a');
    if (state.combo > 0) {
      window.XT.Effects.addPopup('COMBO x' + (state.combo + 1), C.BOARD_W / 2, topRow * C.CELL - 16, '#38b6ff');
    }
    window.XT.Audio.play('clear', n);
    emit('hud');
  }

  function finishClear() {
    var rows = state.clearing.rows;
    Board.clearRows(state.board, rows);
    state.clearing = null;
    state.phase = 'playing';
    state.dropAcc = 0;
    spawnNext(true);
    emit('hud');
  }

  function lockPiece() {
    var a = state.active;
    if (!a) return;

    var overflow = Board.merge(state.board, a.matrix, a.x, a.y, a.type);
    state.active = null;
    window.XT.Audio.play('lock');

    if (overflow) {
      gameOver();
      return;
    }

    var rows = Board.fullRows(state.board);
    if (rows.length) {
      startClear(rows);
    } else {
      state.combo = -1;
      spawnNext(true);
    }
  }

  function gameOver() {
    if (state.phase === 'gameover') return;
    state.phase = 'gameover';
    state.active = null;
    state.clearing = null;
    state.softDrop = false;

    var isRecord = state.score > state.runBestScore || state.level > state.runBestLevel;
    state.newRecord = isRecord;
    persistRecords();

    window.XT.Audio.play('gameover');
    emit('gameover', {
      score: state.score,
      level: state.level,
      lines: state.lines,
      bestScore: state.records.bestScore,
      bestLevel: state.records.bestLevel,
      isRecord: isRecord
    });
  }

  function start() {
    if (state.phase !== 'menu' && state.score > 0) persistRecords();

    state.board = Board.create();
    state.active = null;
    state.next = [];
    state.bag = [];
    state.hold = null;
    state.canHold = true;
    state.score = 0;
    state.level = 1;
    state.lines = 0;
    state.combo = -1;
    state.phase = 'playing';
    state.prevPhase = null;
    state.dropAcc = 0;
    state.lockTimer = 0;
    state.lockResets = 0;
    state.softDrop = false;
    state.clearing = null;

    state.records = window.XT.Storage.loadRecords();
    state.runBestScore = state.records.bestScore;
    state.runBestLevel = state.records.bestLevel;
    state.newRecord = false;

    window.XT.Effects.reset();
    fillQueue();
    spawnNext(true);
    emit('start');
    emit('hud');
  }

  function update(dt) {
    if (state.phase === 'clearing') {
      var cl = state.clearing;
      cl.elapsed += dt;
      if (!cl.shattered && cl.elapsed >= C.CLEAR_FLASH_MS) {
        cl.shattered = true;
        window.XT.Effects.shatterRows(state.board, cl.rows, C.CELL);
      }
      window.XT.Effects.update(dt);
      if (cl.elapsed >= C.CLEAR_TOTAL_MS) finishClear();
      return;
    }

    if (state.phase !== 'playing') return;

    window.XT.Effects.update(dt);

    var a = state.active;
    if (!a) return;

    var interval = state.softDrop ? Math.min(C.SOFT_DROP_MS, getDropInterval()) : getDropInterval();
    state.dropAcc += dt;

    var guard = 0;
    while (state.dropAcc >= interval && guard++ < 30) {
      state.dropAcc -= interval;
      if (canMoveDown()) {
        a.y++;
        if (state.softDrop) addScore(C.SOFT_DROP_POINTS);
        state.lockTimer = 0;
      } else {
        state.dropAcc = 0;
        break;
      }
    }

    if (!canMoveDown()) {
      state.lockTimer += dt;
      if (state.lockTimer >= C.LOCK_DELAY) lockPiece();
    } else {
      state.lockTimer = 0;
    }
  }

  function move(dx) {
    if (state.phase !== 'playing' || !state.active) return false;
    var a = state.active;
    if (Board.collides(state.board, a.matrix, a.x + dx, a.y)) return false;

    a.x += dx;
    if (isGrounded()) resetLockTimer();
    window.XT.Audio.play('move');
    return true;
  }

  function rotate(dir) {
    if (state.phase !== 'playing' || !state.active) return false;
    var a = state.active;
    var from = a.rotation;
    var to = (from + (dir > 0 ? 1 : 3)) % 4;
    var matrix = Pieces.rotations[a.type][to];
    var kicks = Pieces.kicks(a.type, from, to);

    for (var i = 0; i < kicks.length; i++) {
      var nx = a.x + kicks[i][0];
      var ny = a.y + kicks[i][1];
      if (!Board.collides(state.board, matrix, nx, ny)) {
        a.rotation = to;
        a.matrix = matrix;
        a.x = nx;
        a.y = ny;
        if (isGrounded()) resetLockTimer();
        window.XT.Audio.play('rotate');
        return true;
      }
    }
    return false;
  }

  function softDropStep() {
    if (state.phase !== 'playing' || !state.active) return;
    if (canMoveDown()) {
      state.active.y++;
      addScore(C.SOFT_DROP_POINTS);
      state.lockTimer = 0;
      state.dropAcc = 0;
    }
  }

  function setSoftDrop(value) {
    state.softDrop = !!value && state.phase === 'playing';
  }

  function hardDrop() {
    if (state.phase !== 'playing' || !state.active) return;
    var a = state.active;
    var cells = 0;
    while (canMoveDown()) {
      a.y++;
      cells++;
    }
    if (cells > 0) addScore(cells * C.HARD_DROP_POINTS);
    window.XT.Audio.play('harddrop');
    lockPiece();
  }

  function holdPiece() {
    if (state.phase !== 'playing' || !state.active || !state.canHold) return;
    var current = state.active.type;
    var swapped = state.hold;
    state.hold = current;
    state.canHold = false;
    window.XT.Audio.play('hold');

    if (swapped) {
      spawnPiece(swapped, false);
    } else {
      spawnNext(false);
    }
    emit('hud');
  }

  function pause() {
    if (state.phase !== 'playing' && state.phase !== 'clearing') return false;
    state.prevPhase = state.phase;
    state.phase = 'paused';
    state.softDrop = false;
    window.XT.Audio.play('pause');
    emit('pause');
    return true;
  }

  function resume() {
    if (state.phase !== 'paused') return false;
    state.phase = state.prevPhase || 'playing';
    state.prevPhase = null;
    window.XT.Audio.play('click');
    emit('resume');
    return true;
  }

  function togglePause() {
    if (state.phase === 'paused') return resume();
    return pause();
  }

  function autoPause() {
    if (state.phase === 'playing' || state.phase === 'clearing') pause();
  }

  function quitToMenu() {
    if (state.phase !== 'menu') {
      if (state.score > 0) persistRecords();
      state.phase = 'menu';
      state.active = null;
      state.clearing = null;
      state.softDrop = false;
      window.XT.Effects.reset();
      emit('menu');
    }
  }

  function getGhostY() {
    if (!state.active) return null;
    var a = state.active;
    var y = a.y;
    while (!Board.collides(state.board, a.matrix, a.x, y + 1)) y++;
    return y;
  }

  window.XT.Game = {
    init: init,
    on: on,
    start: start,
    update: update,
    move: move,
    rotate: rotate,
    softDropStep: softDropStep,
    setSoftDrop: setSoftDrop,
    hardDrop: hardDrop,
    holdPiece: holdPiece,
    pause: pause,
    resume: resume,
    togglePause: togglePause,
    autoPause: autoPause,
    quitToMenu: quitToMenu,
    getGhostY: getGhostY,
    getDropInterval: getDropInterval,
    getState: function () { return state; }
  };
})();
