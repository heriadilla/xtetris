(function () {
  'use strict';
  window.XT = window.XT || {};

  var ctx = null;
  var master = null;
  var enabled = true;

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.45;
        master.connect(ctx.destination);
      } catch (e) {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) { /* abaikan */ }
    }
    return ctx;
  }

  function tone(opts) {
    if (!enabled) return;
    var c = ensure();
    if (!c) return;

    var freq = opts.freq || 440;
    var to = opts.to || null;
    var dur = opts.dur || 0.1;
    var type = opts.type || 'square';
    var vol = opts.vol == null ? 0.12 : opts.vol;
    var delay = opts.delay || 0;
    var t0 = c.currentTime + delay;

    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function noise(dur, vol, delay, cutoff) {
    if (!enabled) return;
    var c = ensure();
    if (!c) return;

    var length = Math.max(1, Math.floor(c.sampleRate * dur));
    var buffer = c.createBuffer(1, length, c.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }

    var src = c.createBufferSource();
    src.buffer = buffer;

    var filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff || 1200;

    var gain = c.createGain();
    var t0 = c.currentTime + (delay || 0);
    gain.gain.setValueAtTime(vol || 0.1, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.03);
  }

  var SFX = {
    move: function () {
      tone({ freq: 180, to: 150, dur: 0.035, type: 'square', vol: 0.045 });
    },
    rotate: function () {
      tone({ freq: 320, to: 440, dur: 0.055, type: 'square', vol: 0.06 });
    },
    lock: function () {
      noise(0.05, 0.1, 0, 900);
      tone({ freq: 110, to: 60, dur: 0.07, type: 'triangle', vol: 0.09 });
    },
    harddrop: function () {
      noise(0.09, 0.14, 0, 700);
      tone({ freq: 190, to: 50, dur: 0.11, type: 'sawtooth', vol: 0.08 });
    },
    hold: function () {
      tone({ freq: 500, to: 700, dur: 0.07, type: 'triangle', vol: 0.08 });
    },
    clear: function (n) {
      var notes = n >= 4 ? [392, 523, 659, 784, 1047] : [523, 659, 784, 1047].slice(0, Math.max(1, n));
      for (var i = 0; i < notes.length; i++) {
        tone({ freq: notes[i], dur: 0.11, delay: i * 0.055, type: 'square', vol: 0.1 });
      }
      if (n >= 4) {
        tone({ freq: 1568, dur: 0.25, delay: 0.28, type: 'triangle', vol: 0.1 });
      }
    },
    levelup: function () {
      var notes = [523, 659, 784, 1047, 1319];
      for (var i = 0; i < notes.length; i++) {
        tone({ freq: notes[i], dur: 0.12, delay: i * 0.075, type: 'triangle', vol: 0.1 });
      }
    },
    gameover: function () {
      var notes = [392, 330, 262, 196];
      for (var i = 0; i < notes.length; i++) {
        tone({ freq: notes[i], dur: 0.26, delay: i * 0.17, type: 'sawtooth', vol: 0.08 });
      }
    },
    pause: function () {
      tone({ freq: 660, dur: 0.06, type: 'square', vol: 0.07 });
      tone({ freq: 440, dur: 0.08, delay: 0.07, type: 'square', vol: 0.07 });
    },
    click: function () {
      tone({ freq: 700, dur: 0.03, type: 'square', vol: 0.05 });
    }
  };

  window.XT.Audio = {
    init: function () { ensure(); },
    unlock: function () { ensure(); },
    isEnabled: function () { return enabled; },
    setEnabled: function (value) {
      enabled = !!value;
      if (enabled) ensure();
    },
    play: function (name, arg) {
      var fn = SFX[name];
      if (fn) fn(arg);
    }
  };
})();
