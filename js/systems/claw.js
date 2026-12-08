/* The claw machine at the Quarter Moon ({t:'claw'}): the claw slides back and forth over a pile of prizes, and tapping DROP
   lowers it where it is. It grabs the purple spider only if it drops close enough above it. Three tries.
   S.flags.clawWin is set when Tamsin wins it herself; the chapter decides what happens either way. */
const CLAW_TRIES = 3;
function clawGame() {
  clearBox();
  setSkip(false);
  setAuto(false);
  cut.hidden = false;
  /* the prizes in the pile; the spider sits somewhere among them, never right at the edge */
  const spiderX = 18 + Math.random() * 64;
  const blobs = Array.from({ length: 9 }, (_, i) => {
    const x = 6 + i * 11 + (Math.random() * 4 - 2);
    return Math.abs(x - spiderX) < 7 ? '' : `<i class="cpz" style="left:${x}%;background:${['#f3a6c8', '#9fd8ff', '#ffe08a', '#b9f0b0', '#f7c59f'][i % 5]}"></i>`;
  }).join('');
  cut.innerHTML = `<div class="cutbg" style="background-image:url(${artPath('bg_arcade')})"></div><div class="claw"><div class="cmach"><div class="crail"></div><div class="carm"><i class="cwire"></i><svg class="chook" viewBox="0 0 40 30" aria-hidden="true"><path d="M8 4h24M20 4v8M20 12l-11 14M20 12l11 14"/></svg></div><div class="cpile">${blobs}<svg class="cspider" style="left:${spiderX}%" viewBox="0 0 40 28" aria-hidden="true"><g stroke="#4b1f7a" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M14 14 4 6M14 16 2 16M14 18 4 26M26 14 36 6M26 16 38 16M26 18 36 26"/></g><ellipse cx="20" cy="16" rx="9" ry="8" fill="#8e4ad6"/><circle cx="20" cy="15" r="3.6" fill="#fff"/><circle cx="20" cy="15" r="1.8" fill="#1a1024"/></svg></div></div><div class="cbar"><span class="ctries"></span><button class="opt go cdrop">DROP</button></div><p class="chint">Tap DROP when the claw is over the purple spider.</p></div>`;
  const arm = cut.querySelector('.carm'),
    spider = cut.querySelector('.cspider'),
    tries = cut.querySelector('.ctries'),
    drop = cut.querySelector('.cdrop');
  let left = CLAW_TRIES,
    x = 10,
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
      if (x > 92) (x = 92), (dir = -1);
      if (x < 8) (x = 8), (dir = 1);
      arm.style.left = x + '%';
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  const finish = won => {
    cancelAnimationFrame(raf);
    S.flags.clawWin = !!won;
    setTimeout(() => {
      cut.hidden = true;
      cut.innerHTML = '';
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
