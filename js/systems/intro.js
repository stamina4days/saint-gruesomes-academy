/* The opening: a motion comic of about 60 seconds over the title music, like an anime opening. intro_cast.js adds the side cast and the full schedule.
   Every cut lands on the title track's beat: After Hours runs 97 beats a minute (one beat is about 619 ms).
   Its first beat comes 215 ms in, but that's a pickup: the bars start on the second beat, so the intro counts from there.
   It plays every time the splash is tapped, and again from Replay Intro in Extras (its button is in menus.js).
   The title music plays under it, with a few sound hits added in intro_cast.js. Double tap to skip the first time, then a single tap after that. With Flashes off in Options, the quick glitch cuts become plain cuts.
   CONTENTS (search for the dashed headings)
     art and timing
     shots
     playing and skipping
     every visit */

/* ---------- art and timing ---------- */
const INTRO_ART = [
  'bg_shopnight', 'x_hand', 'x_needle', 'rt_finder', 'cx_line', 'rt_open', 'cx_step',
  'op_sloane_h', 'op_sloane_m', 'op_beck_h', 'op_beck_m', 'op_rafe_h', 'op_rafe_m', 'op_tamsin_h', 'op_tamsin_m',
  'cx_fall0', 'rt_fall0', 'cx_fall', 'rt_fall', 'op_shadow1', 'op_shadow2', 'op_shadow3', 'op_shadow4',
  'cx_s_door', 'cx_s_tamsin', 'cx_s_beck', 'cx_s_sloane', 'cx_s_rafe', 'rt_s_door', 'rt_s_sloane', 'rt_s_tamsin', 'rt_s_beck', 'rt_s_rafe',
  'ch1_mirror', 'op_mirror', 'op_mirror2', 'op_mirror5',
  'tg_human', 'tg_monster', 'cx_door1', 'rt_walk', 'cx_door3', 'cx_door4', 'cx_door5',
  'op_ink', 'op_run', 'bg_case', 'op_castle', 'bg_hall', 'bg_class', 'bg_dorm', 'op_tease', 'bg_agency'
];
/* name, card, and whether the picture is the wider 3:4 kind (shown a little smaller so the wings and horns stay on screen) */
const INTRO_CAST = [
  ['sloane', 'SLOANE', 1],
  ['beck', 'BECK'],
  ['rafe', 'RAFE'],
  ['tamsin', 'TAMSIN']
];
const BEAT = 60000 / 97,
  INTRO_START = 215 + BEAT,
  INTRO_CHAR_MS = 4 * BEAT,
  INTRO_FLASH_MS = BEAT;
let introOn = null;

/* ---------- shots ---------- */
const ibg = (img, extra = '') =>
  `<div class="ibg" style="background-image:url(${artPath(img)})${extra ? ';' + extra : ''}"></div>`;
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
/* The crossing plays once, from the bookstore side, but at each step it flashes for a moment to the same step
   from the school side (the monster version), so the portal reads as working both ways. */
/* a shot with a second picture underneath it that flashes up at the given beats (each flash a quarter beat) */
function introDuo(base, alt, flashes) {
  const s = introShot(`<div class="iwrap">${base}</div>${ibg(alt, 'opacity:0;z-index:2')}`);
  const a = s.lastElementChild;
  flashes.forEach(b =>
    introT(b * BEAT, () => {
      a.style.opacity = 1;
      introGlitch();
      introT(BEAT / 4, () => (a.style.opacity = 0));
    })
  );
  return s;
}
/* the open, two beats: the invisible stamp has just come down, and the wet purple date is on the page
   (the start screen's AHA! stamp comes just before, so this is the only stamp in the intro) */
function shotInk() {
  const s = introShot(ibg('op_ink', 'transform-origin:50% 62%'));
  s.querySelector('.ibg').animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1.04)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 2 * BEAT, easing: 'ease-out', fill: 'forwards' });
}
/* the Finder: Sloane's hand in the dark shop, flashing to her feathered hand on the other side */
function shotFinder() {
  const s = introDuo(ibg('bg_shopnight', 'filter:brightness(.3);background-position:60% 50%') + '<div class="xh"><img src="art/cutscenes/portal/x_hand.webp" alt=""><i class="nd"></i></div>', 'rt_finder', [1]);
  introT(30, () => s.querySelector('.xh').classList.add('on'));
}
/* the door: the closet door's line of light, flashing to the arched door opening */
function shotLine() {
  const s = introDuo(ibg('cx_line') + '<div class="iglow"></div>', 'rt_open', [1]);
  s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }], { duration: 2 * BEAT, easing: 'ease-in', fill: 'forwards' });
  s.querySelector('.iglow').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2 * BEAT, fill: 'forwards' });
}
/* stepping into the light: the doorway's glow rises softly over them (no flash to white) */
function shotStep() {
  const s = introShot(ibg('cx_step', 'transform-origin:56% 40%') + '<div class="iwhite"></div>');
  s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }], { duration: 2 * BEAT, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
  s.querySelector('.iwhite').animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 0.35 }], { duration: 2 * BEAT, fill: 'forwards' });
}
/* the four falling under a door, head over heels (human going in, monsters coming home) */
const IFALL = {
  cx: ['cx_s_door', [['tamsin', 13, 33, 32, -10], ['sloane', 54, 44, 37, 6], ['beck', 10, 58, 31, -16], ['rafe', 55, 64, 29, 8]], 'left:37.5%;top:3%;width:25%'],
  rt: ['rt_s_door', [['sloane', 52, 36, 44, 4], ['tamsin', 6, 40, 34, -8], ['beck', 10, 62, 33, 12], ['rafe', 58, 60, 29, -6]], 'left:34%;top:2%;width:32%']
};
function introFall(set, ms, turn) {
  const [door, cast, dpos] = IFALL[set];
  const s = introShot(
    `<div class="iwrap"><img class="ifd" style="${dpos}" src="${artPath(door)}" alt="">` +
      cast.map(([w, x, y, wd]) => `<img class="ifs" style="left:${x}%;top:${y}%;width:${wd}%" src="${artPath(`${set}_s_${w}`)}" alt="">`).join('') +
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
  introT(d * 0.75, introGlitch);
}
/* the four beats into the drop: the carpet splits and falls on both sides, the shadow turns and smiles (two beats), and the fall */
const FLASHES = [0, 1, 2, 3];
function shotFlash(i) {
  if (i === 0) {
    /* four quarter-beat cuts: split, split, fall, fall, bookstore side then school side */
    ['cx_fall0', 'rt_fall0', 'cx_fall', 'rt_fall'].forEach((n, k) =>
      introT((k * BEAT) / 4, () => {
        const s = introShot(ibg(n), 'iflash');
        s.querySelector('.ibg').animate([{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: BEAT / 4, fill: 'forwards' });
        if (k === 2) introGlitch();
      })
    );
    return;
  }
  if (i === 3) {
    /* falling under the door, and for a moment the monsters falling home */
    introFall('cx', BEAT, 70);
    introGlitch();
    introT(BEAT / 2, () => introFall('rt', BEAT / 4, 30));
    introT((3 * BEAT) / 4, () => introFall('cx', BEAT / 4, 20));
    return;
  }
  /* the second beat is the shadow's too, so nothing new comes in */
  if (i === 2) return;
  shotShadow();
}
/* the shadow on the wall, two beats: in profile, she slowly turns toward the camera and smiles.
   Each frame fades into the next so the turn reads like animation; the grin holds to the end. */
const SHADOW_AT = [0, 0.5, 0.85, 1.2];
function shotShadow() {
  const s = introShot(`<div class="ibg ishw">${SHADOW_AT.map((t, k) => ibg('op_shadow' + (k + 1), k ? 'opacity:0' : '')).join('')}</div>`, 'iflash');
  const w = s.querySelector('.ishw'),
    frames = [...w.querySelectorAll('.ibg')];
  w.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 2 * INTRO_FLASH_MS, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'forwards' });
  introGlitch();
  SHADOW_AT.slice(1).forEach((t, k) =>
    introT(t * BEAT, () => frames[k + 1].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130, easing: 'ease-in-out', fill: 'forwards' }))
  );
}
/* two beats on the whole window, zooming in on the reflection, before the close-up */
function shotWindow() {
  const s = introShot(ibg('ch1_mirror', 'transform-origin:72% 52%') + '<div class="rain"></div>', 'imirror');
  s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(2.4)' }], { duration: 2 * BEAT, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' });
}
/* the last beat before the team: Tamsin and her gorgon reflection in the window, through the music's break.
   op_mirror: she stares out at the player. op_mirror2: on the break, her eyes slide to Tamsin.
   On the drop, one lightning strike lights that same look cold white, then the light dies down to almost nothing.
   The grin is saved for after the dark: the screen goes black, and two beats later the lights come back on
   the fanged grin with every snake turned toward Tamsin (op_mirror5).
   Each frame is [name, picture, filter]; the strike, half-lit, and dark frames are op_mirror2 with the light changed. */
const MIRROR = [
  ['stare', 'op_mirror', ''],
  ['slide', 'op_mirror2', ''],
  ['strike', 'op_mirror2', 'grayscale(.75) brightness(1.35) contrast(1.25)'],
  ['half', 'op_mirror2', 'grayscale(.5) brightness(.55)'],
  ['dark', 'op_mirror2', 'brightness(.13)'],
  ['grin', 'op_mirror5', '']
];
function shotMirror() {
  const s = introShot(
    `<div class="ibg imw">${MIRROR.map(([, n, f], k) => ibg(n, (k ? 'opacity:0' : '') + (f ? `;filter:${f}` : ''))).join('')}</div><div class="rain"></div>` +
      `<div class="ibg" style="background:#000;opacity:0;z-index:4"></div>`,
    'imirror'
  );
  const w = s.querySelector('.imw'),
    frames = [...w.querySelectorAll('.ibg')],
    black = s.lastElementChild,
    show = n => frames.forEach((f, k) => (f.style.opacity = MIRROR[k][0] === n ? 1 : 0));
  w.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1.03)' }], { duration: 2 * BEAT, easing: 'ease-out', fill: 'forwards' });
  /* the break: her eyes slide toward Tamsin */
  introT(BEAT, () => {
    frames[1].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' });
  });
  /* the drop: one strike of lightning, and the light dies */
  introT(2 * BEAT, () => {
    frames[1].getAnimations().forEach(x => x.cancel());
    show(OPT.flash ? 'strike' : 'slide');
    introGlitch();
    w.animate([{ transform: 'scale(1.03)' }, { transform: 'scale(1.08)' }], { duration: 2 * BEAT, easing: 'ease-out', fill: 'forwards' });
  });
  introT(2 * BEAT + 140, () => show('slide'));
  introT(2 * BEAT + 320, () => show('half'));
  introT(2 * BEAT + 500, () => show('dark'));
  /* the light dies, then nothing */
  introT(2.9 * BEAT, () => black.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 0.6 * BEAT, easing: 'ease-in', fill: 'forwards' }));
  /* the lights come back on: every snake is looking at Tamsin */
  introT(4 * BEAT, () => {
    show('grin');
    black.getAnimations().forEach(x => x.cancel());
    black.style.opacity = 0;
    introGlitch();
    w.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1.18)' }], { duration: 2 * BEAT, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'forwards' });
  });
}
function shotTeam() {
  const s = introShot(
    `<div class="iwrap"><img class="iteam" src="art/ui/tg_human.webp" alt=""><img class="iteam im" src="art/ui/tg_monster.webp" alt=""></div>`,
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
/* the two worlds: the four running through the dark mall, the robbed glass case (a slow pan across it, left book to right book),
   Saint Gruesome's in the storm, three quick school cuts, someone waiting at the end of the hall, and the agency */
function introHold(img, beats, from, to, extra = '') {
  const s = introShot(ibg(img, extra), 'iflash');
  s.querySelector('.ibg').animate([from, to], { duration: beats * BEAT, easing: 'ease-out', fill: 'forwards' });
  return s;
}
function shotMontage() {
  const zoom = (a, b) => [{ transform: `scale(${a})` }, { transform: `scale(${b})` }];
  introHold('op_run', 2, ...zoom(1, 1.15), 'transform-origin:50% 60%');
  introT(2 * BEAT, () => {
    introHold('bg_case', 2, { backgroundPosition: '0% 50%' }, { backgroundPosition: '100% 50%' });
    introGlitch();
  });
  introT(4 * BEAT, () => introHold('op_castle', 2, ...zoom(1.2, 1), 'transform-origin:50% 0%'));
  ['bg_hall', 'bg_class', 'bg_dorm'].forEach((n, k) =>
    introT((6 + k) * BEAT, () => {
      introHold(n, 1, ...zoom(1.14, 1.02));
      introGlitch();
    })
  );
  introT(9 * BEAT, () => introHold('op_tease', 2, ...zoom(1, 1.25), 'transform-origin:47% 55%'));
  introT(11 * BEAT, () => introHold('bg_agency', 1, ...zoom(1.14, 1.02)));
}
/* the arrival: the four of them at the arched door (flashing to them walking up to it), her hand to the handle,
   the grab, and the door swinging open onto blue light */
function shotArrive() {
  const s = introDuo(ibg('cx_door1'), 'rt_walk', [1]);
  s.querySelector('.ibg').animate([{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 2 * BEAT, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'forwards' });
}
/* no flash to the trip-home grab here: that's the other side of the same door, so its handle is on the left */
function shotReach() {
  const s = introShot(ibg('cx_door3'));
  s.querySelector('.ibg').animate([{ transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: BEAT, fill: 'forwards' });
}
function shotGrab() {
  introShot(ibg('cx_door4'));
}
function shotOpenDoor() {
  const s = introShot(ibg('cx_door5', 'transform-origin:80% 45%') + '<div class="iwhite iblue"></div>');
  s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.4)' }], { duration: 3 * BEAT, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
  s.querySelector('.iblue').animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 0.45 }], { duration: 3 * BEAT, fill: 'forwards' });
  /* everything goes dark for a beat before the title */
  introT(3 * BEAT, () => introShot('', 'iblack'));
}
/* the title card: the gorgon's grin behind red and black shards, the three words slammed down one per half beat
   like ransom-note cutouts, and a library stamp, LONG OVERDUE, thumped across them on the third beat */
function shotTitle() {
  const d = ms => `animation-delay:${ms}ms`;
  const s = introShot(
    `${ibg('op_mirror5', 'transform-origin:62% 28%;background-position:60% 10%')}<div class="ithalf"></div>` +
      `<div class="itshard itk" style="${d(0)}"></div><div class="itshard itr" style="${d(80)}"></div>` +
      `<div class="itkick" style="${d(1200)}">THE AFTER HOURS AGENCY</div>` +
      `<div class="itwords">` +
      `<div class="itw itw1" style="${d(0)}"><span>SAINT</span></div>` +
      `<div class="itw itw2" style="${d(BEAT / 2)}"><span>GRUESOME'S</span></div>` +
      `<div class="itw itw3" style="${d(BEAT)}"><span>ACADEMY</span></div>` +
      `</div>` +
      `<div class="itstamp" style="${d(2 * BEAT)}"><span>LONG OVERDUE</span></div>`,
    'ititle2'
  );
  s.querySelector('.ibg').animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1.1)' }], { duration: 4 * BEAT, easing: 'ease-out', fill: 'forwards' });
  introT(BEAT, introGlitch);
  introT(2 * BEAT, () => {
    if (OPT.shake) s.animate([{ transform: 'translate(0,6px)' }, { transform: 'translate(0,-3px)' }, { transform: 'none' }], { duration: 220 });
  });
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
    i.src = artPath(n);
  });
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
/* the short schedule, without the side cast: intro_cast.js replaces it with the full one (see its header for every shot's beat).
   Sloane lands on the bass drop at 12, and the reflection at 30 to 36 is the song's break, with the lightning on the bass coming back at 32. */
function introRun() {
  const at = (b, fn) => introT(INTRO_START + b * BEAT, fn);
  at(0, shotInk);
  at(2, shotFinder);
  at(4, shotLine);
  at(6, shotStep);
  FLASHES.forEach(i => at(8 + i, () => shotFlash(i)));
  INTRO_CAST.forEach((c, i) => at(12 + 4 * i, () => shotChar(c)));
  at(28, shotWindow);
  at(30, shotMirror);
  at(36, shotTeam);
  at(40, shotMontage);
  at(52, shotArrive);
  at(54, shotReach);
  at(55, shotGrab);
  at(56, shotOpenDoor);
  at(60, shotTitle);
  at(64, () => endIntro());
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

/* ---------- every visit ---------- */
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
