/* Achievements and what the game remembers across playthroughs on this device.
   Loads after the chapters. It watches the story as it runs (by wrapping exec, cutPic, caught, and cutEnd) instead of changing the chapter scripts.
   CONTENTS (search for the dashed headings)
     the achievements list
     what this device remembers
     the pop-up banner
     checks after every step
     Achievements page
     Scrapbook */
/* ---------- the achievements list ---------- */
const ACH = [
  { id: 'shut', t: 'Open and Shut', d: `Find all ${CH_CLUES[1].length} clues in Chapter One across your playthroughs.`, img: 'i_polaroid' },
  { id: 'extra', t: 'Extra Credit', d: `Find all ${CH_CLUES[2].length} clues in Chapter Two across your playthroughs.`, img: 'i_polaroid_sticker' },
  {
    id: 'interview',
    t: 'Full Interview',
    d: 'Talk to all three: Ms. Dunmore, Wren, and Mr. Abernathy.',
    img: 'i_pen'
  },
  {
    id: 'packing',
    t: 'Packing Expert',
    d: 'Pack the flashlight, the granola bars, and the masking tape at least once each.',
    img: 'i_Flashlight'
  },
  {
    id: 'photo',
    t: 'Evidence Gets a Photo',
    d: 'Take a Polaroid of the wet stamp.',
    img: 'i_Polaroid_Camera'
  },
  { id: 'ink', t: 'Purple Thumb', d: 'Touch the wet ink.', img: 'i_ink', hide: true },
  { id: 'rankS', t: 'Sharp as a Tack', d: 'Get an S rank on any chapter.', img: 'stamp' },
  { id: 'model', t: 'Model Transfer Student', d: 'Finish Chapter Two with no suspicion.', img: 'i_Schedule' },
  { id: 'wisp', t: 'Wisp Manners', d: 'Greet Pip the proper way.', img: 'p_pip' },
  { id: 'runt', t: 'Runt', d: 'Get caught by Ottoline.', img: 'p_ottoline', hide: true },
  { id: 'cards', t: 'Library Card Holder', d: 'Earn a stamp in all five skills.', img: 'i_book' },
  {
    id: 'friends',
    t: 'Making Friends',
    d: "Uncover at least one line in every friend's file.",
    img: 'i_spider'
  },
  { id: 'freetime', t: 'Free Time Well Spent', d: 'See all twelve free-time pictures.', img: 'ft_ch1_beck' }
];
const ALL_FRIENDS = ['sloane', 'beck', 'rafe', 'wren', 'dax', 'pip', 'ottoline'];
const FT_ALL = [
  'ft_ch1_beck',
  'ft_ch1_rafe',
  'ft_ch1_sloane',
  'ft_ch1_fountain',
  'ft_ch2_beck',
  'ft_ch2_rafe',
  'ft_ch2_shop',
  'ft_ch2_sloane',
  'ft_ch2_eve_beck',
  'ft_ch2_eve_rafe',
  'ft_ch2_eve_sloane',
  'ft_ch2_eve_dax'
];
/* ---------- what this device remembers ---------- */
const MEM = Object.assign(
  { clues: [], items: [], met: [], ft: [], skills: [], friends: [], pics: [] },
  store.get('sg_mem', {})
);
const GOT = store.get('sg_ach', {});
function remember(k, v) {
  if (!MEM[k].includes(v)) {
    MEM[k].push(v);
    store.set('sg_mem', MEM);
  }
}
const hasAll = (k, list) => list.every(x => MEM[k].includes(x));
/* ---------- the pop-up banner ---------- */
/* the pop-up: a dark banner slides down from the top, one at a time */
const achQ = [];
let achBusy = false;
function unlock(id) {
  if (GOT[id]) return;
  const a = ACH.find(x => x.id === id);
  if (!a) return;
  GOT[id] = Date.now();
  store.set('sg_ach', GOT);
  buzz(30);
  achQ.push(a);
  if (!achBusy) achNext();
}
function achNext() {
  const a = achQ.shift();
  if (!a) {
    achBusy = false;
    return;
  }
  achBusy = true;
  const p = document.createElement('div');
  p.className = 'achpop';
  p.innerHTML = `<span class="ai"><img src="${artPath(a.img)}" alt=""></span><span class="at"><small>ACHIEVEMENT UNLOCKED</small><b>${a.t}</b></span>`;
  $('#app').appendChild(p);
  try {
    sfx.bond();
  } catch (e) {}
  setTimeout(() => p.classList.add('out'), 3600);
  setTimeout(() => {
    p.remove();
    achNext();
  }, 4100);
}
/* ---------- checks after every step ---------- */
/* checks that run after every step of the story */
function achScan(op) {
  if (!inGame) return;
  S.clues.forEach(c => remember('clues', c));
  if (S.item) remember('items', S.item);
  (S.met || []).forEach(w => remember('met', w));
  Object.keys(S.skills || {}).forEach(k => {
    if (S.skills[k] > 0) remember('skills', k);
  });
  fileFriends().forEach(w => {
    if (linesOf(w) > 0) remember('friends', w);
  });
  if (hasAll('clues', CH_CLUES[1])) unlock('shut');
  if (hasAll('clues', CH_CLUES[2])) unlock('extra');
  if (hasAll('met', ['dunmore', 'wren', 'abernathy'])) unlock('interview');
  if (hasAll('items', ['Flashlight', 'Granola bars', 'Masking tape'])) unlock('packing');
  if (S.clues.includes('Photo of a stamp made with no one there')) unlock('photo');
  if (S.flags.ink) unlock('ink');
  if (
    hasAll(
      'skills',
      SKILLS.map(x => x[0])
    )
  )
    unlock('cards');
  if (hasAll('friends', ALL_FRIENDS)) unlock('friends');
  if (hasAll('ft', FT_ALL)) unlock('freetime');
  if (op && op.t === 'stamp' && op.k === 'manners' && CUR === 2 && curBg === 'classroom') unlock('wisp');
}
{
  const ex = exec;
  exec = function (op, frame) {
    const r = ex(op, frame);
    try {
      achScan(op);
    } catch (e) {}
    return r;
  };
}
{
  const cp = cutPic;
  cutPic = function (img, cap) {
    const i = new Image();
    i.onload = () => {
      remember('pics', img);
      if (FT_ALL.includes(img)) {
        remember('ft', img);
        if (hasAll('ft', FT_ALL)) unlock('freetime');
      }
    };
    i.src = `${artPath(img)}`;
    return cp(img, cap);
  };
}
{
  const cpo = cutPolaroid;
  cutPolaroid = function (img) {
    remember('pics', img || 'polaroid');
    return cpo(img);
  };
}
{
  const cg = caught;
  caught = function () {
    unlock('runt');
    return cg();
  };
}
{
  const ce = cutEnd;
  cutEnd = function () {
    if (rankOf() === 'S') unlock('rankS');
    if (CUR === 2 && !(S.sus > 0)) unlock('model');
    return ce();
  };
}
/* ---------- Achievements page ---------- */
/* the Achievements page */
function achMenu(back) {
  const n = ACH.filter(a => GOT[a.id]).length;
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">${n} OF ${ACH.length} UNLOCKED</div><h2>Achievements</h2><div class="achs">${ACH.map(
    a => {
      const g = !!GOT[a.id],
        sec = a.hide && !g;
      return `<div class="ach${g ? ' on' : ''}"><span class="ai">${sec ? '<i>?</i>' : `<img src="${artPath(a.img)}" alt="">`}</span><span class="at"><b>${sec ? '???' : a.t}</b><small>${sec ? 'Keep playing to find this one.' : a.d}</small></span>${g ? '<em>UNLOCKED</em>' : ''}</div>`;
    }
  ).join('')}</div><button class="mback">BACK</button>`;
  menuEl.querySelector('.mback').onclick = () => {
    sfx.pick();
    back();
  };
}
const achCount = () => `${ACH.filter(a => GOT[a.id]).length} of ${ACH.length}`;
/* ---------- Scrapbook ---------- */
/* the Scrapbook: every picture seen on this device, to look at again (saves from before the Scrapbook count from their clues) */
const BOOK = [
  ['ft_ch1_beck', 'Split a pretzel with Beck', 1],
  ['ft_ch1_rafe', 'Sit with Rafe while he sketches', 1],
  ['ft_ch1_sloane', 'Go over the case with Sloane', 1],
  ['ft_ch1_fountain', 'People-watch by the fountain', 1],
  ['ft_ch1_arcade', 'Late games at the Quarter Moon', 1],
  ['ft_ch1_deck', 'Hide-and-seek in the parking deck', 1],
  ['ft_ch1_mom', 'Run home to eat with Mom', 1],
  ['polaroid', 'The wet stamp', 1],
  ['ft_ch2_beck', 'Help Beck sort his case notes', 2],
  ['ft_ch2_rafe', 'Go with Rafe to Second Printing Comics', 2],
  ['ft_ch2_sloane', 'Walk with Sloane to pay the rent', 2],
  ['ft_ch2_shop', 'Help out at Long Overdue Books', 2],
  ['ft_ch2_eve_beck', 'Eat dinner with Beck at the food court', 2],
  ['ft_ch2_eve_rafe', 'Watch the sun go down with Rafe', 2],
  ['ft_ch2_eve_sloane', 'Help Sloane with the agency money', 2],
  ['ft_ch2_eve_dax', "Dig through Dax's half-off bin", 2],
  ['pip_sketch', "Rafe's sketch of Pip", 2],
  ['polaroid_sticker', 'The price sticker', 2]
];
const seenPic = id =>
  MEM.pics.includes(id) ||
  MEM.ft.includes(id) ||
  (id === 'polaroid' && MEM.clues.includes('Photo of a stamp made with no one there')) ||
  ((id === 'polaroid_sticker' || id === 'pip_sketch') &&
    MEM.clues.includes("Long Overdue price sticker in Pip's room"));
const bookCount = () => `${BOOK.filter(b => seenPic(b[0])).length} of ${BOOK.length}`;
function bookMenu(back) {
  menuEl.hidden = false;
  const CH = ['', 'CHAPTER ONE', 'CHAPTER TWO'];
  menuEl.innerHTML = `<div class="mk">${bookCount().toUpperCase()} PICTURES</div><h2>Scrapbook</h2><div class="sbook">${[
    1, 2
  ]
    .map(
      c =>
        `<h3>${CH[c]}</h3><div class="sgrid">${BOOK.filter(b => b[2] === c)
          .map(([id, t]) =>
            seenPic(id)
              ? `<button class="spic" data-id="${id}"><img src="${artPath(id)}" alt=""><span>${t}</span></button>`
              : `<div class="spic lock"><i>?</i><span>???</span></div>`
          )
          .join('')}</div>`
    )
    .join('')}</div><button class="mback">BACK</button>`;
  menuEl.querySelectorAll('button.spic').forEach(
    b =>
      (b.onclick = () => {
        sfx.pick();
        const [id, t] = BOOK.find(x => x[0] === b.dataset.id);
        menuEl.innerHTML = `<div class="mk">SCRAPBOOK</div><h2>${t}</h2><div class="sview"><img src="${artPath(id)}" alt=""></div><button class="mback">BACK</button>`;
        menuEl.querySelector('.mback').onclick = () => {
          sfx.pick();
          bookMenu(back);
        };
      })
  );
  menuEl.querySelector('.mback').onclick = () => {
    sfx.pick();
    back();
  };
}
