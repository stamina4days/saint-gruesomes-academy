/* The floatation portal: the Chapter One crossing, as a motion comic.
   It follows the book: the Finder finds the door, the team steps into the light, the floor falls away,
   and everyone turns slowly head over heels under the door. The bookstore's sounds grow louder until total silence
   halfway through, then the rain on the other side fades in. Sloane, Beck, and Rafe change mid-spin; Tamsin only
   catches a green shimmer, so the window still shows her for the first time. They land upright in front of a closed
   door, and the player opens it.
   This is the {t:'cross'} step (cutCross). Styles are in css/portal.css.
   Where two pictures show the same place, the camera carries straight on from one to the next and the new picture dissolves in
   (PORTAL_MATCH), so the crossing plays as one continuous shot: the closet door opens, the floor cracks and drops, and on the far side
   one steady push runs from the landing up to her hand on the door.
   Opening the door is always the player's tap: skipping (a double tap, or SKIP) jumps straight to her hand on the door, never past it.
   Chapter Two's pictures and music load behind the crossing (loadChapterTwo in preload.js), and the door only becomes tappable
   once they're in, so nothing is announced and Chapter Two has no wait. The very first time it plays on a device it can't be skipped at all. Flashes and the light are kept soft; with Flashes off in Options, there are no glitches.
   CONTENTS (search for the dashed headings)
     art
     sound
     shots
     the crossing
     the trip home */

/* ---------- art ---------- */
const PORTAL_ART = [
  'cx_line', 'cx_step', 'cx_fall0', 'cx_fall', 'cx_door1', 'cx_door2', 'cx_door3', 'cx_door4', 'cx_door5',
  'cx_s_door', 'cx_s_tamsin', 'cx_s_beck', 'cx_s_sloane', 'cx_s_rafe', 'x_hand', 'x_needle', 'bg_shopnight'
];
/* the four falling, placed like Prince's tumble picture: sprite, left %, top %, width %, starting angle, drift */
const PORTAL_FALL = [
  ['tamsin', 13, 33, 32, -10, [4, -6]],
  ['sloane', 54, 44, 37, 6, [-5, -3]],
  ['beck', 10, 58, 31, -16, [6, 4]],
  ['rafe', 55, 64, 29, 8, [-4, 7]]
];
/* who changes mid-spin, in order (the 1 marks the wider pictures, as in the intro) */
const PORTAL_CHANGE = [
  ['sloane', 1],
  ['beck'],
  ['rafe', 1]
];
/* how pictures that show the same place line up, so the camera can carry straight on from one to the next:
   [k, x, y] means the next picture's pixel u sits at (x, y) + k * u in the one before it (measured from the art; all are 788 by 1400) */
const PORTAL_MATCH = {
  'line>step': [0.9588, 3.4, -2.5],
  'door1>door2': [0.8254, 76.8, 122.7],
  'door2>door3': [0.8574, 56, 17.5],
  'door3>door4': [0.7869, 14.3, 107.7]
};
const portalLoad = () => {
  PORTAL_ART.forEach(n => {
    const i = new Image();
    i.src = artPath(n);
  });
};

/* ---------- sound ---------- */
/* a bed of looping noise and hum that can rise, fall, and cut to nothing */
function portalBed(parts) {
  const a = ac();
  if (!a || !soundOn) return null;
  const g = a.createGain();
  g.gain.value = 0.0001;
  g.connect(sfxOut());
  const src = parts.map(([kind, f, v, type]) => {
    const pg = a.createGain();
    pg.gain.value = v;
    pg.connect(g);
    if (kind === 'hum') {
      const o = a.createOscillator();
      o.frequency.value = f;
      o.connect(pg);
      o.start();
      return o;
    }
    const s = a.createBufferSource();
    s.buffer = noiseBuf(a);
    s.loop = true;
    const fl = a.createBiquadFilter();
    fl.type = type || 'lowpass';
    fl.frequency.value = f;
    s.connect(fl).connect(pg);
    s.start();
    return s;
  });
  return {
    to(v, sec) {
      try {
        g.gain.cancelScheduledValues(a.currentTime);
        g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), a.currentTime);
        g.gain.linearRampToValueAtTime(v, a.currentTime + sec);
      } catch (e) {}
    },
    stop() {
      try {
        g.gain.cancelScheduledValues(a.currentTime);
        g.gain.setValueAtTime(0, a.currentTime);
        src.forEach(s => s.stop(a.currentTime + 0.05));
      } catch (e) {}
    }
  };
}

/* ---------- shots ---------- */
const pbg = (img, extra = '') => `<div class="ibg" style="background-image:url(${artPath(img)})${extra ? ';' + extra : ''}"></div>`;

/* ---------- the crossing ---------- */
/* set once the first crossing has played on this device (after that it can be skipped) */
const CROSSED_KEY = 'sg_crossed';
portalLoad();
function cutCross() {
  musicStop();
  clearBox();
  spotsEl.innerHTML = '';
  panelEl.innerHTML = '';
  portalLoad();
  /* the first crossing on this device plays all the way through; every crossing loads Chapter Two behind it */
  let first = false;
  try {
    first = !localStorage.getItem(CROSSED_KEY);
  } catch (e) {}
  const ch2 = typeof loadChapterTwo === 'function' ? loadChapterTwo() : Promise.resolve();
  cut.hidden = false;
  cut.innerHTML = '<div class="px"><div class="xm" id="pxm"></div><div class="pxskip">' + SKIP_LABEL + '</div></div>';
  const root = cut.querySelector('.px'),
    stars = root.querySelector('#pxm'),
    skipTag = root.querySelector('.pxskip'),
    timers = [];
  if (first) skipTag.style.display = 'none';
  let done = false,
    waiting = false,
    opening = false,
    reached = false,
    reachTo = 1,
    oldWorld = null,
    newWorld = null;
  const T = (ms, f) =>
    timers.push(
      setTimeout(() => {
        if (!done) f();
      }, ms)
    );
  /* a new shot replaces the old one; with fade (ms), it dissolves in over the old one, which keeps moving underneath until it's covered */
  const shot = (html, cls = '', fade = 0) => {
    const s = document.createElement('div');
    s.className = 'pshot ' + cls;
    s.innerHTML = html;
    const old = [...root.querySelectorAll('.pshot')];
    if (fade) {
      s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fade, easing: 'linear', fill: 'forwards' });
      setTimeout(() => old.forEach(o => o.remove()), fade + 30);
    } else old.forEach(o => o.remove());
    root.insertBefore(s, skipTag);
    return s;
  };
  /* where to point the camera so a picture ends exactly on the framing the next picture starts with (see PORTAL_MATCH) */
  const match = (key, nextScale = 1, nextOrigin = [0.5, 0.5]) => {
    const [k, tx, ty] = PORTAL_MATCH[key],
      W = root.clientWidth,
      H = root.clientHeight,
      fit = () => {
        const z = Math.max(W / 788, H / 1400);
        return { z, d: [(W - 788 * z) / 2, (H - 1400 * z) / 2] };
      },
      a = fit(),
      b = fit(),
      sc = (nextScale * b.z) / (a.z * k),
      t = [tx, ty],
      o = [0, 1].map(i => {
        const O2 = nextOrigin[i] * (i ? H : W);
        return (O2 * (1 - nextScale) + nextScale * b.d[i] - sc * (a.d[i] + a.z * t[i])) / (1 - sc);
      });
    return { sc, origin: `${o[0]}px ${o[1]}px` };
  };
  const glitch = () => {
    if (!OPT.flash) return;
    root.classList.remove('pglitch');
    void root.offsetWidth;
    root.classList.add('pglitch');
  };
  const flash = (color, ms) => {
    const f = document.createElement('div');
    f.className = 'pflash';
    f.style.background = color;
    root.appendChild(f);
    f.animate([{ opacity: OPT.flash ? 0.3 : 0.15 }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => f.remove(), ms + 60);
  };
  const shake = (px, ms) => {
    if (!OPT.shake) return;
    root.animate(
      [0, 1, 2, 3, 4, 5].map(k => ({ transform: k === 5 ? 'none' : `translate(${(k % 2 ? -1 : 1) * px}px, ${(k % 3 - 1) * px}px)` })),
      { duration: ms }
    );
  };
  const push = (el, from, to, ms, easing = 'ease-out') =>
    el.animate([{ transform: `scale(${from})` }, { transform: `scale(${to})` }], { duration: ms, easing, fill: 'forwards' });
  /* the floor starts to give: the carpet splits and the light under it brightens */
  const crack = img => {
    const s = shot(pbg(img) + '<div class="pcrack"></div>');
    s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }], { duration: 700, easing: 'ease-in', fill: 'forwards' });
    s.querySelector('.pcrack').animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 700, easing: 'ease-in', fill: 'forwards' });
    noise(180, 0.12, 2500, 'bandpass');
    shake(3, 300);
  };

  /* 1. the Finder (0 to 2.3s): the needle swings and holds, and the bookstore's sounds start rising */
  const finder = () => {
    shot(pbg('bg_shopnight', 'filter:brightness(.3);background-position:60% 50%') + '<div class="xh" id="pxh"><img src="art/cutscenes/portal/x_hand.webp" alt=""><i class="nd"></i></div>', 'pfinder');
    stars.classList.add('on');
    oldWorld = portalBed([
      ['noise', 450, 0.6],
      ['noise', 160, 0.5],
      ['noise', 2400, 0.07, 'bandpass'],
      ['hum', 60, 0.2]
    ]);
    if (oldWorld) oldWorld.to(0.05, 0.6);
    T(60, () => {
      root.querySelector('#pxh').classList.add('on');
      sfx.slam();
    });
    T(480, () => sfx.finder());
    T(1900, () => root.querySelector('#pxh').classList.add('off'));
  };
  /* 2. the line of light (2.3 to 4.5s) */
  const line = () => {
    const m = match('line>step', 1, [0.56, 0.4]),
      s = shot(pbg('cx_line', `transform-origin:${m.origin}`) + '<div class="pglow"></div>');
    push(s.querySelector('.ibg'), 1, m.sc, 2200, 'ease-in');
    s.querySelector('.pglow').animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 2200, fill: 'forwards' });
    tone(880, 1.2, 'sine', 0.03);
    tone(1320, 1.2, 'sine', 0.015, 0.2);
    if (oldWorld) oldWorld.to(0.12, 2.2);
  };
  /* 3. stepping through (4.5 to 6.7s): the camera follows them into the light */
  const step = () => {
    const s = shot(pbg('cx_step', 'transform-origin:56% 40%') + '<div class="pwhite"></div>', '', 260);
    push(s.querySelector('.ibg'), 1, 1.7, 2200, 'cubic-bezier(.35,.3,.8,.4)');
    s.querySelector('.pwhite').animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 0.35 }], { duration: 2200, fill: 'forwards' });
    hum(true);
    T(600, () => hum('swell'));
    if (oldWorld) oldWorld.to(0.2, 2.2);
  };
  /* 4. the floor gives (6.7s), then falls away (7.4 to 8.5s): the loudest the bookstore gets */
  const fall = () => {
    const s = shot(pbg('cx_fall'), '', 160);
    flash('#fff', 450);
    /* it starts on the cracked floor's last framing (the two pictures line up), then drops away */
    s.querySelector('.ibg').animate(
      [{ transform: 'scale(1.06)' }, { transform: 'scale(1) translateY(1%)' }],
      { duration: 1800, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }
    );
    shake(6, 380);
    tone(55, 1.4, 'sine', 0.14);
    sfx.floorDrop();
    if (oldWorld) oldWorld.to(0.3, 1.5);
  };
  /* 5. the slow turn under the door (8.5 to 11.2s); total silence at 10s */
  const tumble = () => {
    const s = shot(
      `<div class="pwrap"><div class="pdoor"><img src="art/cutscenes/portal/cx_s_door.webp" alt=""></div>` +
        PORTAL_FALL.map(([w, x, y, wd]) => `<div class="pspr" style="left:${x}%;top:${y}%;width:${wd}%"><img src="${artPath(`cx_s_${w}`)}" alt=""></div>`).join('') +
        '</div>',
      'ptumble'
    );
    stars.classList.remove('on');
    stars.classList.add('far');
    const door = s.querySelector('.pdoor');
    door.animate(
      [{ transform: 'translateY(0) scale(1)', filter: 'brightness(1.1)' }, { transform: 'translateY(-18%) scale(.55)', filter: 'brightness(.55)' }],
      { duration: 6000, easing: 'ease-in', fill: 'forwards' }
    );
    s.querySelectorAll('.pspr').forEach((el, k) => {
      const [, , , , a0, [dx, dy]] = PORTAL_FALL[k];
      el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}%, ${dy}%)` }], { duration: 6000, easing: 'ease-in-out', fill: 'forwards' });
      el.querySelector('img').animate(
        [{ transform: `rotate(${a0}deg)` }, { transform: `rotate(${a0 + 360}deg)` }],
        { duration: 7000 + k * 400, easing: 'linear', fill: 'forwards' }
      );
    });
    push(s.querySelector('.pwrap'), 1.06, 1, 2700);
    /* halfway: everything stops making sound at once */
    T(1500, () => {
      if (oldWorld) oldWorld.stop();
      oldWorld = null;
      hum(false);
    });
  };
  /* 6. the change (11.2 to 13.6s): Sloane, Beck, and Rafe, upside down mid-spin, wiped from human to monster.
        The rain on the other side fades in under them. */
  const change = ([w, wide], k) => {
    const fit = wide ? 'background-size:118% auto;background-color:#000' : '';
    const s = shot(`<div class="pflip">${pbg('op_' + w + '_h', fit)}${pbg('op_' + w + '_m', fit)}<div class="iband pband"></div></div>`, 'pchange');
    const fl = s.querySelector('.pflip'),
      [, m] = fl.querySelectorAll('.ibg'),
      band = fl.querySelector('.pband'),
      dir = k % 2 ? -1 : 1;
    fl.animate([{ transform: `rotate(${180 - 18 * dir}deg) scale(1.12)` }, { transform: `rotate(${180 + 10 * dir}deg) scale(1)` }], {
      duration: 800,
      easing: 'ease-out',
      fill: 'forwards'
    });
    const st = [
      [135, 115, 0],
      [135, 115, 0.22],
      [34, 10, 0.55],
      [34, 10, 1]
    ];
    m.animate(st.map(([a, b, o]) => ({ clipPath: icut(a, b), offset: o })), { duration: 800, fill: 'forwards', easing: 'ease-out' });
    band.animate(st.map(([a, b, o]) => ({ clipPath: iband(a, b), offset: o })), { duration: 800, fill: 'forwards', easing: 'ease-out' });
    noise(260, 0.1, 900, 'bandpass');
    T(440, glitch);
    if (k === 0) {
      newWorld = portalBed([
        ['noise', 4000, 0.07, 'highpass'],
        ['noise', 700, 0.04]
      ]);
      if (newWorld) newWorld.to(1, 3.5);
    }
  };
  /* 7. Tamsin (13.6 to 14.8s): only a green shimmer runs over her, so the window still shows her for the first time */
  const her = () => {
    const s = shot('<div class="pher"><img src="art/cutscenes/portal/cx_s_tamsin.webp" alt=""><div class="pshim"></div></div>', 'ptumble');
    s.querySelector('.pher').animate([{ transform: 'rotate(-30deg) scale(1)' }, { transform: 'rotate(15deg) scale(1.08)' }], {
      duration: 1200,
      easing: 'linear',
      fill: 'forwards'
    });
    s.querySelector('.pshim').animate([{ backgroundPosition: '0% 120%' }, { backgroundPosition: '0% -20%' }], { duration: 1000, easing: 'ease-in-out', fill: 'forwards' });
    tone(1760, 0.5, 'sine', 0.012);
    tone(2640, 0.4, 'sine', 0.008, 0.12);
  };
  /* 8. landing (14.8s): upright in front of the closed door, stone underfoot */
  const land = () => {
    const m = match('door1>door2'),
      s = shot(pbg('cx_door1', `transform-origin:${m.origin}`), 'pdoorshot');
    flash('#9fd4ff', 380);
    /* the landing jolt, then one steady push toward the door that the next two pictures carry on */
    s.querySelector('.ibg').animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)', offset: 0.22 }, { transform: `scale(${m.sc})` }], {
      duration: 1500,
      easing: 'ease-in-out',
      fill: 'forwards'
    });
    shake(8, 420);
    sfx.land();
    tone(49, 1.6, 'sine', 0.16);
    T(500, organ);
    stars.classList.remove('far');
  };
  const closer = () => {
    const m = match('door2>door3'),
      s = shot(pbg('cx_door2', `transform-origin:${m.origin}`), 'pdoorshot', 220);
    push(s.querySelector('.ibg'), 1, m.sc, 1200, 'linear');
  };
  /* 9. her hand to the handle: the player opens it */
  const reach = () => {
    reached = true;
    const m = match('door3>door4', 1, [0.8, 0.45]),
      s = shot(pbg('cx_door3', `transform-origin:${m.origin}`), 'pdoorshot', 220);
    reachTo = m.sc;
    skipTag.style.opacity = 0;
    /* the ring and the prompt only come up (and the door only opens) once Chapter Two has loaded, or after 20 seconds at most */
    let shown = false;
    const ready = () => {
      if (shown || done) return;
      shown = true;
      s.insertAdjacentHTML('beforeend', '<div class="pring"></div><div class="phint">Open the door.</div>');
      /* put the ring on the handle wherever the picture is cropped */
      const r = s.getBoundingClientRect(),
        sc = Math.max(r.width / 788, r.height / 1400),
        ring = s.querySelector('.pring');
      ring.style.left = (r.width - 788 * sc) / 2 + 0.92 * 788 * sc + 'px';
      ring.style.top = (r.height - 1400 * sc) / 2 + 0.43 * 1400 * sc + 'px';
      waiting = true;
    };
    ch2.then(() => setTimeout(ready, 250));
    T(20000, ready);
  };
  /* skipping jumps to her hand on the door; the rest of the way in stays the player's to open */
  const skipToDoor = () => {
    if (reached || opening || done) return;
    timers.splice(0).forEach(clearTimeout);
    if (oldWorld) oldWorld.stop();
    oldWorld = null;
    hum(false);
    stars.classList.remove('on', 'far');
    if (!newWorld) {
      newWorld = portalBed([
        ['noise', 4000, 0.07, 'highpass'],
        ['noise', 700, 0.04]
      ]);
      if (newWorld) newWorld.to(1, 1.5);
    }
    reach();
  };
  /* 10. the door opens onto the other side */
  const open = () => {
    if (opening) return;
    opening = true;
    waiting = false;
    /* the camera snaps in on her hand, landing on the grab picture's framing */
    const cur = root.querySelector('.pdoorshot .ibg');
    if (cur) push(cur, 1, reachTo, 170, 'ease-in');
    root.querySelectorAll('.pring, .phint').forEach(e => e.remove());
    T(170, () => {
      const s = shot(pbg('cx_door4', 'transform-origin:80% 45%'), 'pdoorshot', 90);
      sfx.doorCreak();
      push(s.querySelector('.ibg'), 1, 1.03, 600, 'linear');
    });
    T(770, () => {
      /* the same framing as the grab, so the door swings open without a jump */
      const o = shot(pbg('cx_door5', 'transform-origin:80% 45%') + '<div class="pwhite pblue"></div>', 'pdoorshot', 140);
      push(o.querySelector('.ibg'), 1.03, 1.35, 1300, 'cubic-bezier(.4,.1,.8,.4)');
      o.querySelector('.pblue').animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 0.45 }], { duration: 1300, fill: 'forwards' });
      tone(880, 1.4, 'sine', 0.03);
      tone(1320, 1.4, 'sine', 0.015, 0.15);
      if (newWorld) newWorld.to(0.5, 1.2);
    });
    T(2170, end);
  };
  const end = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    if (oldWorld) oldWorld.stop();
    if (newWorld) newWorld.stop();
    hum(false);
    cut.hidden = true;
    cut.innerHTML = '';
    try {
      localStorage.setItem(CROSSED_KEY, '1');
    } catch (e) {}
    next();
  };

  finder();
  T(2300, line);
  T(4500, step);
  T(6700, () => crack('cx_fall0'));
  T(7400, fall);
  T(8500, tumble);
  PORTAL_CHANGE.forEach((c, k) => T(11200 + k * 800, () => change(c, k)));
  T(13600, her);
  T(14800, land);
  T(16300, closer);
  T(17500, reach);
  setTimeout(() => {
    if (done) return;
    const skipTap = dblSkip(skipTag, skipToDoor);
    root.addEventListener('click', () => {
      if (opening) return;
      if (waiting) open();
      else if (!first && !reached) skipTap();
    });
    if (skipping && !first) skipToDoor();
  }, 700);
  return 'wait';
}

/* ---------- the trip home ---------- */
/* Going home they fall again, not in reverse: the team walks to the school door at dawn, Sloane's Finder finds it, the player opens it,
   and they step into the light and fall head over heels under the arched door. The school's rain grows until
   total silence, then the bookstore's hum fades back in while each of them changes back, right side up.
   They land in front of the closet door in Long Overdue Books as the light under it goes out.
   The first trip home plays in full; later ones play a short cut (about 7 seconds, no door to open).
   It plays at every trip home in Chapter Two. */
const HOME_ART = ['rt_walk', 'rt_walk2', 'rt_finder', 'rt_grab', 'rt_open', 'rt_light', 'rt_fall0', 'rt_fall', 'rt_s_door', 'rt_s_sloane', 'rt_s_tamsin', 'rt_s_beck', 'rt_s_rafe', 'cx_line'];
const HOME_FALL = [
  ['sloane', 52, 36, 44, 4, [-5, 4]],
  ['tamsin', 6, 40, 34, -8, [5, 3]],
  ['beck', 10, 62, 33, 12, [4, -4]],
  ['rafe', 58, 60, 29, -6, [-4, 5]]
];
const HOME_CHANGE = [['sloane', 1], ['beck'], ['rafe', 1], ['tamsin']];
HOME_ART.forEach(n => {
  const i = new Image();
  i.src = artPath(n);
});
function portalHome() {
  const full = !S.flags.homeOnce;
  S.flags.homeOnce = true;
  musicStop();
  clearBox();
  spotsEl.innerHTML = '';
  panelEl.innerHTML = '';
  cut.hidden = false;
  cut.innerHTML = '<div class="px"><div class="xm" id="pxm"></div><div class="pxskip">' + SKIP_LABEL + '</div></div>';
  const root = cut.querySelector('.px'),
    stars = root.querySelector('#pxm'),
    skipTag = root.querySelector('.pxskip'),
    timers = [];
  let done = false,
    waiting = false,
    opened = false,
    school = null,
    mall = null;
  const T = (ms, f) =>
    timers.push(
      setTimeout(() => {
        if (!done) f();
      }, ms)
    );
  const shot = (html, cls = '') => {
    const s = document.createElement('div');
    s.className = 'pshot ' + cls;
    s.innerHTML = html;
    root.querySelectorAll('.pshot').forEach(o => o.remove());
    root.insertBefore(s, skipTag);
    return s;
  };
  const glitch = () => {
    if (!OPT.flash) return;
    root.classList.remove('pglitch');
    void root.offsetWidth;
    root.classList.add('pglitch');
  };
  const flash = (color, ms) => {
    const f = document.createElement('div');
    f.className = 'pflash';
    f.style.background = color;
    root.appendChild(f);
    f.animate([{ opacity: OPT.flash ? 0.3 : 0.15 }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => f.remove(), ms + 60);
  };
  const shake = (px, ms) => {
    if (!OPT.shake) return;
    root.animate(
      [0, 1, 2, 3, 4, 5].map(k => ({ transform: k === 5 ? 'none' : `translate(${(k % 2 ? -1 : 1) * px}px, ${(k % 3 - 1) * px}px)` })),
      { duration: ms }
    );
  };
  const push = (el, from, to, ms, easing = 'ease-out') =>
    el.animate([{ transform: `scale(${from})` }, { transform: `scale(${to})` }], { duration: ms, easing, fill: 'forwards' });
  /* the floor starts to give: the carpet splits and the light under it brightens */
  const crack = img => {
    const s = shot(pbg(img) + '<div class="pcrack"></div>');
    s.querySelector('.ibg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }], { duration: 700, easing: 'ease-in', fill: 'forwards' });
    s.querySelector('.pcrack').animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 700, easing: 'ease-in', fill: 'forwards' });
    noise(180, 0.12, 2500, 'bandpass');
    shake(3, 300);
  };
  const sp = full ? 1 : 0.6;

  /* the school's sounds: rain on the windows and a low hum, rising until the silence */
  school = portalBed([
    ['noise', 4000, 0.08, 'highpass'],
    ['noise', 700, 0.05],
    ['hum', 55, 0.15]
  ]);
  if (school) school.to(0.6, 0.8);

  /* 1. down the hall to the door */
  const walk = () => {
    const s = shot(pbg('rt_walk', 'transform-origin:50% 40%'));
    push(s.querySelector('.ibg'), 1, 1.12, 2300, 'ease-in-out');
  };
  const walk2 = () => {
    const s = shot(pbg('rt_walk2', 'transform-origin:50% 40%'));
    push(s.querySelector('.ibg'), 1.02, 1.12, 1700 * sp, 'ease-in-out');
  };
  /* the Finder in Sloane's feathered hand: the needle has found the door */
  const finder = () => {
    const s = shot(pbg('rt_finder') + '<div class="pfglow"></div>');
    push(s.querySelector('.ibg'), 1.08, 1, 1600);
    s.querySelector('.pfglow').animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 1600, fill: 'forwards' });
    stars.classList.add('on');
    sfx.slam();
    T(300, () => sfx.finder());
  };
  /* 2. her hand on the handle: the player opens it */
  const grab = () => {
    stars.classList.remove('on');
    const s = shot(pbg('rt_grab') + '<div class="pring"></div><div class="phint">Open the door.</div>');
    push(s.querySelector('.ibg'), 1.05, 1, 900);
    const r = s.getBoundingClientRect(),
      sc = Math.max(r.width / 788, r.height / 1400),
      ring = s.querySelector('.pring');
    ring.style.left = (r.width - 788 * sc) / 2 + 0.14 * 788 * sc + 'px';
    ring.style.top = (r.height - 1400 * sc) / 2 + 0.44 * 1400 * sc + 'px';
    waiting = true;
    skipTag.style.opacity = 0;
    if (skipping) T(300, open);
  };
  /* 3. the door opens onto the light, and they step in */
  const open = () => {
    if (opened) return;
    opened = true;
    waiting = false;
    skipTag.style.opacity = '';
    const s = shot(pbg('rt_open') + '<div class="pglow pglow-l"></div>');
    sfx.doorCreak();
    push(s.querySelector('.ibg'), 1, 1.04, 700);
    s.querySelector('.pglow').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'forwards' });
    tone(880, 1.2, 'sine', 0.03);
    T(700, light);
    T(2300, () => crack('rt_fall0'));
    T(3000, fall);
    T(4100, tumble);
  };
  const light = () => {
    const s = shot(pbg('rt_light', 'transform-origin:45% 55%') + '<div class="pwhite"></div>');
    push(s.querySelector('.ibg'), 1, 1.6, 1600 * sp, 'cubic-bezier(.5,0,.8,.4)');
    s.querySelector('.pwhite').animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 0.35 }], { duration: 1600 * sp, fill: 'forwards' });
    hum(true);
    T(400, () => hum('swell'));
    if (school) school.to(1, 1.6 * sp);
  };
  /* 4. the hall carpet tears away under her school shoes */
  const fall = () => {
    const s = shot(pbg('rt_fall'));
    flash('#fff', 450);
    s.querySelector('.ibg').animate(
      [{ transform: 'scale(1.14) translateY(-2%)' }, { transform: 'scale(1) translateY(1%)' }],
      { duration: 1800, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }
    );
    shake(6, 380);
    tone(55, 1.4, 'sine', 0.14);
    sfx.floorDrop();
    if (school) school.to(1.3, 1.5);
  };
  /* 5. falling again, head over heels under the arched door; total silence partway down */
  const tumble = () => {
    const d = full ? 3600 : 2200;
    const s = shot(
      `<div class="pwrap"><div class="pdoor pdoor-r"><img src="art/cutscenes/portal/rt_s_door.webp" alt=""></div>` +
        HOME_FALL.map(([w, x, y, wd]) => `<div class="pspr" style="left:${x}%;top:${y}%;width:${wd}%"><img src="${artPath(`rt_s_${w}`)}" alt=""></div>`).join('') +
        '</div>',
      'ptumble'
    );
    if (!full) flash('#fff', 350);
    stars.classList.add('far');
    s.querySelector('.pdoor').animate(
      [{ transform: 'translateY(0) scale(1)', filter: 'brightness(1.1)' }, { transform: 'translateY(-20%) scale(.5)', filter: 'brightness(.5)' }],
      { duration: d + 1500, easing: 'ease-in', fill: 'forwards' }
    );
    s.querySelectorAll('.pspr').forEach((el, k) => {
      const [, , , , a0, [dx, dy]] = HOME_FALL[k];
      el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}%, ${dy}%)` }], { duration: d + 1500, easing: 'ease-in-out', fill: 'forwards' });
      el.querySelector('img').animate([{ transform: `rotate(${a0}deg)` }, { transform: `rotate(${a0 + (full ? 240 : 150)}deg)` }], {
        duration: d + 1500,
        easing: 'linear',
        fill: 'forwards'
      });
    });
    push(s.querySelector('.pwrap'), 1.06, 1, d);
    T(full ? 1400 : 800, () => {
      if (school) school.stop();
      school = null;
      hum(false);
    });
    HOME_CHANGE.forEach((c, k) => T(d + k * (full ? 700 : 450), () => change(c, k)));
    T(d + HOME_CHANGE.length * (full ? 700 : 450), land);
  };
  /* 6. each of them changes back, right side up: the slash wipes from monster to human */
  const change = ([w, wide], k) => {
    const ms = full ? 700 : 450;
    const fit = wide ? 'background-size:118% auto;background-color:#000' : '';
    const s = shot(`<div class="pflip">${pbg('op_' + w + '_m', fit)}${pbg('op_' + w + '_h', fit)}<div class="iband pband"></div></div>`, 'pchange');
    const fl = s.querySelector('.pflip'),
      [, h] = fl.querySelectorAll('.ibg'),
      band = fl.querySelector('.pband'),
      dir = k % 2 ? -1 : 1;
    fl.animate([{ transform: `rotate(${-12 * dir}deg) scale(1.12)` }, { transform: `rotate(${6 * dir}deg) scale(1)` }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
    const st = [
      [135, 115, 0],
      [135, 115, 0.2],
      [34, 10, 0.55],
      [34, 10, 1]
    ];
    h.animate(st.map(([a, b, o]) => ({ clipPath: icut(a, b), offset: o })), { duration: ms, fill: 'forwards', easing: 'ease-out' });
    band.animate(st.map(([a, b, o]) => ({ clipPath: iband(a, b), offset: o })), { duration: ms, fill: 'forwards', easing: 'ease-out' });
    noise(220, 0.1, 900, 'bandpass');
    T(ms * 0.55, glitch);
    if (k === 0) {
      mall = portalBed([
        ['noise', 450, 0.6],
        ['noise', 160, 0.5],
        ['hum', 60, 0.2]
      ]);
      if (mall) mall.to(0.12, 2.5);
    }
  };
  /* 7. back in Long Overdue Books: they land in front of the closet door, and the light under it goes out */
  const land = () => {
    const s = shot(pbg('cx_line') + '<div class="pglow"></div>');
    flash('#9fd4ff', 380);
    shake(8, 420);
    sfx.land();
    tone(49, 1.4, 'sine', 0.14);
    push(s.querySelector('.ibg'), 1.1, 1, 1500, 'cubic-bezier(.2,.9,.25,1)');
    s.querySelector('.pglow').animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1800, fill: 'forwards' });
    s.querySelector('.ibg').animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1)', offset: 0.5 }, { filter: 'brightness(.6)' }], { duration: 1800, fill: 'forwards' });
    stars.classList.remove('far');
    T(2100, end);
  };
  const end = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    if (school) school.stop();
    if (mall) mall.stop();
    hum(false);
    cut.hidden = true;
    cut.innerHTML = '';
    next();
  };

  if (full) {
    walk();
    T(2300, walk2);
    T(4000, finder);
    T(5600, grab);
  } else {
    walk2();
    T(1000, () => {
      opened = true;
      light();
    });
    T(2000, tumble);
  }
  setTimeout(() => {
    if (done) return;
    const skipTap = dblSkip(skipTag, end);
    root.addEventListener('click', () => {
      if (waiting) open();
      else skipTap();
    });
    if (skipping) end();
  }, 700);
  return 'wait';
}
/* it plays whenever the team turns back into themselves ({t:'monster',on:false} while they're still monsters) */
{
  const _exec = exec;
  exec = function (op, frame) {
    if (op.t === 'monster' && op.on === false && S.flags.monster) {
      _exec(op, frame);
      return portalHome();
    }
    return _exec(op, frame);
  };
}
