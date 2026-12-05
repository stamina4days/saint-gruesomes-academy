/* A save remembers its spot by line number, plus a fingerprint of the lines around it. If the script has changed since the save
   was made (a line added or cut), loading finds those lines again instead of opening a line or two off. Saves made before this
   have no fingerprint and load by line number, as before. */
function opPrint(o) {
  if (!o) return '';
  let h = 0;
  const t = JSON.stringify(o, (k, v) => (typeof v === 'function' ? String(v) : k === 'seen' ? undefined : v)) || '';
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return h.toString(36);
}
function spotPrint(ops, i) {
  return [opPrint(ops[i - 1]), opPrint(ops[i]), opPrint(ops[i + 1])];
}
function findSpot(ops, i, fp) {
  if (!fp || !ops) return i;
  const score = j => spotPrint(ops, j).reduce((n, x, k) => n + (x === fp[k] ? (k === 1 ? 2 : 1) : 0), 0);
  if (score(i) === 4) return i;
  let best = i,
    bestScore = 2;
  for (let d = 1; d < ops.length; d++)
    for (const j of [i - d, i + d]) {
      if (j < 1 || j >= ops.length) continue;
      const sc = score(j);
      if (sc > bestScore) {
        best = j;
        bestScore = sc;
        if (sc === 4) return best;
      }
    }
  return best;
}
checkpoint = function (i) {
  if (i === 0) return;
  const seen = {};
  SC().forEach((o, k) => {
    if (o.seen && o.seen.size) seen[k] = [...o.seen];
  });
  CP = {
    v: 1,
    ch: CUR,
    i,
    fp: spotPrint(SC(), i),
    S: JSON.parse(JSON.stringify(S)),
    seen,
    bg: curBg,
    cal: $('#cal').textContent,
    t: Date.now()
  };
  store.set('sg_save_auto', CP);
};
const loadCPByLine = loadCP;
loadCP = function (cp, recap) {
  const at = findSpot(CHAPTERS[cp.ch || 1], cp.i, cp.fp),
    shift = at - cp.i;
  if (shift) {
    const seen = {};
    Object.keys(cp.seen || {}).forEach(k => (seen[+k + shift] = cp.seen[k]));
    cp = Object.assign({}, cp, { i: at, seen });
  }
  return loadCPByLine(cp, recap);
};
