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
/* the grown-ups stand a little taller than the kids, cropped at the same place */
const STG_ADULT = { h: 116, y: -45 };
const adl = (w, pose, x, extra) => Object.assign({ t: 'sprite', w, pose }, x != null ? Object.assign({ x }, STG_ADULT) : {}, extra || {});
/* sitting poses show the whole person, so they're smaller and rest on the floor or a chair */
const sit = (w, pose, x, extra) => Object.assign({ t: 'sprite', w, pose, x, h: 62, y: 3 }, extra || {});
const stg = (w, pose, x, extra) => Object.assign({ t: 'sprite', w, pose }, x != null ? Object.assign({ x }, STG_CLOSE) : {}, extra || {});
/* a painted scene with everyone already in it (bg_<id>) takes over the background; until its picture is uploaded, the sprites in
   'until' stand in for it */
const scene = (id, until) => ({ t: 'do', fn: () => (ASSET_PATHS.art['bg_' + id] ? exec({ t: 'bg', id }) : (until || []).forEach(s => exec(s))) });
/* the painted scenes are versions of rooms the game already has: same music, and the night shop's door glow and props over the
   floor scene too */
IMG.agency_meet = 'agency_meet';
IMG.shopnight_floor = 'shopnight_floor';
MUSMAP.agency_meet = MUSMAP.agency;
MUSMAP.shopnight_floor = MUSMAP.shopnight;
{
  const ov = overlays;
  overlays = function () {
    if (curBg !== 'shopnight_floor') return ov();
    curBg = 'shopnight';
    try {
      /* the door glow stays off the spot on the floor where the four of them sit */
      return ov()
        .split('clip-path="url(#cCtr)"')
        .join('clip-path="url(#cCtrF)"')
        .replace('</defs>', '<clipPath id="cCtrF"><path clip-rule="evenodd" d="M0 0H1672V467H1108V941H0Z M780 430H1096V640H780Z"/></clipPath></defs>');
    } finally {
      curBg = 'shopnight_floor';
    }
  };
}
/* sprites that only stand in when the room isn't a painted scene that already shows them */
const unless = (id, ops) => ({ t: 'do', fn: () => curBg !== id && ops.forEach(s => exec(s)) });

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
    /* Second Printing Comics: Dax sleeving comics, Beck waves hi, then the comics on the floor get blamed both ways */
    { at: 'Dax Johnson was behind the register at Second Printing Comics', ops: [stg('rafe', 1, 24), stg('beck', 2, 38), stg('sloane', 1, 50, { h: 104 }), adl('dax', 8, 66)] },
    { at: 'Augustine called twice this morning.', ops: [stg('beck', 1), adl('dax', 1)] },
    { at: 'And somebody left three comics on the floor', ops: [stg('sloane', 3), adl('dax', 5)] },
    /* the food court at 3:50: Sloane on her phone timer, Beck ready for pretzels, Rafe with his sketchbook */
    { at: 'The food court was almost empty for a Monday afternoon', ops: [stg('beck', 4, 36), stg('sloane', 1, 50, { h: 104 }), stg('rafe', 8, 64)] },
    /* the lower level: the three of them by the escalators, then the room clears for the sparkles */
    { at: 'We still had five minutes, so Sloane let us look around', ops: [stg('beck', 1, 36), stg('sloane', 1, 50, { h: 104 }), stg('rafe', 6, 64)] },
    { explore: 'desk', ops: [{ t: 'nosprites' }] },
    /* Ms. Ashby folding sweaters at the boutique door, and Mrs. Pike on her walk; each leaves when the sparkles come back */
    { at: 'Ms. Ashby was folding sweaters', ops: [adl('ashby', 2, 50)] },
    { at: 'Twelve years. Then the rent went up', ops: [adl('ashby', 5)] },
    { at: 'Augustine, and the girl who works for him', ops: [adl('ashby', 4)] },
    { at: 'Mrs. Pike walked the lower level', ops: [adl('pike', 1, 50)] },
    { at: 'Three weeks ago, early one morning', ops: [adl('pike', 6)] },
    /* Long Overdue Books: Sloane and Mr. Pryce face each other in the middle, with Beck and Rafe to either side */
    { at: 'A tall man in a brown cardigan was waiting for us', ops: [stg('beck', 1, 24), stg('sloane', 1, 38, { h: 104 }), adl('pryce', 1, 62), stg('rafe', 1, 76)] },
    { at: "Dax said you'd be young.", ops: [adl('pryce', 3)] },
    { at: "We're the After Hours Agency. Our ages are irrelevant.", ops: [stg('sloane', 3)] },
    { at: "It's the results that matter.", ops: [stg('beck', 5)] },
    { at: 'Augustine Pryce. Come and look at this.', ops: [stg('beck', 1), adl('pryce', 1)] },
    { at: 'Seven books in three weeks. I lock this case every night', ops: [adl('pryce', 8)] },
    { at: 'And the gate by the door?', ops: [stg('rafe', 6), adl('pryce', 1)] },
    { at: 'Every book in this store has a tag in its spine.', ops: [stg('beck', 7), adl('pryce', 5)] },
    /* looking around the shop: the room is clear for the sparkles */
    { explore: 'case', ops: [{ t: 'nosprites' }] },
    /* after the shop: everyone back in place for Sloane's terms and Mr. Pryce's gate key */
    { at: 'Once we take your case, consider it solved.', ops: [stg('beck', 1, 24), stg('sloane', 3, 38, { h: 104 }), adl('pryce', 3, 62), stg('rafe', 1, 76)] },
    { at: 'What happens tonight?', ops: [adl('pryce', 6)] },
    { at: 'Mr. Pryce looked at her for a long moment.', ops: [adl('pryce', 8)] },
    { at: "I close at nine. Lock up whenever you leave", ops: [adl('pryce', 1)] },
    { at: 'What? Why me?', ops: [stg('beck', 7)] },
    /* back at the agency at 4:40: the four of them at the table, Sloane at the head with her notebook */
    { at: 'Back at the agency, Sloane sat down at the head of the table', ops: [scene('agency_meet', [sit('beck', 10, 31), sit('sloane', 10, 50), sit('rafe', 10, 69)])] },
    /* the suspect interviews: the partner stands on the left, turned toward the suspect on the right */
    { at: "She had two pens stuck in her bun and a third in her hand", ops: [stg('partner', 1, 38, { flip: true }), adl('dunmore', 8, 62)] },
    { at: "If you're raising money for summer camp", ops: [stg('partner', 3), adl('dunmore', 3)] },
    { at: "So am I. That's seven claims in three weeks", ops: [adl('dunmore', 1)] },
    { at: "When there's no forced lock and no alarm", ops: [stg('partner', 6), adl('dunmore', 5)] },
    { at: "And whoever's leaving those stamps is marking", ops: [adl('dunmore', 3)] },
    { at: 'Cookbooks and crossword books?', ops: [adl('dunmore', 6)] },
    { at: 'She flipped back two pages in her notepad', ops: [adl('dunmore', 8)] },
    { at: "Then I don't know what the stamps are for", ops: [adl('dunmore', 3)] },
    { at: "I'm not going to speculate with a bunch of children.", ops: [adl('dunmore', 3)] },
    { at: 'Not in this mall. Not this year.', ops: [adl('dunmore', 1)] },
    { at: 'When a customer has very quick hands.', ops: [adl('dunmore', 6)] },
    { at: 'Wren was sixteen and had a college sweatshirt on', ops: [stg('partner', 1, 38, { flip: true }), adl('wren', 8, 62, { h: 108, y: -40 })] },
    { at: 'I know how it looks.', ops: [stg('partner', 6), adl('wren', 6)] },
    { at: 'I need this job.', ops: [adl('wren', 1)] },
    { at: 'Nobody but me and Mr. Pryce ever goes near that case.', ops: [adl('wren', 3)] },
    { at: 'Wren stopped shelving with a book still in her hand.', ops: [adl('wren', 8)] },
    { at: "That's Mr. Abernathy's.", ops: [adl('wren', 7)] },
    { at: 'He told you?', ops: [adl('wren', 7)] },
    { at: 'He comes in Saturday mornings', ops: [adl('wren', 1)] },
    { at: "I don't know what you want me to say.", ops: [adl('wren', 3)] },
    { at: "I'm the one who found the first stamp", ops: [adl('wren', 1)] },
    { at: 'The heat was off in the whole store', ops: [adl('wren', 6)] },
    { at: 'I lose my job, and Westhaven loses', ops: [adl('wren', 1)] },
    { at: "Soups of the Lower Valley.", ops: [adl('wren', 4)] },
    { at: 'He wore a bow tie on a Monday', ops: [adl('abernathy', 1, 62)] },
    { at: "For five years I've offered Augustine a fair price", ops: [stg('partner', 7, 38, { flip: true }), adl('abernathy', 5, 62)] },
    { at: "I haven't set foot in that shop since spring.", ops: [stg('partner', 1), adl('abernathy', 3)] },
    { at: 'Where did you find that?', ops: [adl('abernathy', 7)] },
    { at: 'She told you.', ops: [adl('abernathy', 7)] },
    { at: "Please don't tell Augustine.", ops: [adl('abernathy', 1)] },
    { at: 'He touched his empty shirt cuff.', ops: [adl('abernathy', 1)] },
    { at: 'Wren lets me in on Saturday mornings', ops: [adl('abernathy', 6)] },
    { at: "I don't see what that has to do with anything.", ops: [adl('abernathy', 3)] },
    { at: 'I walk this mall every evening for my knees.', ops: [stg('partner', 1), adl('abernathy', 1)] },
    { at: 'The window glare was too bright to see', ops: [adl('abernathy', 3)] },
    { at: "Tonight, if he'd let me.", ops: [adl('abernathy', 1)] },
    { at: 'My wife read it to me the winter we were married', ops: [adl('abernathy', 8)] },
    /* the food court: Sloane splits the team into pairs */
    { at: "We split into pairs and meet back at the shop at nine.", ops: [unless('agency_meet', [stg('beck', 1, 36), stg('sloane', 5, 50, { h: 104 }), stg('rafe', 1, 64)])] },
    /* the free hour: Sloane heads back to the agency on her own */
    { at: 'I have invoices to send at the agency.', ops: [stg('sloane', 3, 50, { h: 104 })] },
    /* Hollis at the pretzel stand: the room is clear for the sparkle */
    { explore: 'hollis', ops: [{ t: 'nosprites' }] },
    { at: 'Hollis was working the pretzel stand alone', ops: [adl('hollis', 3, 50)] },
    { at: 'Every Saturday, before the stores open', ops: [adl('hollis', 1)] },
    /* the Quarter Moon: Mr. Odell waves them in (Sloane is at the agency) */
    { at: 'The After Hours Agency! Put your money away.', ops: [stg('beck', 2, 34), stg('rafe', 4, 48), adl('odell', 2, 64)] },
    { explore: 'rally', ops: [{ t: 'nosprites' }] },
    /* Nightbell: Mr. Odell with a strip of prize tickets, then the room clears again for the sparkles */
    { at: 'Best earner in the place since you kids were here.', ops: [adl('odell', 8, 62)] },
    /* the dark shop at 9:05: the four of them on the floor down the aisle, Sloane with the Finder */
    { at: 'We sat on the floor between Mystery and Travel', ops: [scene('shopnight_floor', [sit('sloane', 9, 50, { h: 58 })])] },
    /* the stakeout at 9:55: back to the plain shop, and whoever Tamsin sits with, on the floor */
    { at: 'Nothing happened for a long time, so we kept watch in pairs', ops: [unless('shopnight', [{ t: 'bg', id: 'shopnight' }]), { t: 'nosprites' }] },
    { at: 'Sloane sat with her back to the register', ops: [sit('sloane', 9, 50, { h: 58 })] },
    { at: 'Beck was texting his mom with both thumbs', ops: [sit('beck', 9, 50, { h: 58 })] },
    { at: 'Rafe was drawing by the lamp on the counter', ops: [sit('rafe', 9, 50, { h: 58 })] },
    { cal: 'MON 10:12 PM', ops: [{ t: 'nosprites' }] }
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
/* a suspect pick screen never stacks: opening one clears any copy already on screen */
{
  const ex = exec;
  exec = function (op, frame) {
    if (op && op.t === 'slot') document.querySelectorAll('.pick').forEach(e => e.remove());
    return ex(op, frame);
  };
}
