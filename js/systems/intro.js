/* The opening: a 33-second motion comic over the title music, like an anime opening.
   Every cut lands on the title track's beat (96 beats a minute, so one beat is 625 ms), counted from the moment the song starts.
   It plays every time the splash is tapped, and again from Extras, Replay Intro.
   Double tap anywhere to skip. With Flashes off in Options, the quick glitch cuts become plain cuts.
   CONTENTS (search for the dashed headings)
     art and timing
     shots
     playing and skipping
     every visit and Replay Intro */

/* ---------- art and timing ---------- */
const INTRO_ART = [
  'cx_line', 'cx_step', 'cx_fall0', 'cx_fall', 'cx_s_door', 'cx_s_tamsin', 'cx_s_beck', 'cx_s_sloane', 'cx_s_rafe',
  'op_sloane_h', 'op_sloane_m', 'op_beck_h', 'op_beck_m', 'op_rafe_h', 'op_rafe_m', 'op_tamsin_h', 'op_tamsin_m',
  'op_shadow', 'op_lake', 'ch1_mirror', 'bg_hall', 'p_gorgon', 'op_mirror2', 'op_mirror3', 'op_mirror4', 'op_mirror5',
  'tg_human', 'tg_monster', 'rt_walk', 'rt_open', 'rt_light', 'rt_s_door', 'rt_s_sloane', 'rt_s_tamsin', 'rt_s_beck', 'rt_s_rafe'
];
/* name, card, and whether the picture is the wider 3:4 kind (shown a little smaller so the wings and horns stay on screen) */
const INTRO_CAST = [
  ['sloane', 'SLOANE', 1],
  ['beck', 'BECK'],
  ['rafe', 'RAFE', 1],
  ['tamsin', 'TAMSIN']
];
const BEAT = 625,
  INTRO_CHAR_MS = 4 * BEAT,
  INTRO_FLASH_MS = BEAT;
let introOn = null;

/* ---------- shots ---------- */
const ibg = (img, extra = '') =>
  `<div class="ibg" style="background-image:url(art/${img}.webp)${extra ? ';' + extra : ''}"></div>`;
/* the monster side of a character shot: a slanted cut from x1 at the top to x2 at the bottom, with a red band along it */
const icut = (x1, x2) => `polygon(${x1}% 0, 140% 0, 140% 100%, ${x2}% 100%)`;
const iband = (x1, x2) => `polygon(${x1 - 2}% 0, ${x1 + 2}% 0, ${x2 + 2}% 100%, ${x2 - 2}% 100%)`;
function introShot(html, cls = '') {
  const el = introOn.el,
    s = document.createElement('div');
  s.className = 'ishot ' + cls;
  s.innerHTML = html;
  el.querySelectorAll('.ishot').forEach(o => o.remove());
  el.insertBefore(s, el.querySelector('.iskip'));
  return s;
}
function introGlitch() {
  if (!OPT.flash) return;
  const el = introOn.el;
  el.classList.remove('iglitch');
  void el.offsetWidth;
  el.classList.add('iglitch');
}
/* the open: the closet door with its line of light, then the four of them stepping into it */
function shotLine() {
  const s = introShot(ibg('cx_line') + '<div class="iglow"></div>');
  s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }], { duration: 4 * BEAT, easing: 'ease-in', fill: 'forwards' });
  s.querySelector('.iglow').animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0.5, offset: 0.5 }, { opacity: 1, offset: 0.75 }, { opacity: 0.6 }], { duration: 4 * BEAT, fill: 'forwards' });
  sfx.thunk();
  introT(2 * BEAT, () => tone(880, 1.2, 'sine', 0.03));
}
function shotStep() {
  const s = introShot(ibg('cx_step', 'transform-origin:56% 40%') + '<div class="iwhite"></div>');
  s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }], { duration: 4 * BEAT, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
  s.querySelector('.iwhite').animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 4 * BEAT, fill: 'forwards' });
}
/* the four falling under a door, head over heels (human going in, monsters coming home) */
const IFALL = {
  cx: ['cx_s_door', [['tamsin', 13, 33, 32, -10], ['sloane', 54, 44, 37, 6], ['beck', 10, 58, 31, -16], ['rafe', 55, 64, 29, 8]], 'left:37.5%;top:3%;width:25%'],
  rt: ['rt_s_door', [['sloane', 52, 36, 44, 4], ['tamsin', 6, 40, 34, -8], ['beck', 10, 62, 33, 12], ['rafe', 58, 60, 29, -6]], 'left:34%;top:2%;width:32%']
};
function introFall(set, ms, turn) {
  const [door, cast, dpos] = IFALL[set];
  const s = introShot(
    `<div class="iwrap"><img class="ifd" style="${dpos}" src="art/${door}.webp" alt="">` +
      cast.map(([w, x, y, wd]) => `<img class="ifs" style="left:${x}%;top:${y}%;width:${wd}%" src="art/${set}_s_${w}.webp" alt="">`).join('') +
      '</div>',
    'ifall'
  );
  s.querySelector('.ifd').animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-16%) scale(.6)' }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
  s.querySelectorAll('.ifs').forEach((el, k) =>
    el.animate([{ transform: `rotate(${cast[k][4]}deg)` }, { transform: `rotate(${cast[k][4] + turn}deg)` }], { duration: ms, easing: 'linear', fill: 'forwards' })
  );
  s.querySelector('.iwrap').animate([{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
  return s;
}
function shotChar([w, name, wide]) {
  const fit = wide ? 'background-size:118% auto;background-color:#000' : '';
  const s = introShot(
    `${ibg('op_' + w + '_h', fit)}${ibg('op_' + w + '_m', fit)}<div class="iband"></div><div class="iname"><span>${name}</span></div>`,
    'ichar'
  );
  const [h, m] = s.querySelectorAll('.ibg'),
    band = s.querySelector('.iband'),
    d = INTRO_CHAR_MS;
  /* the human picture alone for the first beat, the slash sweeps in, then snaps mostly monster on the fourth beat */
  const steps = [
    [135, 115, 0],
    [135, 115, 0.25],
    [62, 38, 0.42],
    [62, 38, 0.74],
    [34, 10, 0.76],
    [34, 10, 1]
  ];
  m.animate(steps.map(([a, b, o]) => ({ clipPath: icut(a, b), offset: o })), { duration: d, fill: 'forwards', easing: 'ease-out' });
  band.animate(steps.map(([a, b, o]) => ({ clipPath: iband(a, b), offset: o })), { duration: d, fill: 'forwards', easing: 'ease-out' });
  [h, m].forEach(l => l.animate([{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: d, fill: 'forwards', easing: 'ease-out' }));
  sfx.slam();
  introT(d * 0.75, introGlitch);
}
const FLASHES = [
  () => ibg('cx_fall'),
  () => ibg('op_shadow'),
  () => ibg('op_lake'),
  'fall'
];
function shotFlash(i) {
  /* the carpet splits on the beat, and drops away half a beat later */
  if (i === 0) {
    introShot(ibg('cx_fall0'), 'iflash');
    sfx.thunk();
    introT(BEAT / 2, () => {
      const s = introShot(ibg('cx_fall'), 'iflash');
      s.querySelector('.ibg').animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: BEAT / 2, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'forwards' });
      introGlitch();
    });
    return;
  }
  if (FLASHES[i] === 'fall') {
    introFall('cx', INTRO_FLASH_MS, 70);
    introGlitch();
    return;
  }
  const s = introShot(FLASHES[i](), 'iflash');
  s.querySelector('.ibg').animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], {
    duration: INTRO_FLASH_MS,
    easing: 'cubic-bezier(.2,.9,.2,1)',
    fill: 'forwards'
  });
  introGlitch();
}
/* two beats on the whole window, zooming in on the reflection, before the close-up */
function shotWindow() {
  const s = introShot(ibg('ch1_mirror', 'transform-origin:72% 52%') + '<div class="rain"></div>', 'imirror');
  s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(2.4)' }], { duration: 2 * BEAT, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' });
  tone(98, 1.4, 'sine', 0.1);
}
/* the last beat before the team: Tamsin and her gorgon reflection in the window, through the music's break.
   op_mirror: she stares out at the player. op_mirror2: on the break, her eyes slide to Tamsin (a hiss).
   On the drop, lightning strobes the grin (op_mirror3) and knocks the lights out (op_mirror4, only her eyes and teeth),
   the screen goes black, and the lights snap back on two beats later with every snake turned toward Tamsin (op_mirror5).
   Until op_mirror is uploaded, the mirror from Chapter One stands in; a missing later picture just lets the one under it show. */
let mirrorArt = false;
function shotMirror() {
  if (!mirrorArt) {
    introShot(ibg('bg_hall', 'filter:brightness(.3)') + `<div class="refl">${por('gorgon')}<div class="rain"></div></div>`, 'icenter');
    return;
  }
  const s = introShot(
    `<div class="ibg imw">${ibg('op_mirror')}${[2, 3, 4, 5].map(n => ibg('op_mirror' + n, 'opacity:0')).join('')}</div><div class="rain"></div>` +
      `<div class="ibg" style="background:#000;opacity:0;z-index:4"></div><div class="ibg" style="background:#fff;opacity:0;z-index:5"></div>`,
    'imirror'
  );
  const w = s.querySelector('.imw'),
    [, f2, f3, f4, f5] = w.querySelectorAll('.ibg'),
    [black, white] = [...s.children].slice(-2),
    show = f => [f2, f3, f4, f5].forEach(x => (x.style.opacity = x === f || [f2, f3, f4, f5].indexOf(x) < [f2, f3, f4, f5].indexOf(f) ? 1 : 0)),
    zap = () => OPT.flash && white.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 140, easing: 'ease-out' });
  w.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1.03)' }], { duration: 2 * BEAT, easing: 'ease-out', fill: 'forwards' });
  /* the break: her eyes slide toward Tamsin */
  introT(BEAT, () => {
    f2.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' });
    noise(520, 0.07, 5200, 'highpass');
  });
  /* the drop: lightning strobes the grin, then the lights die */
  introT(2 * BEAT, () => {
    show(f3);
    zap();
    sfx.slam();
    noise(1600, 0.28, 160);
    introGlitch();
    w.animate([{ transform: 'scale(1.03)' }, { transform: 'scale(1.08)' }], { duration: 2 * BEAT, easing: 'ease-out', fill: 'forwards' });
  });
  if (OPT.flash) {
    introT(2 * BEAT + 90, () => show(f4));
    introT(2 * BEAT + 150, () => (show(f3), zap()));
  }
  introT(2 * BEAT + 230, () => show(f4));
  /* only her eyes in the dark, then nothing */
  introT(2.9 * BEAT, () => black.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 0.6 * BEAT, easing: 'ease-in', fill: 'forwards' }));
  /* the lights come back on: every snake is looking at Tamsin */
  introT(4 * BEAT, () => {
    show(f5);
    black.getAnimations().forEach(a => a.cancel());
    black.style.opacity = 0;
    zap();
    sfx.slam();
    introGlitch();
    w.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1.18)' }], { duration: 2 * BEAT, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'forwards' });
  });
}
function shotTeam() {
  const s = introShot(
    `<div class="iwrap"><img class="iteam" src="art/tg_human.webp" alt=""><img class="iteam im" src="art/tg_monster.webp" alt=""></div>`,
    'iteamshot'
  );
  s.querySelector('.iwrap').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }], { duration: 4 * BEAT, easing: 'ease-in', fill: 'forwards' });
  /* one picture shows at a time, so nothing from the human picture shows around the monster one */
  const [hum, mon] = s.querySelectorAll('.iteam');
  [1, 2, 2.5, 3, 3.25, 3.5, 3.75, 3.875].map(b => b * BEAT).forEach((t, k) =>
    introT(t, () => {
      const m = k % 2 === 0;
      mon.style.opacity = m ? 1 : 0;
      hum.style.opacity = m ? 0 : 1;
      if (m) introGlitch();
    })
  );
}
/* the trip home: the monsters walk to the arched door, it opens onto light, and they fall */
function shotHall() {
  const s = introShot(ibg('rt_walk', 'transform-origin:50% 40%'));
  s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }], { duration: 2 * BEAT, easing: 'ease-in-out', fill: 'forwards' });
  sfx.slam();
}
function shotOpen() {
  const s = introShot(ibg('rt_open'));
  s.querySelector('.ibg').animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: BEAT, easing: 'ease-out', fill: 'forwards' });
  sfx.thunk();
  introGlitch();
}
function shotLight() {
  const s = introShot(ibg('rt_light', 'transform-origin:45% 55%') + '<div class="iwhite"></div>');
  s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }], { duration: BEAT, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
  s.querySelector('.iwhite').animate([{ opacity: 0 }, { opacity: 1 }], { duration: BEAT, easing: 'ease-in', fill: 'forwards' });
}
function shotHome() {
  introFall('rt', 4 * BEAT, 220);
  const f = document.createElement('div');
  f.className = 'iwhite';
  introOn.el.querySelector('.ishot').appendChild(f);
  f.animate([{ opacity: OPT.flash ? 1 : 0.4 }, { opacity: 0 }], { duration: 500, easing: 'ease-out', fill: 'forwards' });
  /* the song dips on its seventh beat: everything goes dark for a beat before the title */
  introT(3 * BEAT, () => introShot('', 'iblack'));
}
function shotTitle() {
  introShot(
    `<div class="slash" style="top:34%"></div><div class="ititle"><div class="slam">${slamText("SAINT GRUESOME'S")}</div><div class="slam iacad">${slamText('ACADEMY')}</div></div>`,
    'icenter'
  );
  sfx.slam();
}

/* ---------- playing and skipping ---------- */
/* skipping a cutscene takes two taps: the first one asks for a second within a second and a half, so a stray tap never skips.
   Used here and by the portal (portal.js). */
const SKIP_LABEL = 'DOUBLE TAP TO SKIP',
  SKIP_AGAIN = 'TAP AGAIN TO SKIP';
function dblSkip(label, onSkip) {
  let armed = null;
  return () => {
    if (armed) {
      clearTimeout(armed);
      armed = null;
      onSkip();
      return;
    }
    label.textContent = SKIP_AGAIN;
    label.classList.add('armed');
    armed = setTimeout(() => {
      armed = null;
      label.textContent = SKIP_LABEL;
      label.classList.remove('armed');
    }, 1500);
  };
}
function introT(ms, fn) {
  const o = introOn;
  o.timers.push(
    setTimeout(() => {
      if (introOn === o) fn();
    }, ms)
  );
}
const introLoad = () => {
  INTRO_ART.forEach(n => {
    const i = new Image();
    i.src = 'art/' + n + '.webp';
  });
  const m = new Image();
  m.onload = () => (mirrorArt = true);
  m.src = 'art/op_mirror.webp';
};
function playIntro(onDone) {
  if (introOn) return;
  introLoad();
  const el = document.createElement('div');
  el.className = 'intro';
  el.innerHTML = `<div class="iskip">${SKIP_LABEL}</div>`;
  $('#app').appendChild(el);
  introOn = { el, timers: [], onDone };
  el.addEventListener('click', dblSkip(el.querySelector('.iskip'), () => endIntro()));
  /* start on the song's first beat: wait for the title track to begin playing (up to 3 seconds, or right away with music off) */
  const me = introOn,
    t0 = Date.now();
  (function wait() {
    if (introOn !== me) return;
    if (Mus.src || soundMode < 2 || Date.now() - t0 > 3000) introRun();
    else setTimeout(wait, 15);
  })();
}
/* the shots, in beats: the closet door 0, stepping in 4, cast 8 to 24, flashes 24 to 28, the whole window 28,
   the reflection 30 to 36 (through the break), team 36, the trip home 40 to 47, title 48, fade 52 */
function introRun() {
  const at = (b, fn) => introT(b * BEAT, fn);
  at(0, shotLine);
  at(4, shotStep);
  INTRO_CAST.forEach((c, i) => at(8 + 4 * i, () => shotChar(c)));
  FLASHES.forEach((_, i) => at(24 + i, () => shotFlash(i)));
  at(28, shotWindow);
  at(30, shotMirror);
  at(36, shotTeam);
  at(40, shotHall);
  at(42, shotOpen);
  at(43, shotLight);
  at(44, shotHome);
  at(48, shotTitle);
  at(52, () => endIntro());
}
function endIntro() {
  const o = introOn;
  if (!o) return;
  introOn = null;
  o.timers.forEach(clearTimeout);
  o.el.classList.add('iout');
  setTimeout(() => o.el.remove(), 450);
  if (o.onDone) o.onDone();
}

/* ---------- every visit and Replay Intro ---------- */
(function () {
  const sp = $('#splash');
  if (!sp) return;
  introLoad();
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    playIntro();
  };
  sp.addEventListener('click', go);
  sp.addEventListener('touchend', go);
})();
{
  const _extras = extrasMenu;
  extrasMenu = function (back) {
    _extras(back);
    const me = () => extrasMenu(back);
    const b = document.createElement('button');
    b.className = 'mb';
    b.innerHTML = '<span>Replay Intro</span>';
    b.onclick = () => {
      sfx.pick();
      const prev = Mus.want;
      musicStop();
      musicPlay('title');
      playIntro(() => {
        if (prev && prev !== 'title') musicPlay(prev);
        me();
      });
    };
    menuEl.querySelector('.mlist').appendChild(b);
  };
}
