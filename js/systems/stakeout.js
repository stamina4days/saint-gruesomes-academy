/* The stakeout mini-game (Chapter Two, Wednesday at closing): Mr. Pruitt walks the lower level with his flashlight,
   and the player taps DUCK as the beam comes toward their hiding spot. Duck in time and the beam passes over you.
   Duck too early, or not at all, and he spots something: he calls out, the team waits him out, and the game goes on
   (nobody is caught, but a playthrough with no misses earns a Sneak stamp).
   Script steps it adds:
     {t:'duck', at:'Behind the escalator', x:60, y:62, ms:2600}   one round; x and y say where the hiding spot is in the
       lower-level background (0 to 100). The background slides so that spot is on screen, and the label sits on it.
     {t:'dim'}                                            darkens the current background until the next background change
   CONTENTS (search for the dashed headings)
     styles
     one round
     the script steps */
/* ---------- styles ---------- */
{
  const st = document.createElement('style');
  st.textContent = `
  #cut.duck{cursor:default}
  #cut.duck .cutbg{filter:brightness(.32) saturate(.7)}
  .dk-spot{position:absolute;bottom:34%;transform:translateX(-50%);z-index:3;padding:6px 10px;background:#000;color:#fff;font:800 14px/1 'Barlow Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase;box-shadow:4px 4px 0 var(--red,#e0182d);transition:transform .15s,opacity .15s}
  .dk-spot.down{transform:translateX(-50%) translateY(14px) scale(.92);opacity:.55}
  .dk-beam{position:absolute;top:0;bottom:0;width:46%;z-index:2;pointer-events:none;background:radial-gradient(ellipse 50% 60% at 50% 62%,rgba(255,244,200,.62),rgba(255,236,170,.22) 45%,rgba(255,230,160,0) 70%);mix-blend-mode:screen}
  .dk-btn{position:absolute;left:50%;bottom:9%;transform:translateX(-50%);z-index:4;min-width:180px;padding:16px 28px;border:0;background:var(--red,#e0182d);color:#fff;font:400 30px/1 Anton,sans-serif;letter-spacing:.08em;box-shadow:5px 5px 0 #000;cursor:pointer}
  .dk-btn:disabled{opacity:.5}
  .dk-say{position:absolute;left:50%;top:22%;transform:translateX(-50%) rotate(-3deg);z-index:4;padding:8px 14px;background:#fff;color:#000;font:400 34px/1 Anton,sans-serif;letter-spacing:.06em;box-shadow:5px 5px 0 #000}
  .dk-hint{position:absolute;left:0;right:0;top:8%;z-index:4;text-align:center;color:#fff;font:800 15px/1.2 'Barlow Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase;text-shadow:2px 2px 0 #000}
  html.noflash .dk-say{animation:none}
  `;
  document.head.appendChild(st);
}
/* ---------- one round ---------- */
/* the beam crosses the screen once; ducking counts when the beam is close but hasn't reached the spot yet */
const DUCK_EARLY = 34,
  DUCK_LATE = 6;
function duckRound(op) {
  setSkip(false);
  clearBox();
  const ix = op.x == null ? 60 : op.x,
    iy = op.y == null ? 60 : op.y,
    ms = op.ms || 2600;
  cut.hidden = false;
  cut.classList.add('duck');
  /* the background fills the screen (cover); work out where the spot lands on screen so the label sits on the real object */
  const cw = cut.clientWidth || innerWidth,
    ch = cut.clientHeight || innerHeight,
    bw = Math.max(cw, (ch * 16) / 9),
    bh = (bw * 9) / 16,
    ox = (cw - bw) * (ix / 100),
    oy = (ch - bh) / 2,
    x = Math.max(10, Math.min(96, ((ox + (bw * ix) / 100) / cw) * 100)),
    y = Math.max(20, Math.min(80, ((oy + (bh * iy) / 100) / ch) * 100));
  cut.innerHTML = `<div class="cutbg" style="background-image:url(art/backgrounds/bg_lowerlevel.webp);background-size:cover;background-position:${ix}% 50%"></div><div class="dk-hint">${op.at}</div><div class="dk-spot" style="left:${x}%;top:${y}%;bottom:auto;${x > 82 ? 'translate:-38% 0' : x < 18 ? 'translate:38% 0' : ''}">${op.at}</div><div class="dk-beam"></div><button class="dk-btn">DUCK</button>`;
  const beam = cut.querySelector('.dk-beam'),
    spot = cut.querySelector('.dk-spot'),
    btn = cut.querySelector('.dk-btn');
  let ducked = null,
    result = null,
    t0 = performance.now(),
    timer = 0;
  const center = t => -25 + (t / ms) * 150;
  const say = w => {
    const d = document.createElement('div');
    d.className = 'dk-say';
    d.textContent = w;
    cut.appendChild(d);
  };
  const duck = e => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (ducked !== null || result) return;
    ducked = center(performance.now() - t0);
    btn.disabled = true;
    spot.classList.add('down');
    try {
      sfx.pick();
    } catch (er) {}
  };
  const key = e => {
    if (e.key === ' ' || e.key === 'Enter') duck(e);
  };
  btn.addEventListener('click', duck);
  btn.addEventListener('touchstart', duck, { passive: false });
  document.addEventListener('keydown', key, true);
  const finish = () => {
    document.removeEventListener('keydown', key, true);
    setTimeout(() => {
      cut.hidden = true;
      cut.classList.remove('duck');
      cut.innerHTML = '';
      if (result === 'spotted') {
        S.flags.duckMiss = true;
        stack.push({ ops: [Sy('pruitt', 'Hello? Somebody there?'), N('We held our breath until his footsteps moved on.')], i: 0 });
      }
      next();
    }, 900);
  };
  /* a timer, not animation frames, so the round still finishes if the phone pauses drawing for a moment */
  const step = () => {
    const c = center(performance.now() - t0);
    beam.style.left = c - 23 + '%';
    if (!result) {
      const early = ducked !== null && ducked < x - DUCK_EARLY;
      if (early && c >= x - DUCK_EARLY / 2) {
        spot.classList.remove('down');
        result = 'spotted';
        say('TOO EARLY');
      } else if (ducked === null && c >= x - DUCK_LATE) {
        result = 'spotted';
        btn.disabled = true;
        say('SPOTTED');
      } else if (ducked !== null && !early && c >= x + 10) {
        result = 'hidden';
        say('HIDDEN');
      }
    }
    if (c >= 125) {
      clearInterval(timer);
      if (!result) result = ducked !== null ? 'hidden' : 'spotted';
      finish();
    }
  };
  timer = setInterval(step, 16);
  return 'wait';
}
/* ---------- the script steps ---------- */
{
  const ex = exec;
  exec = function (op, frame) {
    if (op && op.t === 'duck') return duckRound(op);
    if (op && op.t === 'dim') {
      world.style.filter = 'brightness(.42) saturate(.75)';
      return;
    }
    if (op && op.t === 'bg') world.style.filter = '';
    return ex(op, frame);
  };
}
