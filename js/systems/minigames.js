/* Extras, Mini Games: the claw machine from the Quarter Moon, playable once Tamsin has reached it in Chapter One
   (claw.js sets sg_mini_claw), the Prize Counter, and empty slots for mini games still to come. Each game plays in its own
   overlay above the menu, so it never touches the story underneath.
   The Prize Counter shows the tickets earned (sg_tickets), the claw prizes won so far (sg_prizes), and Trade In slots for
   prizes to redeem later. */
const MINI_SOON = 2,
  TRADE_SOON = 3;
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
function prizeCounter(back) {
  const got = store.get('sg_prizes', []);
  const slot = p => {
    const has = got.includes(p.id);
    if (!clawHas(p)) return '<div class="pslot no"><span class="mgq">?</span></div>';
    return `<div class="pslot${has ? '' : ' no'}"><img src="${artPath(clawArt(p))}" alt="${has ? p.n.toLowerCase() : ''}"></div>`;
  };
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">MORE</div><h2>Prize Counter</h2><div class="pcount">${store.get('sg_tickets', 0)} TICKETS</div><div class="pch">Your Prizes</div><div class="pshelf">${CLAW_PRIZES.map(
    slot
  ).join('')}</div><div class="pch">Trade In</div><div class="ptrade">${soonCard().repeat(TRADE_SOON)}</div><button class="mback">BACK</button>`;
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
