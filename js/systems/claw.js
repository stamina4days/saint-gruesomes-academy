/* The claw machine at the Quarter Moon ({t:'claw'}): the claw slides back and forth over a pile of prizes, and tapping DROP
   lowers it where it is. It grabs the purple spider only if it drops close enough above it. Three tries.
   S.flags.clawWin is set when Tamsin wins it herself; the chapter decides what happens either way.
   Painted art is used when it's uploaded: cl_machine (the inside of the cabinet with the prize pile), cl_claw and cl_claw_shut
   (the claw open and closed, on transparent backgrounds), and cl_spider (the purple spider). Until then it draws simple shapes.
   Playing it in the story unlocks it in Extras, Mini Games (minigames.js), which calls clawGame({ host, onBack }) to play it in its
   own overlay above the menu, with no effect on the story. */
const CLAW_TRIES = 3;
function clawGame(opts) {
  const mini = !!(opts && opts.host),
    host = mini ? opts.host : cut;
  if (!mini) {
    clearBox();
    setSkip(false);
    setAuto(false);
    store.set('sg_mini_claw', 1);
  }
  host.hidden = false;
  /* the prizes in the pile; the spider sits somewhere among them, never right at the edge */
  const A = n => ASSET_PATHS.art[n] && artPath(n),
    painted = A('cl_machine') && A('cl_claw') && A('cl_claw_shut') && A('cl_spider');
  /* inside the painted cabinet the glass runs from about 15% to 85%, so the claw and the spider stay within it */
  const lo = painted ? 22 : 8, hi = painted ? 78 : 92;
  const spiderX = painted ? 27 + Math.random() * 46 : 18 + Math.random() * 64;
  const blobs = Array.from({ length: 9 }, (_, i) => {
    const x = 6 + i * 11 + (Math.random() * 4 - 2);
    return Math.abs(x - spiderX) < 7 ? '' : `<i class="cpz" style="left:${x}%;background:${['#f3a6c8', '#9fd8ff', '#ffe08a', '#b9f0b0', '#f7c59f'][i % 5]}"></i>`;
  }).join('');
  const hook = painted
      ? `<img class="chook ci" src="${A('cl_claw')}" alt=""><img class="chook ci cshut" src="${A('cl_claw_shut')}" alt="">`
      : `<svg class="chook" viewBox="0 0 40 30" aria-hidden="true"><path d="M8 4h24M20 4v8M20 12l-11 14M20 12l11 14"/></svg>`,
    bug = painted
      ? `<img class="cspider ci" style="left:${spiderX}%" src="${A('cl_spider')}" alt="">`
      : `<svg class="cspider" style="left:${spiderX}%" viewBox="0 0 40 28" aria-hidden="true"><g stroke="#4b1f7a" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M14 14 4 6M14 16 2 16M14 18 4 26M26 14 36 6M26 16 38 16M26 18 36 26"/></g><ellipse cx="20" cy="16" rx="9" ry="8" fill="#8e4ad6"/><circle cx="20" cy="15" r="3.6" fill="#fff"/><circle cx="20" cy="15" r="1.8" fill="#1a1024"/></svg>`;
  host.innerHTML = `<div class="cutbg" style="background-image:url(${artPath('bg_arcade')})"></div><div class="claw"><div class="cmach${painted ? ' painted' : ''}"${painted ? ` style="background-image:url(${A('cl_machine')})"` : ''}><div class="crail"></div><div class="carm"><i class="cwire"></i>${hook}</div><div class="cpile">${painted ? '' : blobs}${bug}</div></div><div class="cbar"><span class="ctries"></span><button class="opt go cdrop">DROP</button></div><p class="chint">Tap DROP when the claw is over the purple spider.</p></div>`;
  const arm = host.querySelector('.carm'),
    spider = host.querySelector('.cspider'),
    tries = host.querySelector('.ctries'),
    drop = host.querySelector('.cdrop');
  let left = CLAW_TRIES,
    x = lo + 2,
    dir = 1,
    busy = false,
    raf = 0,
    last = performance.now();
  const show = () => (tries.textContent = 'TRIES LEFT: ' + left);
  show();
  /* the claw sweeps the width of the machine in about a second and a half */
  const step = t => {
    const dt = Math.min(50, t - last);
    last = t;
    if (!busy) {
      x += dir * dt * 0.055;
      if (x > hi) (x = hi), (dir = -1);
      if (x < lo) (x = lo), (dir = 1);
      arm.style.left = x + '%';
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  const finish = won => {
    cancelAnimationFrame(raf);
    if (mini)
      return setTimeout(() => {
        const bar = host.querySelector('.cbar');
        host.querySelector('.chint').remove();
        bar.innerHTML = `<span class="ctries">${won ? 'GOT IT!' : 'NO LUCK'}</span><span class="cbtns"><button class="opt go cagain">PLAY AGAIN</button><button class="opt cback">BACK</button></span>`;
        bar.querySelector('.cagain').onclick = e => {
          e.stopPropagation();
          sfx.pick();
          clawGame(opts);
        };
        bar.querySelector('.cback').onclick = e => {
          e.stopPropagation();
          sfx.pick();
          host.hidden = true;
          host.innerHTML = '';
          opts.onBack && opts.onBack();
        };
      }, won ? 900 : 600);
    S.flags.clawWin = !!won;
    setTimeout(() => {
      host.hidden = true;
      host.innerHTML = '';
      next();
    }, won ? 900 : 600);
  };
  drop.onclick = e => {
    e.stopPropagation();
    if (busy) return;
    busy = true;
    drop.disabled = true;
    sfx.pick();
    const hit = Math.abs(x - spiderX) < 4.5;
    arm.classList.add('down');
    tone(330, 0.5, 'triangle', 0.02);
    setTimeout(() => {
      arm.classList.add('shut');
      if (hit) {
        spider.style.left = x + '%';
        spider.classList.add('held');
      }
      arm.classList.remove('down');
      setTimeout(() => {
        if (hit) {
          sfx.clue();
          return finish(true);
        }
        left--;
        show();
        sfx.miss ? sfx.miss() : tone(160, 0.25, 'square', 0.02);
        arm.classList.remove('shut');
        if (!left) return finish(false);
        busy = false;
        drop.disabled = false;
      }, 700);
    }, 700);
  };
  return 'wait';
}
{
  const ex = exec;
  exec = function (op, frame) {
    if (op && op.t === 'claw') return clawGame();
    return ex(op, frame);
  };
}
