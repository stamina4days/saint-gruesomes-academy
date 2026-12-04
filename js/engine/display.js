/* Screen fit. Auto-detect picks Phone, Tablet, or Desktop; the player can turn auto-detect off and choose one in Options.
   Phone and Tablet lay the game out at a fixed width and zoom it to fill the screen, which also fixes Chrome's "Desktop site" mode on phones.
   Desktop lays it out widescreen at 1280x720 and zooms it to fit the window (css/desktop.css). */
(function () {
  var d = document.documentElement,
    W = { phone: 412, tablet: 640, desktop: 1280 },
    H = { phone: 560, tablet: 560, desktop: 720 };
  function get() {
    try {
      return JSON.parse(localStorage.getItem('sg_display')) || {};
    } catch (e) {
      return {};
    }
  }
  function detect() {
    var c = false;
    try {
      c = matchMedia('(pointer:coarse)').matches;
    } catch (e) {}
    if (!c) return 'desktop';
    var s = Math.min(screen.width || innerWidth, screen.height || innerHeight);
    return s < 700 ? 'phone' : 'tablet';
  }
  function mode() {
    var o = get();
    return o.auto === false && W.hasOwnProperty(o.mode) ? o.mode : detect();
  }
  function fit() {
    var m = mode();
    d.dataset.screen = m;
    var w = W[m],
      k = Math.min(innerWidth / w, innerHeight / H[m]);
    if (!(k > 0)) k = 1;
    d.style.zoom = k;
    d.style.setProperty('--vw', innerWidth / k / 100 + 'px');
    d.style.setProperty('--vh', innerHeight / k / 100 + 'px');
    d.style.setProperty('--appmax', w + 'px');
  }
  window.sgDisplay = {
    fit: fit,
    get: get,
    detect: detect,
    mode: mode,
    set: function (o) {
      try {
        localStorage.setItem('sg_display', JSON.stringify(o));
      } catch (e) {}
      fit();
    }
  };
  try {
    fit();
    addEventListener('resize', fit);
  } catch (e) {}
})();
