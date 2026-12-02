(function () {
  'use strict';
  window.XT = window.XT || {};

  function boot() {
    window.XT.Renderer.init();
    window.XT.Game.init();
    window.XT.UI.init();
    window.XT.Input.init();

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        window.XT.Renderer.resize();
      }, 150);
    });

    var last = performance.now();

    function frame(now) {
      var dt = now - last;
      last = now;
      if (dt > 100) dt = 100;

      var state = window.XT.Game.getState();
      window.XT.Game.update(dt);
      window.XT.Renderer.draw(state);
      window.XT.Renderer.drawSide(state);
      window.XT.UI.tick(state);

      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
