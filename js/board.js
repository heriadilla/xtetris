(function () {
  'use strict';
  window.XT = window.XT || {};

  var C = window.XT.CONFIG;

  function create() {
    var board = [];
    for (var y = 0; y < C.ROWS; y++) {
      board.push(new Array(C.COLS).fill(null));
    }
    return board;
  }

  function collides(board, matrix, px, py) {
    for (var y = 0; y < matrix.length; y++) {
      for (var x = 0; x < matrix[y].length; x++) {
        if (!matrix[y][x]) continue;
        var bx = px + x;
        var by = py + y;
        if (bx < 0 || bx >= C.COLS || by >= C.ROWS) return true;
        if (by >= 0 && board[by][bx]) return true;
      }
    }
    return false;
  }

  function merge(board, matrix, px, py, type) {
    var overflow = false;
    for (var y = 0; y < matrix.length; y++) {
      for (var x = 0; x < matrix[y].length; x++) {
        if (!matrix[y][x]) continue;
        var by = py + y;
        var bx = px + x;
        if (by < 0) {
          overflow = true;
          continue;
        }
        if (by < C.ROWS && bx >= 0 && bx < C.COLS) {
          board[by][bx] = type;
        }
      }
    }
    return overflow;
  }

  function fullRows(board) {
    var rows = [];
    for (var y = 0; y < C.ROWS; y++) {
      var full = true;
      for (var x = 0; x < C.COLS; x++) {
        if (!board[y][x]) {
          full = false;
          break;
        }
      }
      if (full) rows.push(y);
    }
    return rows;
  }

  function clearRows(board, rows) {
    var remove = {};
    rows.forEach(function (y) { remove[y] = true; });
    var kept = [];
    for (var y = 0; y < C.ROWS; y++) {
      if (!remove[y]) kept.push(board[y]);
    }
    while (kept.length < C.ROWS) {
      kept.unshift(new Array(C.COLS).fill(null));
    }
    for (var i = 0; i < C.ROWS; i++) {
      board[i] = kept[i];
    }
  }

  window.XT.Board = {
    create: create,
    collides: collides,
    merge: merge,
    fullRows: fullRows,
    clearRows: clearRows
  };
})();
