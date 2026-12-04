/* Script runner, dialogue, cutscenes, case board, friend files screen.
   CONTENTS (search for the dashed headings)
     chapters and helpers ..... CHAPTERS, SEQ, PAN, panTo
     runner ................... run, next, clearBox
     text history and skip .... LOG, hints, AUTO, SKIP, Space/Enter
     dialogue lines ........... showLine, toast, fxEl, cardFx, addClue, addBond, TIPS
     choices .................. opts, fitOpts
     step types ............... exec (say, line, choice, explore, howto, pic, ...)
     cutscenes ................ showCut, cutPic, cutPolaroid
     suspicion meter .......... susUpdate, caught
     card slots ............... pickSlot, the four-card proof
     portal crossing .......... cutCross, cutRefl
     ranks and chapter end .... CH_CLUES, report, cutEnd
     starting chapters ........ clearNested, beginChapter
     case board ............... meters, openFriends, board
     keyboard and controller .. navLayer, padLoop */
/* the chapters (each chapter file adds its script), the suspicion meter's size, and helpers the chapter scripts use */
const CHAPTERS = {};
let CUR = 1;
const SC = () => CHAPTERS[CUR];
const SUS_MAX = 10;
if (S.sus == null) S.sus = 0;
/* SEQ runs a group of steps inside one script step, so scenes added later don't shift the positions old saves point to */
const SEQ = ops => ({ t: 'if', c: () => true, ops });
/* slide a wide scene so a spot is in view on phones (f is how far across the picture, 0 to 1) */
function panTo(f) {
  setTimeout(() => {
    const max = world.scrollWidth - stage.clientWidth;
    if (max <= 0) return;
    stage.scrollTo({
      left: Math.max(0, Math.min(max, world.scrollWidth * f - stage.clientWidth / 2)),
      behavior: 'smooth'
    });
  }, 80);
}
const PAN = f => ({ t: 'do', fn: () => panTo(f) });
/* ---------- runner: steps through the script ---------- */
let stack = [],
  typing = null,
  waitTap = null;
function run(ops) {
  stack.push({ ops, i: 0 });
  next();
}
function next() {
  while (stack.length) {
    const f = stack[stack.length - 1];
    if (f.i >= f.ops.length) {
      stack.pop();
      continue;
    }
    if (stack.length === 1 && f.ops === SC() && inGame) checkpoint(f.i);
    const op = f.ops[f.i++];
    if (exec(op, f) === 'wait') return;
  }
}
function clearBox() {
  clearTimeout(nudgeT);
  qbar.classList.remove('exp');
  if (typeof stage !== 'undefined' && stage.style.height) stage.style.height = '';
  if (typeof flap === 'function') flap(false);
  stopTyping();
  waitTap = null;
  box.innerHTML = '';
  spotsEl.innerHTML = '';
}
function tap(fn) {
  waitTap = fn;
  if (skipping)
    setTimeout(() => {
      if (skipping && waitTap === fn) {
        waitTap = null;
        fn();
      }
    }, 90);
  else if (autoOn) autoArm(fn);
}
/* ---------- text history and skip ---------- */
/* the last lines shown are kept in S.log, so saves carry them; lines read on this device are remembered (sg_read) so SKIP knows where to stop */
const LOGMAX = 80;
let READ = null,
  skipping = false,
  autoOn = false,
  autoT = 0,
  nudgeT = 0;
/* hint when stuck: after 30 seconds in a room without a tap, the sparkles still unseen pulse; if every one is seen, the way out pulses instead */
let NUDGE_MS = 30000;
function armNudge() {
  clearTimeout(nudgeT);
  nudgeT = setTimeout(function go() {
    if (!menuEl.hidden || !board.hidden || !hbk.hidden) {
      nudgeT = setTimeout(go, 2000);
      return;
    }
    const left = spotsEl.querySelectorAll('.spot:not(.seen)'),
      out = box.querySelector('.opt.go');
    if (left.length && !out) left.forEach(s => s.classList.add('nudge'));
    else if (out) out.classList.add('nudge');
  }, NUDGE_MS);
}
const rd = () => READ || (READ = new Set(store.get('sg_read', [])));
const rkey = t => {
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};
function seeLine(who, text) {
  S.log = S.log || [];
  S.log.push([who || '', text]);
  if (S.log.length > LOGMAX) S.log.splice(0, S.log.length - LOGMAX);
  const k = rkey(text);
  if (skipping && !rd().has(k)) setSkip(false);
  if (!rd().has(k)) {
    READ.add(k);
    store.set('sg_read', [...READ]);
  }
}
const qbar = document.createElement('div');
qbar.className = 'qbar';
qbar.hidden = true;
qbar.innerHTML =
  '<button id="qlog">LOG</button><button id="qauto">AUTO</button><button id="qskip">SKIP</button>';
sw.appendChild(qbar);
/* AUTO reads on by itself: each finished line waits a moment based on its length, and it waits while a menu, board, or handbook is open */
function setAuto(on) {
  autoOn = on;
  clearTimeout(autoT);
  qbar.querySelector('#qauto').classList.toggle('on', on);
  if (on) {
    if (skipping) setSkip(false);
    if (waitTap && !typing) autoArm(waitTap);
  }
}
function autoArm(fn) {
  clearTimeout(autoT);
  const t = (cut.hidden ? box : cut).querySelector('.txt'),
    n = t ? t.textContent.length : 30;
  const go = () => {
    if (!autoOn || waitTap !== fn) return;
    if (!menuEl.hidden || !board.hidden || !hbk.hidden) {
      autoT = setTimeout(go, 500);
      return;
    }
    waitTap = null;
    fn();
  };
  autoT = setTimeout(go, Math.min(7000, 1400 + n * 35));
}
function setSkip(on) {
  if (on && autoOn) setAuto(false);
  skipping = on;
  qbar.querySelector('#qskip').classList.toggle('on', on);
  if (on && waitTap) {
    const f = waitTap;
    waitTap = null;
    if (typing) typing.finish();
    else f();
  }
}
function openLog() {
  setSkip(false);
  board.hidden = false;
  const L = S.log || [];
  board.innerHTML = `<h2>Text history</h2>${L.length ? `<div class="tlog">${L.map(([w]) => `<div class="tl${w ? '' : ' nar'}">${w ? '<b></b>' : ''}<p></p></div>`).join('')}</div>` : '<p class="empty">Nothing yet.</p>'}<button class="opt go" id="cl" style="margin-top:18px;width:100%">CLOSE</button>`;
  board.querySelectorAll('.tl').forEach((el, i) => {
    const [w, x] = L[i];
    if (w)
      el.querySelector('b').textContent = w
        .split('+')
        .map(n => NAMES[n] || n)
        .join(' & ');
    el.querySelector('p').textContent = x;
  });
  $('#cl').onclick = () => {
    sfx.pick();
    board.hidden = true;
  };
  board.scrollTop = board.scrollHeight;
}
qbar.querySelector('#qlog').onclick = e => {
  e.stopPropagation();
  sfx.pick();
  openLog();
};
$('.hud').addEventListener('click', () => setSkip(false), true);
qbar.querySelector('#qauto').onclick = e => {
  e.stopPropagation();
  sfx.pick();
  setAuto(!autoOn);
};
qbar.querySelector('#qskip').onclick = e => {
  e.stopPropagation();
  sfx.pick();
  setSkip(!skipping);
};
function onTap(e) {
  if (e.target.closest('button')) return;
  if (skipping) {
    setSkip(false);
    return;
  }
  if (autoOn) {
    setAuto(false);
    return;
  }
  if (typing) {
    typing.finish();
    return;
  }
  if (waitTap) {
    const f = waitTap;
    waitTap = null;
    f();
  }
}
box.addEventListener('click', onTap);
stage.addEventListener('click', onTap);
cut.addEventListener('click', onTap);
/* Space and Enter read on, but never while a menu, board, or handbook is open, and never by re-pressing a choice that's still focused under a picture */
document.addEventListener('keydown', e => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  if (!menuEl.hidden || !board.hidden || !hbk.hidden || document.querySelector('.pick')) return;
  const btn = e.target.closest('button');
  if (btn && !(cut.hidden === false && box.contains(btn))) return;
  e.preventDefault();
  if (btn) btn.blur();
  onTap({ target: document.body });
});
function stopTyping() {
  if (typing) {
    clearTimeout(typing.t);
    typing = null;
  }
}
function typeInto(el, text, done) {
  stopTyping();
  let i = 0;
  const n = text.length;
  const me = {
    t: 0,
    finish() {
      clearTimeout(me.t);
      el.textContent = text;
      if (typing === me) typing = null;
      done && done();
    }
  };
  typing = me;
  const step = () => {
    if (typing !== me) return;
    i = skipping ? n : Math.min(n, i + TXTSTEP[OPT.text]);
    el.textContent = text.slice(0, i);
    if (i % 6 === 0) voiceBlip();
    if (i >= n) {
      typing = null;
      done && done();
    } else me.t = setTimeout(step, 16);
  };
  step();
}
function fitLine(d, text) {
  const tx = d.querySelector('.txt');
  if (!tx) return;
  stage.style.height = '';
  tx.textContent = text;
  const need = box.scrollHeight + 12,
    have = box.clientHeight;
  if (need > have) stage.style.height = Math.max(170, stage.clientHeight - (need - have)) + 'px';
  tx.textContent = '';
}
/* ---------- dialogue lines, toasts, and pop-up cards ---------- */
function showLine(kind, who, text) {
  clearBox();
  const d = document.createElement('div');
  d.className = 'line ' + kind;
  if (kind === 'say') {
    d.innerHTML = `<div class="por">${porT(who)}</div><div class="who">${NAMES[who]}</div><p class="txt"></p>`;
  } else d.innerHTML = '<p class="txt"></p>';
  box.appendChild(d);
  qbar.hidden = false;
  curVoice = kind === 'say' ? who.replace(/c$/, '') : 'nar';
  seeLine(who, text);
  fitLine(d, text);
  typeInto(d.querySelector('.txt'), text, () => {
    const m = document.createElement('i');
    m.className = 'more';
    d.appendChild(m);
    tap(next);
  });
  if (kind === 'say') flap(true, who, Math.min(7000, Math.max(900, text.length * 62)));
}
function toast(kind, text) {
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.textContent = text;
  sw.appendChild(t);
  setTimeout(() => t.remove(), 2700);
}
function fxEl(cls, html, ms) {
  const e = document.createElement('div');
  e.className = cls;
  e.innerHTML = html;
  sw.appendChild(e);
  setTimeout(() => e.remove(), ms);
  return e;
}
/* pop-up cards (clue, stamp, file, secret) come one at a time: each waits its turn, and the one before it fades out when it arrives */
let cardFree = 0,
  cardLast = null;
function cardFx(cls, html, ms) {
  const now = Date.now(),
    wait = Math.max(0, cardFree - now);
  cardFree = now + wait + 1500;
  const show = () => {
    if (cardLast && cardLast.isConnected) cardLast.classList.add('fxgone');
    return (cardLast = fxEl(cls, html, ms));
  };
  if (!wait) return show();
  setTimeout(show, wait);
  return document.createElement('div');
}
/* a short buzz on Android phones for big moments (Options, Vibration) */
function buzz(p) {
  try {
    if (
      OPT.buzz &&
      navigator.vibrate &&
      (!navigator.userActivation || navigator.userActivation.hasBeenActive)
    )
      navigator.vibrate(p);
  } catch (e) {}
}
function addClue(c) {
  if (!S.clues.includes(c)) {
    S.clues.push(c);
    buzz([30, 40, 30]);
    sfx.thunk();
    sfx.clue();
    cardFx('csplash', `<small>CLUE ADDED</small><b>${c}</b>`, 2300);
  }
}
function addBond(w) {
  const before = linesOf(w);
  S.bonds[w] = (S.bonds[w] || 0) + 1;
  sfx.bond();
  const after = linesOf(w);
  if (after > before) {
    const txt = (FILES[w] || [])[after - 1];
    setTimeout(() => {
      sfx.slam();
      cardFx(
        'cardfx file',
        `<div class="k">FILE UPDATED</div><div class="n"><span>${NAMES[w]}, line ${after}</span></div>${txt ? `<div class="ln">${txt}</div>` : ''}`,
        3900
      );
    }, 350);
    firstTip('tipFile');
  } else toast('bond', 'BOND: ' + NAMES[w] + ' +1');
}
/* the first time a file line or a stamp appears, a short how-to follows it */
const TIPS = {
  tipFile: [
    'FRIEND FILES',
    "You just uncovered a new line in a friend's file. Spending time with someone builds your bond, and stronger bonds uncover more lines. Tap FRIENDS at the top of the screen to read every file you've opened."
  ],
  tipStamp: [
    'LIBRARY CARDS',
    'You just earned a stamp. Every five stamps in a skill raises it a level and opens new choices. To see your cards, tap ITEMS, then OPEN THE HANDBOOK, then CARDS.'
  ]
};
function firstTip(k) {
  if (S.flags[k]) return;
  S.flags[k] = true;
  stack.push({ ops: [{ t: 'howto', title: TIPS[k][0], x: TIPS[k][1] }], i: 0 });
}
/* ---------- choices ---------- */
function opts(list, hint) {
  clearBox();
  setSkip(false);
  qbar.hidden = false;
  if (hint) {
    const h = document.createElement('p');
    h.className = 'hint';
    h.textContent = hint;
    box.appendChild(h);
  }
  const w = document.createElement('div');
  w.className = 'opts';
  box.appendChild(w);
  const t0 = Date.now();
  for (const o of list) {
    const b = document.createElement('button');
    b.className = 'opt' + (o.cls ? ' ' + o.cls : '');
    b.textContent = o.label;
    b.onclick = () => {
      if (Date.now() - t0 < 350 || b.disabled) return;
      w.querySelectorAll('button').forEach(x => (x.disabled = true));
      sfx.pick();
      o.fn();
    };
    w.appendChild(b);
  }
  fitOpts();
  w.querySelector('button')?.focus({ preventScroll: true });
}
/* on a short screen, the scene shrinks (down to 170px) so a long list of choices fits without scrolling */
function fitOpts() {
  if (document.documentElement.dataset.screen === 'desktop') return;
  const need = box.scrollHeight + 12,
    have = box.clientHeight;
  if (need > have) stage.style.height = Math.max(170, stage.clientHeight - (need - have)) + 'px';
}

let curCard = null;
function showCard(cls, html) {
  curCard = fxEl(cls, html, 600000);
}
function dropCard() {
  if (!curCard) return;
  const c = curCard;
  curCard = null;
  c.classList.add('gone');
  setTimeout(() => c.remove(), 260);
}
/* ---------- step types: what each script step does ---------- */
function exec(op, frame) {
  dropCard();
  if (op.t !== 's' && panelEl.querySelector('.cutin.auto')) panelEl.innerHTML = '';
  switch (op.t) {
    case 'n': {
      S.seenN = S.seenN || [];
      if (!S.seenN.length) {
        S.seenN.push('tamsin');
        panelEl.innerHTML = `<div class="cutin left auto" data-w="tamsin">${porT('tamsin')}</div>`;
        sfx.slam();
        showCard('ncard', NAMES.tamsin + `<small>${TAG.tamsin}</small>`);
      }
      showLine('nar', null, op.x);
      return 'wait';
    }
    case 's': {
      S.seenN = S.seenN || [];
      const ac0 = panelEl.querySelector('.cutin.auto');
      if (ac0 && ac0.dataset.w !== op.w) panelEl.innerHTML = '';
      if (op.w !== 'tamsin' && !S.seenN.includes(op.w)) {
        S.seenN.push(op.w);
        if (!panelEl.querySelector('.cutin')) {
          panelEl.innerHTML = `<div class="cutin ${sideOf(op.w)} auto" data-w="${op.w}">${porT(op.w)}</div>`;
          sfx.slam();
        }
        const cs = panelEl.querySelector('.cutin');
        showCard(
          'ncard' + (cs && cs.classList.contains('right') ? ' r' : ''),
          (CARDN[op.w] || NAMES[op.w]) + (TAG[op.w] ? `<small>${TAG[op.w]}</small>` : '')
        );
      }
      showLine('say', op.w, op.x);
      return 'wait';
    }
    case 'c':
      showLine('cap', null, op.x);
      return 'wait';
    case 'bg':
      panelEl.innerHTML = '';
      drawBg(op.id);
      susUpdate();
      return;
    case 'cal': {
      const c = $('#cal');
      if (c.textContent !== op.x) {
        c.textContent = op.x;
        c.classList.remove('flip');
        void c.offsetWidth;
        c.classList.add('flip');
      }
      return;
    }
    case 'clue':
      addClue(op.x);
      return;
    case 'bond':
      addBond(op.w);
      return;
    case 'stamp':
      if (op.k) {
        addStamp(op.k);
        buzz(40);
        return;
      }
      return cutStamp();
    case 'cutin2': {
      panelEl.innerHTML = `<div class="cutin left">${porT(op.l)}</div><div class="cutin right">${porT(op.r)}</div>`;
      sfx.slam();
      return;
    }
    case 'howto': {
      clearBox();
      const d = document.createElement('div');
      d.className = 'line howto';
      d.innerHTML = `<b>${op.title}</b><p class="txt">${op.x}</p>`;
      box.appendChild(d);
      fitOpts();
      setTimeout(fitOpts, 450);
      qbar.hidden = false;
      seeLine('', op.title + '. ' + op.x);
      setTimeout(() => {
        const m = document.createElement('i');
        m.className = 'more';
        d.appendChild(m);
        tap(next);
      }, 400);
      return 'wait';
    }
    case 'set':
      S.flags[op.k] = op.v === undefined ? true : op.v;
      drawBg();
      susUpdate();
      return;
    case 'do':
      op.fn();
      return;
    case 'if':
      if (op.c()) stack.push({ ops: op.ops, i: 0 });
      else if (op.el) stack.push({ ops: op.el, i: 0 });
      return;
    case 'say2': {
      clearBox();
      const d = document.createElement('div');
      d.className = 'line say two';
      d.innerHTML = [op.a, op.b]
        .map(
          ([w, x]) =>
            `<div class="row"><div class="por">${porT(w)}</div><div class="who">${NAMES[w]}</div><p class="txt">${x}</p></div>`
        )
        .join('');
      box.appendChild(d);
      qbar.hidden = false;
      S.log = S.log || [];
      seeLine(op.a[0] + '+' + op.b[0], op.a[1]);
      S.log[S.log.length - 1][1] = NAMES[op.a[0]] + ': ' + op.a[1] + '\n' + NAMES[op.b[0]] + ': ' + op.b[1];
      sfx.slam();
      flap(true, [op.a[0], op.b[0]], 1400);
      setTimeout(() => {
        const m = document.createElement('i');
        m.className = 'more';
        d.appendChild(m);
        tap(next);
      }, 350);
      return 'wait';
    }
    case 'clearp':
      panelEl.innerHTML = '';
      return;
    case 'cutin': {
      panelEl.innerHTML = `<div class="cutin ${sideOf(op.w)}">${porT(op.w === 'sloane' ? 'sloanec' : op.w)}</div>`;
      sfx.slam();
      setTimeout(next, 500);
      return 'wait';
    }
    case 'lazy':
      stack.push({ ops: op.f(), i: 0 });
      return;
    case 'aha':
      sfx.slam();
      return showCut(`<div class="slash" style="top:38%"></div><div class="aha">AHA!</div>`, {
        tapAfter: 900
      });
    case 'choice':
      opts(
        op.o.map(o => ({ label: o.l, fn: () => run(o.ops) })),
        op.hint
      );
      return 'wait';
    case 'ask': {
      op.asked = op.asked || new Set();
      const left = op.o.filter(o => !op.asked.has(o.l));
      if (!left.length) {
        op.asked = null;
        return;
      }
      const list = op.o.map(o => ({
        label: o.l,
        cls: op.asked.has(o.l) ? 'done' : '',
        fn: () => {
          op.asked.add(o.l);
          frame.i--;
          run(o.ops);
        }
      }));
      if (op.doneLabel)
        list.push({
          label: op.doneLabel,
          cls: 'go',
          fn: () => {
            op.asked = null;
            next();
          }
        });
      opts(list, op.hint);
      return 'wait';
    }
    case 'explore': {
      clearBox();
      setSkip(false);
      qbar.hidden = false;
      qbar.classList.add('exp');
      op.seen = op.seen || new Set();
      if (op.auto && !op.spots.some(sp => !sp.c || sp.c())) {
        op.seen = null;
        return;
      }
      for (const sp of op.spots) {
        if (sp.c && !sp.c()) continue;
        const b = document.createElement('button');
        b.className =
          'spot' +
          (op.seen.has(sp.id) ? ' seen' : '') +
          ((sp.p ? sp.p[0] : sp.x / 4) < 17 ? ' sl' : (sp.p ? sp.p[0] : sp.x / 4) > 83 ? ' sr' : '');
        const px = sp.p ? sp.p[0] : sp.x / 4,
          py = sp.p ? sp.p[1] : (sp.y - 37.5) / 2.25;
        b.style.left = px + '%';
        b.style.top = py + '%';
        b.innerHTML = `<i></i><b>${sp.l}</b>`;
        b.setAttribute('aria-label', sp.l);
        b.onclick = e => {
          e.stopPropagation();
          sfx.pick();
          op.seen.add(sp.id);
          spotsEl.innerHTML = '';
          frame.i--;
          run(sp.ops);
        };
        spotsEl.appendChild(b);
      }
      const ex = op.exit && (!op.exit.c || op.exit.c());
      const h = document.createElement('p');
      h.className = 'hint';
      h.textContent = op.hint || 'Tap a sparkle to look closer.';
      box.appendChild(h);
      if (world.scrollWidth > stage.clientWidth + 20) {
        const pn = $('#pan');
        pn.hidden = false;
        clearTimeout(pn.t);
        pn.t = setTimeout(() => (pn.hidden = true), 2600);
      }
      if (ex) {
        const w = document.createElement('div');
        w.className = 'opts';
        const b = document.createElement('button');
        b.className = 'opt go';
        b.textContent = op.exit.l;
        b.onclick = () => {
          sfx.pick();
          spotsEl.innerHTML = '';
          op.seen = null;
          next();
        };
        w.appendChild(b);
        box.appendChild(w);
      }
      armNudge();
      return 'wait';
    }
    case 'title':
      return cutTitle();
    case 'calflip':
      return cutCal(op);
    case 'book':
      return cutBook(op);
    case 'inset':
      return showCut(
        `<div class="inset"><img src="art/bg_case.webp" alt="" style="display:block;width:100%"></div>`,
        { tapAfter: 500 }
      );
    case 'polaroid':
      return cutPolaroid(op.img);
    case 'pic':
      return cutPic(op.img, capOf(frame));
    case 'chtitle':
      return cutChTitle(op);
    case 'sus':
      addSus(op.n || 1);
      if (S.sus >= SUS_MAX) return caught();
      return;
    case 'meter':
      S.flags.susOn = true;
      susUpdate();
      return;
    case 'daystart':
      store.set('sg_save_day', {
        v: 1,
        ch: CUR,
        i: frame.i,
        S: JSON.parse(JSON.stringify(S)),
        seen: {},
        bg: curBg,
        cal: $('#cal').textContent,
        t: Date.now()
      });
      return;
    case 'monster':
      S.flags.monster = op.on !== false;
      panelEl.innerHTML = '';
      return;
    case 'got':
      S.flags[op.k] = true;
      toast('bond', 'GOT: ' + op.x.toUpperCase());
      sfx.pick();
      return;
    case 'lose': {
      const lost = op.items.filter(it => S.flags[it.k]);
      lost.forEach((it, i) => {
        delete S.flags[it.k];
        setTimeout(() => {
          sfx.thunk();
          cardFx('cardfx lost', `<div class="k">LOST</div><div class="n"><span>${it.x}</span></div>`, 2600);
        }, i * 700);
      });
      return;
    }
    case 'bell':
      sfx.slam();
      tone(98, 2.4, 'sine', 0.18);
      tone(196, 1.8, 'sine', 0.06, 0.05);
      return;
    case 'qcross':
      return quickCross();
    case 'itemflash': {
      const e = fxEl('itemfx', ICON(op.id), 1600);
      sfx.pick();
      return;
    }
    case 'thunk':
      sw.classList.remove('shake');
      void sw.offsetWidth;
      sw.classList.add('shake');
      sfx.thunk();
      panelEl.innerHTML = `<div style="position:absolute;inset:auto 0 0 0;display:flex;justify-content:center;gap:2%">${['sloane', 'beck', 'rafe', 'tamsin'].map((w, i) => `<div style="width:22%;background:#e0182d;clip-path:polygon(12% 0,100% 0,88% 100%,0 100%);animation:slideL .25s ${i * 0.06}s both">${por(w)}</div>`).join('')}</div>`;
      setTimeout(next, 1300);
      return 'wait';
    case 'slot':
      return pickSlot(op);
    case 'cross':
      return cutCross();
    case 'refl':
      return cutRefl(capOf(frame));
    case 'end':
      return cutEnd();
    case 'amb':
      if (op.x === 'stop') ambStop();
      else ambStart(op.x);
      return;
    case 'ink':
      S.flags.ink = true;
      return;
  }
}
const N = x => ({ t: 'n', x }),
  Sy = (w, x) => ({ t: 's', w, x }),
  C = x => ({ t: 'c', x }),
  CL = x => ({ t: 'clue', x }),
  BD = w => ({ t: 'bond', w }),
  IF = (c, ops, el) => ({ t: 'if', c, ops, el });

/* ---------- cutscenes ---------- */
function showCut(html, { tapAfter = 0, onDone } = {}) {
  cut.hidden = false;
  cut.innerHTML = html;
  const fin = () => {
    cut.hidden = true;
    cut.innerHTML = '';
    onDone ? onDone() : next();
  };
  if (tapAfter >= 0)
    setTimeout(() => {
      const t = document.createElement('div');
      t.className = 'tapc';
      t.textContent = 'TAP TO CONTINUE';
      cut.appendChild(t);
      tap(fin);
    }, tapAfter);
  return 'wait';
}
function slamText(t) {
  let i = 0;
  return t
    .split(' ')
    .map(
      w =>
        `<span class="wd">${[...w].map(c => `<span style="animation-delay:${i++ * 0.04}s">${c}</span>`).join('')}</span>`
    )
    .join(' ');
}
function cutTitle() {
  cut.hidden = false;
  cut.innerHTML = `<div class="cutbg" style="background-image:url(art/bg_agency.webp)"></div><div class="slash" style="top:36%"></div><div class="slam" style="text-shadow:5px 5px 0 #000">${slamText('THE AFTER HOURS AGENCY')}</div>`;
  sfx.slam();
  setTimeout(() => {
    sfx.slam();
    cut.innerHTML = `<div class="cutbg" style="background-image:url(art/bg_shop.webp)"></div><div class="folder"><div class="pol"><div style="background-image:url(art/bg_shop.webp)"></div></div><div class="ftitle">Long<br>Overdue</div><div class="fsub">LONG OVERDUE BOOKS<br>WESTHAVEN MALL, LOWER LEVEL</div><div class="aha">AHA!</div></div>`;
    setTimeout(() => {
      const t = document.createElement('div');
      t.className = 'tapc';
      t.textContent = 'TAP TO CONTINUE';
      cut.appendChild(t);
      tap(() => {
        cut.hidden = true;
        next();
      });
    }, 1300);
  }, 2200);
  return 'wait';
}
function cutCal(op) {
  sfx.slam();
  return showCut(
    `${op.bg ? `<div class="cutbg" style="background-image:url(art/bg_${op.bg}.webp)"></div>` : ''}<div class="slash" style="top:20%;opacity:.85"></div><div class="calbig"><div class="d">${op.d}</div>${op.b ? `<div class="b">${op.b}</div>` : ''}${op.s ? `<div class="s">${op.s}</div>` : ''}${op.cards ? `<div class="cards">${op.cards.map(w => `<div class="card"><div class="p">${por(w)}</div>${NAMES[w]}</div>`).join('')}</div>` : ''}</div>`,
    { tapAfter: 1100 }
  );
}
function cutBook(op) {
  return showCut(`<div class="book"><h4>${op.title}</h4><div class="by">${op.by}</div>${op.x}</div>`, {
    tapAfter: 600
  });
}
function cutStamp() {
  sfx.thunk();
  return showCut(`<div class="stampv">S.G. LIBRARY<br>DUE BACK<br>3 NOV 2126</div>`, { tapAfter: 700 });
}
/* a full-screen picture for a choice's payoff; skipped quietly if the art isn't uploaded yet */
function capOf(f) {
  const c = [];
  while (f.ops[f.i] && f.ops[f.i].t === 'n') c.push(f.ops[f.i++].x);
  return c.length ? c : null;
}
/* a full-screen picture with the narration typed over it in a caption box */
function capCut(html, cap, delay) {
  if (!cap) return showCut(html, { tapAfter: delay });
  cut.hidden = false;
  cut.innerHTML = html + '<div class="line nar piccap"><p class="txt"></p></div>';
  const d = cut.querySelector('.piccap'),
    fin = () => {
      cut.hidden = true;
      cut.innerHTML = '';
      next();
    };
  const show = k => {
    d.querySelector('.more')?.remove();
    curVoice = 'nar';
    seeLine('', cap[k]);
    typeInto(d.querySelector('.txt'), cap[k], () => {
      const m = document.createElement('i');
      m.className = 'more';
      d.appendChild(m);
      tap(k + 1 < cap.length ? () => show(k + 1) : fin);
    });
  };
  setTimeout(() => {
    if (cut.hidden) return;
    d.classList.add('in');
    show(0);
  }, delay);
  return 'wait';
}
function cutPic(img, cap) {
  const i = new Image();
  i.onload = () => {
    sfx.pick();
    capCut(
      `<div class="cutbg" style="background-image:url(art/${img}.webp);filter:none;inset:0"></div>`,
      cap,
      cap ? 500 : 900
    );
  };
  i.onerror = () => {
    if (cap) stack[stack.length - 1].i -= cap.length;
    next();
  };
  i.src = `art/${img}.webp`;
  return 'wait';
}
function cutPolaroid(img) {
  sfx.pick();
  return showCut(`<div class="polar2"><img src="art/${img || 'polaroid'}.webp" alt=""></div>`, {
    tapAfter: 2600
  });
}
function cutChTitle(op) {
  cut.hidden = false;
  cut.innerHTML = `<div class="cutbg" style="background-image:url(art/${op.bg || 'bg_hall'}.webp)"></div><div class="slash" style="top:36%"></div><div style="position:relative;z-index:2"><div class="slam" style="text-shadow:5px 5px 0 #000">${slamText(op.n)}</div><div class="slam" style="color:#000;font-size:clamp(26px,calc(var(--vw,1vw)*8),48px)">${slamText(op.title)}</div></div>`;
  sfx.slam();
  setTimeout(() => {
    const t = document.createElement('div');
    t.className = 'tapc';
    t.textContent = 'TAP TO CONTINUE';
    cut.appendChild(t);
    tap(() => {
      cut.hidden = true;
      cut.innerHTML = '';
      next();
    });
  }, 1600);
  return 'wait';
}
function quickCross() {
  musicStop();
  clearBox();
  panelEl.innerHTML = '';
  cut.hidden = false;
  sfx.thunk();
  hum(true);
  cut.innerHTML = `<div class="cutbg" style="background-image:url(art/x_dooro.webp);animation:qcz 1.5s ease-in both"></div><div class="xw2 go" style="position:absolute;inset:0;animation-delay:1.1s"></div>`;
  setTimeout(() => {
    hum(false);
    S.flags.monster = true;
    cut.hidden = true;
    cut.innerHTML = '';
    next();
  }, 1800);
  return 'wait';
}
/* ---------- suspicion meter and caught ---------- */
/* suspicion meter: a bar on the stage, shown only at Saint Gruesome's once it has been introduced */
const susEl = document.createElement('div');
susEl.id = 'sus';
susEl.hidden = true;
sw.appendChild(susEl);
function susUpdate() {
  const on = !!(S.flags && S.flags.susOn) && SGBG.has(curBg);
  susEl.hidden = !on;
  if (!on) return;
  const n = Math.min(SUS_MAX, S.sus || 0);
  susEl.innerHTML = `<b>SUSPICION</b><span>${Array.from({ length: SUS_MAX }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
}
function addSus(n) {
  S.sus = Math.min(SUS_MAX, (S.sus || 0) + n);
  buzz(60);
  sw.classList.remove('shake');
  void sw.offsetWidth;
  sw.classList.add('shake');
  sfx.thunk();
  toast('sus', 'SUSPICION +' + n);
  susUpdate();
  susEl.classList.remove('hit');
  void susEl.offsetWidth;
  susEl.classList.add('hit');
}
function caught() {
  setSkip(false);
  setAuto(false);
  buzz([80, 60, 160]);
  ambStop();
  musicStop();
  sfx.slam();
  clearBox();
  cut.hidden = false;
  cut.innerHTML = `<div class="cutbg" style="background-image:url(art/bg_hall.webp)"></div><div class="slash" style="top:30%"></div><div style="position:relative;z-index:2;text-align:center;width:100%;padding:0 18px"><div class="slam" style="text-shadow:5px 5px 0 #000">${slamText('CAUGHT')}</div><div style="height:22px"></div><div class="opts" style="max-width:320px;margin:0 auto"><button class="opt go" id="cgD">RESTART THE DAY</button><button class="opt" id="cgL">LOAD GAME</button><button class="opt" id="cgM">MAIN MENU</button><button class="opt" id="cgQ">QUIT</button></div></div>`;
  const day = store.get('sg_save_day', null);
  const go = f => () => {
    sfx.pick();
    cut.hidden = true;
    cut.innerHTML = '';
    f();
  };
  $('#cgD').onclick = go(() => {
    if (day) startGame(day);
    else location.reload();
  });
  $('#cgL').onclick = () => {
    sfx.pick();
    loadMenu(caught);
  };
  $('#cgM').onclick = go(() => {
    mainMenu();
  });
  $('#cgQ').onclick = () => {
    location.reload();
  };
  return 'wait';
}
/* ---------- card slots and the four-card proof ---------- */
function pickSlot(op) {
  spotsEl.innerHTML = '';
  clearBox();
  setSkip(false);
  $('#cal').textContent = op.cal;
  const left = ['dunmore', 'wren', 'abernathy'].filter(w => !S.met.includes(w));
  const el = document.createElement('div');
  el.className = 'pick';
  el.innerHTML = `<h2>${op.cal}</h2><p class="hint" style="margin:0">Who do you talk to?</p><div class="cards">${left.map(w => `<div class="card"><button data-w="${w}" aria-label="${NAMES[w]}"><div class="p">${por(w)}</div>${NAMES[w]}</button></div>`).join('')}</div>`;
  $('#app').appendChild(el);
  el.querySelectorAll('button').forEach(
    b =>
      (b.onclick = () => {
        sfx.pick();
        const sus = b.dataset.w;
        el.innerHTML = `<h2>Who comes along?</h2><div class="cards">${['sloane', 'beck', 'rafe'].map(w => `<div class="card"><button data-w="${w}"><div class="p">${por(w)}</div>${NAMES[w]}</button></div>`).join('')}</div>`;
        el.querySelectorAll('button').forEach(
          p =>
            (p.onclick = () => {
              sfx.pick();
              el.remove();
              S.met.push(sus);
              S.partner = p.dataset.w;
              run([BD(p.dataset.w), ...INTERVIEW[sus](), { t: 'lazy', f: () => RANKBEAT(p.dataset.w) }]);
            })
        );
      })
  );
  return 'wait';
}
[
  'ov_atlas',
  'ov_phones',
  'ch1_card',
  'ch2_card',
  'menu_bg',
  'hb_cover',
  'paper_top',
  'paper_tile',
  'x_s1',
  'x_s2',
  'x_s4',
  'x_b4',
  'x_r4',
  'x_t5',
  'x_b1',
  'x_b2',
  'x_r1',
  'x_r2',
  'x_hand',
  'x_needle',
  'x_doorc',
  'x_dooro',
  'x_t1',
  'x_t2',
  'x_t4',
  'x_shoes'
].forEach(n => {
  const i = new Image();
  i.src = 'art/' + n + '.webp';
});
let HUM = null;
function hum(m) {
  const a = ac();
  if (!a || !soundOn) return;
  if (m === true) {
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.linearRampToValueAtTime(0.03, a.currentTime + 1);
    g.connect(sfxOut());
    const os = [60, 120, 180].map((f, k) => {
      const o = a.createOscillator();
      o.frequency.value = f;
      const og = a.createGain();
      og.gain.value = [1, 0.35, 0.12][k];
      o.connect(og).connect(g);
      o.start();
      return o;
    });
    HUM = { g, os };
    return;
  }
  if (!HUM) return;
  if (m === 'swell') {
    HUM.g.gain.linearRampToValueAtTime(0.07, a.currentTime + 2.2);
    return;
  }
  const h = HUM;
  HUM = null;
  h.g.gain.cancelScheduledValues(a.currentTime);
  h.g.gain.setValueAtTime(h.g.gain.value, a.currentTime);
  h.g.gain.linearRampToValueAtTime(0.0001, a.currentTime + 0.08);
  setTimeout(
    () =>
      h.os.forEach(o => {
        try {
          o.stop();
        } catch (e) {}
      }),
    200
  );
}
/* ---------- portal crossing and the mirror reveal ---------- */
function cutCross() {
  musicStop();
  clearBox();
  spotsEl.innerHTML = '';
  panelEl.innerHTML = '';
  cut.hidden = false;
  cut.innerHTML = `<div class="xs"><div class="xm" id="xm"></div>
<div class="xl" id="xdc" style="background-image:url(art/x_doorc.webp)"></div>
<svg class="xtr" id="xtr" viewBox="0 0 941 1672" preserveAspectRatio="xMidYMid slice"><rect x="96" y="44" width="750" height="1584" stroke="#2f8fff" stroke-width="22" style="filter:blur(8px)"/><rect x="96" y="44" width="750" height="1584" stroke="#bfefff" stroke-width="5"/></svg>
<div class="xl" id="xdo" style="background-image:url(art/x_dooro.webp);transform-origin:70% 50%;transition:opacity .25s,transform 1.4s cubic-bezier(.5,0,.75,0)"></div>
<div class="xh" id="xh"><img src="art/x_hand.webp" alt=""><i class="nd"></i></div>
${[
  ['s', 30, 19, 33, 0],
  ['b', 73, 27, 29, 0.25],
  ['r', 28, 80, 30, 0.45]
]
  .map(
    ([k, x, y, h, d]) =>
      `<div class="xo" style="left:${x}%;top:${y}%;--h:calc(var(--vh,1vh)*${h});--dl:${d}s"><img class="f1" src="art/x_${k}1.webp" alt=""><img class="f2" src="art/x_${k}2.webp" alt=""></div>`
  )
  .join('')}
<img class="xc" id="xt1" src="art/x_t1.webp" alt=""><img class="xc" id="xt2" src="art/x_t2.webp" alt=""><img class="xc" id="xt4" src="art/x_t4.webp" alt="">
<div class="xw2" id="xw2"></div><div class="xsh" id="xsh"></div><div class="xfin" id="xfin"></div><div class="xland" id="xland"><img class="xg" src="art/x_s4.webp" alt="" style="left:27%;bottom:calc(var(--vh,1vh)*33.5);height:calc(var(--vh,1vh)*25);--dl:0.35s;z-index:1"><img class="xg" src="art/x_r4.webp" alt="" style="left:73%;bottom:calc(var(--vh,1vh)*33.5);height:calc(var(--vh,1vh)*25);--dl:0.5s;z-index:1"><img class="xg" src="art/x_t5.webp" alt="" style="left:29%;bottom:calc(var(--vh,1vh)*3);height:calc(var(--vh,1vh)*29);--dl:0s;z-index:2"><img class="xg" src="art/x_b4.webp" alt="" style="left:72%;bottom:calc(var(--vh,1vh)*3);height:calc(var(--vh,1vh)*29);--dl:0.2s;z-index:2"></div>
<img class="xc" id="xt3c" src="art/x_t5.webp" alt="" style="height:70%">
<div class="xf" id="xf"></div><div class="xskip">TAP TO SKIP</div></div>`;
  const timers = [];
  let done = false;
  const $x = id => cut.querySelector('#' + id),
    T = (ms, f) =>
      timers.push(
        setTimeout(() => {
          if (!done) f();
        }, ms)
      ),
    add = (id, ...c) => {
      const e = $x(id);
      if (e) e.classList.add(...c);
    },
    rm = (id, ...c) => {
      const e = $x(id);
      if (e) e.classList.remove(...c);
    };
  const tick = n => {
    for (let i = 0; i < n; i++) tone(2400, 0.02, 'square', 0.02, i * 0.09 + Math.random() * 0.03);
  };
  /* the Finder */
  T(80, () => {
    add('xh', 'on');
    add('xm', 'on');
    sfx.slam();
  });
  T(500, () => tick(14));
  T(2500, () => add('xh', 'off'));
  /* the door and the blue line */
  T(2700, () => add('xdc', 'on'));
  T(3200, () => {
    add('xtr', 'on');
    tone(880, 1.2, 'sine', 0.03);
    tone(1320, 1.2, 'sine', 0.015, 0.2);
  });
  T(4600, () => {
    add('xdo', 'on');
    hum(true);
  });
  T(5200, () => {
    rm('xdc', 'on');
    $x('xtr').style.opacity = 0;
  });
  /* stepping through */
  T(5500, () => {
    $x('xdo').style.transform = 'scale(3.2)';
    hum('swell');
    rm('xm', 'on');
    add('xm', 'fast');
    add('xt1', 't1in');
    cut.querySelectorAll('.xo').forEach(e => e.classList.add('go'));
  });
  T(6800, () => {
    rm('xdo', 'on');
    add('xt1', 'out');
  });
  T(6900, () => {
    add('xt2', 't2spin');
    cut.querySelectorAll('.xo').forEach(e => e.classList.add('spin'));
  });
  /* the door swings shut */
  T(8300, () => {
    hum(false);
    sfx.thunk();
    rm('xm', 'fast');
    add('xt2', 'dim');
    cut.querySelectorAll('.xo').forEach(e => e.classList.add('dim'));
  });
  T(9700, () => {
    add('xm', 'far');
  });
  T(10300, () => {
    rm('xt2', 'dim', 't2spin');
    add('xt2', 't2fin');
    cut.querySelectorAll('.xo').forEach(e => e.classList.remove('dim'));
    cut.querySelectorAll('.xo').forEach(e => e.classList.add('fin'));
  });
  /* the crossing changes her clothes */
  T(11300, () => {
    add('xw2', 'go');
    sfx.slam();
    cut.querySelectorAll('.xo').forEach(e => e.classList.add('gone'));
  });
  T(11530, () => {
    const e = $x('xt2');
    if (e) e.style.transition = 'opacity .1s';
    add('xt2', 'out');
    add('xt3c', 'pose');
  });
  T(12450, () => {
    add('xt3c', 'out');
  });
  /* stone under her shoes */
  T(12600, () => {
    add('xsh', 'on');
  });
  T(12950, () => {
    sfx.thunk();
    add('xsh', 'shake');
  });
  T(14000, () => {
    add('xfin', 'on');
    organ();
  });
  T(14600, () => add('xland', 'on'));
  T(17200, () => add('xf', 'on'));
  const end = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    cut.hidden = true;
    cut.innerHTML = '';
    next();
  };
  T(18100, end);
  const skip = () => {
    if (done) return;
    hum(false);
    end();
  };
  setTimeout(() => {
    const x = cut.querySelector('.xs');
    if (x && !done) x.addEventListener('click', skip);
    if (skipping) skip();
  }, 700);
  return 'wait';
}
function cutRefl(cap) {
  sfx.slam();
  return capCut(`<div class="refl">${por('gorgon')}<div class="rain"></div></div>`, cap, cap ? 1400 : 2200);
}
/* ---------- ranks and chapter end ---------- */
/* clues each chapter can find, for the X of Y counts */
const CH_CLUES = {
  1: [
    'Insurer suspects an insider',
    'Only this shop',
    'First stamp, three weeks ago',
    'Lights on after closing',
    'Abernathy wants the Greaves book',
    'No forced lock',
    'The gate works',
    'Titles from the glass case',
    'Overdue stamps from S.G. Library',
    'Spare key in the register',
    'Stamps in cheap books, thefts in expensive ones',
    'Taped stack untouched',
    'No new stamps on the stack',
    'Photo of a stamp made with no one there'
  ],
  2: [
    'The school library stamps everything',
    'A student woke up with a shadow',
    'Cold air at the attic stairs',
    'Pip started fading before we arrived',
    "Long Overdue price sticker in Pip's room",
    "Pip's fading started on library day",
    'Pip was in the library after hours'
  ]
};
const chClues = (ch = CUR) => (CH_CLUES[ch] || []).filter(c => S.clues.includes(c));
/* each chapter is ranked on its own clues plus the bonds earned during it (S.bond0 holds the bonds at the chapter's start) */
const RANKS = { 1: [15, 12, 9], 2: [10, 8, 6] };
const bondSum = o => ['sloane', 'beck', 'rafe', 'pip'].reduce((n, w) => n + ((o || {})[w] || 0), 0);
function chBonds() {
  const z = S.bond0 || ((CUR > 1 && (store.get('sg_ch' + (CUR - 1) + '_end', null) || {}).S) || {}).bonds;
  return bondSum(S.bonds) - bondSum(z);
}
function rankOf() {
  const sc = chClues().length + chBonds(),
    [s, a, b] = RANKS[CUR] || RANKS[1];
  return sc >= s ? 'S' : sc >= a ? 'A' : sc >= b ? 'B' : 'C';
}
function report() {
  const b = chBonds(),
    g = rankOf(),
    found = `${chClues().length} of ${(CH_CLUES[CUR] || []).length}`;
  const head = `<h3>CASE REPORT</h3><div class="rgrade"><i>${g}</i><span>RANK<br>${{ S: 'SHARP AS A TACK', A: 'TOP AGENT', B: 'SOLID WORK', C: 'STILL A ROOKIE' }[g]}</span></div>`;
  if (CUR === 2)
    return (
      head +
      `<div class="rrow"><span>Clues found</span><b>${found}</b></div><div class="rrow"><span>Bonds earned</span><b>${b}</b></div><div class="rrow"><span>Suspicion</span><b>${S.sus || 0} of ${SUS_MAX}</b></div><div class="rrow"><span>Packed</span><b>${S.item || 'Nothing'}</b></div>`
    );
  const choice = S.clues.some(x => /^Photo of a stamp/.test(x))
    ? 'Took the Polaroid'
    : S.flags.ink
      ? 'Touched the ink'
      : 'Watched';
  return (
    head +
    `<div class="rrow"><span>Clues found</span><b>${found}</b></div><div class="rrow"><span>Bonds earned</span><b>${b}</b></div><div class="rrow"><span>Packed</span><b>${S.item || 'Nothing'}</b></div><div class="rrow"><span>The wet stamp</span><b>${choice}</b></div><div class="rrow"><span>Interviewed</span><b>${S.met.map(w => NAMES[w]).join(', ') || 'Nobody'}</b></div>`
  );
}
const CHEND = {
  1: { done: 'CHAPTER ONE', next: "SAINT GRUESOME'S ACADEMY", hero: 'p_gorgon', bg: 'bg_hall' },
  2: { done: 'CHAPTER TWO', next: 'CHAPTER THREE', hero: 'p_gorgon', bg: 'bg_piproom' }
};
function cutEnd() {
  setSkip(false);
  setAuto(false);
  qbar.hidden = true;
  ambStop();
  sfx.slam();
  const E = CHEND[CUR] || CHEND[1];
  if (CUR === 1) store.set('sg_ch1_end', { S: JSON.parse(JSON.stringify(S)), t: Date.now() });
  if (CUR === 2) store.set('sg_ch2_end', { S: JSON.parse(JSON.stringify(S)), t: Date.now() });
  const nextIn = !!CHAPTERS[CUR + 1],
    nextReady = nextIn && (CUR + 1 !== 2 || ch2Open());
  cut.hidden = false;
  cut.innerHTML = `<div class="cutbg" style="background-image:url(art/${E.bg}.webp)"></div><div class="slash" style="top:34%"></div><div style="position:relative;z-index:2"><div class="slam" style="text-shadow:5px 5px 0 #000">${slamText(E.done)}</div><div class="slam" style="color:#000">${slamText('COMPLETE')}</div></div>`;
  setTimeout(() => {
    cut.innerHTML = `<div class="cutbg" style="background-image:url(art/${E.bg}.webp)"></div><img class="endhero" src="art/${E.hero}.webp" alt=""><div style="position:relative;z-index:2;text-align:left;padding:20px 18px;align-self:flex-start;width:100%"><div class="kick">NEXT</div><div class="slam" style="text-align:left;padding:0;margin-top:8px;text-shadow:5px 5px 0 var(--red),9px 9px 0 #000">${slamText(E.next)}</div>
    <div class="board" style="position:static;background:rgba(10,9,14,.82);max-width:300px;margin:18px 0 0;text-align:left;padding:12px 14px;box-shadow:6px 6px 0 var(--red)">
    ${report()}<h3>STAMPS EARNED</h3>${stampsHtml()}<h3>LINES UNCOVERED</h3>${meters()}
    ${nextReady ? '<button class="opt go" id="nextch" style="margin-top:14px;width:100%">CONTINUE</button>' : `<div class="nextch" style="margin-top:14px"${nextIn ? '' : ' aria-disabled="true"'}><button class="opt" id="nextch"${nextIn ? '' : ' disabled'}>CONTINUE</button><span class="soon">${nextIn ? 'LOCKED' : 'COMING SOON'}</span></div>`}
    <button class="opt" id="replay" style="margin-top:10px;width:100%">REPLAY CHAPTER</button><button class="opt" id="esave" style="margin-top:10px;width:100%">SAVE GAME</button><button class="opt" id="eload" style="margin-top:10px;width:100%">LOAD GAME</button><button class="opt" id="emenu" style="margin-top:10px;width:100%">MAIN MENU</button></div></div>`;
    cut.style.overflowY = 'auto';
    const snap = JSON.parse(JSON.stringify(S)),
      goNext = () => beginChapter(CUR + 1, snap);
    if (nextReady)
      $('#nextch').onclick = () => {
        sfx.pick();
        goNext();
      };
    else if (nextIn)
      $('#nextch').onclick = () => {
        sfx.pick();
        pwMenu(() => {
          closeMenu();
          goNext();
        }, closeMenu);
      };
    $('#replay').onclick = () => {
      sfx.pick();
      beginChapter(CUR, CUR === 1 ? FRESH() : ch2Snap());
    };
    $('#esave').onclick = () => {
      sfx.pick();
      saveMenu(closeMenu);
    };
    $('#eload').onclick = () => {
      sfx.pick();
      loadMenu(closeMenu);
    };
    $('#emenu').onclick = () => {
      sfx.pick();
      mainMenu();
    };
  }, 2600);
  return 'wait';
}
/* ---------- starting and loading chapters ---------- */
/* look-around scenes tucked inside other steps (a choice, a group of steps) start fresh after a load or a new chapter */
function clearNested(ops, top) {
  (ops || []).forEach(o => {
    if (!o || typeof o !== 'object') return;
    if (o.t === 'explore' && !top) o.seen = null;
    clearNested(o.ops);
    clearNested(o.el);
    (o.o || []).forEach(x => clearNested(x.ops));
    (o.spots || []).forEach(x => clearNested(x.ops));
  });
}
const clearAllNested = () => Object.values(CHAPTERS).forEach(c => clearNested(c, true));
function beginChapter(n, snap, pre) {
  clearAllNested();
  setSkip(false);
  setAuto(false);
  stopTyping();
  clearBox();
  dropCard();
  stack = [];
  cut.hidden = true;
  cut.innerHTML = '';
  cut.style.overflowY = '';
  board.hidden = true;
  panelEl.innerHTML = '';
  spotsEl.innerHTML = '';
  Object.keys(S).forEach(k => delete S[k]);
  Object.assign(S, snap);
  S.bonds = S.bonds || {};
  S.flags = S.flags || {};
  if (S.sus == null) S.sus = 0;
  S.bond0 = JSON.parse(JSON.stringify(S.bonds));
  CUR = n;
  SC().forEach(o => {
    if (o.t === 'explore') o.seen = null;
  });
  inGame = true;
  curBg = '';
  drawBg('black');
  if (pre) {
    stack.push({ ops: SC(), i: 0 });
    run(pre);
  } else run(SC());
}

/* ---------- case board and friend files ---------- */
function meters() {
  return fileFriends()
    .map(w => {
      const n = linesOf(w);
      return `<div class="lines"><span>${NAMES[w]}</span>${Array.from({ length: FILE_LEN }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
    })
    .join('');
}
function stampsHtml() {
  const got = SKILLS.filter(x => (S.skills || {})[x[0]]);
  return got.length
    ? `<div class="stamps">${got.map(x => `<div><span>${x[1]}</span><b>+${S.skills[x[0]]}</b></div>`).join('')}</div>`
    : '<p class="empty">None yet.</p>';
}
let ffSel = 'sloane';
function openFriends(w) {
  if (w) ffSel = w;
  const fr = fileFriends();
  if (!fr.includes(ffSel)) ffSel = fr[0];
  board.hidden = false;
  const n = linesOf(ffSel),
    L = FILES[ffSel] || [];
  board.innerHTML = `<h2>Friend files</h2><div class="ftabs">${fr.map(x => `<button class="${x === ffSel ? 'on' : ''}" data-w="${x}">${NAMES[x]}</button>`).join('')}<button disabled>? ? ?</button></div>
  <div class="ffile"><div class="tab">FILE: ${NAMES[ffSel]}</div><div class="body"><div style="display:flex;gap:14px;align-items:flex-start"><div class="pol"><img class="pi" src="art/d_${ffSel}.webp" alt=""></div><div style="font:13px 'Courier Prime',monospace;padding-top:4px"><div><b>NAME:</b> ${NAMES[ffSel].charAt(0) + NAMES[ffSel].slice(1).toLowerCase()}</div><div style="margin-top:8px;font:800 15px 'Barlow Condensed',sans-serif;letter-spacing:.1em;color:#b0263a">${n} OF ${FILE_LEN} LINES UNCOVERED</div></div></div>
  <div style="border-top:2px solid #b0263a;margin:12px 0 2px"></div>${Array.from({ length: FILE_LEN }, (_, i) => `<div class="row">${i < n && L[i] ? `<span>${L[i]}</span>` : `<i style="width:${[88, 72, 94, 64, 81, 76, 90, 68][i]}%"></i>`}</div>`).join('')}</div></div>
  <button class="opt go" id="cl" style="margin-top:18px;width:100%">CLOSE</button>`;
  board.querySelectorAll('.ftabs button[data-w]').forEach(
    b =>
      (b.onclick = () => {
        sfx.pick();
        openFriends(b.dataset.w);
      })
  );
  board.querySelector('#cl').onclick = () => {
    sfx.pick();
    board.hidden = true;
  };
}
$('#fb').onclick = () => {
  sfx.pick();
  openFriends();
};
/* the case board lists this chapter's clues with its count, then clues carried over from earlier chapters */
$('#bb').onclick = () => {
  sfx.pick();
  board.hidden = false;
  const mine = CH_CLUES[CUR] || [],
    now = S.clues.filter(c => mine.includes(c)),
    old = S.clues.filter(c => !mine.includes(c));
  board.innerHTML = `<h2>Case board</h2><h3>CLUES <span class="ccount">${now.length} OF ${mine.length} FOUND</span></h3>${now.length ? now.map(() => `<div class="clue"></div>`).join('') : '<p class="empty">Nothing yet.</p>'}${old.length ? `<h3>EARLIER CHAPTERS</h3>${old.map(() => `<div class="clue old"></div>`).join('')}` : ''}<h3>LINES UNCOVERED</h3>${meters()}<button class="opt go" id="cl" style="margin-top:18px;width:100%">CLOSE</button>`;
  board.querySelectorAll('.clue').forEach((el, i) => {
    el.textContent = [...now, ...old][i];
  });
  $('#cl').onclick = () => {
    board.hidden = true;
  };
  $('#cl').focus();
};

/* ---------- keyboard and controller ---------- */
/* arrow keys (or a controller's d-pad and left stick) move between the buttons on top; Escape (or B) goes back or opens the menu; A taps */
function navLayer() {
  if (!menuEl.hidden) return [menuEl];
  if (!hbk.hidden) return [hbk];
  if (!board.hidden) return [board];
  const p = document.querySelector('.pick');
  if (p) return [p];
  const st = $('#start');
  if (st && document.body.contains(st)) return [st];
  if (!cut.hidden && cut.querySelector('button')) return [cut];
  return [spotsEl, box, qbar];
}
function navItems() {
  return navLayer()
    .flatMap(l => [...l.querySelectorAll('button,input,textarea,[tabindex="0"]')])
    .filter(b => !b.disabled && b.offsetParent !== null && !b.closest('[hidden]'));
}
function navMove(d) {
  const L = navItems();
  if (!L.length) return;
  const i = L.indexOf(document.activeElement);
  const n = i < 0 ? (d > 0 ? 0 : L.length - 1) : (i + d + L.length) % L.length;
  L[n].focus({ preventScroll: false });
  L[n].scrollIntoView({ block: 'nearest' });
}
function navBack() {
  if (!menuEl.hidden) {
    const b = menuEl.querySelector('.mback');
    if (b) b.click();
    else if (inGame) closeMenu();
    return;
  }
  if (!hbk.hidden) {
    hbk.querySelector('.x')?.click();
    return;
  }
  if (!board.hidden) {
    board.querySelector('#cl')?.click();
    return;
  }
  if (inGame && !document.querySelector('.pick') && cut.hidden) $('#snd').click();
}
function navPress() {
  const a = document.activeElement;
  if (a && a !== document.body && navItems().includes(a)) {
    a.click();
    return;
  }
  const sp = $('#splash');
  if (sp) {
    sp.click();
    return;
  }
  if (menuEl.hidden && board.hidden && hbk.hidden) onTap({ target: document.body });
}
document.addEventListener('keydown', e => {
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && e.key !== 'Escape') return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault();
    navMove(1);
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault();
    navMove(-1);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    navBack();
  }
});
let padOn = false;
const padPrev = {};
function padLoop() {
  const P = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
  if (!P.length) {
    padOn = false;
    return;
  }
  for (const g of P) {
    const b = k => !!(g.buttons[k] && g.buttons[k].pressed),
      ay = g.axes[1] || 0,
      ax = g.axes[0] || 0;
    const now = {
        up: b(12) || ay < -0.6,
        down: b(13) || ay > 0.6,
        left: b(14) || ax < -0.6,
        right: b(15) || ax > 0.6,
        a: b(0),
        bk: b(1),
        st: b(9)
      },
      was = padPrev[g.index] || {};
    if ((now.up && !was.up) || (now.left && !was.left)) navMove(-1);
    if ((now.down && !was.down) || (now.right && !was.right)) navMove(1);
    if (now.a && !was.a) navPress();
    if (now.bk && !was.bk) navBack();
    if (now.st && !was.st) {
      if (menuEl.hidden && inGame) $('#snd').click();
      else navBack();
    }
    padPrev[g.index] = now;
  }
  requestAnimationFrame(padLoop);
}
addEventListener('gamepadconnected', () => {
  if (!padOn) {
    padOn = true;
    requestAnimationFrame(padLoop);
  }
});
