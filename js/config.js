(function () {
  'use strict';
  window.XT = window.XT || {};

  var C = {
    COLS: 10,
    ROWS: 20,
    CELL: 30,

    LOCK_DELAY: 500,
    MAX_LOCK_RESETS: 15,

    LEVEL_SCORE_STEP: 1000,
    BASE_DROP_MS: 800,
    SPEED_FACTOR: 0.85,
    MIN_DROP_MS: 90,
    SOFT_DROP_MS: 40,

    CLEAR_FLASH_MS: 140,
    CLEAR_SHATTER_MS: 340,
    CLEAR_TOTAL_MS: 480,

    SCORE_TABLE: { 1: 100, 2: 300, 3: 500, 4: 800 },
    COMBO_BONUS: 50,
    SOFT_DROP_POINTS: 1,
    HARD_DROP_POINTS: 2
  };

  C.BOARD_W = C.COLS * C.CELL;
  C.BOARD_H = C.ROWS * C.CELL;

  var COLORS = {
    I: '#38b6ff',
    J: '#4d7cff',
    L: '#ff9f43',
    O: '#f7d64a',
    S: '#6ddb5b',
    T: '#b06cf0',
    Z: '#ff5c5c'
  };

  window.XT.CONFIG = C;
  window.XT.COLORS = COLORS;
})();
