/* Extras, Mini Games: the claw machine from the Quarter Moon, playable once Tamsin has reached it in Chapter One
   (claw.js sets sg_mini_claw), the Prize Counter, and empty slots for mini games still to come. Each game plays in its own
   overlay above the menu, so it never touches the story underneath.
   The Prize Counter shows the tickets earned (sg_tickets), the claw prizes won so far (sg_prizes), and Trade In slots for
   prizes to redeem later. */
const MINI_SOON = 2;
const miniHost = (() => {
  let el;
  return () => {
    if (!el) {
      el = document.createElement('div');
      el.className = 'cut mgplay';
      el.hidden = true;
      $('#app').appendChild(el);
    }
    return el;
  };
})();
const soonCard = (sub = true) => `<div class="mgc lock"><span class="mgq">?</span><span class="tt"><b>???</b>${sub ? '<span>COMING SOON</span>' : ''}</span></div>`;
function miniMenu(back) {
  const me = () => miniMenu(back),
    claw = store.get('sg_mini_claw', 0);
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">MORE</div><h2>Mini Games</h2><div class="mgrid">${
    claw
      ? `<button class="mgc" id="mgclaw" style="background-image:url(${artPath('cl_machine')})"><img class="mgsp" src="${artPath('cl_spider')}" alt=""><span class="chsh"></span><span class="tt"><b>Claw Machine</b><span>QUARTER MOON ARCADE</span></span></button>`
      : soonCard(false)
  }<button class="mgc tix" id="mgtix"><span class="tstub"></span><span class="chsh"></span><span class="tt"><b>Prize Counter</b><span>${store.get('sg_tickets', 0)} TICKETS</span></span></button>${soonCard().repeat(
    MINI_SOON
  )}</div><button class="mback">BACK</button>`;
  const c = menuEl.querySelector('#mgclaw');
  if (c)
    c.onclick = () => {
      sfx.pick();
      clawGame({ host: miniHost(), onBack: me });
    };
  menuEl.querySelector('#mgtix').onclick = () => {
    sfx.pick();
    prizeCounter(me);
  };
  (c || menuEl.querySelector('#mgtix')).focus({ preventScroll: true });
  menuEl.querySelector('.mback').onclick = () => {
    sfx.pick();
    back();
  };
}
/* the Prize Counter: the Quarter Moon's counter (cl_counter), with the claw prizes in the glass case (dark shapes until won),
   the Trade In prizes hanging under covers on the pegboard, and the ticket count on the ticket machine's screen.
   Places are shares of the picture, so they hold at any size. On a phone the picture is wider than the screen and scrolls sideways,
   so the prizes and covers sit in the middle, where it opens. */
const PC_SPOTS = [
  /* top shelf, then the bottom of the case */
  [32, 26.7, 10.5], [44, 26.7, 10.5], [56, 26.7, 10.5], [68, 26.7, 10.5],
  [38, 12.6, 12.5], [50, 12.6, 12.5], [62, 12.6, 12.5]
];
const PC_ORDER = ['bear', 'dino', 'unicorn', 'shark', 'trike', 'spider', 'pinkbear'];
function prizeCounter(back) {
  const got = store.get('sg_prizes', []),
    tix = store.get('sg_tickets', 0);
  const item = (id, i) => {
    const p = CLAW_PRIZES.find(x => x.id === id),
      [x, b, h] = PC_SPOTS[i];
    if (!p || !clawHas(p)) return '';
    const has = got.includes(id);
    return `<img class="pcp${has ? '' : ' no'}" style="left:${x}%;bottom:${b}%;height:${h}%" src="${artPath(clawArt(p))}" alt="${has ? p.n.toLowerCase() : ''}">`;
  };
  const covers = [32.6, 50, 67.3].map(x => `<div class="pcv" style="left:${x}%"><i class="peg"></i><div class="cloth"><span class="tag">???</span></div></div>`).join('');
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">MORE</div><h2>Prize Counter</h2><div class="pcount">${tix} TICKETS</div><div class="pcwrap"><div class="pcx" style="background-image:url(${artPath(
    'cl_counter'
  )})">${covers}${PC_ORDER.map(item).join('')}<div class="pcscreen">${tix}</div></div></div><button class="mback">BACK</button>`;
  /* start with the middle of the counter in view */
  const w = menuEl.querySelector('.pcwrap');
  w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2;
  const b = menuEl.querySelector('.mback');
  b.onclick = () => {
    sfx.pick();
    back();
  };
  b.focus({ preventScroll: true });
}
/* Mini Games is the last item on the Extras page */
{
  const sm = showMenu;
  showMenu = function (kick, title, items, back) {
    if (title === 'Extras') items = [...items, { l: 'Mini Games', fn: () => miniMenu(() => extrasMenu(back)) }];
    return sm(kick, title, items, back);
  };
}
