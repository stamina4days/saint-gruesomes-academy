/* LOOK CLOSER and THAT'S NOT TRUE.
   LOOK CLOSER: a room with lens spots ({lens:true} in its spots) shows a magnifying glass button once Tamsin has the glass.
     With it on, only the lens spots show; with it off, only the regular ones do. It turns off when a new room opens.
   NEEDS AN ITEM: a choice option or a spot with need:'Flashlight' (or another packed item, or 'Magnifying glass') shows greyed out
     without it, with "You lack the required item." The LOOK CLOSER button does the same without the glass.
   THAT'S NOT TRUE: {t:'lie', w, x, a, ok, no} says the line w says, with a red button under it. Tapping the line goes on as usual
     and the chance is gone. The button opens the clue cards: the card named a (or any card in a, when a is a list) runs ok,
     any other card runs no. The card picked is kept in S.lieCard, so ok can answer it. not lists cards that come close enough to proving it that they're never offered as wrong ones. */
let LENS = false,
  lensOp = null;
const lensBtn = document.createElement('button');
lensBtn.className = 'lensbtn';
lensBtn.hidden = true;
lensBtn.setAttribute('aria-label', 'Look closer');
lensBtn.innerHTML =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="16" cy="16" r="10"/><path d="M23.5 23.5 34 34"/></svg><b>LOOK CLOSER</b>';
sw.appendChild(lensBtn);
const NEED_X = 'You lack the required item.';
const needOk = n => (n === 'Magnifying glass' ? !!S.flags.gotLens : S.item === n);
lensBtn.onclick = e => {
  e.stopPropagation();
  if (!S.flags.gotLens) {
    sfx.pick();
    toast('need', NEED_X);
    return;
  }
  const f = stack[stack.length - 1];
  if (!f || f.ops[f.i - 1] !== lensOp) return;
  sfx.pick();
  LENS = !LENS;
  f.i--;
  clearBox();
  next();
};
const LIE_TIP = [
  "THAT'S NOT TRUE",
  'When somebody says something your clues can prove wrong, tap THAT\'S NOT TRUE and pick the card that proves it. Pick the wrong card, and the chance is gone.'
];
/* the cards: the ones that prove it (if found) and other found clues, four in all (at least two wrong ones), in Case Board order */
const lieRight = (op, c) => [].concat(op.a).includes(c);
function lieCards(op) {
  const right = (CH_CLUES[CUR] || []).filter(c => lieRight(op, c) && S.clues.includes(c)),
    wrong = (CH_CLUES[CUR] || []).filter(c => S.clues.includes(c) && !lieRight(op, c) && !(op.not || []).includes(c)).slice(0, Math.max(2, 4 - right.length));
  return (CH_CLUES[CUR] || []).filter(c => right.includes(c) || wrong.includes(c));
}
{
  const base = exec;
  exec = function (op, frame) {
    lensBtn.hidden = true;
    sw.classList.remove('lensing');
    if (op.t === 'lie') {
      if (!S.flags.tipLie) {
        S.flags.tipLie = true;
        frame.i--;
        stack.push({ ops: [{ t: 'howto', title: LIE_TIP[0], x: LIE_TIP[1] }], i: 0 });
        return;
      }
      S.flags['lie' + op.w[0].toUpperCase() + op.w.slice(1)] = true;
      const r = base({ t: 's', w: op.w, x: op.x }, frame),
        w = document.createElement('div'),
        b = document.createElement('button');
      w.className = 'opts lie';
      b.className = 'opt liebtn';
      b.textContent = "THAT'S NOT TRUE";
      b.onclick = e => {
        e.stopPropagation();
        if (b.disabled) return;
        b.disabled = true;
        sfx.pick();
        stopTyping();
        waitTap = null;
        run([
          {
            t: 'choice',
            hint: 'Pick a clue from the Case Board.',
            o: lieCards(op).map(c => ({ l: c, ops: [{ t: 'do', fn: () => (S.lieCard = c) }, ...(lieRight(op, c) ? op.ok : op.no)] }))
          }
        ]);
      };
      w.appendChild(b);
      box.appendChild(w);
      return r;
    }
    if (op.t === 'choice' && op.o.some(o => o.need && !needOk(o.need))) {
      const r = base(op, frame);
      const lack = op.o.filter(o => o.need && !needOk(o.need)).map(o => o.l);
      box.querySelectorAll('.opts .opt').forEach(b => {
        if (!lack.includes(b.textContent)) return;
        b.disabled = true;
        b.classList.add('need');
        b.insertAdjacentHTML('beforeend', `<small>${NEED_X}</small>`);
      });
      return r;
    }
    if (op.t !== 'explore') return base(op, frame);
    /* tapping a sparkle takes the way out off the screen at once, so it can't be tapped while that sparkle's scene starts */
    const greySpots = () => {
      spotsEl.querySelectorAll('.spot').forEach(b =>
        b.addEventListener('click', () => box.querySelectorAll('.opts').forEach(x => x.remove()), { capture: true })
      );
      const lack = op.spots.filter(s => s.need && !needOk(s.need)).map(s => s.l);
      if (lack.length)
        spotsEl.querySelectorAll('.spot').forEach(b => {
          if (lack.includes(b.getAttribute('aria-label'))) b.classList.add('need');
        });
    };
    if (!op.spots.some(s => s.lens)) {
      const r = base(op, frame);
      greySpots();
      return r;
    }
    if (op !== lensOp) {
      LENS = false;
      lensOp = op;
    }
    const on = LENS && !!S.flags.gotLens,
      all = op.spots;
    op.spots = all.filter(s => !!s.lens === on);
    let r;
    try {
      r = base(op, frame);
    } finally {
      op.spots = all;
    }
    greySpots();
    if (r === 'wait') {
      lensBtn.hidden = false;
      lensBtn.classList.toggle('need', !S.flags.gotLens);
      lensBtn.classList.toggle('on', on);
      sw.classList.toggle('lensing', on);
    }
    return r;
  };
}
