/* Handbook, inventory, options, saves, the splash, the main menu, Extras, and credits.
   CONTENTS (search for the dashed headings)
     start-up and title screen
     inventory and handbook
     options and saving
     menu pages: main menu, extras, credits, new game, chapters, password
     save codes and save files (Move Saves)
     save, load, and delete
     Options page: Sound, Reading, and Screen pages, and Delete All Data
     pause menu and starting a chapter
     home-screen app (service worker) */
/* ---------- start-up and title screen ---------- */
function unlockAudio() {
  const a = ac();
  if (!a) return;
  if (a.state !== 'running') {
    try {
      a.resume();
    } catch (e) {}
  }
  if (!unlockAudio.done) {
    try {
      const b = a.createBuffer(1, 1, 22050),
        src = a.createBufferSource();
      src.buffer = b;
      src.connect(a.destination);
      src.start(0);
      unlockAudio.done = true;
    } catch (e) {}
  }
}
['click', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, unlockAudio, true));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && AC && AC.state !== 'running')
    try {
      AC.resume();
    } catch (e) {}
});
const startTitle = () => {
  unlockAudio();
  if (!Mus.name && soundMode === 2) musicPlay('title');
  const mh = $('#mh');
  if (mh) mh.hidden = true;
};
['click', 'touchend'].forEach(ev => $('#start').addEventListener(ev, startTitle));
(function () {
  const sp = $('#splash');
  if (!sp) return;
  document.body.classList.add('splashing');
  let done = false;
  const go = e => {
    if (done) return;
    done = true;
    if (e) e.stopPropagation();
    startTitle();
    sp.classList.add('out');
    document.body.classList.remove('splashing');
    setTimeout(() => sp.remove(), 500);
  };
  sp.addEventListener('click', go);
  sp.addEventListener('touchend', e => {
    e.preventDefault();
    go(e);
  });
})();
(function flick() {
  const st = $('#start'),
    m = $('#mir');
  if (!m) return;
  m.classList.add('b');
  let sg = false;
  const swap = () => {
    if (!document.body.contains(m)) return;
    m.classList.add('gl');
    st.classList.add('swg');
    setTimeout(() => {
      sg = !sg;
      m.classList.toggle('b', !sg);
      st.classList.toggle('sg', sg);
    }, 150);
    setTimeout(() => {
      m.classList.remove('gl');
      st.classList.remove('swg');
    }, 330);
    setTimeout(swap, sg ? 8500 : 3600);
  };
  setTimeout(swap, 6000);
})();
/* ---------- inventory and handbook ---------- */
const ICON = id => `<img src="${artPath(`i_${id.replace(/ /g, '_')}`)}" alt="">`;
function invItems() {
  const it = [
    {
      id: 'book',
      n: 'The Handbook',
      d: 'The agency handbook. The green cover is cracked, and Sloane drew a line through TRAINEE EDITION after she signed my oath.',
      open: true
    },
    {
      id: 'pen',
      n: 'Agency Pen',
      d: "A plain black pen with a strip of masking tape on the side. It says APPROVED AGENCY PEN in Sloane's handwriting."
    }
  ];
  const PK = {
    Flashlight: 'It fits in the side pocket of my backpack.',
    'Granola bars': 'A whole box. Beck keeps looking at it.',
    'Masking tape': 'For marking evidence. Rafe liked the idea.'
  };
  if (S.item) it.push({ id: S.item, n: S.item, d: PK[S.item], tag: 'PACKED' });
  it.push(
    S.flags.phones
      ? { id: 'phone', n: 'My Phone', d: "On Mr. Pryce's counter, next to the road atlas.", gone: true }
      : { id: 'phone', n: 'My Phone', d: "Rule six says it doesn't go through a floatation portal." }
  );
  if (S.clues.some(c => /^Photo of a stamp/.test(c)))
    it.push({
      id: 'polaroid',
      n: 'Polaroid',
      d: 'The purple stamp on the road atlas, still shining wet when I took it.',
      tag: 'EVIDENCE'
    });
  if (S.flags.gotCam || S.item)
    it.push({
      id: 'Polaroid Camera',
      n: 'Polaroid Camera',
      d: 'In my backpack. Rule five says evidence gets a photo.'
    });
  if (S.flags.gotLens || S.item)
    it.push({
      id: 'Magnifying Glass',
      n: 'Magnifying Glass',
      d: 'Older than all of us put together. The handle is taped where it cracked.'
    });
  if (S.flags.gotSpider || S.item)
    it.push({
      id: 'spider',
      n: 'Rubber Spider',
      d: "Purple and squishy, with one big googly eye. Rafe says it's a tradition now.",
      tag: S.flags.spider2 ? '×2' : ''
    });
  if (S.flags.schedule)
    it.push({
      id: 'Schedule',
      n: 'Schedule',
      d: 'Monster Manners, History of Haunting, Defense Against Humans, and LUNCH, underlined twice.'
    });
  if (S.clues.some(c => /^Long Overdue price sticker/.test(c)))
    it.push({
      id: 'polaroid_sticker',
      n: 'Polaroid',
      d: "The torn price sticker from under Pip's bed.",
      tag: 'EVIDENCE'
    });
  if (S.flags.ink) it.push({ id: 'ink', n: 'Ink Stain', d: 'My fingertip is still faintly purple.' });
  return it;
}
let invSel = 'book';
function showInv() {
  const it = invItems();
  if (!it.find(i => i.id === invSel)) invSel = 'book';
  const cur = it.find(i => i.id === invSel);
  board.hidden = false;
  board.innerHTML = `<h2>Inventory</h2><div class="invgrid">${it.map(i => `<button class="iv${i.id === invSel ? ' sel' : ''}${i.gone ? ' gone' : ''}" data-id="${i.id}">${i.tag ? `<span class="tag">${i.tag}</span>` : ''}<span class="ic">${ICON(i.id)}</span><b>${i.n}</b></button>`).join('')}</div>
  <div class="ivd"><h4>${cur.n}</h4><p>${cur.d}</p>${cur.open ? '<button class="opt go" id="hbo" style="margin-top:10px">OPEN THE HANDBOOK</button>' : ''}</div><button class="opt go" id="cl" style="margin-top:16px;width:100%">CLOSE</button>`;
  board.querySelectorAll('.iv').forEach(
    b =>
      (b.onclick = () => {
        sfx.pick();
        invSel = b.dataset.id;
        showInv();
      })
  );
  const o = $('#hbo');
  if (o)
    o.onclick = () => {
      sfx.pick();
      openHandbook();
    };
  $('#cl').onclick = () => {
    sfx.pick();
    board.hidden = true;
  };
}
const HB = [
  {
    tab: 'RULES',
    pages: [
      `<h3>RULES</h3><p>1. Don't accept a case where there isn't a floatation portal.</p><p>2. Don't tell anyone about floatation portals. Adults won't believe you, and kids might try to find them without us.</p><p>3. Never reveal the culprit to the town at night.</p><p>4. Over there, nobody goes anywhere alone.</p><p>5. Take Polaroid photos of evidence.</p><p>6. No phones in floatation portals.</p><p class="pen">Nobody knows why. It's only ever been phones. Hopefully.</p><p>7. If you bring back something from a floatation portal, tell the agency immediately.</p>`,
      `<p>8. Trainees buy the snacks.</p><p>9. Nobody gets left on the other side unless everybody votes yes. EVERYONE votes.</p><p>10. The fourth chair stays where it is. So does his sweater.</p><p>11. Hotdogs are banned!</p><p>12. We meet Fridays for pizza. Team building. It's required.</p><p>13. No eating before using a floatation portal if you get motion sick.</p><p class="tmn">14. The new person gets a spider. It's a tradition.</p>`
    ]
  },
  {
    tab: 'HOW TO CROSS',
    pages: [
      `<h3>HOW TO CROSS A FLOATATION PORTAL</h3><div class="dg cr" style="margin-top:9cqw"><img src="art/ui/hb_cross.webp" alt=""><b>FLOATATION<br>PORTAL</b></div>`
    ]
  },
  {
    tab: 'THE FINDER',
    pages: [
      `<h3>THE FLOAT FINDER</h3><div class="dg"><img src="art/ui/hb_finder.webp" alt=""><b style="left:85%;top:9.6%">CLIP</b><b style="left:83%;top:50.5%">NEEDLE</b><b style="left:83%;top:79.5%">GLASS</b></div>`
    ]
  },
  {
    tab: 'CARDS',
    pages: [
      () =>
        `<h3>MY LIBRARY CARDS</h3>${SKILLS.map(([k, name, desc]) => {
          const st = skillOf(k);
          return `<div class="lcard"><div class="lh"><b>${name}</b><span>LEVEL ${st.lvl}</span></div><div class="ls">${[0, 1, 2, 3, 4].map(i => `<i>${i < st.inLvl ? '<b>AHA!</b>' : ''}</i>`).join('')}</div><div class="ld">${desc}</div></div>`;
        }).join('')}`
    ]
  },
  {
    tab: 'OATH',
    pages: [
      () =>
        `<div class="oath"><h3>TRAINEE OATH</h3><p>I promise to keep everything in this handbook a secret, to follow every rule even when I don't understand it, and to come back through the door with everyone I went through it with.</p><div class="sigs"><div class="sig"><span class="s-t"><i>Tamsin</i></span><em>TRAINEE</em></div><div class="sig"><span class="s-b">Beck</span><em>WITNESS</em></div><div class="sig"><span class="s-s">Sloane</span><em>WITNESS</em></div></div></div>`
    ]
  },
  {
    tab: 'CASE NOTES',
    pages: [
      () => `<h3>CASE NOTES</h3>${S.clues.length ? S.clues.map(c => `<p class="tmn">${c}</p>`).join('') : ''}`
    ]
  }
];
const hbk = document.createElement('div');
hbk.className = 'hbk';
hbk.hidden = true;
let hbT = 0,
  hbP = 0;
function openHandbook() {
  hbk.hidden = false;
  hbk.innerHTML = `<div class="top"><span class="mk" style="display:inline-block;background:#000;color:#fff;font:800 13px/1 'Barlow Condensed',sans-serif;letter-spacing:.16em;padding:6px 10px;transform:rotate(-3deg);box-shadow:4px 4px 0 var(--red)">INVENTORY</span><button class="x">CLOSE</button></div>
  <div class="hcov"><div class="t">THE AFTER<br>HOURS<br>AGENCY<br>HANDBOOK</div><div class="te"><span>TRAINEE EDITION</span></div></div><button class="hopen">OPEN</button>`;
  hbk.querySelector('.x').onclick = () => {
    sfx.pick();
    hbk.hidden = true;
  };
  hbk.querySelector('.hopen').onclick = () => {
    sfx.bookOpen();
    hbT = 0;
    hbP = 0;
    hbPage();
  };
}
function hbPage() {
  const T = HB[hbT],
    pg = T.pages[hbP];
  const html = typeof pg === 'function' ? pg() : pg;
  const flat = [];
  HB.forEach((t, ti) => t.pages.forEach((_, pi) => flat.push([ti, pi])));
  const k = flat.findIndex(([a, b]) => a === hbT && b === hbP);
  hbk.innerHTML = `<div class="top"><span style="display:inline-block;background:#000;color:#fff;font:800 13px/1 'Barlow Condensed',sans-serif;letter-spacing:.16em;padding:6px 10px;transform:rotate(-3deg);box-shadow:4px 4px 0 var(--red)">THE HANDBOOK</span><button class="x">CLOSE</button></div>
  <div class="htabs">${HB.map((t, i) => `<button class="${i === hbT ? 'on' : ''}" data-t="${i}">${t.tab}</button>`).join('')}</div>
  <div class="hpw"><div class="hpg">${html}</div></div>
  <div class="hnav"><button id="hpv" ${k <= 0 ? 'disabled' : ''}>‹ PREV</button><span>${k + 1} / ${flat.length}</span><button id="hnx" ${k >= flat.length - 1 ? 'disabled' : ''}>NEXT ›</button></div>`;
  hbk.querySelector('.x').onclick = () => {
    sfx.pick();
    hbk.hidden = true;
  };
  hbk.querySelectorAll('.htabs button').forEach(
    b =>
      (b.onclick = () => {
        sfx.pick();
        hbT = +b.dataset.t;
        hbP = 0;
        hbPage();
      })
  );
  const go = d => {
    const n = flat[k + d];
    if (!n) return;
    sfx.page();
    [hbT, hbP] = n;
    hbPage();
  };
  $('#hpv').onclick = () => go(-1);
  $('#hnx').onclick = () => go(1);
  const on = hbk.querySelector('.htabs .on');
  on && on.scrollIntoView({ inline: 'nearest', block: 'nearest' });
}

/* ---------- options and saving ---------- */
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch (e) {
      return false;
    }
  }
};
const RMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const OPT = Object.assign(
  { sound: 2, music: 2, sfx: 2, text: 1, size: 1, shake: RMO ? 0 : 1, flash: RMO ? 0 : 1, easy: 0, buzz: 1 },
  store.get('sg_opts', {})
);
/* comfort options: screen shake, flashes (fast wipes and flickers), and an easier-to-read font */
function applyComfort() {
  const h = document.documentElement.classList;
  h.toggle('noshake', !OPT.shake);
  h.toggle('noflash', !OPT.flash);
  h.toggle('easyfont', !!OPT.easy);
}
applyComfort();
const TSIZE = [0.88, 1, 1.18];
function applyTextSize() {
  document.documentElement.style.setProperty('--ts', TSIZE[OPT.size] || 1);
}
applyTextSize();
const MUSVOLS = [0.35, 0.65, 1],
  TXTSTEP = [1, 2, 4, 999];
function applySound() {
  soundMode = OPT.sound;
  soundOn = soundMode > 0;
  if (!soundOn) ambStop();
  if (soundMode < 2) {
    const w = Mus.want;
    musicStop();
    Mus.want = w;
  } else if (Mus.want) musicPlay(Mus.want);
}
function applyMusicVol() {
  const v = MUSVOLS[OPT.music];
  try {
    if (Mus.bus && AC) Mus.bus.gain.setTargetAtTime((Mus.src ? 0.8 : 0.55) * v, AC.currentTime, 0.1);
    if (Mus.audio) Mus.audio.volume = 0.6 * v;
  } catch (e) {}
}
soundMode = OPT.sound;
soundOn = soundMode > 0;
const LOCS = {
  arcade: 'The Quarter Moon',
  lowerlevel: 'Westhaven Mall, lower level',
  agency: 'The Agency',
  shop: 'Long Overdue Books',
  shopnight: 'Long Overdue Books, after closing',
  food: 'Westhaven Mall',
  corner: 'Westhaven Mall',
  fountain: 'Westhaven Mall',
  door: 'The other side',
  hall: "Saint Gruesome's Academy",
  dorm: "Saint Gruesome's, east dorm",
  dorm_dawn: "Saint Gruesome's, east dorm",
  classroom: "Saint Gruesome's Academy",
  piproom: "Saint Gruesome's, north tower",
  comics: 'Second Printing Comics',
  black: 'Westhaven Mall'
};
let CP = null,
  inGame = false;
/* A save remembers its spot by line number, plus a fingerprint of the lines around it. If the script has changed since the save
   was made (a line added or cut), loading finds those lines again instead of opening a line or two off. Saves made before
   fingerprints have none and load by line number. */
function opPrint(o) {
  if (!o) return '';
  let h = 0;
  const t = JSON.stringify(o, (k, v) => (typeof v === 'function' ? String(v) : k === 'seen' ? undefined : v)) || '';
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return h.toString(36);
}
function spotPrint(ops, i) {
  return [opPrint(ops[i - 1]), opPrint(ops[i]), opPrint(ops[i + 1])];
}
function findSpot(ops, i, fp) {
  if (!fp || !ops) return i;
  const score = j => spotPrint(ops, j).reduce((n, x, k) => n + (x === fp[k] ? (k === 1 ? 2 : 1) : 0), 0);
  if (score(i) === 4) return i;
  let best = i,
    bestScore = 2;
  for (let d = 1; d < ops.length; d++)
    for (const j of [i - d, i + d]) {
      if (j < 1 || j >= ops.length) continue;
      const sc = score(j);
      if (sc > bestScore) {
        best = j;
        bestScore = sc;
        if (sc === 4) return best;
      }
    }
  return best;
}
/* moves a save to where its fingerprint is found now, along with the sparkles it had already checked */
function realignCP(cp) {
  const at = findSpot(CHAPTERS[cp.ch || 1], cp.i, cp.fp),
    shift = at - cp.i;
  if (!shift) return cp;
  const seen = {};
  Object.keys(cp.seen || {}).forEach(k => (seen[+k + shift] = cp.seen[k]));
  return Object.assign({}, cp, { i: at, seen });
}
function checkpoint(i) {
  if (i === 0) return;
  const seen = {};
  SC().forEach((o, k) => {
    if (o.seen && o.seen.size) seen[k] = [...o.seen];
  });
  CP = {
    v: 1,
    ch: CUR,
    i,
    fp: spotPrint(SC(), i),
    S: JSON.parse(JSON.stringify(S)),
    seen,
    bg: curBg,
    cal: $('#cal').textContent,
    t: Date.now()
  };
  store.set('sg_save_auto', CP);
}
function loadCP(cp, recap) {
  cp = realignCP(cp);
  setSkip(false);
  setAuto(false);
  Object.keys(S).forEach(k => delete S[k]);
  Object.assign(S, JSON.parse(JSON.stringify(cp.S)));
  if (S.sus == null) S.sus = 0;
  CUR = cp.ch || 1;
  clearAllNested();
  SC().forEach((o, k) => {
    if (o.t === 'explore') o.seen = cp.seen && cp.seen[k] ? new Set(cp.seen[k]) : null;
  });
  stopTyping();
  clearBox();
  dropCard();
  spotsEl.innerHTML = '';
  panelEl.innerHTML = '';
  cut.hidden = true;
  cut.innerHTML = '';
  cut.style.overflowY = '';
  board.hidden = true;
  document.querySelectorAll('.pick').forEach(e => e.remove());
  stack = [];
  curBg = '';
  drawBg(cp.bg || 'black');
  susUpdate();
  $('#cal').textContent = cp.cal || '';
  inGame = true;
  CP = cp;
  stack.push({ ops: SC(), i: cp.i });
  if (recap && lastTime()) return;
  next();
}
/* loading a save opens on the last few lines read, so the player remembers where they were */
function lastTime() {
  const L = (S.log || []).slice(-3);
  if (!L.length) return false;
  showCut(
    `<div class="cutbg" style="background-image:url(${artPath(`bg_${curBg}`)})"></div><div class="ltime"><div class="kick">LAST TIME</div>${L.map(([w]) => `<div class="tl${w ? '' : ' nar'}">${w ? '<b></b>' : ''}<p></p></div>`).join('')}</div>`,
    { tapAfter: 500 }
  );
  cut.querySelectorAll('.tl').forEach((el, i) => {
    const [w, x] = L[i];
    if (w)
      el.querySelector('b').textContent = w
        .split('+')
        .map(n => NAMES[n] || n)
        .join(' & ');
    el.querySelector('p').textContent = x;
  });
  return true;
}
function slotInfo(cp) {
  if (!cp) return 'Empty';
  const d = new Date(cp.t);
  return `${cp.cal} · ${LOCS[cp.bg] || ''}<br>${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`;
}
function flash(t) {
  const f = document.createElement('div');
  f.className = 'msaved';
  f.textContent = t;
  $('#app').appendChild(f);
  sfx.confirm();
  setTimeout(() => f.remove(), 1100);
}
/* ---------- menu pages: main menu, extras, credits, new game, chapters, password ---------- */
const menuEl = document.createElement('div');
menuEl.className = 'menu';
menuEl.hidden = true;
function showMenu(kick, title, items, back) {
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">${kick}</div><h2>${title}</h2><div class="mlist"></div>${back ? '<button class="mback">BACK</button>' : ''}`;
  const L = menuEl.querySelector('.mlist');
  items.forEach(it => {
    if (it.note) {
      const p = document.createElement('p');
      p.className = 'mnote';
      p.innerHTML = it.note;
      L.appendChild(p);
      return;
    }
    const b = document.createElement('button');
    b.className = 'mb' + (it.cls ? ' ' + it.cls : '');
    b.innerHTML = `<span>${it.l}</span>${it.val != null ? `<span class="val">${it.val}</span>` : it.s ? `<small>${it.s}</small>` : ''}`;
    if (!it.off)
      b.onclick = () => {
        sfx.pick();
        it.fn();
      };
    else b.setAttribute('aria-disabled', 'true');
    L.appendChild(b);
  });
  if (back)
    menuEl.querySelector('.mback').onclick = () => {
      sfx.pick();
      back();
    };
  const f = menuEl.querySelector('.mb:not(.off)');
  f && f.focus({ preventScroll: true });
}
function closeMenu() {
  menuEl.hidden = true;
  menuEl.innerHTML = '';
}
function mainMenu() {
  const auto = store.get('sg_save_auto', null);
  showMenu(
    'THE AFTER HOURS AGENCY',
    'Main Menu',
    [
      auto
        ? {
            l: 'Continue',
            s: LOCS[auto.bg] || auto.cal,
            cls: 'red',
            fn: () => {
              closeMenu();
              startGame(auto, true);
            }
          }
        : null,
      { l: 'New Game', cls: auto ? '' : 'red', fn: newGameMenu },
      { l: 'Chapter Select', fn: chapterMenu },
      { l: 'Load Game', fn: () => loadMenu(mainMenu) },
      { l: 'Extras', fn: () => extrasMenu(mainMenu) },
      { l: 'How to Play', fn: () => helpMenu(mainMenu) },
      { l: 'Options', fn: () => optionsMenu(mainMenu) }
    ].filter(Boolean),
    closeMenu
  );
}
/* Extras: Achievements, the Scrapbook, Credits, Replay Intro (intro.js), and the Music Room (music_room.js),
   kept off the main and pause menus so neither needs scrolling */
function extrasMenu(back) {
  const me = () => extrasMenu(back);
  showMenu(
    'MORE',
    'Extras',
    [
      { l: 'Achievements', s: achCount(), fn: () => achMenu(me) },
      { l: 'Scrapbook', s: bookCount(), fn: () => bookMenu(me) },
      { l: 'Credits', fn: () => creditsMenu(me) },
      {
        l: 'Replay Intro',
        fn: () => {
          const prev = Mus.want;
          musicStop();
          musicPlay('title');
          playIntro(() => {
            if (prev && prev !== 'title') musicPlay(prev);
            me();
          });
        }
      },
      { l: 'Music Room', s: `${roomHeard().size} of ${ROOM_TRACKS.length}`, fn: () => musicRoom(me, Mus.want) }
    ],
    back
  );
}
function creditsMenu(back) {
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">CREDITS</div><h2>Saint Gruesome's Academy: Long Overdue</h2><div class="credits"><p>Based on <i>The After Hours Agency</i> by P. D. Hubbard</p><div class="cr"><small>STORY AND CHARACTERS</small><b>P. D. Hubbard</b></div><div class="cr"><small>ART DIRECTION</small><b>P. D. Hubbard</b></div><div class="cr"><small>MUSIC</small><b>P. D. Hubbard</b></div><div class="cr"><small>SOUND EFFECTS</small><b>From Pixabay</b></div><p class="thx">Thanks for playing.</p></div><button class="mback">BACK</button>`;
  menuEl.querySelector('.mback').onclick = () => {
    sfx.pick();
    back();
  };
}
function newGameMenu() {
  const auto = store.get('sg_save_auto', null);
  if (!auto) {
    closeMenu();
    startGame(null);
    return;
  }
  showMenu(
    'CASE FILES',
    'New Game',
    [
      {
        note: 'Start the case over from the beginning? Your save slots are kept, but the autosave will be replaced once you play.'
      },
      {
        l: 'Start New Game',
        cls: 'red',
        fn: () => {
          closeMenu();
          startGame(null);
        }
      }
    ],
    mainMenu
  );
}
/* Chapter One counts as finished if it was recorded, or if any save sits at its end screen (saves from before chapter tracking) */
function ch1Done() {
  const e = store.get('sg_ch1_end', null);
  if (e) return e;
  const endI = SCRIPT.findIndex(o => o.t === 'end');
  for (const k of ['auto', ...SLOTS]) {
    const cp = store.get('sg_save_' + k, null);
    if (cp && (cp.ch || 1) === 1 && endI >= 0 && cp.i >= endI) {
      const r = { S: cp.S, t: cp.t };
      store.set('sg_ch1_end', r);
      return r;
    }
  }
  return null;
}
/* Chapter Two stays locked until someone enters the secret password */
const CH2_PASS = 'gruesome';
const ch2Open = () => !!store.get('sg_ch2_open', null);
const FRESH = () => ({
  bonds: { sloane: 0, beck: 0, rafe: 0 },
  clues: [],
  item: null,
  flags: {},
  met: [],
  partner: null,
  skills: { book: 0, read: 0, sneak: 0, nerve: 0, manners: 0 }
});
/* Chapter Two starts from the end of Chapter One, or from a plain start if this browser never finished it */
function ch2Snap() {
  const e = ch1Done();
  if (e) return e.S;
  const s = FRESH();
  Object.assign(s.flags, { gotLens: true, gotCam: true, gotSpider: true, metDax: true });
  s.item = 'Flashlight';
  return s;
}
/* Chapter Two shows COMING SOON. Five quick taps on it (all within two seconds) open the password box;
   each tap before that gives it a small shake. */
function secretTaps(onOpen) {
  let n = 0,
    t0 = 0;
  return el => {
    const now = Date.now();
    if (now - t0 > 2000) n = 0;
    if (!n) t0 = now;
    if (++n >= 5) {
      n = 0;
      sfx.pick();
      onOpen();
      return;
    }
    if (el) {
      el.classList.remove('tapnudge');
      void el.offsetWidth;
      el.classList.add('tapnudge');
    }
  };
}
function pwMenu(onOk, back) {
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">CHAPTER 02</div><h2>Locked</h2><div class="mlist"><p class="mnote">Enter the secret password to unlock Chapter Two.</p><input class="pwin" id="pwin" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Password" aria-label="Password"><p class="mnote pwbad" id="pwbad" hidden>That's not the password.</p><button class="mb red" id="pwgo"><span>Unlock</span></button></div><button class="mback">BACK</button>`;
  const inp = $('#pwin'),
    bad = $('#pwbad'),
    go = () => {
      if (inp.value.trim().toLowerCase() === CH2_PASS) {
        store.set('sg_ch2_open', 1);
        flash('UNLOCKED');
        onOk();
      } else {
        sfx.error();
        bad.hidden = false;
        inp.classList.remove('shk');
        void inp.offsetWidth;
        inp.classList.add('shk');
        inp.select();
      }
    };
  $('#pwgo').onclick = () => {
    sfx.pick();
    go();
  };
  inp.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') go();
  });
  menuEl.querySelector('.mback').onclick = () => {
    sfx.pick();
    back();
  };
  inp.focus();
}
function chapterMenu() {
  const open = ch2Open();
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">CASE FILES</div><h2>Chapter Select</h2><div class="chs"><button class="chc" id="ch1" style="background-image:url(art/ui/ch1_card.webp)"><span class="chsh"></span><span class="num">01</span><span class="play">PLAY</span><span class="tt"><b>Long Overdue</b><span>WESTHAVEN MALL · LOWER LEVEL</span></span></button>${open ? `<button class="chc" id="ch2" style="background-image:url(art/ui/ch2_card.webp)"><span class="chsh"></span><span class="num">02</span><span class="play">PLAY</span><span class="tt"><b>Transfer Students</b><span>SAINT GRUESOME'S ACADEMY</span></span></button>` : `<div style="position:relative"><button class="chc lock" id="ch2" style="background-image:url(art/ui/ch2_card.webp);cursor:pointer" aria-label="Chapter Two, coming soon"><span class="chsh"></span><span class="num">02</span><span class="tt"><b>???</b><span>LOCATION UNKNOWN</span></span></button><span class="soon">COMING SOON</span></div>`}<div class="chrow"><b>03</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>04</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>05</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>06</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>07</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>08</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>09</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>10</b><span>???</span><em>COMING SOON</em></div></div><button class="mback">BACK</button>`;
  menuEl.querySelector('#ch1').onclick = () => {
    sfx.pick();
    closeMenu();
    startGame(null);
  };
  const tap = secretTaps(() => pwMenu(chapterMenu, chapterMenu)),
    c2 = menuEl.querySelector('#ch2');
  c2.onclick = () => {
    if (open) {
      sfx.pick();
      closeMenu();
      startChapter(2, ch2Snap(), RECAP2);
    } else tap(c2);
  };
  menuEl.querySelector('.mback').onclick = () => {
    sfx.pick();
    mainMenu();
  };
  menuEl.querySelector('#ch1').focus({ preventScroll: true });
}
const SLOTS = [1, 2, 3, 4, 5];
function loadMenu(back) {
  const items = ['auto', ...SLOTS].map(n => {
    const cp = store.get('sg_save_' + n, null);
    return {
      l: n === 'auto' ? 'Autosave' : 'Slot ' + n,
      s: slotInfo(cp),
      cls: cp ? '' : 'off',
      off: !cp,
      fn: () => {
        closeMenu();
        startGame(cp, true);
      }
    };
  });
  if (SLOTS.some(n => store.get('sg_save_' + n, null)))
    items.push({ l: 'Delete a Save', fn: () => deleteMenu(back) });
  items.push({ l: 'Move Saves', s: 'Back up your saves, or move them to another device', fn: () => moveMenu(back) });
  showMenu('CASE FILES', 'Load Game', items, back);
}
/* ---------- save codes and save files (Move Saves) ---------- */
/* Move Saves: everything the game keeps on this device (saves, achievements, Scrapbook, options) packed into one code,
   either downloaded as a save file (kept in Files or Drive, so clearing the browser loses nothing) or copied to paste on another device.
   The code is gzipped where the browser can (SG1.), plain otherwise (SG0.); text history is left out of the saves to keep it short. */
const MOVE_SKIP = new Set(['sg_read', 'sg_display']);
function packSaves() {
  const o = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!/^sg_/.test(k) || MOVE_SKIP.has(k)) continue;
    let v = store.get(k, null);
    if (v && typeof v === 'object') {
      v = JSON.parse(JSON.stringify(v));
      if (v.S) delete v.S.log;
    }
    o[k] = v;
  }
  return o;
}
const b64 = u => {
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
};
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function saveCode() {
  const j = new TextEncoder().encode(JSON.stringify(packSaves()));
  if (window.CompressionStream) {
    const z = new Uint8Array(
      await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
    );
    return 'SG1.' + b64(z);
  }
  return 'SG0.' + b64(j);
}
async function readCode(c) {
  c = c.replace(/\s+/g, '');
  const m = /^SG([01])\.(.+)$/.exec(c);
  if (!m) throw 0;
  let u = unb64(m[2]);
  if (m[1] === '1') {
    if (!window.DecompressionStream) throw 0;
    u = new Uint8Array(
      await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    );
  }
  const o = JSON.parse(new TextDecoder().decode(u));
  if (!o || typeof o !== 'object' || !Object.keys(o).every(k => /^sg_/.test(k))) throw 0;
  return o;
}
function moveMenu(back) {
  showMenu(
    'CASE FILES',
    'Move Saves',
    [
      {
        note: 'Download a save file to keep your saves, achievements, and Scrapbook safe, even if this browser is cleared, or use a save code to move them to another device.'
      },
      { l: 'Download Save File', s: 'Keep it in Files or Drive', fn: downloadSave },
      { l: 'Load Save File', fn: () => loadSaveFile(back) },
      { l: 'Copy Save Code', fn: () => copyMenu(back) },
      { l: 'Paste a Save Code', fn: () => pasteMenu(back) }
    ],
    () => loadMenu(back)
  );
}
async function copyMenu(back) {
  const code = await saveCode();
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">CASE FILES</div><h2>Your Save Code</h2><div class="mlist"><p class="mnote">Copy the whole code, then paste it on your other device under Load Game, Move Saves.</p><textarea class="scode" id="scode" readonly></textarea><button class="mb red" id="scopy"><span>Copy</span></button></div><button class="mback">BACK</button>`;
  const ta = $('#scode');
  ta.value = code;
  ta.onclick = () => ta.select();
  $('#scopy').onclick = async () => {
    sfx.pick();
    try {
      await navigator.clipboard.writeText(code);
      flash('COPIED');
    } catch (e) {
      ta.select();
      try {
        document.execCommand('copy');
        flash('COPIED');
      } catch (e2) {}
    }
  };
  menuEl.querySelector('.mback').onclick = () => {
    sfx.pick();
    moveMenu(back);
  };
}
/* the save code as a file: shared to Files or Drive where the phone allows it, downloaded otherwise */
async function downloadSave() {
  const code = await saveCode(),
    d = new Date(),
    name = `SaintGruesomes-save-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.txt`,
    file = new File([code], name, { type: 'text/plain' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "Saint Gruesome's save" });
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  flash('DOWNLOADED');
}
function loadSaveFile(back) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.txt,text/plain';
  inp.onchange = async () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    let o;
    try {
      o = await readCode(await f.text());
    } catch (e) {
      sfx.error();
      showMenu('CASE FILES', "That File Didn't Work", [{ note: "That isn't a Saint Gruesome's save file. Pick the file you downloaded from Move Saves." }], () => moveMenu(back));
      return;
    }
    replaceMenu(o, () => moveMenu(back));
  };
  inp.click();
}
/* replacing everything on this device with a save code or save file, after asking */
function replaceMenu(o, cancel) {
  showMenu(
    'CASE FILES',
    'Replace This Device?',
    [
      {
        note: 'This replaces the saves, achievements, and Scrapbook on this device with the ones you loaded.'
      },
      {
        l: 'Replace Them',
        cls: 'red',
        fn: () => {
          const keep = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (/^sg_/.test(k) && !MOVE_SKIP.has(k)) keep.push(k);
          }
          keep.forEach(k => localStorage.removeItem(k));
          Object.entries(o).forEach(([k, v]) => store.set(k, v));
          flash('LOADED');
          setTimeout(() => location.reload(), 900);
        }
      },
      { l: 'Cancel', fn: cancel }
    ],
    cancel
  );
}
function pasteMenu(back) {
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">CASE FILES</div><h2>Paste a Save Code</h2><div class="mlist"><textarea class="scode" id="scode" placeholder="Paste your save code here" spellcheck="false" autocapitalize="off"></textarea><p class="mnote pwbad" id="sbad" hidden>That code didn't work. Make sure you copied the whole thing.</p><button class="mb red" id="sload"><span>Load This Code</span></button></div><button class="mback">BACK</button>`;
  const ta = $('#scode');
  ta.addEventListener('keydown', e => e.stopPropagation());
  $('#sload').onclick = async () => {
    sfx.pick();
    let o;
    try {
      o = await readCode(ta.value);
    } catch (e) {
      sfx.error();
      $('#sbad').hidden = false;
      return;
    }
    replaceMenu(o, () => pasteMenu(back));
  };
  menuEl.querySelector('.mback').onclick = () => {
    sfx.pick();
    moveMenu(back);
  };
}
/* ---------- save, load, and delete ---------- */
/* deleting asks first; the autosave can't be deleted */
function deleteMenu(back) {
  const full = SLOTS.filter(n => store.get('sg_save_' + n, null));
  if (!full.length) {
    loadMenu(back);
    return;
  }
  showMenu(
    'CASE FILES',
    'Delete a Save',
    full.map(n => ({
      l: 'Slot ' + n,
      s: slotInfo(store.get('sg_save_' + n, null)),
      fn: () =>
        showMenu(
          'CASE FILES',
          `Delete Slot ${n}?`,
          [
            { note: "This save will be gone for good. Your other saves and the autosave aren't touched." },
            {
              l: 'Delete It',
              cls: 'red',
              fn: () => {
                try {
                  localStorage.removeItem('sg_save_' + n);
                } catch (e) {}
                flash('DELETED');
                deleteMenu(back);
              }
            },
            { l: 'Keep It', fn: () => deleteMenu(back) }
          ],
          () => deleteMenu(back)
        )
    })),
    () => loadMenu(back)
  );
}
function saveMenu(back = pauseMenu) {
  if (!CP) {
    showMenu(
      'CASE FILES',
      'Save Game',
      [{ note: "There's nothing to save yet. Play a little further first." }],
      back
    );
    return;
  }
  const items = SLOTS.map(n => {
    const cp = store.get('sg_save_' + n, null);
    const put = () => {
      const ok = store.set('sg_save_' + n, Object.assign({}, CP, { t: Date.now() }));
      if (ok) {
        flash('SAVED');
        saveMenu(back);
      } else
        showMenu(
          'CASE FILES',
          'Save Game',
          [{ note: "This browser won't let the game save right now." }],
          back
        );
    };
    return {
      l: 'Slot ' + n,
      s: slotInfo(cp),
      fn: cp
        ? () =>
            showMenu(
              'CASE FILES',
              `Save Over Slot ${n}?`,
              [
                {
                  note: `Slot ${n} already has a save from ${cp.cal}${LOCS[cp.bg] ? ', ' + LOCS[cp.bg] : ''}. Saving here replaces it.`
                },
                { l: 'Save Over It', cls: 'red', fn: put },
                { l: 'Cancel', fn: () => saveMenu(back) }
              ],
              () => saveMenu(back)
            )
        : put
    };
  });
  showMenu(
    'CASE FILES',
    'Save Game',
    [
      {
        note: 'Saves keep your place from the start of the current moment, along with your clues, bonds, and items.'
      },
      ...items
    ],
    back
  );
}
/* ---------- Options page: Sound, Reading, and Screen pages, and Delete All Data ---------- */
/* Options opens to three pages (Sound, Reading, Screen) so no page needs scrolling, plus Delete All Data */
function optionsMenu(back) {
  showMenu(
    'SETTINGS',
    'Options',
    [
      { l: 'Sound', fn: () => optSound(back) },
      { l: 'Reading', fn: () => optRead(back) },
      { l: 'Screen', fn: () => optScreen(back) },
      { l: 'Delete All Data', cls: 'red', fn: () => wipeMenu(back) }
    ],
    back
  );
}
function optSound(back) {
  const save = () => store.set('sg_opts', OPT);
  showMenu(
    'SETTINGS',
    'Sound',
    [
      {
        l: 'Sound',
        val: ['OFF', 'EFFECTS', 'ALL'][OPT.sound],
        fn: () => {
          OPT.sound = (OPT.sound + 2) % 3;
          save();
          applySound();
          optSound(back);
        }
      },
      {
        l: 'Music volume',
        val: ['LOW', 'MEDIUM', 'HIGH'][OPT.music],
        fn: () => {
          OPT.music = (OPT.music + 1) % 3;
          save();
          applyMusicVol();
          optSound(back);
        }
      },
      {
        l: 'Effects volume',
        val: ['LOW', 'MEDIUM', 'HIGH'][OPT.sfx],
        fn: () => {
          OPT.sfx = (OPT.sfx + 1) % 3;
          save();
          sfx.pick();
          optSound(back);
        }
      },
      'vibrate' in navigator
        ? {
            l: 'Vibration',
            val: OPT.buzz ? 'ON' : 'OFF',
            fn: () => {
              OPT.buzz = OPT.buzz ? 0 : 1;
              save();
              buzz(40);
              optSound(back);
            }
          }
        : null
    ].filter(Boolean),
    () => optionsMenu(back)
  );
}
function optRead(back) {
  const save = () => store.set('sg_opts', OPT);
  showMenu(
    'SETTINGS',
    'Reading',
    [
      {
        l: 'Text speed',
        val: ['SLOW', 'NORMAL', 'FAST', 'INSTANT'][OPT.text],
        fn: () => {
          OPT.text = (OPT.text + 1) % 4;
          save();
          optRead(back);
        }
      },
      {
        l: 'Text size',
        val: ['SMALL', 'NORMAL', 'LARGE'][OPT.size],
        fn: () => {
          OPT.size = (OPT.size + 1) % 3;
          save();
          applyTextSize();
          optRead(back);
        }
      },
      {
        l: 'Easy-read font',
        val: OPT.easy ? 'ON' : 'OFF',
        fn: () => {
          OPT.easy = OPT.easy ? 0 : 1;
          save();
          applyComfort();
          optRead(back);
        }
      }
    ].filter(Boolean),
    () => optionsMenu(back)
  );
}
function optScreen(back) {
  const save = () => store.set('sg_opts', OPT);
  showMenu(
    'SETTINGS',
    'Screen',
    [
      {
        l: 'Screen shake',
        val: OPT.shake ? 'ON' : 'OFF',
        fn: () => {
          OPT.shake = OPT.shake ? 0 : 1;
          save();
          applyComfort();
          optScreen(back);
        }
      },
      {
        l: 'Flashes',
        val: OPT.flash ? 'ON' : 'OFF',
        fn: () => {
          OPT.flash = OPT.flash ? 0 : 1;
          save();
          applyComfort();
          optScreen(back);
        }
      },
      {
        l: 'Auto-detect screen',
        val: sgDisplay.get().auto === false ? 'OFF' : 'ON',
        fn: () => {
          const o = sgDisplay.get();
          if (o.auto === false) {
            o.auto = true;
          } else {
            o.auto = false;
            o.mode = sgDisplay.mode();
          }
          sgDisplay.set(o);
          optScreen(back);
        }
      },
      {
        l: 'Screen size',
        val: sgDisplay.mode().toUpperCase() + (sgDisplay.get().auto === false ? '' : ' (AUTO)'),
        fn: () => {
          const L = ['phone', 'tablet', 'desktop'],
            o = sgDisplay.get();
          o.mode = L[(L.indexOf(sgDisplay.mode()) + 1) % 3];
          o.auto = false;
          sgDisplay.set(o);
          optScreen(back);
        }
      }
    ].filter(Boolean),
    () => optionsMenu(back)
  );
}
/* Delete All Data: erases everything the game keeps on this device (every sg_ key), then restarts at the title screen */
function wipeMenu(back) {
  showMenu(
    'SETTINGS',
    'Delete Everything?',
    [
      {
        note: "This erases every save, the autosave, your achievements, the Scrapbook, and your settings on this device. It can't be undone."
      },
      {
        l: 'Delete Everything',
        cls: 'red',
        fn: () => {
          const all = [];
          try {
            for (let i = 0; i < localStorage.length; i++) {
              const k = localStorage.key(i);
              if (/^sg_/.test(k)) all.push(k);
            }
            all.forEach(k => localStorage.removeItem(k));
          } catch (e) {}
          flash('DELETED');
          setTimeout(() => location.reload(), 900);
        }
      },
      { l: 'Keep It All', fn: () => optionsMenu(back) }
    ],
    () => optionsMenu(back)
  );
}
/* ---------- pause menu and starting a chapter ---------- */
function pauseMenu() {
  showMenu(
    $('#cal').textContent || 'PAUSED',
    'Paused',
    [
      { l: 'Resume', cls: 'red', fn: closeMenu },
      { l: 'Save Game', fn: saveMenu },
      { l: 'Load Game', fn: () => loadMenu(pauseMenu) },
      { l: 'Extras', fn: () => extrasMenu(pauseMenu) },
      { l: 'How to Play', fn: () => helpMenu(pauseMenu) },
      { l: 'Options', fn: () => optionsMenu(pauseMenu) },
      {
        l: 'Title Screen',
        fn: () =>
          showMenu(
            'PAUSED',
            'Return to Title?',
            [
              {
                note: 'The game autosaves as you play, so Continue on the main menu brings you back to this moment.'
              },
              {
                l: 'Return to Title',
                cls: 'red',
                fn: () => {
                  location.reload();
                }
              },
              { l: 'Keep Playing', fn: closeMenu }
            ],
            pauseMenu
          )
      }
    ],
    closeMenu
  );
}
function startChapter(n, snap, pre) {
  ac();
  if (AC && AC.state === 'suspended') AC.resume();
  const st = $('#start');
  if (st) st.remove();
  beginChapter(n, JSON.parse(JSON.stringify(snap)), pre);
}
function startGame(cp, recap) {
  ac();
  if (AC && AC.state === 'suspended') AC.resume();
  const st = $('#start');
  if (st) st.remove();
  if (cp) loadCP(cp, recap);
  else beginChapter(1, FRESH());
}
$('#app').appendChild(menuEl);
$('#app').appendChild(hbk);
$('#iv').onclick = () => {
  sfx.pick();
  showInv();
};
$('#go').onclick = e => {
  e.stopPropagation();
  sfx.pick();
  mainMenu();
};
/* ---------- home-screen app (service worker) ---------- */
/* home-screen app: sw.js keeps the game working offline. Every visit saves the code it's running; the full download of pictures and music only happens once the game is installed. */
if ('serviceWorker' in navigator)
  addEventListener('load', () => {
    navigator.serviceWorker
      .register('sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(g => {
        const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
        const code = [...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(
          e => e.src || e.href
        );
        if (g.active) g.active.postMessage({ code, all: app });
      })
      .catch(() => {});
  });
