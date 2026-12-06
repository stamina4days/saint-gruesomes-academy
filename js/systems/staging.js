/* Staging: who stands where in each scene, kept apart from the script so the chapters stay easy to read and edit.
   Each entry names a line (the start of its text, a clock time for {t:'cal'}, or the first sparkle's id for {t:'explore'})
   and the sprite steps to run just before it.
   Nothing is added to the chapters themselves, so saves and checkpoints are unaffected. A line that can't be found is skipped.
   Sprite steps are the ones in sprites.js: {t:'sprite', w, pose, x, h, y, flip}, {t:'sprite', w, off:true}, and {t:'nosprites'}.
   CONTENTS (search for the dashed headings)
     the framing
     Chapter One
     matching lines to steps */

/* ---------- the framing ---------- */
/* close to the camera, cropped at the hips, sized to the room (h and y carry over when only the pose changes) */
const STG_CLOSE = { h: 100, y: -35 };
const stg = (w, pose, x, extra) => Object.assign({ t: 'sprite', w, pose }, x != null ? Object.assign({ x }, STG_CLOSE) : {}, extra || {});

/* ---------- Chapter One ---------- */
const STAGE = {
  1: [
    /* the agency, Monday afternoon: Rafe drawing, Sloane thinking, Beck with his chips */
    { at: 'The phone on the agency table only rang', ops: [stg('rafe', 8, 36), stg('sloane', 6, 50, { h: 104 }), stg('beck', 1, 64)] },
    { at: 'After Hours Agency.', ops: [stg('rafe', 1)] },
    { at: "Please tell me it's not another hotdog stand.", ops: [stg('beck', 4)] },
    { at: "It's a bookstore. Downstairs, by the escalators.", ops: [stg('beck', 1)] },
    { at: 'The one with the green reading chair in the window?', ops: [stg('rafe', 6)] },
    { at: "Somebody's taking his rare books", ops: [stg('sloane', 3)] },
    { at: 'So he should call mall security.', ops: [stg('beck', 6)] },
    { at: 'Pack up. We leave in ten.', ops: [stg('sloane', 5)] },
    /* packing up: the room is clear so every sparkle can be seen */
    { cal: 'MON 3:45 PM', ops: [{ t: 'nosprites' }] },
    /* Long Overdue Books: meeting Mr. Pryce (he has no full-body sprite yet, so he's in his talking portrait) */
    { at: 'A tall man in a brown cardigan was waiting for us', ops: [stg('sloane', 1, 36, { h: 104 }), stg('beck', 1, 50), stg('rafe', 1, 64)] },
    { at: "We're the After Hours Agency. Our ages are irrelevant.", ops: [stg('sloane', 3)] },
    { at: "It's the results that matter.", ops: [stg('beck', 5)] },
    { at: 'Augustine Pryce. Come and look at this.', ops: [stg('beck', 1)] },
    { at: 'And the gate by the door?', ops: [stg('rafe', 6)] },
    { at: 'Every book in this store has a tag in its spine.', ops: [stg('beck', 7)] },
    /* looking around the shop: the room is clear for the sparkles */
    { explore: 'case', ops: [{ t: 'nosprites' }] }
  ]
};

/* ---------- matching lines to steps ---------- */
{
  const staged = new WeakMap();
  const walk = (ops, list) => {
    if (!Array.isArray(ops)) return;
    ops.forEach(op => {
      if (!op || typeof op !== 'object') return;
      const hit = list.find(
        e =>
          (e.at && typeof op.x === 'string' && op.t !== 'cal' && op.x.startsWith(e.at)) ||
          (e.cal && op.t === 'cal' && op.x === e.cal) ||
          (e.explore && op.t === 'explore' && op.spots && op.spots[0] && op.spots[0].id === e.explore)
      );
      if (hit && !staged.has(op)) staged.set(op, hit.ops);
      walk(op.ops, list);
      walk(op.el, list);
      if (Array.isArray(op.o)) op.o.forEach(c => walk(c && c.ops, list));
    });
  };
  Object.keys(STAGE).forEach(n => {
    const ch = CHAPTERS[n];
    if (ch) walk(ch, STAGE[n]);
  });
  const ex = exec;
  exec = function (op, frame) {
    const steps = op && staged.get(op);
    if (steps) steps.forEach(s => ex(s, frame));
    return ex(op, frame);
  };
}
