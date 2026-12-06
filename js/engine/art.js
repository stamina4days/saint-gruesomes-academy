/* Art: backgrounds, portraits, talking frames, and the counter and portal overlays.
   CONTENTS (search for the dashed headings)
     backgrounds
     portraits and talking frames
     painted scenes
     overlays drawn over scenes
     drawing a scene
     monster forms at Saint Gruesome's */
/* ---------- backgrounds ---------- */
const DEFS = `<defs><radialGradient id="gVig" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>`;
/* every scene has a painted background in art/; only the black screen is drawn */
const BG = { black: () => `<rect width="400" height="300" fill="#000"/>` };

/* ---------- portraits and talking frames ---------- */
const por = who => `<img class="pi" src="${artPath(`p_${who}`)}" alt="" draggable="false">`;
const TEAMW = new Set(['tamsin', 'sloane', 'beck', 'rafe']),
  sideOf = w => (TEAMW.has(w) ? 'left' : 'right');
const TALK = new Set([
  'dax',
  'sloanec',
  'tamsin',
  'sloane',
  'beck',
  'rafe',
  'pryce',
  'dunmore',
  'wren',
  'abernathy',
  'gloam',
  'ottoline',
  'pip',
  'linen',
  'odell',
  'pruitt'
]);
TALK.forEach(w =>
  ['', '_m', '_e'].forEach(x => {
    const i = new Image();
    i.src = `${artPath(`d_${w}${x}`)}`;
  })
);
/* talking frames: who can be one speaker or a list (two people talking over each other) */
let flapT = null,
  flapEnd = null;
function flap(on, who, ms) {
  clearTimeout(flapT);
  clearTimeout(flapEnd);
  document.querySelectorAll('.tp').forEach(t => t.classList.remove('talk'));
  if (!on) return;
  const sel =
      '.line .tp' +
      (who
        ? []
            .concat(who)
            .map(w => `,.cutin .tp[data-w="${w}"]`)
            .join('')
        : ''),
    set = v => document.querySelectorAll(sel).forEach(t => t.classList.toggle('talk', v));
  let o = false;
  const step = () => {
    o = !o;
    set(o);
    flapT = setTimeout(step, o ? 90 + Math.random() * 60 : 70 + Math.random() * 90);
  };
  step();
  flapEnd = setTimeout(() => {
    clearTimeout(flapT);
    set(false);
  }, ms || 1500);
}
(function blink() {
  document.querySelectorAll('.tp').forEach(t => {
    t.classList.add('blink');
    setTimeout(() => t.classList.remove('blink'), 130);
  });
  setTimeout(blink, 2000 + Math.random() * 3000);
})();
/* ---------- painted scenes ---------- */
const IMG = {
  comics: 'comics',
  food: 'food',
  /* the old door screen is gone; a save made there opens on the hallway behind it */
  door: 'hall',
  agency: 'agency',
  shop: 'shop',
  shopnight: 'shopnight',
  corner: 'stacks',
  fountain: 'atrium',
  hall: 'hall',
  arcade: 'arcade',
  lowerlevel: 'lowerlevel',
  dorm: 'dorm',
  dorm_dawn: 'dorm_dawn',
  classroom: 'class',
  piproom: 'piproom'
};
/* backgrounds at Saint Gruesome's */
const SGBG = new Set(['hall', 'door', 'dorm', 'dorm_dawn', 'classroom', 'piproom']);
let curBg = 'black';
const CY = (x, d) => {
  const yb = 466 + 0.033 * (x - 1117),
    yf = 480 + 0.11 * (x - 1107);
  return +(yb + (yf - yb) * d).toFixed(1);
};
/* ---------- overlays drawn over scenes ---------- */
function phoneStack() {
  const cx = 1238,
    cy = CY(1238, 0.55);
  return `<g><ellipse cx="${cx}" cy="${cy + 7}" rx="24" ry="3.4" fill="#160806" opacity=".6" filter="url(#ovB2)"/><image href="art/items/ov_phones.webp" x="${cx - 25}" y="${cy - 15}" width="50" height="27" preserveAspectRatio="none" transform="rotate(7 ${cx} ${cy})" style="filter:brightness(.85)"/></g>`;
}
function atlas() {
  const cx = 1168,
    cy = CY(1168, 0.55);
  return `<g><ellipse cx="${cx}" cy="${cy + 8}" rx="36" ry="3.4" fill="#160806" opacity=".6" filter="url(#ovB2)"/><image href="art/items/ov_atlas.webp" x="${cx - 38}" y="${cy - 14}" width="76" height="26" preserveAspectRatio="none" transform="rotate(5 ${cx} ${cy})" style="filter:brightness(.78) sepia(.15)"/></g>`;
}
const PORTAL_DEFS = `<defs><filter id="ovB2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter><filter id="ovB6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="ovB20" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="ovSoft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation=".35"/></filter>
<linearGradient id="gScr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2f3a"/><stop offset=".5" stop-color="#0c0e13"/><stop offset="1" stop-color="#1a1c22"/></linearGradient>
<linearGradient id="gPgL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8d6b0"/><stop offset=".8" stop-color="#d8c294"/><stop offset="1" stop-color="#a8895e"/></linearGradient>
<linearGradient id="gPgR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b0916a"/><stop offset=".2" stop-color="#e6d3ab"/><stop offset="1" stop-color="#f1e2bf"/></linearGradient>
<clipPath id="cCtr"><polygon points="0,0 1672,0 1672,467 1108,467 1108,941 0,941"/></clipPath>
<filter id="ovRip" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".018 .045" numOctaves="2" seed="4"><animate attributeName="baseFrequency" dur="6s" values=".018 .045;.024 .03;.018 .045" repeatCount="indefinite"/></feTurbulence><feColorMatrix values="0 0 0 0 .15  0 0 0 0 .55  0 0 0 0 1  0 0 0 1.6 -.55"/></filter>
<linearGradient id="gPan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f9be8"/><stop offset=".1" stop-color="#0a1f4a"/><stop offset=".3" stop-color="#020511"/><stop offset=".7" stop-color="#020511"/><stop offset=".9" stop-color="#0a1f4a"/><stop offset="1" stop-color="#3f9be8"/></linearGradient></defs>
<style>.pt-line{stroke-dasharray:740;stroke-dashoffset:740;animation:ptTrace 1.6s .2s ease-in-out forwards}@keyframes ptTrace{to{stroke-dashoffset:0}}.pt-fill{opacity:0;animation:ptFill 1.6s 1.5s ease-out forwards}@keyframes ptFill{to{opacity:1}}.pt-glow{animation:ptPulse 2.4s ease-in-out infinite alternate}@keyframes ptPulse{from{opacity:.55}to{opacity:1}}.pt-flick{animation:ptFlick 1.8s ease-in-out infinite alternate}@keyframes ptFlick{0%{opacity:.75}40%{opacity:1}55%{opacity:.85}100%{opacity:1}}</style>`;
function portalOv() {
  let o = '';
  const F = S.flags;
  if (!F.doorLine && !F.doorFull) return o;
  o += `<g clip-path="url(#cCtr)" style="mix-blend-mode:screen">`;
  if (F.doorLine && !F.doorFull)
    o += `<g class="pt-flick"><ellipse cx="1084" cy="562" rx="76" ry="13" fill="#2f8fff" opacity=".85" filter="url(#ovB6)"/><ellipse cx="1066" cy="576" rx="130" ry="24" fill="#1d5fd0" opacity=".5" filter="url(#ovB20)"/><rect x="1086" y="551.5" width="116" height="5" fill="#5cc4ff" filter="url(#ovB2)"/><rect x="1088" y="552.5" width="114" height="2" fill="#e6f8ff"/><rect x="1098" y="270" width="4" height="285" fill="#5cc4ff" opacity=".5" filter="url(#ovB2)"/></g>`;
  if (F.doorFull) {
    const edge = 'M1151 555 H1100 V272 H1202 V555 H1151';
    o += `</g><g clip-path="url(#cCtr)"><g class="pt-fill"><rect x="1100" y="272" width="102" height="283" fill="url(#gPan)"/><rect x="1100" y="272" width="102" height="283" filter="url(#ovRip)" opacity=".18" style="mix-blend-mode:screen"/></g></g><g clip-path="url(#cCtr)" style="mix-blend-mode:screen">`;
    o += `<g class="pt-fill pt-glow"><ellipse cx="1151" cy="413" rx="140" ry="220" fill="#1f6fff" opacity=".6" filter="url(#ovB20)"/><ellipse cx="1096" cy="582" rx="150" ry="26" fill="#2a86ff" opacity=".55" filter="url(#ovB20)"/><rect x="1062" y="262" width="12" height="300" fill="#3fa0ff" opacity=".25" filter="url(#ovB6)"/></g>
<path class="pt-line" d="${edge}" fill="none" stroke="#2f8fff" stroke-width="12" filter="url(#ovB6)"/><path class="pt-line" d="${edge}" fill="none" stroke="#7fd4ff" stroke-width="4"/><path class="pt-line" d="${edge}" fill="none" stroke="#f0fbff" stroke-width="1.6"/>`;
  }
  return o + `</g>`;
}
function agencyOv() {
  const F = S.flags,
    parts = [];
  if (F.gotCam) parts.push('<ellipse cx="1187" cy="535" rx="78" ry="72"/>');
  if (F.gotLens) parts.push('<ellipse cx="867" cy="566" rx="70" ry="54"/>');
  if (F.finderTaken) parts.push('<rect x="1084" y="250" width="82" height="104" rx="18"/>');
  if (!parts.length) return '';
  return `<defs><filter id="ovMk" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><mask id="mAg"><g fill="#fff" filter="url(#ovMk)">${parts.join('')}</g></mask></defs><image href="art/backgrounds/bg_agency_empty.webp" x="0" y="0" width="1672" height="941" preserveAspectRatio="xMidYMid slice" mask="url(#mAg)"/>`;
}
function overlays() {
  let o = PORTAL_DEFS;
  const n = curBg === 'shopnight';
  if (curBg === 'agency') o += agencyOv();
  if (n) o += portalOv();
  if (n || curBg === 'shop') {
    if (S.flags.atlas) o += atlas();
    if (S.flags.phones) o += phoneStack();
  }
  return o;
}

/* ---------- drawing a scene ---------- */
function centerView() {
  stage.scrollLeft = (world.scrollWidth - stage.clientWidth) / 2;
}
addEventListener('resize', centerView);
function drawBg(id) {
  const changed = id && id !== curBg;
  if (changed && curBg !== 'black' && curBg && inGame) {
    const f = fxEl('fx', '<div class="wipe"></div>', 600);
    sfx.blip();
  }
  if (id) curBg = id;
  if (changed) {
    requestAnimationFrame(centerView);
    if (curBg in MUSMAP) musicPlay(MUSMAP[curBg]);
  }
  const im = IMG[curBg];
  if (im) {
    bgEl.setAttribute('viewBox', '0 0 1672 941');
    bgEl.innerHTML =
      DEFS +
      `<image href="${artPath(`bg_${im}`)}" x="0" y="0" width="1672" height="941" preserveAspectRatio="xMidYMid slice"/>` +
      overlays() +
      `<rect width="1672" height="941" fill="url(#gVig)" opacity=".5"/>`;
  } else {
    bgEl.setAttribute('viewBox', '0 0 400 300');
    bgEl.innerHTML = (BG[curBg] || BG.black)();
  }
}
/* ---------- monster forms at Saint Gruesome's ---------- */
/* at Saint Gruesome's the team talks with their monster portraits */
const MON = {
  sloane: ['m_sloane', 'm_sloane_mout', 'm_sloane_eyes'],
  sloanec: ['m_sloane', 'm_sloane_mout', 'm_sloane_eyes'],
  beck: ['m_beck', 'm_beck_mout', 'm_beck_eyes'],
  rafe: ['m_rafe', 'm_rafe_mout', 'm_rafe_eyes'],
  tamsin: ['m_tamsin', 'm_tamsin_mout', 'm_tamsin_eyes']
};
function porT(who) {
  if (!TALK.has(who)) return por(who);
  const m = S.flags && S.flags.monster && MON[who];
  const f = m || [`d_${who}`, `d_${who}_m`, `d_${who}_e`];
  return `<span class="tp" data-w="${who.replace(/c$/, '')}"><img class="pi" src="${artPath(f[0])}" alt="" draggable="false"><img class="pi tm_" src="${artPath(f[1])}" alt="" draggable="false"><img class="pi te_" src="${artPath(f[2])}" alt="" draggable="false"></span>`;
}
