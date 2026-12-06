/* The opening: a motion comic of about 60 seconds over the title music, like an anime opening. intro_cast.js adds the side cast and the full schedule.
   Every cut lands on the title track's beat: After Hours runs 97 beats a minute (one beat is about 619 ms).
   Its first beat comes 215 ms in, but that's a pickup: the bars start on the second beat, so the intro counts from there.
   It plays every time the splash is tapped, and again from Replay Intro in Extras (its button is in menus.js).
   The title music plays under it, with no other sound. Double tap to skip the first time, then a single tap after that. With Flashes off in Options, the quick glitch cuts become plain cuts.
   CONTENTS (search for the dashed headings)
     art and timing
     shots
     playing and skipping
     keeping time with the music
     every visit */

/* ---------- art and timing ---------- */
const INTRO_ART = [
  'bg_shopnight', 'x_hand', 'x_needle', 'rt_finder', 'cx_line', 'rt_open', 'cx_step',
  'op_sloane_h', 'op_sloane_m', 'op_beck_h', 'op_beck_m', 'op_rafe_h', 'op_rafe_m', 'op_tamsin_h', 'op_tamsin_m',
  'cx_fall0', 'rt_fall0', 'cx_fall', 'rt_fall', ...Array.from({ length: 15 }, (_, k) => 'op_shadow' + (k + 1)),
  'cx_s_door', 'cx_s_tamsin', 'cx_s_beck', 'cx_s_sloane', 'cx_s_rafe', 'rt_s_door', 'rt_s_sloane', 'rt_s_tamsin', 'rt_s_beck', 'rt_s_rafe',
  'ch1_mirror', 'op_mirror1', 'op_mirror2', 'op_mirror3', 'op_mirror4', ...Array.from({ length: 14 }, (_, k) => 'op_glass' + (k + 1)),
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
/* the shadow on the wall, two beats: in profile, she turns toward the camera and smiles.
   Fifteen frames (op_shadow1 to 15, the four drawn poses with in-betweens; the last turn into the grin is the biggest move, so it has five) play like animation, about 30 a second,
   after a short hold on the profile; the grin holds to the end. */
const SHADOW_N = 15,
  SHADOW_HOLD = 0.4,
  SHADOW_STEP = 33,
  /* the patch of light that stays on: the lamp above her and her shadow on the wall (on the screen, after the picture is cropped to fit) */
  SHADOW_LIT = { r: '36% 42%', at: '80% 36%' };
function shotShadow() {
  const s = introShot(`<div class="ibg ishw">${Array.from({ length: SHADOW_N }, (_, k) => ibg('op_shadow' + (k + 1), k ? 'opacity:0' : '')).join('')}</div>`, 'iflash');
  const w = s.querySelector('.ishw'),
    frames = [...w.querySelectorAll('.ibg')];
  w.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 2 * INTRO_FLASH_MS, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'forwards' });
  introGlitch();
  /* each frame covers the one before it, so there's never a gap between them */
  frames.slice(1).forEach((f, k) => introT(SHADOW_HOLD * BEAT + k * SHADOW_STEP, () => (f.style.opacity = 1)));
  /* on the grin, the other lights in the hall stutter and go out; only the lamp over her stays on */
  const dark = document.createElement('div');
  dark.className = 'ibg';
  dark.style.cssText = `opacity:0;background:radial-gradient(ellipse ${SHADOW_LIT.r} at ${SHADOW_LIT.at}, transparent 0%, transparent 42%, rgba(0,0,0,.86) 100%)`;
  w.appendChild(dark);
  introT(SHADOW_HOLD * BEAT + (SHADOW_N - 1) * SHADOW_STEP + 60, () =>
    dark.animate(
      OPT.flash ? [{ opacity: 0 }, { opacity: 0.6, offset: 0.15 }, { opacity: 0.1, offset: 0.3 }, { opacity: 0.75, offset: 0.5 }, { opacity: 0.35, offset: 0.62 }, { opacity: 1 }] : [{ opacity: 0 }, { opacity: 1 }],
      { duration: 0.45 * BEAT, easing: 'linear', fill: 'forwards' }
    )
  );
}
/* two beats on the whole window: Tamsin, a gorgon now, facing her reflection in the purple stained glass, with Beck at the trash can
   down the hall (ch1_mirror, the same picture as the end of Chapter One). The camera pushes in and lands exactly on the first close-up:
   op_mirror1 is a piece of ch1_mirror (its pixel u sits at MIRROR_IN.at + MIRROR_IN.k * u in ch1_mirror), so the push is worked out
   from the screen size to end on that framing, at the scale and origin shotMirror starts from. The cut is invisible, and the push
   eases into the same speed shotMirror carries on at, so it reads as one shot. */
const MIRROR_IN = { wide: [788, 1400], close: [788, 1707], k: 0.605, at: [115.3, 201.5], scale: 1.08, origin: [0.74, 0.51] };
function shotWindow() {
  const el = introOn.el,
    W = el.clientWidth,
    H = el.clientHeight,
    M = MIRROR_IN,
    /* how each picture sits on the screen (background-size: cover, centered) */
    fit = ([iw, ih]) => {
      const k = Math.max(W / iw, H / ih);
      return { k, d: [(W - iw * k) / 2, (H - ih * k) / 2] };
    },
    a = fit(M.wide),
    b = fit(M.close),
    s = (M.scale * b.k) / (a.k * M.k),
    /* the origin that makes the wide picture, at scale s, line up with the close-up at its starting scale and origin */
    o = [0, 1].map(i => {
      const O2 = M.origin[i] * (i ? H : W);
      return (O2 * (1 - M.scale) + M.scale * b.d[i] - s * (a.d[i] + a.k * M.at[i])) / (1 - s);
    });
  const sh = introShot(ibg('ch1_mirror', `transform-origin:${o[0]}px ${o[1]}px`), 'imirror');
  sh.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: `scale(${s})` }], { duration: 2 * BEAT, easing: 'cubic-bezier(.45,0,.55,.9)', fill: 'forwards' });
}
/* the last beats before the team, through the music's break: closer on the window, told in pictures and a frame of black.
   Her reflection smiles at her (op_mirror1); the light in the hall dims and the reflection starts to laugh, in nine in-between frames
   (op_glass1 to 9) that also carry the camera across to the dim picture's framing (op_mirror2); the light dies to total darkness;
   the reflection's claws come up in the dark (op_mirror3); and the lightning swells in over five more in-betweens (op_glass10 to 14)
   until it lights her up, sinister and glowing (op_mirror4).
   Each frame is [name, picture]; 'black' is a frame of complete darkness. The pictures carry the storm, so nothing is drawn over them.
   The in-betweens play like animation, about 30 a second, each one covering the one before it. */
const GLASS = (from, to) => Array.from({ length: to - from + 1 }, (_, k) => ['glass' + (from + k), 'op_glass' + (from + k)]);
const MIRROR = [['stare', 'op_mirror1'], ...GLASS(1, 9), ['dim', 'op_mirror2'], ['black', ''], ['dark', 'op_mirror3'], ...GLASS(10, 14), ['grin', 'op_mirror4']];
const MIRROR_STEP = 31;
function shotMirror() {
  const s = introShot(
    `<div class="ibg imw" style="transform-origin:74% 51%">${MIRROR.map(([, n], k) =>
      n ? ibg(n, k ? 'opacity:0' : '') : '<div class="ibg" style="background:#000;opacity:0"></div>'
    ).join('')}</div>`,
    'imirror'
  );
  const w = s.querySelector('.imw'),
    frames = [...w.querySelectorAll('.ibg')],
    at = n => MIRROR.findIndex(f => f[0] === n),
    fade = (n, ms) => frames[at(n)].animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }),
    show = n => frames.forEach((f, k) => {
      f.getAnimations().forEach(x => x.cancel());
      f.style.opacity = MIRROR[k][0] === n ? 1 : 0;
    }),
    /* flip through the frames from one name to another, one every MIRROR_STEP ms, starting at ms */
    flip = (ms, a, b) => {
      for (let k = at(a); k <= at(b); k++) introT(ms + (k - at(a)) * MIRROR_STEP, () => (frames[k].style.opacity = 1));
    };
  /* the push carries on from the window shot at the same speed, then speeds up on the lightning */
  w.animate([{ transform: 'scale(1.08)' }, { transform: 'scale(1.24)' }], { duration: 4 * BEAT, easing: 'linear', fill: 'forwards' });
  /* the break: the hall dims and the reflection laughs */
  flip(BEAT, 'glass1', 'dim');
  /* the light dies to nothing */
  introT(2.9 * BEAT, () => fade('black', 0.3 * BEAT));
  /* in the dark, her claws come up */
  introT(3.3 * BEAT, () => {
    show('black');
    frames[at('dark')].style.opacity = 0;
    fade('dark', 0.5 * BEAT);
  });
  /* the lightning swells in, landing on the beat */
  flip(4 * BEAT - 5 * MIRROR_STEP, 'glass10', 'glass14');
  /* lightning: every snake and her glowing eyes, turned on Tamsin */
  introT(4 * BEAT, () => {
    show('grin');
    introGlitch();
    w.animate([{ transform: 'scale(1.24)' }, { transform: 'scale(1.4)' }], { duration: 2 * BEAT, easing: 'cubic-bezier(.25,.6,.4,1)', fill: 'forwards' });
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
/* the title card: the gorgon's sinister grin behind red and black shards, the three words slammed down one per half beat
   like ransom-note cutouts, and a library stamp, LONG OVERDUE, thumped across them on the third beat */
function shotTitle() {
  const d = ms => `animation-delay:${ms}ms`;
  const s = introShot(
    `${ibg('op_mirror4', 'transform-origin:75% 30%;background-size:180% auto;background-position:100% 71%')}<div class="ithalf"></div>` +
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
/* ---------- keeping time with the music ---------- */
/* The big cuts follow the music itself, not a stopwatch: sound.js starts the title track 0.03 s into the file, and the moment it does,
   Mus.t0 records where the song's 0:00 falls on the audio clock. Each cut then waits until that beat is actually coming out of the
   speaker (getOutputTimestamp allows for the delay on phones and Bluetooth headphones) and lands on the next screen frame.
   Replaying the intro restarts the song, so the two always start together. With the music off, the cuts fall back to plain timers. */
{
  let src = Mus.src;
  Object.defineProperty(Mus, 'src', {
    get: () => src,
    set(v) {
      src = v;
      Mus.t0 = v && AC ? AC.currentTime - 0.03 : null;
    }
  });
}
/* where the song is now, as heard (in seconds on the audio clock) */
function heardNow() {
  const a = AC;
  if (a.getOutputTimestamp) {
    const ts = a.getOutputTimestamp();
    if (ts && ts.contextTime > 0) return ts.contextTime + (performance.now() - ts.performanceTime) / 1000;
  }
  return a.currentTime - (a.outputLatency || a.baseLatency || 0);
}
/* run fn on beat b of the intro (beat 0 is the song's second beat, 215 ms + one beat in) */
function introCue(b, fn) {
  const o = introOn;
  if (!o.clock) return introT(INTRO_START + b * BEAT, fn);
  o.cues.push({ t: o.clock + (INTRO_START + b * BEAT) / 1000, fn });
  if (o.cues.length > 1) return;
  let last = heardNow(),
    lastAt = performance.now();
  (function tick() {
    if (introOn !== o) return;
    const now = heardNow() + 0.008,
      at = performance.now();
    /* if the audio clock stops moving (the phone paused the sound), the rest of the cuts go back to plain timers */
    if (now - 0.008 !== last) {
      last = now - 0.008;
      lastAt = at;
    } else if (at - lastAt > 400) {
      o.clock = 0;
      o.cues.splice(0).forEach(c => introT(Math.max(0, (c.t - last) * 1000), c.fn));
      return;
    }
    while (o.cues.length) {
      o.cues.sort((x, y) => x.t - y.t);
      if (o.cues[0].t > now) break;
      o.cues.shift().fn();
      if (introOn !== o) return;
    }
    if (o.cues.length) requestAnimationFrame(tick);
  })();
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
  introOn = { el, timers: [], onDone, cues: [], clock: 0 };
  el.addEventListener('click', dblSkip(el.querySelector('.iskip'), () => endIntro()));
  /* start on the song's first beat: wait for the title track to begin playing (up to 3 seconds, or right away with music off) */
  const me = introOn,
    t0 = Date.now();
  (function wait() {
    if (introOn !== me) return;
    if (Mus.src && Mus.t0 != null) {
      me.clock = Mus.t0;
      introRun();
    } else if (soundMode < 2 || !AC || Date.now() - t0 > 3000) introRun();
    else setTimeout(wait, 15);
  })();
}
/* the short schedule, without the side cast: intro_cast.js replaces it with the full one (see its header for every shot's beat).
   Sloane lands on the bass drop at 12, and the reflection at 30 to 36 is the song's break, with the lights dying to black just before 34 and the lightning on 34. */
function introRun() {
  const at = introCue;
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
