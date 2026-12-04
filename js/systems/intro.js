/* The opening: a 28-second motion comic over the title music, like an anime opening.
   It plays once, the first time the splash is tapped on a device (sg_intro), and again from Extras, Replay Intro.
   Tap anywhere to skip. With Flashes off in Options, the quick glitch cuts become plain cuts.
   CONTENTS (search for the dashed headings)
     art and timing
     shots
     playing and skipping
     first visit and Replay Intro */

/* ---------- art and timing ---------- */
const INTRO_ART = [
  'op_sloane_h', 'op_sloane_m', 'op_beck_h', 'op_beck_m', 'op_rafe_h', 'op_rafe_m', 'op_tamsin_h', 'op_tamsin_m',
  'op_shadow', 'op_lake', 'op_stamp', 'op_stairs', 'bg_lowerlevel', 'bg_piproom', 'bg_hall', 'd_pip', 'd_ottoline',
  'p_gorgon', 'tg_human', 'tg_monster'
];
/* name, card, and whether the picture is the wider 3:4 kind (shown a little smaller so the wings and horns stay on screen) */
const INTRO_CAST = [
  ['sloane', 'SLOANE', 1],
  ['beck', 'BECK'],
  ['rafe', 'RAFE', 1],
  ['tamsin', 'TAMSIN']
];
const INTRO_CHAR_MS = 2300,
  INTRO_FLASH_MS = 600;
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
function shotStamp() {
  introShot(`<div class="slash" style="top:38%"></div><div class="stampv">S.G. LIBRARY<br>DUE BACK<br>3 NOV 2126</div>`, 'icenter');
  sfx.thunk();
}
function shotMall() {
  const s = introShot(ibg('bg_lowerlevel', 'background-position:0% 50%') + '<div class="idark"></div>');
  s.querySelector('.ibg').animate([{ backgroundPosition: '0% 50%' }, { backgroundPosition: '100% 50%' }], {
    duration: 2800,
    easing: 'ease-in-out',
    fill: 'forwards'
  });
  s.querySelector('.idark').animate(
    [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 0.25, offset: 0.31 }, { opacity: 0.25, offset: 0.55 }, { opacity: 0.5, offset: 0.56 }, { opacity: 0.5, offset: 0.8 }, { opacity: 0.78, offset: 0.81 }, { opacity: 0.78 }],
    { duration: 2800, fill: 'forwards' }
  );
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
  const steps = [
    [135, 115, 0],
    [62, 38, 0.22],
    [62, 38, 0.58],
    [34, 10, 0.6],
    [34, 10, 1]
  ];
  m.animate(steps.map(([a, b, o]) => ({ clipPath: icut(a, b), offset: o })), { duration: d, fill: 'forwards', easing: 'ease-out' });
  band.animate(steps.map(([a, b, o]) => ({ clipPath: iband(a, b), offset: o })), { duration: d, fill: 'forwards', easing: 'ease-out' });
  [h, m].forEach(l => l.animate([{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: d, fill: 'forwards', easing: 'ease-out' }));
  sfx.slam();
  introT(d * 0.6, introGlitch);
}
const FLASHES = [
  () => ibg('bg_piproom', 'filter:brightness(.35)') + '<img class="ipip" src="art/d_pip.webp" alt="">',
  () => ibg('op_shadow'),
  () => ibg('op_lake'),
  () => ibg('op_stamp'),
  () => ibg('d_ottoline', 'background-size:420%;background-position:50% 13%;background-color:#000') + '<div class="ieyes"></div>',
  () => ibg('op_stairs')
];
function shotFlash(i) {
  const s = introShot(FLASHES[i](), 'iflash');
  s.querySelector('.ibg').animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], {
    duration: INTRO_FLASH_MS,
    easing: 'cubic-bezier(.2,.9,.2,1)',
    fill: 'forwards'
  });
  const pip = s.querySelector('.ipip');
  if (pip)
    pip.animate(
      [{ filter: 'drop-shadow(0 0 22px #9fd4ff) brightness(1)' }, { filter: 'drop-shadow(0 0 0 transparent) brightness(.25)' }],
      { duration: INTRO_FLASH_MS, fill: 'forwards', easing: 'steps(4)' }
    );
  introGlitch();
}
function shotMirror() {
  introShot(ibg('bg_hall', 'filter:brightness(.3)') + `<div class="refl">${por('gorgon')}<div class="rain"></div></div>`, 'icenter');
}
function shotTeam() {
  const s = introShot(
    `<div class="iwrap"><img class="iteam" src="art/tg_human.webp" alt=""><img class="iteam im" src="art/tg_monster.webp" alt=""></div>`,
    'iteamshot'
  );
  s.querySelector('.iwrap').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }], { duration: 3000, easing: 'ease-in', fill: 'forwards' });
  const mon = s.querySelector('.im');
  [500, 1100, 1550, 1900, 2150, 2350, 2500, 2620, 2720, 2800].forEach((t, k) =>
    introT(t, () => {
      mon.style.opacity = k % 2 ? 0 : 1;
      if (k % 2 === 0) introGlitch();
    })
  );
}
function shotTitle() {
  introShot(
    `<div class="slash" style="top:34%"></div><div class="ititle"><div class="slam">${slamText("SAINT GRUESOME'S")}</div><div class="slam iacad">${slamText('ACADEMY')}</div></div>`,
    'icenter'
  );
  sfx.slam();
}

/* ---------- playing and skipping ---------- */
function introT(ms, fn) {
  const o = introOn;
  o.timers.push(
    setTimeout(() => {
      if (introOn === o) fn();
    }, ms)
  );
}
const introLoad = () =>
  INTRO_ART.forEach(n => {
    const i = new Image();
    i.src = 'art/' + n + '.webp';
  });
function playIntro(onDone) {
  if (introOn) return;
  introLoad();
  const el = document.createElement('div');
  el.className = 'intro';
  el.innerHTML = '<div class="iskip">TAP TO SKIP</div>';
  $('#app').appendChild(el);
  introOn = { el, timers: [], onDone };
  el.addEventListener('click', () => endIntro());
  let t = 0;
  introT(t, shotStamp);
  t += 2600;
  introT(t, shotMall);
  t += 2800;
  INTRO_CAST.forEach(c => {
    introT(t, () => shotChar(c));
    t += INTRO_CHAR_MS;
  });
  FLASHES.forEach((_, i) => {
    introT(t, () => shotFlash(i));
    t += INTRO_FLASH_MS;
  });
  introT(t, shotMirror);
  t += 3800;
  introT(t, shotTeam);
  t += 3000;
  introT(t, shotTitle);
  t += 2600;
  introT(t, () => endIntro());
}
function endIntro() {
  const o = introOn;
  if (!o) return;
  introOn = null;
  o.timers.forEach(clearTimeout);
  store.set('sg_intro', 1);
  o.el.classList.add('iout');
  setTimeout(() => o.el.remove(), 450);
  if (o.onDone) o.onDone();
}

/* ---------- first visit and Replay Intro ---------- */
(function () {
  const sp = $('#splash');
  if (!sp || store.get('sg_intro', null)) return;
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
      if (prev !== 'title') musicPlay('title');
      playIntro(() => {
        if (prev && prev !== 'title') musicPlay(prev);
        me();
      });
    };
    menuEl.querySelector('.mlist').appendChild(b);
  };
}
