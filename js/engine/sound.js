/* Sound effects and music.
   CONTENTS (search for the dashed headings)
     audio setup and tones
     sound effect volume
     character voices
     sound effects (sfx)
     ambience and organ
     music: files, instruments, and tracks
     music player */
/* ---------- audio setup and tones ---------- */
let AC = null,
  soundOn = true,
  amb = [];
function ac() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      AC = null;
    }
  }
  return AC;
}
function tone(f, d, type = 'sine', v = 0.08, when = 0) {
  const a = ac();
  if (!a || !soundOn) return;
  const o = a.createOscillator(),
    g = a.createGain();
  o.type = type;
  o.frequency.value = f;
  const t = a.currentTime + when;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(sfxOut());
  o.start(t);
  o.stop(t + d + 0.05);
}
/* ---------- sound effect volume ---------- */
/* every sound effect goes through one volume knob (Options, Effects volume) */
let SFXB = null;
const SFXVOLS = [0.3, 0.6, 1];
function sfxOut() {
  const a = ac();
  if (!SFXB) {
    SFXB = a.createGain();
    SFXB.connect(a.destination);
  }
  SFXB.gain.value = SFXVOLS[typeof OPT !== 'undefined' && OPT.sfx != null ? OPT.sfx : 2];
  return SFXB;
}
/* ---------- character voices ---------- */
/* each character has a voice: the pitch and tone of the sound their words make as they type out */
const VOICES = {
  nar: [880, 'square', 0.012],
  tamsin: [880, 'square', 0.012],
  sloane: [560, 'triangle', 0.03],
  beck: [740, 'square', 0.011],
  rafe: [420, 'triangle', 0.032],
  pip: [1250, 'sine', 0.035],
  ottoline: [300, 'sawtooth', 0.008],
  gloam: [210, 'sine', 0.05],
  linen: [330, 'triangle', 0.016],
  pryce: [270, 'square', 0.01],
  dunmore: [460, 'triangle', 0.028],
  wren: [980, 'triangle', 0.026],
  abernathy: [240, 'sawtooth', 0.008],
  dax: [360, 'square', 0.011],
  odell: [300, 'triangle', 0.022],
  pruitt: [170, 'square', 0.01]
};
let curVoice = 'nar';
function voiceBlip() {
  const v = VOICES[curVoice] || VOICES.nar;
  tone(v[0] * (0.95 + Math.random() * 0.1), 0.035, v[1], v[2]);
}
/* ---------- sound effects (sfx) ---------- */
function noiseBuf(a) {
  const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function noise(d, v = 0.2, freq = 800, type = 'lowpass') {
  const a = ac();
  if (!a || !soundOn) return null;
  const s = a.createBufferSource();
  s.buffer = noiseBuf(a);
  s.loop = true;
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = v;
  s.connect(f).connect(g).connect(sfxOut());
  s.start();
  if (d)
    setTimeout(() => {
      try {
        g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.2);
        s.stop(a.currentTime + 0.3);
      } catch (e) {}
    }, d);
  return { s, g };
}
const sfx = {
  /* the bookstore's security pillars going off */
  alarm: () => {
    for (let i = 0; i < 5; i++) {
      tone(1480, 0.13, 'square', 0.05, i * 0.28);
      tone(1110, 0.13, 'square', 0.05, i * 0.28 + 0.14);
    }
  },
  blip: () => tone(880, 0.03, 'square', 0.012),
  slam: () => {
    tone(70, 0.35, 'sine', 0.35);
    noise(140, 0.18, 1200);
  },
  thunk: () => {
    tone(90, 0.25, 'sine', 0.4);
    tone(140, 0.12, 'triangle', 0.15);
  },
  clue: () => {
    tone(660, 0.15, 'triangle', 0.08);
    tone(990, 0.25, 'triangle', 0.08, 0.1);
  },
  bond: () => {
    tone(523, 0.12, 'square', 0.04);
    tone(784, 0.2, 'square', 0.04, 0.09);
  },
  pick: () => tone(440, 0.06, 'square', 0.03)
};
/* ---------- ambience and organ ---------- */
function ambStart(kind) {
  const a = ac();
  if (!a || !soundOn) return;
  let n;
  if (kind === 'mall') {
    const o = a.createOscillator(),
      g = a.createGain();
    o.frequency.value = 60;
    g.gain.value = 0.03;
    o.connect(g).connect(sfxOut());
    o.start();
    n = noise(0, 0.05, 500);
    amb.push({ o, g }, n, noise(0, 0.03, 160));
  }
  if (kind === 'rain') {
    amb.push(noise(0, 0.07, 4000, 'highpass'), noise(0, 0.04, 700));
  }
}
function ambSwell() {
  if (!AC) return;
  for (const x of amb) {
    if (x && x.g) {
      x.g.gain.linearRampToValueAtTime(x.g.gain.value * 4, AC.currentTime + 2.4);
    }
  }
}
function ambStop() {
  for (const x of amb) {
    try {
      if (x.s) x.s.stop();
      if (x.o) x.o.stop();
    } catch (e) {}
  }
  amb = [];
}
function organ() {
  [
    [262, 330, 392],
    [247, 311, 370],
    [262, 330, 392]
  ].forEach((ch, i) =>
    ch.forEach(f => {
      tone(f, 1.1, 'sine', 0.05, 1.4 + i * 1.2);
      tone(f * 2, 1.1, 'sine', 0.015, 1.4 + i * 1.2);
    })
  );
}
/* ---------- music: files, instruments, and tracks ---------- */
let soundMode = 2;
/* original tracks composed in code; drop a file path into MUSIC_FILES to replace one */
const MUSIC_FILES = {
  title: 'music/title.mp3',
  agency: 'music/agency.mp3',
  shop: 'music/shop.mp3',
  mall: 'music/mall.mp3',
  night: 'music/night.mp3',
  school: 'music/school.mp3'
};
const MBUF = {};
function musBuf(n) {
  for (const k in MBUF) if (k !== n) delete MBUF[k];
  if (!MBUF[n])
    MBUF[n] = fetch(MUSIC_FILES[n])
      .then(r => {
        if (!r.ok) throw 0;
        return r.arrayBuffer();
      })
      .then(ab => new Promise((res, rej) => ac().decodeAudioData(ab, res, rej)))
      .catch(e => {
        MBUF[n] = null;
        throw e;
      });
  return MBUF[n];
}
const MUSMAP = {
  agency: 'agency',
  shop: 'shop',
  food: 'mall',
  corner: 'mall',
  fountain: 'mall',
  shopnight: 'night',
  door: null,
  hall: 'school',
  dorm: 'school',
  dorm_dawn: 'school',
  classroom: 'school',
  piproom: 'school'
};
const mt = m => 440 * Math.pow(2, (m - 69) / 12);
const Mus = { name: null, want: null, timer: null, bus: null, audio: null, step: 0, next: 0 };
let NB = null;
const nbuf = () => NB || (NB = noiseBuf(AC));
function vTone(b, t, f, d, type, v, att = 0.005, cut) {
  const a = AC,
    o = a.createOscillator(),
    g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + att);
  g.gain.exponentialRampToValueAtTime(0.0006, t + d);
  let n = o;
  if (cut) {
    const fl = a.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.value = cut;
    o.connect(fl);
    n = fl;
  }
  n.connect(g).connect(b);
  o.start(t);
  o.stop(t + d + 0.05);
}
function vNoise(b, t, d, v, type, f, q = 1) {
  const a = AC,
    s = a.createBufferSource();
  s.buffer = nbuf();
  const fl = a.createBiquadFilter();
  fl.type = type;
  fl.frequency.value = f;
  fl.Q.value = q;
  const g = a.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0006, t + d);
  s.connect(fl).connect(g).connect(b);
  s.start(t, Math.random() * 1.5);
  s.stop(t + d + 0.02);
}
function vKick(b, t, v = 0.8) {
  const a = AC,
    o = a.createOscillator(),
    g = a.createGain();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
  o.connect(g).connect(b);
  o.start(t);
  o.stop(t + 0.26);
}
const vHat = (b, t, v = 0.08, open) => vNoise(b, t, open ? 0.2 : 0.035, v, 'highpass', 7500);
const vBrush = (b, t, v = 0.05) => vNoise(b, t, 0.09, v, 'bandpass', 4200, 0.7);
const vSnare = (b, t, v = 0.3) => {
  vNoise(b, t, 0.15, v, 'bandpass', 1900, 0.8);
  vTone(b, t, 190, 0.08, 'triangle', v * 0.5);
};
const vClap = (b, t, v = 0.28) => {
  [0, 0.012, 0.024].forEach(d => vNoise(b, t + d, 0.1, v, 'bandpass', 1400, 1.2));
};
const vBass = (b, t, m, d = 0.22, v = 0.26, cut = 560) => {
  vTone(b, t, mt(m), d, 'sawtooth', v, 0.004, cut);
  vTone(b, t, mt(m), d, 'sine', v * 0.9);
};
const vEP = (b, t, ms, d = 0.9, v = 0.05) =>
  ms.forEach(m => {
    vTone(b, t, mt(m), d, 'sine', v, 0.004);
    vTone(b, t, mt(m) * 2, d * 0.35, 'triangle', v * 0.22, 0.002);
  });
const vLead = (b, t, m, d = 0.3, v = 0.05) => {
  vTone(b, t, mt(m), d, 'square', v, 0.012, 2400);
  vTone(b, t, mt(m) * 1.004, d, 'sawtooth', v * 0.4, 0.012, 1800);
};
const vBell = (b, t, m, d = 1.4, v = 0.05) => {
  vTone(b, t, mt(m), d, 'sine', v, 0.002);
  vTone(b, t, mt(m) * 3.01, d * 0.45, 'sine', v * 0.22, 0.002);
};
const vPad = (b, t, ms, d, v = 0.022) =>
  ms.forEach(m =>
    [-7, 7].forEach(dt => {
      const a = AC,
        o = a.createOscillator(),
        g = a.createGain(),
        fl = a.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.value = mt(m);
      o.detune.value = dt;
      fl.type = 'lowpass';
      fl.frequency.value = 850;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + d * 0.35);
      g.gain.linearRampToValueAtTime(0.0001, t + d);
      o.connect(fl).connect(g).connect(b);
      o.start(t);
      o.stop(t + d + 0.05);
    })
  );
const vOrgan = (b, t, ms, d, v = 0.03) =>
  ms.forEach(m => [1, 2, 4].forEach((h, i) => vTone(b, t, mt(m) * h, d, 'sine', v / (i + 1.2), 0.015)));
const at = (list, s) => list.find(x => x[0] === s);

let PUMP = null;
function duck(t) {
  if (PUMP) {
    PUMP.gain.setValueAtTime(0.5, t);
    PUMP.gain.linearRampToValueAtTime(1, t + 0.17);
  }
}
function vKick2(b, t, v = 0.9) {
  const a = AC,
    o = a.createOscillator(),
    g = a.createGain();
  o.frequency.setValueAtTime(165, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.1);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
  o.connect(g).connect(b);
  o.start(t);
  o.stop(t + 0.36);
  vNoise(b, t, 0.012, v * 0.3, 'highpass', 3000);
  duck(t);
}
const vSnare2 = (b, t, v = 0.32) => {
  vNoise(b, t, 0.2, v, 'bandpass', 2100, 0.7);
  vNoise(b, t, 0.07, v * 0.6, 'highpass', 5200);
  vTone(b, t, 205, 0.07, 'triangle', v * 0.55);
};
const vClap2 = (b, t, v = 0.24) =>
  [0, 0.011, 0.022, 0.034].forEach((d, i) =>
    vNoise(b, t + d, i === 3 ? 0.15 : 0.03, v, 'bandpass', 1300, 1.3)
  );
const vHat2 = (b, t, v = 0.07, open) => vNoise(b, t, open ? 0.22 : 0.03, v, 'highpass', 8000);
const vSlap = (b, t, m, d = 0.18, v = 0.26) => {
  const a = AC,
    o = a.createOscillator(),
    f = a.createBiquadFilter(),
    g = a.createGain();
  o.type = 'sawtooth';
  o.frequency.value = mt(m);
  f.type = 'lowpass';
  f.Q.value = 6;
  f.frequency.setValueAtTime(2600, t);
  f.frequency.exponentialRampToValueAtTime(240, t + d * 0.8);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0006, t + d);
  o.connect(f).connect(g).connect(b);
  o.start(t);
  o.stop(t + d + 0.05);
  vTone(b, t, mt(m), d, 'sine', v * 0.9);
};
const vPiano = (b, t, ms, d = 0.5, v = 0.045) =>
  ms.forEach(m => {
    vTone(b, t, mt(m), d, 'triangle', v, 0.002);
    vTone(b, t, mt(m) * 2, d * 0.3, 'sine', v * 0.35, 0.002);
    vTone(b, t, mt(m) * 3, d * 0.12, 'sine', v * 0.15, 0.001);
  });
const vStab = (b, t, ms, d = 0.24, v = 0.022) =>
  ms.forEach(m =>
    [-12, 0, 12].forEach(dt => {
      const a = AC,
        o = a.createOscillator(),
        g = a.createGain(),
        f = a.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.value = mt(m);
      o.detune.value = dt;
      f.type = 'lowpass';
      f.frequency.setValueAtTime(4200, t);
      f.frequency.exponentialRampToValueAtTime(900, t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0006, t + d);
      o.connect(f).connect(g).connect(b);
      o.start(t);
      o.stop(t + d + 0.05);
    })
  );
const vScratch = (b, t, dur, v = 0.1) => {
  const a = AC,
    s = a.createBufferSource();
  s.buffer = nbuf();
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 4;
  f.frequency.setValueAtTime(500, t);
  f.frequency.exponentialRampToValueAtTime(3400, t + dur * 0.45);
  f.frequency.exponentialRampToValueAtTime(420, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.01);
  g.gain.setValueAtTime(v, t + dur * 0.85);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(b);
  s.start(t);
  s.stop(t + dur + 0.02);
};
const vPluck = (b, t, m, d = 0.3, v = 0.04) => {
  vTone(b, t, mt(m), d, 'square', v, 0.001, 2600);
  vTone(b, t, mt(m) * 2, d * 0.45, 'sawtooth', v * 0.3, 0.001, 3400);
};
const vSynth = (b, t, m, d = 0.25, v = 0.045) => {
  vTone(b, t, mt(m), d, 'sawtooth', v, 0.008, 3000);
  vTone(b, t, mt(m) * 1.006, d, 'square', v * 0.55, 0.008, 2600);
};
const vCrackle = (b, t) => {
  if (Math.random() < 0.5) vNoise(b, t, 0.008, 0.03 * Math.random(), 'highpass', 2500);
};
const vRiser = (b, t, dur, v = 0.06) => {
  const a = AC,
    s = a.createBufferSource();
  s.buffer = nbuf();
  s.loop = true;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 3;
  f.frequency.setValueAtTime(300, t);
  f.frequency.exponentialRampToValueAtTime(6000, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + dur * 0.95);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(b);
  s.start(t);
  s.stop(t + dur + 0.02);
};
const TRACKS = {
  /* Title: an 8-bar anthem. Two-bar breakdown, then the drop. F minor. */
  title: {
    bpm: 128,
    spb: 16,
    bars: 8,
    fn(b, t, s, bar, loop, sd, P) {
      const ch = [
          [56, 60, 63, 67],
          [56, 60, 61, 65],
          [55, 58, 63, 65],
          [52, 55, 58, 63]
        ][bar % 4],
        r = [41, 37, 39, 36][bar % 4];
      if (bar < 2) {
        if (s === 0) {
          vPiano(P, t, ch, sd * 14, 0.05);
          vPad(P, t, ch, sd * 16, 0.02);
          vTone(P, t, mt(r - 12), sd * 16, 'sine', 0.12, 0.05);
        }
        if (s % 4 === 0 && bar === 1) vHat2(b, t, 0.03 + s * 0.004);
        if (bar === 1 && s === 0) vRiser(b, t, sd * 15);
        if (bar === 1 && (s === 12 || s === 14)) vScratch(b, t, sd * 1.6, 0.08);
        if (bar === 1 && s === 15) vSnare2(b, t, 0.3);
        return;
      }
      if ([0, 7, 10].includes(s) || (s === 8 && bar % 2)) vKick2(b, t);
      if (s === 4 || s === 12) {
        vSnare2(b, t);
        vClap2(b, t);
      }
      vHat2(b, t, [0.08, 0.03, 0.05, 0.03][s % 4], s === 6 || s === 14);
      const bp = { 0: 0, 2: 12, 3: 0, 6: 7, 7: 12, 10: 0, 11: 12, 13: 10, 14: 7 };
      if (s in bp) vSlap(P, t, r + bp[s], s === 0 ? 0.24 : 0.15);
      const pd = { 0: 0.3, 3: 0.14, 6: 0.14, 10: 0.28 };
      if (s in pd) vPiano(P, t, ch, pd[s], 0.038);
      if (s === 0 && (bar === 2 || bar === 6)) vStab(P, t, ch, 0.35, 0.026);
      if (bar === 7 && (s === 12 || s === 14)) vStab(P, t, ch, 0.14, 0.024);
      const H = {
        2: [
          [0, 72, 0.18],
          [2, 75, 0.18],
          [3, 77, 0.3],
          [6, 75, 0.15],
          [8, 72, 0.3],
          [10, 70, 0.15],
          [12, 72, 0.4]
        ],
        3: [
          [0, 68, 0.25],
          [3, 70, 0.2],
          [6, 72, 0.3],
          [10, 75, 0.2],
          [12, 77, 0.45]
        ],
        4: [
          [0, 77, 0.18],
          [2, 80, 0.18],
          [3, 82, 0.3],
          [6, 80, 0.15],
          [8, 77, 0.3],
          [10, 75, 0.15],
          [12, 77, 0.4]
        ],
        5: [
          [0, 73, 0.3],
          [4, 75, 0.3],
          [8, 77, 0.3],
          [12, 80, 0.45]
        ],
        6: [
          [0, 72, 0.18],
          [2, 75, 0.18],
          [3, 77, 0.3],
          [6, 75, 0.15],
          [8, 72, 0.3],
          [10, 70, 0.15],
          [12, 72, 0.4]
        ],
        7: [
          [0, 80, 0.2],
          [2, 82, 0.2],
          [4, 84, 0.35],
          [8, 80, 0.25],
          [12, 77, 0.25],
          [14, 75, 0.2]
        ]
      }[bar];
      const n = H && at(H, s);
      if (n) vSynth(P, t, n[1], n[2], 0.05);
    }
  },
  /* Agency: hard hip-hop funk, the main theme. A minor. */
  agency: {
    bpm: 124,
    spb: 16,
    bars: 4,
    fn(b, t, s, bar, loop, sd, P) {
      const ch = [
          [60, 64, 67, 71],
          [57, 60, 64, 67],
          [59, 62, 64, 67],
          [56, 59, 62, 67]
        ][bar],
        r = [45, 41, 43, 40][bar];
      if ([0, 7, 10].includes(s) || (s === 8 && bar % 2)) vKick2(b, t);
      if (s === 4 || s === 12) {
        vSnare2(b, t);
        vClap2(b, t);
      }
      if (s === 15) vSnare2(b, t, 0.07);
      vHat2(b, t, [0.08, 0.03, 0.05, 0.03][s % 4], s === 6 || s === 14);
      const bp = { 0: 0, 2: 12, 3: 0, 6: 7, 7: 12, 10: 0, 11: 12, 13: 10, 14: 7 };
      if (s in bp) vSlap(P, t, r + bp[s], s === 0 ? 0.24 : 0.15);
      const pd = { 0: 0.35, 3: 0.14, 6: 0.14, 10: 0.3 };
      if (s in pd) vPiano(P, t, ch, pd[s], 0.042);
      if (s === 0 && bar % 2 === 0) vStab(P, t, ch, 0.3);
      if (bar === 3 && s === 14) vStab(P, t, ch, 0.14);
      if (bar === 3 && (s === 12 || s === 13)) vScratch(b, t, sd * 1.6, 0.08);
      if (loop % 2 === 1) {
        const M = [
          [
            [0, 76, 0.18],
            [2, 79, 0.18],
            [3, 81, 0.3],
            [6, 79, 0.15],
            [8, 76, 0.3],
            [11, 74, 0.15],
            [12, 76, 0.4]
          ],
          [
            [0, 72, 0.2],
            [3, 74, 0.2],
            [6, 76, 0.3],
            [10, 79, 0.2],
            [12, 77, 0.4]
          ],
          [
            [0, 76, 0.18],
            [2, 79, 0.18],
            [3, 81, 0.3],
            [6, 79, 0.15],
            [8, 76, 0.3],
            [11, 74, 0.15],
            [12, 76, 0.4]
          ],
          [
            [0, 81, 0.2],
            [2, 84, 0.2],
            [4, 83, 0.3],
            [8, 79, 0.3],
            [12, 76, 0.5]
          ]
        ][bar];
        const n = at(M, s);
        if (n) vSynth(P, t, n[1], n[2]);
      }
    }
  },
  /* Bookstore by day: lofi boom bap, warm Rhodes, vinyl crackle. */
  shop: {
    bpm: 86,
    spb: 16,
    bars: 4,
    swing: 0.64,
    fn(b, t, s, bar, loop, sd, P) {
      const ch = [
          [57, 60, 64, 67],
          [55, 59, 62, 64],
          [53, 57, 60, 64],
          [53, 59, 64, 69]
        ][bar],
        r = [41, 40, 38, 43][bar];
      if (s === 0 || s === 10) vKick2(b, t, 0.75);
      if (s === 7) vKick2(b, t, 0.35);
      if (s === 4 || s === 12) {
        vSnare2(b, t, 0.2);
        vNoise(b, t, 0.02, 0.12, 'bandpass', 3500, 3);
      }
      if (s % 2 === 0) vHat2(b, t, s % 4 ? 0.03 : 0.05);
      vCrackle(b, t);
      const bp = { 0: [0, 0.5], 6: [7, 0.2], 10: [0, 0.3], 14: [12, 0.15] };
      if (bp[s]) vBass(P, t, r + bp[s][0], bp[s][1], 0.2, 380);
      if (s === 0) vEP(P, t, ch, 1.5, 0.042);
      if (s === 11) vEP(P, t, ch.slice(1), 0.4, 0.03);
      if (loop >= 1) {
        const M = [
          [
            [4, 76],
            [7, 79],
            [10, 76]
          ],
          [
            [2, 74],
            [8, 71]
          ],
          [
            [4, 72],
            [6, 74],
            [12, 69]
          ],
          [
            [6, 71],
            [10, 74],
            [14, 76]
          ]
        ][bar];
        const n = at(M, s);
        if (n) vBell(P, t, n[1], 1.1, 0.04);
      }
    }
  },
  /* Mall and suspects: funky, bouncy, piano comping. D dorian. */
  mall: {
    bpm: 118,
    spb: 16,
    bars: 4,
    swing16: 0.12,
    fn(b, t, s, bar, loop, sd, P) {
      const ch = [
          [53, 57, 60, 64],
          [53, 59, 62, 65],
          [52, 55, 59, 62],
          [55, 61, 64, 67]
        ][bar],
        r = [38, 43, 36, 45][bar];
      if ([0, 6, 10].includes(s) || (s === 13 && bar % 2)) vKick2(b, t, 0.85);
      if (s === 4 || s === 12) vClap2(b, t, 0.28);
      if (s === 7 || s === 15) vSnare2(b, t, 0.06);
      vHat2(b, t, s % 2 ? 0.03 : 0.06, s === 2 || s === 10);
      const bp = { 0: 0, 1: 12, 3: 0, 5: 12, 6: 0, 8: 7, 10: 0, 11: 12, 13: 10, 14: 0 };
      if (s in bp) vSlap(P, t, r + bp[s], 0.13, 0.24);
      if ([1, 3, 6, 9, 11, 14].includes(s)) vPiano(P, t, ch.slice(1), 0.13, 0.038);
      if (s === 0 && bar === 0) vStab(P, t, ch, 0.28);
      if (loop % 2 === 1) {
        const M = [
          [
            [4, 74],
            [6, 77],
            [7, 79],
            [10, 81],
            [12, 79]
          ],
          [
            [0, 77],
            [4, 74],
            [8, 72],
            [12, 69]
          ],
          [
            [4, 74],
            [6, 77],
            [7, 79],
            [10, 84],
            [12, 81]
          ],
          [
            [0, 79],
            [2, 81],
            [4, 79],
            [8, 76],
            [12, 74]
          ]
        ][bar];
        const n = at(M, s);
        if (n) vSynth(P, t, n[1], 0.2, 0.04);
      }
    }
  },
  /* After hours: dark half-time beat, piano ostinato, trap hats. E minor. */
  night: {
    bpm: 90,
    spb: 16,
    bars: 4,
    fn(b, t, s, bar, loop, sd, P) {
      const ch = [
          [52, 55, 59, 66],
          [48, 52, 55, 59],
          [45, 48, 52, 55],
          [47, 51, 54, 57]
        ][bar],
        r = [40, 36, 45, 47][bar];
      if (s === 0) {
        vPad(P, t, ch, sd * 16, 0.018);
        vTone(P, t, mt(r - 12), sd * 16, 'sine', 0.14, 0.05);
      }
      if (s === 0 || s === 10) vKick2(b, t, 0.7);
      if (s === 8) {
        vSnare2(b, t, 0.22);
        vNoise(b, t, 0.4, 0.04, 'bandpass', 1800, 0.5);
      }
      if (s % 2 === 0) vHat2(b, t, 0.035);
      if (bar % 2 && (s === 13 || s === 15)) {
        vHat2(b, t, 0.03);
        vHat2(b, t + sd / 2, 0.025);
      }
      const os = [0, 7, 12, 15, 12, 7, 3, 7];
      if (s % 2 === 0) vPiano(P, t, [r + 24 + os[(s / 2) % 8]], 0.4, 0.03);
      const E = [[[4, 83]], [], [[6, 79]], [[12, 78]]][bar];
      const n = at(E, s);
      if (n) vBell(P, t, n[1], 2, 0.03);
    }
  },
  /* Saint Gruesome's: spooky boom bap, harpsichord arpeggios, organ. A minor. */
  school: {
    bpm: 96,
    spb: 16,
    bars: 4,
    fn(b, t, s, bar, loop, sd, P) {
      const alt = loop % 2 === 1;
      const ch = [
          [57, 60, 64],
          [53, 57, 60],
          [50, 53, 57],
          [52, 56, 59, 62]
        ][bar],
        r = [45, 41, 38, 40][bar];
      if (s === 0) vOrgan(P, t, ch, sd * 16, 0.012);
      if (s === 0 || s === 10 || (s === 11 && alt)) vKick2(b, t, 0.75);
      if (s === 8) {
        vSnare2(b, t, 0.24);
        vClap2(b, t, 0.16);
      }
      if (s % 2 === 0) vHat2(b, t, s % 4 ? 0.025 : 0.045);
      if (s === 0 || s === 6 || s === 12) vBass(P, t, r - 12 + (s === 6 ? 7 : 0), 0.3, 0.2, 400);
      const arp = [0, 1, 2, 1, 0, 1, 2, ch.length > 3 ? 3 : 1];
      if (s % 2 === 0) vPluck(P, t, ch[arp[(s / 2) % 8] % ch.length] + 12, 0.22, 0.035);
      if (alt) {
        const M = [
          [
            [0, 76],
            [6, 77],
            [8, 76],
            [12, 72]
          ],
          [
            [0, 77],
            [8, 72]
          ],
          [
            [0, 74],
            [4, 77],
            [8, 81],
            [12, 77]
          ],
          [
            [0, 80],
            [6, 77],
            [8, 74],
            [12, 71]
          ]
        ][bar];
        const n = at(M, s);
        if (n) vBell(P, t, n[1], 1, 0.04);
      }
    }
  }
};
/* ---------- music player ---------- */
function musicPlay(name) {
  Mus.want = name;
  if (Mus.name === name && (Mus.timer || Mus.audio || Mus.bus)) return;
  musicStop(true);
  Mus.name = name;
  if (!name || soundMode < 2) return;
  const a = ac();
  if (!a) return;
  if (MUSIC_FILES[name]) {
    const bus = a.createGain();
    bus.gain.setValueAtTime(0.0001, a.currentTime);
    bus.connect(a.destination);
    Mus.bus = bus;
    musBuf(name)
      .then(buf => {
        if (Mus.bus !== bus || Mus.name !== name) return;
        const src = a.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.loopStart = 0.03;
        src.loopEnd = buf.duration - 0.03;
        src.connect(bus);
        src.start(0, 0.03);
        Mus.src = src;
        bus.gain.setValueAtTime(0.0001, a.currentTime);
        bus.gain.linearRampToValueAtTime(0.8 * MUSVOLS[OPT.music], a.currentTime + 1.2);
      })
      .catch(() => {
        if (Mus.bus !== bus) return;
        try {
          bus.disconnect();
        } catch (e) {}
        Mus.bus = null;
        const tr = TRACKS[name];
        if (tr) {
          const n = Mus.name;
          Mus.name = null;
          MUSIC_FILES[name] = null;
          musicPlay(n);
        }
      });
    return;
  }
  const tr = TRACKS[name];
  if (!tr) return;
  const bus = a.createGain();
  bus.gain.setValueAtTime(0.0001, a.currentTime);
  bus.gain.linearRampToValueAtTime(0.55 * MUSVOLS[OPT.music], a.currentTime + 1.4);
  bus.connect(a.destination);
  const pump = a.createGain();
  pump.connect(bus);
  PUMP = pump;
  Mus.bus = bus;
  Mus.step = 0;
  Mus.next = a.currentTime + 0.1;
  Mus.timer = setInterval(() => {
    const sd = 60 / tr.bpm / (tr.div || 4);
    while (Mus.next < AC.currentTime + 0.15) {
      const st = Mus.step,
        s = st % tr.spb,
        bar = Math.floor(st / tr.spb) % tr.bars,
        loop = Math.floor(st / (tr.spb * tr.bars));
      let t = Mus.next;
      if (tr.swing && s % 4 === 2) t += sd * (tr.swing - 0.5);
      if (tr.swing16 && s % 2 === 1) t += sd * tr.swing16;
      try {
        tr.fn(bus, t, s, bar, loop, sd, pump);
      } catch (e) {}
      Mus.step++;
      Mus.next += sd;
    }
  }, 25);
}
function musicStop(keepWant) {
  if (!keepWant) Mus.want = null;
  if (Mus.timer) clearInterval(Mus.timer);
  Mus.timer = null;
  if (Mus.bus && AC) {
    const b = Mus.bus;
    try {
      b.gain.cancelScheduledValues(AC.currentTime);
      b.gain.setValueAtTime(b.gain.value, AC.currentTime);
      b.gain.linearRampToValueAtTime(0.0001, AC.currentTime + 0.9);
    } catch (e) {}
    const sr = Mus.src;
    setTimeout(() => {
      try {
        sr && sr.stop();
      } catch (e) {}
      try {
        b.disconnect();
      } catch (e) {}
    }, 1300);
  }
  Mus.bus = null;
  Mus.src = null;
  if (Mus.audio) {
    const au = Mus.audio;
    let v = au.volume;
    const iv = setInterval(() => {
      v = Math.max(0, v - 0.06);
      au.volume = v;
      if (v <= 0) {
        clearInterval(iv);
        au.pause();
      }
    }, 60);
  }
  Mus.audio = null;
  Mus.name = null;
}

$('#snd').onclick = () => {
  sfx.pick();
  pauseMenu();
};
