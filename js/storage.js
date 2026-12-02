(function () {
  'use strict';
  window.XT = window.XT || {};

  var RECORDS_KEY = 'xtetris.records.v1';
  var SETTINGS_KEY = 'xtetris.settings.v1';

  var DEFAULT_RECORDS = { bestScore: 0, bestLevel: 1, bestLines: 0 };
  var DEFAULT_SETTINGS = { sound: true };

  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return Object.assign({}, fallback);
      var parsed = JSON.parse(raw);
      return Object.assign({}, fallback, parsed || {});
    } catch (e) {
      return Object.assign({}, fallback);
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* private mode / storage penuh: abaikan */
    }
  }

  function num(value, fallback, min) {
    var n = Number(value);
    if (!isFinite(n)) n = fallback;
    return Math.max(min, n);
  }

  window.XT.Storage = {
    loadRecords: function () {
      var r = read(RECORDS_KEY, DEFAULT_RECORDS);
      return {
        bestScore: num(r.bestScore, 0, 0),
        bestLevel: num(r.bestLevel, 1, 1),
        bestLines: num(r.bestLines, 0, 0)
      };
    },

    saveRecords: function (records) {
      write(RECORDS_KEY, {
        bestScore: num(records.bestScore, 0, 0),
        bestLevel: num(records.bestLevel, 1, 1),
        bestLines: num(records.bestLines, 0, 0)
      });
    },

    loadSettings: function () {
      var s = read(SETTINGS_KEY, DEFAULT_SETTINGS);
      return { sound: s.sound !== false };
    },

    saveSettings: function (settings) {
      write(SETTINGS_KEY, { sound: settings.sound !== false });
    }
  };
})();
