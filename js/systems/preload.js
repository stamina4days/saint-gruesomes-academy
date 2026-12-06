/* The splash does the loading: while the AHA! stamp is up, the intro's pictures load first, then the title music and everything
   Chapter One uses, so nothing pops in late once the game starts.
   The ink rising in LOADING shows how far it has got. When it's full (and the stamp has finished landing), the stamp thumps once and TAP TO OPEN THE CASE fades in.
   A tap works at any time: it never waits for the loading, which carries on behind the intro.
   If loading is slow, the prompt shows anyway after READY_BY ms so nobody thinks the game is frozen. */
/* pictures only Chapter Two uses: these load later, during the first crossing at the end of Chapter One */
const CH2_ONLY = /^(sp_\w+_m_\d|m_|ft_ch2_|ch2_|d_(gloam|linen|ottoline|pip)|p_(gloam|linen|ottoline|pip|gorgon)|bg_(piproom|dorm_dawn|stacks|atrium)|pip_sketch)/;
/* Chapter Two's pictures and the school music, loaded quietly. portal.js calls this as every Chapter One crossing starts and waits
   on it before the door can be opened, so Chapter Two is ready long before Continue is pressed. It resolves when everything has
   arrived (a picture that fails still counts, so it can never hang). */
let ch2Loading = null;
function loadChapterTwo() {
  if (ch2Loading) return ch2Loading;
  const pics = Object.keys(ASSET_PATHS.art)
    .filter(n => CH2_ONLY.test(n))
    .map(
      n =>
        new Promise(done => {
          const i = new Image();
          i.onload = i.onerror = done;
          i.src = artPath(n);
          ch2Keep.push(i);
        })
    );
  const music = fetch(musicPath('school'))
    .then(r => r.blob())
    .catch(() => {});
  ch2Loading = Promise.all([...pics, music]);
  return ch2Loading;
}
const ch2Keep = [];
(function () {
  const sp = $('#splash');
  if (!sp) return;
  const lvl = sp.querySelector('.sp-level'),
    art = ASSET_PATHS.art,
    first = [...new Set(INTRO_ART)].filter(n => art[n]),
    rest = Object.keys(art).filter(n => !CH2_ONLY.test(n) && !first.includes(n)),
    queue = [...first, ...rest],
    total = queue.length + 1,
    keep = [],
    STAMP_DONE = 2600,
    READY_BY = 10000,
    PARALLEL = 8,
    t0 = Date.now();
  let got = 0,
    loaded = false,
    shown = false;
  const ready = () => {
    if (shown || !document.body.contains(sp)) return;
    shown = true;
    sp.classList.add('ready');
  };
  const tick = () => {
    got++;
    /* the ink climbs from just under the letters (116) to just over them (40) */
    if (lvl) lvl.style.setProperty('--lvl', 116 - 76 * (got / total) + 'px');
    if (got >= total && !loaded) {
      loaded = true;
      sp.classList.add('full');
      setTimeout(ready, Math.max(0, STAMP_DONE - (Date.now() - t0)));
    }
  };
  const next = () => {
    const n = queue.shift();
    if (!n) return;
    const i = new Image();
    i.onload = i.onerror = () => {
      tick();
      next();
    };
    i.src = artPath(n);
    keep.push(i);
  };
  for (let k = 0; k < PARALLEL; k++) next();
  fetch(musicPath('title'))
    .then(r => r.blob())
    .catch(() => {})
    .then(tick);
  setTimeout(ready, READY_BY);
})();
