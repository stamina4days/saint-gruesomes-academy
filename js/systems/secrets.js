/* Secrets: a smaller, fainter sparkle in four rooms, labeled ??? until it's found. Found secrets are remembered on this device
   (sg_mem) and can be read again in the Scrapbook. The spots are added to the rooms' sparkle lists, so the chapter scripts and saves don't shift. */
const SECRETS = [
  {
    k: 'menus',
    ch: 1,
    l: 'Pizza menus',
    in: SCRIPT,
    near: 'snack',
    p: [80, 31],
    x: "A stack of pizza menus was wedged behind the snack shelf, and every one of them had Friday circled in Sloane's red pen, even the ones from places that had closed years ago."
  },
  {
    k: 'lostfound',
    ch: 1,
    l: 'Lost and found',
    in: SCRIPT,
    near: 'pillars',
    p: [78, 76],
    x: "The lost and found box under the counter held three umbrellas, a single roller skate, and a cassette tape labeled MALL MUSIC VOL. 2 in somebody's very careful handwriting."
  },
  {
    k: 'bat',
    ch: 2,
    l: 'The bat portrait',
    in: SCRIPT2,
    near: 'trophy',
    p: [17, 15],
    x: 'A painting of a very stern bat in a waistcoat hung over the trophy case, and the brass plaque underneath said HEADMASTER, 1802 TO 1987.'
  },
  {
    k: 'sock',
    ch: 2,
    l: 'The sock',
    in: SCRIPT2,
    near: 'jars',
    p: [31, 50],
    x: "A sock was tacked to the wall above Pip's bed like a stocking, and somebody had written PIP across the cuff in glitter glue, with the second P on backward."
  }
];
MEM.secrets = MEM.secrets || [];
const secretFound = k => MEM.secrets.includes(k);
SECRETS.forEach(s => {
  const room = s.in.find(o => o.t === 'explore' && o.spots.some(sp => sp.id === s.near));
  if (!room) return;
  room.spots.push({
    id: 'sec_' + s.k,
    p: s.p,
    get l() {
      return secretFound(s.k) ? s.l : '???';
    },
    ops: [
      N(s.x),
      {
        t: 'do',
        fn: () => {
          if (secretFound(s.k)) return;
          remember('secrets', s.k);
          sfx.clue();
          buzz(30);
          cardFx('csplash sec', `<small>SECRET FOUND</small><b>${s.l}</b>`, 2300);
        }
      }
    ]
  });
});
/* secret sparkles are drawn smaller and fainter than the rest */
const _execS = exec;
exec = function (op, f) {
  const r = _execS(op, f);
  if (op.t === 'explore')
    op.spots.forEach(sp => {
      if (!/^sec_/.test(sp.id)) return;
      const b = [...spotsEl.querySelectorAll('.spot')].find(x => x.getAttribute('aria-label') === sp.l);
      if (b) b.classList.add('secret');
    });
  return r;
};
/* the Scrapbook lists the secrets under the pictures */
const secretCount = () => `${SECRETS.filter(s => secretFound(s.k)).length} of ${SECRETS.length}`;
const _bookMenu = bookMenu;
bookMenu = function (back) {
  _bookMenu(back);
  const sb = menuEl.querySelector('.sbook');
  if (!sb) return;
  const sec = document.createElement('div');
  sec.innerHTML = `<h3>SECRETS <span class="ccount">${secretCount()} FOUND</span></h3><div class="slist">${SECRETS.map(s => (secretFound(s.k) ? `<div class="sitem"><b></b><p></p></div>` : `<div class="sitem lock"><b>???</b></div>`)).join('')}</div>`;
  sec.querySelectorAll('.sitem:not(.lock)').forEach((el, i) => {
    const s = SECRETS.filter(x => secretFound(x.k))[i];
    el.querySelector('b').textContent = s.l;
    el.querySelector('p').textContent = s.x;
  });
  sb.appendChild(sec);
};
