/* The floatation portal: the Chapter One crossing, as a motion comic.
   It follows the book: the Finder finds the door, the team steps into the light, the floor falls away,
   and everyone turns slowly head over heels under the door. The bookstore's sounds grow louder until total silence
   halfway through, then the rain on the other side fades in. Sloane, Beck, and Rafe change mid-spin; Tamsin only
   catches a green shimmer, so the window still shows her for the first time. They land upright in front of a closed
   door, and the player opens it.
   This replaces cutCross from engine.js (the {t:'cross'} step), once its pictures have loaded. Styles are in css/portal.css.
   Double tap to skip, except at the door, where one tap opens it. With Flashes off in Options, there are no white flashes or glitches.
   CONTENTS (search for the dashed headings)
     art
     sound
     shots
     the crossing */

/* ---------- art ---------- */
const PORTAL_ART = [
  'cx_line', 'cx_step', 'cx_fall', 'cx_door1', 'cx_door2', 'cx_door3', 'cx_door4', 'cx_door5',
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
let portalReady = false;
const portalLoad = () => {
  PORTAL_ART.forEach(n => {
    const i = new Image();
    if (n === 'cx_door3') i.onload = () => (portalReady = true);
    i.src = 'art/' + n + '.webp';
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
const pbg = (img, extra = '') => `<div class="ibg" style="background-image:url(art/${img}.webp)${extra ? ';' + extra : ''}"></div>`;

/* ---------- the crossing ---------- */
/* until the new pictures are uploaded, the old crossing from engine.js plays */
const cutCrossOld = cutCross;
portalLoad();
cutCross = function () {
  if (!portalReady) return cutCrossOld();
  musicStop();
  clearBox();
  spotsEl.innerHTML = '';
  panelEl.innerHTML = '';
  portalLoad();
  cut.hidden = false;
  cut.innerHTML = '<div class="px"><div class="xm" id="pxm"></div><div class="pxskip">' + SKIP_LABEL + '</div></div>';
  const root = cut.querySelector('.px'),
    stars = root.querySelector('#pxm'),
    skipTag = root.querySelector('.pxskip'),
    timers = [];
  let done = false,
    waiting = false,
    opening = false,
    oldWorld = null,
    newWorld = null;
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
    f.animate([{ opacity: OPT.flash ? 1 : 0.4 }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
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

  /* 1. the Finder (0 to 2.3s): the needle swings and holds, and the bookstore's sounds start rising */
  const finder = () => {
    shot(pbg('bg_shopnight', 'filter:brightness(.3)') + '<div class="xh" id="pxh"><img src="art/x_hand.webp" alt=""><i class="nd"></i></div>', 'pfinder');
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
    T(480, () => {
      for (let i = 0; i < 14; i++) tone(2400, 0.02, 'square', 0.02, i * 0.09 + Math.random() * 0.03);
    });
    T(1900, () => root.querySelector('#pxh').classList.add('off'));
  };
  /* 2. the line of light (2.3 to 4.5s) */
  const line = () => {
    const s = shot(pbg('cx_line') + '<div class="pglow"></div>');
    push(s.querySelector('.ibg'), 1, 1.1, 2200, 'ease-in');
    s.querySelector('.pglow').animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 2200, fill: 'forwards' });
    tone(880, 1.2, 'sine', 0.03);
    tone(1320, 1.2, 'sine', 0.015, 0.2);
    if (oldWorld) oldWorld.to(0.12, 2.2);
  };
  /* 3. stepping through (4.5 to 6.7s): the camera follows them into the light */
  const step = () => {
    const s = shot(pbg('cx_step', 'transform-origin:56% 40%') + '<div class="pwhite"></div>');
    push(s.querySelector('.ibg'), 1, 1.7, 2200, 'cubic-bezier(.5,0,.8,.4)');
    s.querySelector('.pwhite').animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 2200, fill: 'forwards' });
    hum(true);
    T(600, () => hum('swell'));
    if (oldWorld) oldWorld.to(0.2, 2.2);
  };
  /* 4. the floor falls away (6.7 to 8.5s): the loudest the bookstore gets */
  const fall = () => {
    const s = shot(pbg('cx_fall'));
    flash('#fff', 450);
    s.querySelector('.ibg').animate(
      [{ transform: 'scale(1.14) translateY(-2%)' }, { transform: 'scale(1) translateY(1%)' }],
      { duration: 1800, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }
    );
    shake(6, 380);
    tone(55, 1.4, 'sine', 0.14);
    sfx.thunk();
    if (oldWorld) oldWorld.to(0.3, 1.5);
  };
  /* 5. the slow turn under the door (8.5 to 11.2s); total silence at 10s */
  const tumble = () => {
    const s = shot(
      `<div class="pwrap"><div class="pdoor"><img src="art/cx_s_door.webp" alt=""></div>` +
        PORTAL_FALL.map(([w, x, y, wd]) => `<div class="pspr" style="left:${x}%;top:${y}%;width:${wd}%"><img src="art/cx_s_${w}.webp" alt=""></div>`).join('') +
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
    const s = shot('<div class="pher"><img src="art/cx_s_tamsin.webp" alt=""><div class="pshim"></div></div>', 'ptumble');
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
    const s = shot(pbg('cx_door1'), 'pdoorshot');
    flash('#9fd4ff', 380);
    push(s.querySelector('.ibg'), 1.1, 1, 1500, 'cubic-bezier(.2,.9,.25,1)');
    shake(8, 420);
    sfx.thunk();
    tone(49, 1.6, 'sine', 0.16);
    T(500, organ);
    stars.classList.remove('far');
  };
  const closer = () => {
    const s = shot(pbg('cx_door2'), 'pdoorshot');
    push(s.querySelector('.ibg'), 1.06, 1, 1200);
  };
  /* 9. her hand to the handle: the player opens it */
  const reach = () => {
    const s = shot(pbg('cx_door3') + '<div class="pring"></div><div class="phint">Open the door.</div>', 'pdoorshot');
    push(s.querySelector('.ibg'), 1.04, 1, 900);
    /* put the ring on the handle wherever the picture is cropped */
    const r = s.getBoundingClientRect(),
      sc = Math.max(r.width / 788, r.height / 1400),
      ring = s.querySelector('.pring');
    ring.style.left = (r.width - 788 * sc) / 2 + 0.92 * 788 * sc + 'px';
    ring.style.top = (r.height - 1400 * sc) / 2 + 0.43 * 1400 * sc + 'px';
    waiting = true;
    skipTag.style.opacity = 0;
    if (skipping) T(300, open);
  };
  /* 10. the door opens onto the other side */
  const open = () => {
    if (opening) return;
    opening = true;
    waiting = false;
    const s = shot(pbg('cx_door4'), 'pdoorshot');
    sfx.thunk();
    push(s.querySelector('.ibg'), 1, 1.03, 600);
    T(600, () => {
      const o = shot(pbg('cx_door5', 'transform-origin:80% 45%') + '<div class="pwhite pblue"></div>', 'pdoorshot');
      push(o.querySelector('.ibg'), 1, 1.35, 1300, 'cubic-bezier(.5,0,.8,.4)');
      o.querySelector('.pblue').animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: 1300, fill: 'forwards' });
      tone(880, 1.4, 'sine', 0.03);
      tone(1320, 1.4, 'sine', 0.015, 0.15);
      if (newWorld) newWorld.to(0.5, 1.2);
    });
    T(2000, end);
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
    next();
  };

  finder();
  T(2300, line);
  T(4500, step);
  T(6700, fall);
  T(8500, tumble);
  PORTAL_CHANGE.forEach((c, k) => T(11200 + k * 800, () => change(c, k)));
  T(13600, her);
  T(14800, land);
  T(16300, closer);
  T(17500, reach);
  setTimeout(() => {
    if (done) return;
    const skipTap = dblSkip(skipTag, end);
    root.addEventListener('click', () => {
      if (opening) return;
      if (waiting) open();
      else skipTap();
    });
    if (skipping) end();
  }, 700);
  return 'wait';
};
