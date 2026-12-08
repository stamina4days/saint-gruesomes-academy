/* Extras, Mini Games: the claw machine from the Quarter Moon, playable once Tamsin has reached it in Chapter One
   (claw.js sets sg_mini_claw), plus empty slots for mini games still to come. Each game plays in its own overlay
   above the menu, so it never touches the story underneath. */
const MINI_SOON = 3;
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
function miniMenu(back) {
  const me = () => miniMenu(back),
    claw = store.get('sg_mini_claw', 0);
  menuEl.hidden = false;
  const soon = '<div class="mgc lock"><span class="mgq">?</span><span class="tt"><b>???</b><span>COMING SOON</span></span></div>';
  menuEl.innerHTML = `<div class="mk">MORE</div><h2>Mini Games</h2><div class="mgrid">${
    claw
      ? `<button class="mgc" id="mgclaw" style="background-image:url(${artPath('cl_machine')})"><img class="mgsp" src="${artPath('cl_spider')}" alt=""><span class="chsh"></span><span class="tt"><b>Claw Machine</b><span>QUARTER MOON ARCADE</span></span></button>`
      : '<div class="mgc lock"><span class="mgq">?</span><span class="tt"><b>???</b></span></div>'
  }${soon.repeat(MINI_SOON)}</div><button class="mback">BACK</button>`;
  const c = menuEl.querySelector('#mgclaw');
  if (c) {
    c.onclick = () => {
      sfx.pick();
      clawGame({ host: miniHost(), onBack: me });
    };
    c.focus({ preventScroll: true });
  }
  menuEl.querySelector('.mback').onclick = () => {
    sfx.pick();
    back();
  };
}
/* Mini Games is the last item on the Extras page */
{
  const sm = showMenu;
  showMenu = function (kick, title, items, back) {
    if (title === 'Extras') items = [...items, { l: 'Mini Games', fn: () => miniMenu(() => extrasMenu(back)) }];
    return sm(kick, title, items, back);
  };
}
