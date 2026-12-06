/* Full-body sprites standing in a scene, in front of the background.
   Sprite files are named sp_<who>_<pose>.webp (sp_beck_2 is Beck's second pose) and live in art/characters/<who>/.
   At Saint Gruesome's the monster-form sprites are used instead, named sp_<who>_m_<pose>.webp (sp_beck_m_2).
   Script steps it adds:
     {t:'sprite', w:'beck', pose:2, x:70}   puts Beck's pose 2 in the scene, centered 70% of the way across the background.
                                            Optional: h (height, as a share of the screen, default 64; over 100 stands them
                                            close to the camera), y (how far their feet sit above the bottom, default 3;
                                            below zero crops them at the knees or waist, the way a visual novel does),
                                            flip:true (faces the other way). If Beck is already standing there,
                                            he changes pose in place unless a new x is given.
     {t:'sprite', w:'beck', off:true}       takes Beck out of the scene
     {t:'nosprites'}                        clears everyone
   While a character's cut-in portrait is on screen ({t:'cutin'}), their sprite steps out, and it comes back on {t:'clearp'}.
   Sprites leave the scene on their own when the background changes, and come back when a save is loaded.
   A missing sprite file is skipped, the same as a missing picture.
   CONTENTS (search for the dashed headings)
     styles
     light for each background
     drawing the sprites
     the script steps */
/* ---------- styles ---------- */
{
  const st = document.createElement('style');
  st.textContent = `
  .sprites{position:absolute;inset:0;pointer-events:none;z-index:1}
  .spr{position:absolute;bottom:3%;transform:translateX(-50%);transition:opacity .35s,left .45s ease;animation:sprIn .35s ease both}
  .spr img{display:block;height:100%;width:auto}
  .spr.flip img{transform:scaleX(-1)}
  .spr::after{content:'';position:absolute;left:12%;right:12%;bottom:-1.2%;height:3.5%;border-radius:50%;background:radial-gradient(closest-side,rgba(20,8,0,.45),rgba(20,8,0,0));z-index:-1}
  .spr.gone{opacity:0}
  @keyframes sprIn{from{opacity:0;transform:translateX(-50%) translateY(2%)}}
  html.reduce .spr{animation:none;transition:none}
  #spots{z-index:2}
  `;
  document.head.appendChild(st);
}
/* ---------- light for each background ---------- */
/* a light tint so a sprite drawn in plain light sits in each room's light instead of looking pasted on */
const SPR_LIGHT = {
  food: 'sepia(.14) saturate(1.05) brightness(1.02)',
  lowerlevel: 'sepia(.12) saturate(1.05)',
  agency: 'sepia(.18) brightness(.95)',
  comics: 'sepia(.16) saturate(1.05) brightness(.97)',
  shop: 'sepia(.16) brightness(.97)',
  corner: 'sepia(.16) brightness(.97)',
  fountain: 'sepia(.1)',
  arcade: 'sepia(.1) saturate(1.15) brightness(.92)',
  shopnight: 'brightness(.55) saturate(.75) hue-rotate(-8deg)',
  hall: 'brightness(.62) saturate(.8) hue-rotate(-12deg)',
  classroom: 'brightness(.7) saturate(.85)',
  dorm: 'brightness(.6) saturate(.8) hue-rotate(-12deg)',
  dorm_dawn: 'brightness(.8) saturate(.85)',
  piproom: 'brightness(.65) saturate(.85)'
};
/* ---------- drawing the sprites ---------- */
let sprLayer = null,
  sprHide = null;
function sprEl() {
  if (!sprLayer || !sprLayer.isConnected) {
    sprLayer = document.createElement('div');
    sprLayer.className = 'sprites';
    world.insertBefore(sprLayer, $('#spots'));
  }
  return sprLayer;
}
function sprDraw() {
  const L = sprEl(),
    list = S.spr || [],
    keep = new Set(list.map(s => s.w));
  L.querySelectorAll('.spr').forEach(e => {
    if (!keep.has(e.dataset.w)) e.remove();
  });
  list.forEach(s => {
    let e = L.querySelector(`.spr[data-w="${s.w}"]`);
    const src = artPath(S.flags && S.flags.monster ? `sp_${s.w}_m_${s.pose}` : `sp_${s.w}_${s.pose}`);
    if (!e) {
      e = document.createElement('div');
      e.className = 'spr';
      e.dataset.w = s.w;
      e.innerHTML = '<img alt="" draggable="false">';
      const img = e.firstChild;
      img.onerror = () => e.remove();
      L.appendChild(e);
    }
    const img = e.firstChild;
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    e.style.left = s.x + '%';
    e.style.height = s.h + '%';
    e.style.bottom = (s.y != null ? s.y : 3) + '%';
    e.style.filter = SPR_LIGHT[curBg] || '';
    e.classList.toggle('flip', !!s.flip);
    /* while someone's big cut-in portrait is up, their sprite steps out so they aren't on screen twice */
    e.classList.toggle('gone', sprHide === s.w);
  });
}
/* ---------- the script steps ---------- */
{
  const ex = exec;
  exec = function (op, frame) {
    if (op && op.t === 'sprite') {
      S.spr = (S.spr || []).slice();
      const i = S.spr.findIndex(s => s.w === op.w);
      if (op.off) {
        if (i >= 0) S.spr.splice(i, 1);
      } else {
        const old = i >= 0 ? S.spr[i] : null,
          s = {
            w: op.w,
            pose: op.pose || 1,
            x: op.x != null ? op.x : old ? old.x : 50,
            h: op.h || (old && old.h) || 64,
            y: op.y != null ? op.y : old && old.y != null ? old.y : 3,
            flip: op.flip != null ? !!op.flip : old ? old.flip : false
          };
        if (old) S.spr[i] = s;
        else S.spr.push(s);
      }
      sprDraw();
      return;
    }
    if (op && op.t === 'nosprites') {
      S.spr = [];
      sprDraw();
      return;
    }
    if (op && op.t === 'bg') S.spr = [];
    if (op && op.t === 'cutin') {
      sprHide = op.w;
      sprDraw();
    }
    if (op && op.t === 'clearp' && sprHide) {
      sprHide = null;
      sprDraw();
    }
    return ex(op, frame);
  };
}
{
  const db = drawBg;
  drawBg = function (id) {
    const r = db(id);
    try {
      sprDraw();
    } catch (e) {}
    return r;
  };
}
