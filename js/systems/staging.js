/* Staging: who stands where in each scene, kept apart from the script so the chapters stay easy to read and edit.
   Each entry names a line (the start of its text, a clock time for {t:'cal'}, or the first sparkle's id for {t:'explore'})
   and the sprite steps to run just before it.
   Lines are matched as they play, so this also works for scenes the script builds on the spot, like the suspect interviews.
   Nothing is added to the chapters themselves, so saves and checkpoints are unaffected. A line that never plays does nothing.
   'partner' stands for whichever friend Tamsin brought along to an interview.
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
    /* Second Printing Comics: Beck waves hi to Dax, then the comics on the floor get blamed both ways */
    { at: 'Dax Johnson was behind the register at Second Printing Comics', ops: [stg('beck', 2, 36), stg('sloane', 1, 50, { h: 104 }), stg('rafe', 1, 64)] },
    { at: 'Augustine called twice this morning.', ops: [stg('beck', 1)] },
    { at: 'And somebody left three comics on the floor', ops: [stg('sloane', 3)] },
    /* the food court at 3:50: Sloane on her phone timer, Beck ready for pretzels, Rafe with his sketchbook */
    { at: 'The food court was almost empty for a Monday afternoon', ops: [stg('beck', 4, 36), stg('sloane', 1, 50, { h: 104 }), stg('rafe', 8, 64)] },
    /* the lower level: the three of them by the escalators, then the room clears for the sparkles */
    { at: 'We still had five minutes, so Sloane let us look around', ops: [stg('beck', 1, 36), stg('sloane', 1, 50, { h: 104 }), stg('rafe', 6, 64)] },
    { explore: 'desk', ops: [{ t: 'nosprites' }] },
    /* Long Overdue Books: meeting Mr. Pryce (he has no full-body sprite yet, so he's in his talking portrait) */
    { at: 'A tall man in a brown cardigan was waiting for us', ops: [stg('sloane', 1, 36, { h: 104 }), stg('beck', 1, 50), stg('rafe', 1, 64)] },
    { at: "We're the After Hours Agency. Our ages are irrelevant.", ops: [stg('sloane', 3)] },
    { at: "It's the results that matter.", ops: [stg('beck', 5)] },
    { at: 'Augustine Pryce. Come and look at this.', ops: [stg('beck', 1)] },
    { at: 'And the gate by the door?', ops: [stg('rafe', 6)] },
    { at: 'Every book in this store has a tag in its spine.', ops: [stg('beck', 7)] },
    /* looking around the shop: the room is clear for the sparkles */
    { explore: 'case', ops: [{ t: 'nosprites' }] },
    /* the suspect interviews: the partner stands on the left, turned toward the suspect on the right */
    { at: "She had a pen behind each ear and a third in her hand", ops: [stg('partner', 1, 40, { flip: true })] },
    { at: "If you're raising money for summer camp", ops: [stg('partner', 3)] },
    { at: "When there's no forced lock and no alarm", ops: [stg('partner', 6)] },
    { at: 'Wren was sixteen and had a college sweatshirt on', ops: [stg('partner', 1, 40, { flip: true })] },
    { at: 'I know how it looks.', ops: [stg('partner', 6)] },
    { at: "For five years I've offered Augustine a fair price", ops: [stg('partner', 7, 40, { flip: true })] },
    { at: 'I walk this mall every evening for my knees.', ops: [stg('partner', 1)] },
    /* the food court: Sloane splits the team into pairs */
    { at: "We split into pairs and meet back at the shop at nine.", ops: [stg('beck', 1, 36), stg('sloane', 5, 50, { h: 104 }), stg('rafe', 1, 64)] },
    /* the free hour: Sloane heads back to the agency on her own */
    { at: 'I have invoices to send at the agency.', ops: [stg('sloane', 3, 50, { h: 104 })] },
    /* the Quarter Moon: Mr. Odell waves them in (Sloane is at the agency) */
    { at: 'The After Hours Agency! Put your money away.', ops: [stg('beck', 2, 42), stg('rafe', 4, 58)] },
    { explore: 'rally', ops: [{ t: 'nosprites' }] }
  ]
};

/* ---------- matching lines to steps ---------- */
{
  const hits = (e, op) =>
    (e.at && typeof op.x === 'string' && op.t !== 'cal' && op.x.startsWith(e.at)) ||
    (e.cal && op.t === 'cal' && op.x === e.cal) ||
    (e.explore && op.t === 'explore' && op.spots && op.spots[0] && op.spots[0].id === e.explore);
  /* 'partner' becomes whoever came along; Sloane stands at her usual height (h 104) like everywhere else */
  const who = s => {
    if (s.w !== 'partner') return s;
    if (!S.partner) return null;
    const p = Object.assign({}, s, { w: S.partner });
    if (S.partner === 'sloane' && p.h === STG_CLOSE.h) p.h = 104;
    return p;
  };
  const ex = exec;
  exec = function (op, frame) {
    const list = typeof CUR !== 'undefined' && STAGE[CUR];
    if (list && op && typeof op === 'object')
      list.forEach(e => {
        if (hits(e, op))
          e.ops.forEach(s => {
            const step = who(s);
            if (step) ex(step, frame);
          });
      });
    return ex(op, frame);
  };
}
