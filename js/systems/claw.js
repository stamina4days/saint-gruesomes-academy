/* The claw machine at the Quarter Moon. Hold the button and the claw slides back and forth across the cabinet; let go to drop it.
   A grab carries the prize back to the chute in the corner, where it drops in while the cabinet lights flash.
   Story ({t:'claw'}): the purple spider is the only prize, three tries, and a grab close enough always holds.
     S.flags.clawWin is set when Tamsin wins it herself; the chapter decides what happens either way. Playing it here unlocks
     the claw machine in Extras, Mini Games (minigames.js).
   Mini Games (clawGame({ host, onBack })): a run of rounds in its own overlay above the menu, with no effect on the story.
     A few prizes sit in the pile each round, the spider only now and then. Each win pays tickets and starts a faster round.
     A grab off center can slip. Three tries for the whole run. Tickets, prizes won, and the best run are kept on the device.
   Art: cl_machine (the cabinet), cl_claw and cl_claw_shut, cl_spider, and the plush prizes cl_p_bear, cl_p_dino, cl_p_unicorn,
   cl_p_shark, cl_p_trike, cl_p_pinkbear. A plush joins the pile only once its picture is uploaded. */
const CLAW_TRIES = 3,
  CLAW_CHUTE = 24,
  CLAW_PRIZES = [
    { id: 'bear', n: 'TEDDY BEAR', t: 10 },
    { id: 'dino', n: 'DINO', t: 10 },
    { id: 'unicorn', n: 'UNICORN', t: 10 },
    { id: 'shark', n: 'SHARK', t: 10 },
    { id: 'trike', n: 'TRICERATOPS', t: 10 },
    { id: 'pinkbear', n: 'PINK BEAR', t: 10 },
    { id: 'spider', n: 'SPIDER', t: 50, rare: true }
  ];
const clawArt = p => (p.id === 'spider' ? 'cl_spider' : 'cl_p_' + p.id);
const clawHas = p => !!ASSET_PATHS.art[clawArt(p)];
function clawGame(opts, run) {
  const mini = !!(opts && opts.host),
    host = mini ? opts.host : cut;
  if (!mini) {
    clearBox();
    setSkip(false);
    setAuto(false);
    store.set('sg_mini_claw', 1);
  }
  /* a Mini Games run carries its round and tries from one round to the next */
  run = (mini && run) || { round: 1, tries: CLAW_TRIES };
  host.hidden = false;
  /* the prizes in the pile this round, spread across the glass and clear of the chute */
  const spider = CLAW_PRIZES[6];
  let pile;
  if (!mini) pile = [{ p: spider, x: 40 + Math.random() * 34 }];
  else {
    const plush = CLAW_PRIZES.filter(p => !p.rare && clawHas(p)).sort(() => Math.random() - 0.5),
      slots = [41, 58, 75].map(x => x + (Math.random() * 6 - 3));
    if (!plush.length) pile = [{ p: spider, x: 40 + Math.random() * 34 }];
    else {
      const pick = plush.slice(0, 3);
      while (pick.length < 3) pick.push(plush[pick.length % plush.length]);
      if (Math.random() < 0.2) pick[Math.floor(Math.random() * 3)] = spider;
      pile = pick.map((p, i) => ({ p, x: slots[i] }));
    }
  }
  const tickets = () => store.get('sg_tickets', 0);
  const hint = mini ? 'Hold the button to move the claw. Let go to drop it.' : 'Hold the button to move the claw over the purple spider. Let go to drop it.';
  host.innerHTML = `<div class="cutbg" style="background-image:url(${artPath('bg_arcade')})"></div>${mini ? '<button class="cquit">BACK</button>' : ''}<div class="claw">${
    mini ? `<div class="chud"><span>ROUND ${run.round}</span><span class="ctix">TICKETS: ${tickets()}</span></div>` : ''
  }<div class="cmach" style="background-image:url(${artPath('cl_machine')})"><div class="cchute"></div>${pile
    .map((o, i) => `<img class="cprize${o.p.rare ? ' rare' : ''}" data-i="${i}" style="left:${o.x}%" src="${artPath(clawArt(o.p))}" alt="">`)
    .join('')}<div class="carm" style="left:${CLAW_CHUTE}%"><i class="cwire"></i><img class="chook ci" src="${artPath('cl_claw')}" alt=""><img class="chook ci cshut" src="${artPath(
    'cl_claw_shut'
  )}" alt=""></div><div class="cmsg" hidden></div></div><div class="cbar"><span class="ctries"></span><button class="opt go cdrop">HOLD TO MOVE</button></div><p class="chint">${hint}</p></div>`;
  const mach = host.querySelector('.cmach'),
    arm = host.querySelector('.carm'),
    prizes = [...host.querySelectorAll('.cprize')],
    tries = host.querySelector('.ctries'),
    drop = host.querySelector('.cdrop'),
    msg = host.querySelector('.cmsg');
  /* a held prize hangs just under the closed claw, so where it rests depends on the picture's shape */
  const heldBottom = el => {
    const r = el.naturalWidth ? el.naturalHeight / el.naturalWidth : 0.72;
    return 72 - (el.clientWidth * r * 100) / (mach.clientHeight || 1);
  };
  let x = CLAW_CHUTE,
    moving = false,
    dir = 1,
    busy = false,
    raf = 0,
    last = 0,
    motor = null;
  const speed = mini ? Math.min(0.09, 0.035 * (1 + 0.18 * (run.round - 1))) : 0.045,
    HI = 78;
  const show = () => (tries.textContent = 'TRIES LEFT: ' + run.tries);
  show();
  const say = (t, ms) => {
    msg.textContent = t;
    msg.hidden = false;
    msg.classList.remove('pop');
    void msg.offsetWidth;
    msg.classList.add('pop');
    if (ms) setTimeout(() => (msg.hidden = true), ms);
  };
  const motorOff = () => {
    if (!motor) return;
    try {
      const a = ac();
      motor.g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.1);
      motor.s.stop(a.currentTime + 0.15);
    } catch (e) {}
    motor = null;
  };
  const clank = () => {
    tone(140, 0.12, 'square', 0.04);
    noise(90, 0.06, 1800, 'bandpass');
  };
  const buzz = () => (sfx.miss ? sfx.miss() : tone(160, 0.25, 'square', 0.02));
  const jingle = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.05, i * 0.11));
  /* the claw only moves while the button is held, sliding back and forth between the chute and the far side */
  const step = t => {
    const dt = Math.min(50, t - (last || t));
    last = t;
    if (moving) {
      x += dir * dt * speed;
      if (x >= HI) (x = HI), (dir = -1);
      if (x <= CLAW_CHUTE) (x = CLAW_CHUTE), (dir = 1);
      arm.style.left = x + '%';
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  const press = e => {
    if (e) e.preventDefault(), e.stopPropagation();
    if (busy || moving) return;
    msg.hidden = true;
    moving = true;
    last = 0;
    drop.classList.add('held');
    motor = noise(0, 0.035, 260);
  };
  const release = e => {
    if (e) e.stopPropagation();
    if (!moving) return;
    moving = false;
    drop.classList.remove('held');
    motorOff();
    dropClaw();
  };
  const up = e => release(e);
  drop.addEventListener('pointerdown', press);
  drop.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  drop.onkeydown = e => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e);
  };
  drop.onkeyup = e => {
    if (e.key === ' ' || e.key === 'Enter') release(e);
  };
  drop.onclick = e => e.stopPropagation();
  const cleanup = () => {
    cancelAnimationFrame(raf);
    motorOff();
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
  };
  /* BACK leaves a Mini Games run at any point: tickets and prizes are already kept, and the rounds won so far count toward the best */
  if (mini)
    host.querySelector('.cquit').onclick = e => {
      e.stopPropagation();
      sfx.pick();
      cleanup();
      if (run.round - 1 > store.get('sg_claw_best', 0)) store.set('sg_claw_best', run.round - 1);
      host.hidden = true;
      host.innerHTML = '';
      opts.onBack && opts.onBack();
    };
  /* back to the chute, ready for the next try */
  const home = after => {
    arm.classList.add('ret');
    arm.style.left = CLAW_CHUTE + '%';
    x = CLAW_CHUTE;
    dir = 1;
    setTimeout(() => {
      if (!host.contains(mach)) return;
      arm.classList.remove('ret');
      after && after();
    }, 650);
  };
  const dropClaw = () => {
    busy = true;
    drop.disabled = true;
    const near = pile.map((o, i) => ({ i, d: Math.abs(o.x - x) })).sort((a, b) => a.d - b.d)[0],
      hit = near.d < 4.5,
      slip = mini && hit && near.d >= 1.8 && Math.random() < 0.6,
      el = hit ? prizes[near.i] : null,
      won = hit ? pile[near.i] : null;
    arm.classList.add('down');
    tone(330, 0.5, 'triangle', 0.02);
    setTimeout(() => {
      if (!host.contains(mach)) return;
      clank();
      arm.classList.add('shut');
      arm.classList.remove('down');
      if (el) {
        el.classList.add('held');
        el.style.left = x + '%';
        el.style.bottom = heldBottom(el) + '%';
        if (slip)
          setTimeout(() => {
            el.classList.add('fall');
            el.style.bottom = '';
            say('IT SLIPPED!', 1300);
            tone(200, 0.3, 'sawtooth', 0.03);
            setTimeout(() => el.classList.remove('held', 'fall'), 450);
          }, 380);
      }
      setTimeout(() => {
        if (!host.contains(mach)) return;
        if (el && !slip) return carry(el, won);
        run.tries--;
        show();
        if (!slip) buzz();
        home(() => {
          arm.classList.remove('shut');
          if (!run.tries) return mini ? over() : finish(false);
          busy = false;
          drop.disabled = false;
        });
      }, 760);
    }, 720);
  };
  /* carry the prize to the chute and let it drop in */
  const carry = (el, won) => {
    el.classList.add('ret');
    el.style.left = CLAW_CHUTE + '%';
    home(() => {
      arm.classList.remove('shut');
      el.classList.remove('ret', 'held');
      el.classList.add('chuted');
      mach.classList.add('flash');
      jingle();
      if (!mini) return setTimeout(() => finish(true), 900);
      const pay = won.p.t + 5 * (run.round - 1);
      store.set('sg_tickets', tickets() + pay);
      const got = store.get('sg_prizes', []);
      if (!got.includes(won.p.id)) store.set('sg_prizes', [...got, won.p.id]);
      host.querySelector('.ctix').textContent = 'TICKETS: ' + tickets();
      say(`GOT THE ${won.p.n}! +${pay} TICKETS`);
      setTimeout(() => {
        if (!host.contains(mach)) return;
        cleanup();
        run.round++;
        clawGame(opts, run);
      }, 1900);
    });
  };
  /* a Mini Games run ends when the tries run out */
  const over = () => {
    cleanup();
    host.querySelector('.cquit').remove();
    const won = run.round - 1,
      best = store.get('sg_claw_best', 0),
      isBest = won > best;
    if (isBest) store.set('sg_claw_best', won);
    host.querySelector('.chint').remove();
    host.querySelector('.chud').innerHTML = `<span>ROUNDS WON: ${won}</span><span>${isBest ? 'NEW BEST!' : 'BEST: ' + best}</span>`;
    const bar = host.querySelector('.cbar');
    bar.innerHTML = `<span class="ctries">NO LUCK</span><span class="cbtns"><button class="opt go cagain">PLAY AGAIN</button><button class="opt cback">BACK</button></span>`;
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
  };
  const finish = won => {
    cleanup();
    if (won) sfx.clue();
    S.flags.clawWin = !!won;
    setTimeout(() => {
      host.hidden = true;
      host.innerHTML = '';
      next();
    }, won ? 300 : 600);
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
