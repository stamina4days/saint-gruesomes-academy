/* Recorded sound effects (the sfx folder, MP3s from Pixabay).
   Each recording replaces one coded sound. Until its file is in the sfx folder, or if it fails to load, the coded sound plays instead,
   so sounds can be added one at a time with no code changes.
   Every recording is trimmed of the silence at its start, cut to a set length with a short fade, and leveled to the same loudness,
   then scaled by its volume below. Everything goes through the Effects volume in Options, and nothing plays with Sound off.
   CONTENTS (search for the dashed headings)
     the sound list
     loading and playing
     sound effects
     the portal hum, the organ, and background sound */

/* ---------- the sound list ---------- */
/* name: [volume, longest it plays in seconds (0 for loops), loops] */
const SFX_FILES = {
  ui_tap: [0.45, 0.6],
  ui_error: [0.6, 1],
  ui_confirm: [0.6, 1.5],
  stamp: [0.9, 1.2],
  clue: [0.8, 2],
  bond: [0.6, 1.6],
  whoosh: [0.55, 1],
  polaroid: [0.8, 2.2],
  page_turn: [0.7, 1],
  book_open: [0.7, 1.4],
  clock: [0.6, 1.2],
  item_get: [0.7, 1.5],
  item_lose: [0.7, 1.5],
  sus_up: [0.8, 2],
  caught: [0.9, 4],
  alarm: [0.7, 2.6],
  school_bell: [0.8, 4],
  chapter_end: [0.9, 6],
  floor_drop: [1, 2.5],
  land: [1, 1.5],
  door_creak: [0.8, 2.4],
  finder_tick: [0.6, 1.9],
  organ: [0.7, 5],
  portal_hum: [0.5, 0, true],
  amb_mall: [0.3, 0, true],
  amb_night_shop: [0.3, 0, true],
  amb_rain: [0.35, 0, true]
};
/* background sound for each scene (the rain is only on Chapter One's first night at Saint Gruesome's) */
const AMB_FOR = bg =>
  ({ food: 'amb_mall', corner: 'amb_mall', fountain: 'amb_mall', lowerlevel: 'amb_mall', shopnight: 'amb_night_shop' })[bg] ||
  (bg === 'hall' && CUR === 1 ? 'amb_rain' : null);

/* ---------- loading and playing ---------- */
const SFXBUF = {},
  SFXRAW = {};
Object.keys(SFX_FILES).forEach(n =>
  fetch('sfx/' + n + '.mp3')
    .then(r => (r.ok ? r.arrayBuffer() : null))
    .then(b => {
      if (b) {
        SFXRAW[n] = b;
        sfxDecode(n);
      }
    })
    .catch(() => {})
);
function sfxDecode(n) {
  const a = ac();
  if (!a || !SFXRAW[n] || SFXBUF[n]) return;
  const raw = SFXRAW[n];
  SFXRAW[n] = null;
  const done = buf => {
    if (!buf) return;
    const d = buf.getChannelData(0),
      [, max, loop] = SFX_FILES[n];
    /* skip the quiet start, then measure loudness over the part that plays */
    let s = 0;
    if (!loop) while (s < d.length && Math.abs(d[s]) < 0.02) s++;
    const e = Math.min(d.length, max ? s + Math.floor(max * buf.sampleRate) : d.length);
    let sum = 0,
      c = 0,
      peak = 0;
    for (let i = s; i < e; i += 4) {
      sum += d[i] * d[i];
      c++;
      peak = Math.max(peak, Math.abs(d[i]));
    }
    const rms = Math.sqrt(sum / Math.max(1, c)) || 0.1;
    /* level to the same loudness, but never so far that the loudest moment distorts */
    SFXBUF[n] = { buf, start: s / buf.sampleRate, len: (e - s) / buf.sampleRate, level: Math.min(loop ? 16 : 6, 0.12 / rms, 0.9 / (peak || 1)) };
  };
  try {
    const p = a.decodeAudioData(raw, done, () => {});
    if (p && p.then) p.then(done, () => {});
  } catch (e) {}
}
/* plays a recording; returns false (so the coded sound plays) if it isn't loaded */
function sfxPlay(n, vol = 1) {
  const a = ac(),
    B = SFXBUF[n];
  if (!B || !a) {
    sfxDecode(n);
    return false;
  }
  if (!soundOn) return true;
  const [v, , loop] = SFX_FILES[n],
    src = a.createBufferSource(),
    g = a.createGain(),
    t = a.currentTime,
    gain = v * vol * B.level;
  src.buffer = B.buf;
  src.loop = !!loop;
  src.connect(g).connect(sfxOut());
  if (loop) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 1);
    src.start(t);
  } else {
    g.gain.setValueAtTime(gain, t);
    g.gain.setValueAtTime(gain, t + Math.max(0, B.len - 0.15));
    g.gain.linearRampToValueAtTime(0.0001, t + B.len);
    src.start(t, B.start, B.len + 0.05);
  }
  return { src, g, gain };
}
function sfxFade(h, sec = 0.4) {
  if (!h || h === true || !AC) return;
  try {
    h.g.gain.cancelScheduledValues(AC.currentTime);
    h.g.gain.setValueAtTime(h.g.gain.value, AC.currentTime);
    h.g.gain.linearRampToValueAtTime(0.0001, AC.currentTime + sec);
    h.src.stop(AC.currentTime + sec + 0.05);
  } catch (e) {}
}
/* the first tap that unlocks sound also decodes anything that loaded before sound was allowed */
['click', 'touchend', 'keydown'].forEach(ev =>
  document.addEventListener(ev, () => Object.keys(SFXRAW).forEach(sfxDecode), { capture: true, once: true })
);

/* ---------- sound effects ---------- */
/* each one plays its recording, or the coded sound it replaces */
{
  const coded = Object.assign({}, sfx),
    rec = (name, fallback) => () => sfxPlay(name) || (fallback && fallback());
  Object.assign(sfx, {
    pick: rec('ui_tap', coded.pick),
    blip: rec('whoosh', coded.blip),
    /* cut-ins, title cards, and AHA! moments play no sound (Prince's call) */
    slam: () => {},
    clue: rec('clue', () => {
      coded.thunk();
      coded.clue();
    }),
    bond: rec('bond', coded.bond),
    alarm: rec('alarm', coded.alarm),
    error: rec('ui_error', coded.thunk),
    confirm: rec('ui_confirm', coded.thunk),
    stamp: rec('stamp', coded.thunk),
    polaroid: rec('polaroid', coded.pick),
    page: rec('page_turn', coded.pick),
    bookOpen: rec('book_open', coded.thunk),
    clock: rec('clock', coded.thunk),
    itemGet: rec('item_get', coded.pick),
    itemLose: rec('item_lose', coded.thunk),
    susUp: rec('sus_up', coded.thunk),
    caught: rec('caught', coded.thunk),
    chapterEnd: rec('chapter_end', coded.thunk),
    floorDrop: rec('floor_drop', coded.thunk),
    land: rec('land', coded.thunk),
    doorCreak: rec('door_creak', coded.thunk),
    /* the Finder's needle ticking as it swings */
    finder: rec('finder_tick', () => {
      for (let i = 0; i < 12; i++) tone(2400, 0.02, 'square', 0.02, i * 0.09 + Math.random() * 0.03);
    }),
    bell: rec('school_bell', () => {
      tone(98, 2.4, 'sine', 0.18);
      tone(196, 1.8, 'sine', 0.06, 0.05);
    })
  });
}

/* ---------- the portal hum, the organ, and background sound ---------- */
{
  const codedHum = hum,
    codedOrgan = organ;
  let H = null;
  hum = function (m) {
    if (m === true) {
      sfxFade(H, 0.1);
      H = sfxPlay('portal_hum');
      if (H) return;
      return codedHum(m);
    }
    if (H) {
      if (m === 'swell') {
        if (H !== true && AC)
          try {
            H.g.gain.linearRampToValueAtTime(H.gain * 2, AC.currentTime + 2.2);
          } catch (e) {}
        return;
      }
      sfxFade(H, 0.12);
      H = null;
      return;
    }
    return codedHum(m);
  };
  organ = function () {
    if (sfxPlay('organ')) return;
    codedOrgan();
  };
}
{
  let ambName = null,
    ambH = null;
  const ambSet = n => {
    if (n === ambName && ambH) return;
    sfxFade(ambH, 0.8);
    ambName = n;
    ambH = n ? sfxPlay(n) || null : null;
    if (ambH === true) ambH = null;
  };
  const codedDraw = drawBg,
    codedStop = musicStop,
    codedAmbStop = ambStop;
  drawBg = function (id) {
    const before = curBg;
    codedDraw(id);
    if (curBg !== before) ambSet(AMB_FOR(curBg));
  };
  /* cutscenes stop the music; the background sound stops with it and comes back at the next scene (a plain change of track keeps it) */
  musicStop = function (keep) {
    if (!keep) ambSet(null);
    return codedStop(keep);
  };
  /* the chapter end and getting caught stop it too */
  ambStop = function () {
    ambSet(null);
    return codedAmbStop();
  };
}
