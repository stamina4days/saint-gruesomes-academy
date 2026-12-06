/* Game state, library cards, friend files, and character names.
   CONTENTS (search for the dashed headings)
     game state
     library cards and friend files
     character names and tags */
/* ---------- game state ---------- */
const $ = s => document.querySelector(s);
const sw = $('#sw'),
  world = $('#world'),
  stage = $('#stage'),
  bgEl = $('#bg'),
  spotsEl = $('#spots'),
  panelEl = $('#panel'),
  box = $('#box'),
  cut = $('#cut'),
  board = $('#board');
const S = {
  bonds: { sloane: 0, beck: 0, rafe: 0 },
  clues: [],
  item: null,
  flags: {},
  met: [],
  partner: null,
  skills: { book: 0, read: 0, sneak: 0, nerve: 0, manners: 0 }
};
/* ---------- library cards and friend files ---------- */
const SKILLS = [
  ['book', 'BOOK SMARTS', 'Knowing books, editions, and prices.'],
  ['read', 'READ PEOPLE', 'Telling when someone is hiding something.'],
  ['sneak', 'SNEAK', 'Moving without being noticed.'],
  ['nerve', 'NERVE', 'Staying put when things get scary.'],
  ['manners', 'MONSTER MANNERS', "Passing as a monster. Saint Gruesome's only."]
];
const FILES = {
  sloane: [
    'Runs the agency. Handles every deal, including the rent with Dax.',
    'Never lets anyone else carry the Finder.',
    "Doesn't talk about her family, so I don't ask."
  ],
  beck: [
    'Writes down everything, even the things nobody said.',
    'Has known Sloane longer than anyone else in the agency.',
    'Thinks every case goes better with snacks, and is usually right.'
  ],
  rafe: [
    'Always drawing. His sketches catch things the rest of us miss.',
    'Was the only one who called me by my name when I was still the trainee.',
    "Doesn't say much, so when he does, everybody listens."
  ],
  wren: ['Works afternoons and Saturdays, and knows where every book in the shop is shelved.'],
  dax: ["Rents Sloane the back room for twenty dollars a month and never asks what it's for."],
  pip: [
    'Volunteered to show us around before anybody asked him to.',
    'His glow keeps going out, and he always makes the joke about it first.'
  ],
  ottoline: ['Hall prefect. Writes everything down, and so far most of it is probably about us.']
};
const ART = { dax: false };
(function () {
  let n = 0;
  ['art/characters/dax/d_dax.webp', 'art/backgrounds/bg_comics.webp'].forEach(u => {
    const im = new Image();
    im.onload = () => {
      if (++n === 2) ART.dax = true;
    };
    im.src = u;
  });
})();
const FILE_LEN = 8;
function skillOf(k) {
  const n = (S.skills || {})[k] || 0;
  return { n, lvl: Math.min(5, Math.floor(n / 5) + 1), inLvl: n >= 20 ? 5 : n % 5 };
}
function addStamp(k) {
  S.skills = S.skills || { book: 0, read: 0, sneak: 0, nerve: 0, manners: 0 };
  S.skills[k] = (S.skills[k] || 0) + 1;
  const sk = SKILLS.find(x => x[0] === k),
    st = skillOf(k);
  setTimeout(() => {
    sfx.stamp();
    cardFx(
      'cardfx',
      `<div class="k">STAMP EARNED</div><div class="n"><span>${sk[1]}</span><span class="st">AHA!</span></div><div class="m">${st.inLvl === 0 ? 'LEVEL ' + st.lvl : st.inLvl + ' of 5 stamps'}</div>`,
      3900
    );
  }, 250);
  if (typeof firstTip === 'function') firstTip('tipStamp');
}
/* ---------- character names and tags ---------- */
const TAG = {
  dax: "COMIC BOOK SHOP OWNER<br>THE AGENCY'S LANDLORD",
  tamsin: "THE NEWEST DETECTIVE<br>(THAT'S YOU)",
  sloane: 'AGENCY LEADER',
  beck: 'KEEPS THE NOTES',
  rafe: 'ALWAYS DRAWING',
  pryce: 'OWNER, LONG OVERDUE BOOKS',
  dunmore: 'INSURANCE INVESTIGATOR',
  wren: 'WORKS AFTERNOONS AND SATURDAYS',
  abernathy: 'RARE BOOK COLLECTOR',
  gloam: "HEADMISTRESS<br>RUNS SAINT GRUESOME'S ACADEMY",
  ottoline: 'HALL PREFECT',
  pip: 'FIRST-YEAR',
  linen: 'MONSTER MANNERS',
  odell: 'OWNER, THE QUARTER MOON',
  pruitt: 'MALL SECURITY'
};
const NAMES = {
  dax: 'DAX',
  sloane: 'SLOANE',
  beck: 'BECK',
  rafe: 'RAFE',
  pryce: 'MR. PRYCE',
  dunmore: 'MS. DUNMORE',
  wren: 'WREN',
  abernathy: 'MR. ABERNATHY',
  tamsin: 'TAMSIN',
  gloam: 'HEADMISTRESS GLOAM',
  ottoline: 'OTTOLINE',
  pip: 'PIP',
  linen: 'PROFESSOR LINEN',
  odell: 'MR. ODELL',
  pruitt: 'MR. PRUITT'
};
/* the big intro card can use a fuller name than the dialogue label */
const CARDN = { ottoline: 'OTTOLINE MURK', pip: 'PIP ASHGROVE' };
/* who has a friend file, and how many of its lines the bonds have uncovered */
function fileFriends() {
  const f = ['sloane', 'beck', 'rafe'];
  if ((S.met || []).includes('wren')) f.push('wren');
  if ((S.flags || {}).metDax) f.push('dax');
  if ((S.flags || {}).metPip) f.push('pip');
  if ((S.flags || {}).metOtto) f.push('ottoline');
  return f;
}
function linesOf(w) {
  const F = S.flags || {},
    B = S.bonds || {};
  if (w === 'pip') return F.metPip ? Math.min(FILE_LEN, 1 + Math.floor((B.pip || 0) / 2)) : 0;
  if (w === 'ottoline')
    return F.metOtto
      ? skillOf('manners').lvl >= 3
        ? Math.min(FILE_LEN, 1 + Math.floor((B.ottoline || 0) / 2))
        : 1
      : 0;
  if (w === 'wren')
    return (S.met || []).includes('wren') ? 1 + Math.floor(((S.bonds || {}).wren || 0) / 2) : 0;
  if (w === 'dax') return (S.flags || {}).metDax ? 1 + Math.floor(((S.bonds || {}).dax || 0) / 2) : 0;
  return Math.min(FILE_LEN, 1 + Math.floor(((S.bonds || {})[w] || 0) / 2));
}
