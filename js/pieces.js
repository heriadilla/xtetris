(function () {
  'use strict';
  window.XT = window.XT || {};

  var BASE = {
    I: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    J: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    L: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0]
    ],
    O: [
      [1, 1],
      [1, 1]
    ],
    S: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0]
    ],
    T: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    Z: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ]
  };

  function rotateCW(matrix) {
    var n = matrix.length;
    var out = [];
    for (var y = 0; y < n; y++) {
      out.push(new Array(n).fill(0));
      for (var x = 0; x < n; x++) {
        out[y][x] = matrix[n - 1 - x][y];
      }
    }
    return out;
  }

  var ROTATIONS = {};
  Object.keys(BASE).forEach(function (type) {
    var rots = [BASE[type]];
    for (var i = 1; i < 4; i++) {
      rots.push(rotateCW(rots[i - 1]));
    }
    ROTATIONS[type] = rots;
  });

  /* Kick SRS dikonversi ke koordinat layar (y positif = turun). */
  var KICKS_JLSTZ = {
    '01': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '10': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '12': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '21': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '23': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    '32': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '30': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '03': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]]
  };

  var KICKS_I = {
    '01': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '10': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '12': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
    '21': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '23': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '32': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '30': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '03': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]]
  };

  function makePiece(type) {
    var matrix = ROTATIONS[type][0];
    return {
      type: type,
      rotation: 0,
      matrix: matrix,
      x: Math.floor((window.XT.CONFIG.COLS - matrix[0].length) / 2),
      y: 0
    };
  }

  function bounds(matrix) {
    var minX = matrix[0].length;
    var maxX = -1;
    var minY = matrix.length;
    var maxY = -1;
    for (var y = 0; y < matrix.length; y++) {
      for (var x = 0; x < matrix[y].length; x++) {
        if (matrix[y][x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    return { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
  }

  window.XT.Pieces = {
    TYPES: ['I', 'J', 'L', 'O', 'S', 'T', 'Z'],
    rotations: ROTATIONS,
    create: makePiece,
    bounds: bounds,
    kicks: function (type, from, to) {
      if (type === 'O') return [[0, 0]];
      var table = type === 'I' ? KICKS_I : KICKS_JLSTZ;
      return table[String(from) + String(to)] || [[0, 0]];
    },
    newBag: function () {
      var bag = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
      for (var i = bag.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = bag[i];
        bag[i] = bag[j];
        bag[j] = tmp;
      }
      return bag;
    }
  };
})();
