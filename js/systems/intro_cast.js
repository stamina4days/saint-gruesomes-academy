/* The side cast in the opening (loaded after intro.js): the Case Board, both sides, and closing time, thirty-two beats
   (one full phrase of the song) between the team and the montage. This makes the intro about 60 seconds: it replaces introRun with the full schedule.
   the shots, in beats: the wet ink 0, the Finder 2, the door 4, stepping in 6, the floor and the fall 8 to 12, cast 12 to 28,
   the window 28, the reflection 30 to 36, team 36, the Case Board 40 to 46, both sides 46 to 60, closing time 60 to 72,
   the run, the case, the castle, the school, and the tease 72 to 84, the rescue 84 to 91, title 92, fade 96
   CONTENTS (search for the dashed headings)
     art
     the Case Board
     both sides
     closing time
     the rescue
     the title stamp
     the desktop backdrop
     skipping
     the schedule */
/* ---------- art ---------- */
{
  const art = ['d_pryce', 'd_wren', 'd_dunmore', 'd_abernathy', 'd_gloam', 'd_linen', 'd_ottoline', 'd_pip', 'd_pruitt', 'd_dax', 'd_odell', 'bg_lowerlevel', 'bg_comics', 'bg_arcade'];
  INTRO_ART.push(...art);
  art.forEach(n => {
    const i = new Image();
    i.src = artPath(n);
  });
}
/* ---------- the Case Board ---------- */
/* the Case Board, six beats, a beat and a half on each suspect: the camera whips from suspect to suspect as the red string snaps tight between their Polaroids,
   then the string runs off to a blank Polaroid and the camera pulls back to show the whole board.
   Every move lands on the beat: each whip starts a little early so the camera arrives (and the string goes tight) right on it,
   and on the beats in between the board gives a small push, so the camera moves with the music the whole time. */
const IBOARD = [
  ['pryce', 27, 17, -6],
  ['wren', 73, 31, 5],
  ['dunmore', 28, 51, 4],
  ['abernathy', 72, 64, -5],
  ['', 50, 85, 3]
];
function shotBoard() {
  const s = introShot(
    `<div class="iboard">` +
      `<svg class="istring" viewBox="0 0 100 100" preserveAspectRatio="none">${IBOARD.slice(1)
        .map((p, k) => `<line x1="${IBOARD[k][1]}" y1="${IBOARD[k][2] - 9}" x2="${p[1]}" y2="${p[2] - 9}" pathLength="1"/>`)
        .join('')}</svg>` +
      IBOARD.map(
        ([w, x, y, r]) =>
          `<div class="ipol" style="left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(${r}deg)"><i></i>${
            w ? `<div style="background-image:url(${artPath(`d_${w}`)})"></div>` : '<div class="iq">?</div>'
          }</div>`
      ).join('') +
      `</div>`,
    'iboardshot'
  );
  const wrap = s.querySelector('.iboard'),
    lines = s.querySelectorAll('.istring line');
  const cam = ([, x, y], z = 1.75) => `scale(${z}) translate(${50 - x}%, ${50 - y}%)`;
  wrap.style.transform = cam(IBOARD[0]);
  const whip = (k, land, z) => {
    const d = z === 1 ? 0.45 : 0.3;
    introT((land - d) * BEAT, () => {
      ihit('whoosh', 0.6);
      wrap.animate([{ transform: wrap.style.transform }, { transform: (wrap.style.transform = z === 1 ? 'scale(1)' : cam(IBOARD[k])) }], {
        duration: d * BEAT,
        easing: 'cubic-bezier(.7,0,.3,1)',
        fill: 'forwards'
      });
      lines[k - 1].animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 1, offset: 0.3 }, { strokeDashoffset: 0 }], { duration: d * BEAT, easing: 'ease-in', fill: 'forwards' });
    });
    introT(land * BEAT, introGlitch);
  };
  const push = t =>
    introT(t * BEAT, () => {
      const at = wrap.style.transform;
      wrap.animate([{ transform: `scale(1.05) ${at}` }, { transform: at }], { duration: 0.4 * BEAT, easing: 'ease-out' });
    });
  [0, 1, 2, 4].forEach(push);
  whip(1, 1.5);
  whip(2, 3);
  whip(3, 4.5);
  whip(4, 5.5, 1);
}
/* ---------- both sides ---------- */
/* both sides, fourteen beats: one pair every two and a half beats (about a second and a half), a mall suspect sliding in from the left on red and someone from Saint Gruesome's
   sliding in from the right on black, crossing at the slash; then all eight line up on either side of it */
const ISIDES = [
  ['pryce', 'gloam'],
  ['dunmore', 'linen'],
  ['wren', 'ottoline'],
  ['abernathy', 'pip']
];
const inm = w => (typeof CARDN !== 'undefined' && CARDN[w]) || NAMES[w];
/* a side character's picture with its blink and open-mouth frames stacked on top, so they can blink on a beat (as in the game) */
const iface = (w, cls, style = '') =>
  `<div class="iface ${cls}" style="${style}"><img src="${artPath(`d_${w}`)}" alt=""><img class="ife" src="${artPath(`d_${w}_e`)}" alt=""><img class="ifm" src="${artPath(`d_${w}_m`)}" alt=""></div>`;
function iblink(el, t) {
  introT(t * BEAT, () => {
    if (!el.isConnected) return;
    el.classList.add('blink');
    setTimeout(() => el.classList.remove('blink'), 130);
  });
}
/* sound hits under the music: the game's own recordings, through the Effects volume, and nothing with Sound off */
const ihit = (n, vol) => typeof sfxPlay === 'function' && sfxPlay(n, vol);
function shotSides() {
  const s = introShot(`<div class="isw"><div class="iside itop"></div><div class="iside ibot"></div><div class="islash"></div></div>`, 'isides');
  const [top, bot] = s.querySelectorAll('.iside');
  const slide = (el, from) => el.animate([{ transform: `translateX(${from}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 0.3 * BEAT, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'both' });
  ISIDES.forEach(([m, a], k) =>
    introT(2.5 * k * BEAT, () => {
      top.innerHTML = `${iface(m, 'ipair')}<div class="iname isn"><span>${inm(m)}</span></div>`;
      bot.innerHTML = `${iface(a, 'ipair')}<div class="iname isn"><span>${inm(a)}</span></div>`;
      const fm = top.querySelector('.iface'),
        fa = bot.querySelector('.iface');
      slide(fm, -70);
      slide(fa, 70);
      /* each blinks once while their names are up, a beat apart; Pip grins instead */
      iblink(fm, 1);
      if (a === 'pip') introT(1.5 * BEAT, () => fa.classList.add('grin'));
      else iblink(fa, 2);
      if (k) introGlitch();
    })
  );
  introT(10 * BEAT, () => {
    introGlitch();
    const row = (side, ws) =>
      ws.map((w, k) => iface(w, 'irow', `left:${-6 + 22 * k}%;--d:${k * 0.125 * BEAT}ms${side ? '' : `;bottom:${47 + 2 * k}%`}`)).join('');
    top.innerHTML = row(0, ISIDES.map(p => p[0]));
    bot.innerHTML = row(1, ISIDES.map(p => p[1]));
    s.querySelectorAll('.irow').forEach((f, k) => iblink(f, 1 + [0, 0.5, 0.25, 0.75][k % 4]));
    s.querySelector('.isw').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }], { duration: 4 * BEAT, easing: 'ease-in', fill: 'forwards' });
    introT(2 * BEAT, introGlitch);
  });
}
/* ---------- closing time ---------- */
/* closing time, twelve beats, about a second and a half (two and a half beats) on each, and four and a half for the last light: Mr. Pruitt at the security desk, Dax at the comic shop, Mr. Odell at the arcade, each place dimming
   as the beat ends, then the bookstore's last light goes out */
const ICLOSE = [
  ['pruitt', 'bg_lowerlevel', 82],
  ['dax', 'bg_comics', 24],
  ['odell', 'bg_arcade', 46]
];
function shotClosing() {
  const dim = (el, to = 0.3) => el.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1)', offset: 0.55 }, { filter: `brightness(${to})` }], { duration: 2.5 * BEAT, fill: 'forwards' });
  ICLOSE.forEach(([w, bg, x], k) =>
    introT(2.5 * k * BEAT, () => {
      const s = introShot(`${ibg(bg, `background-position:${x}% 50%`)}<div class="icband"></div>${iface(w, 'icw')}<div class="iname icn"><span>${NAMES[w]}</span></div>`, 'iclose');
      dim(s.querySelector('.ibg'));
      iblink(s.querySelector('.icw'), 1);
      s.querySelector('.icw').animate([{ transform: 'translateY(30%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 0.3 * BEAT, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'both' });
      if (k) introGlitch();
    })
  );
  introT(7.5 * BEAT, () => {
    const s = introShot(ibg('bg_shopnight', 'background-position:60% 50%'));
    /* the light snaps off with a click on the fourth beat, and the dark shop fades to black */
    s.querySelector('.ibg').animate(
      [{ filter: 'brightness(1)', transform: 'scale(1.06)' }, { filter: 'brightness(1)', offset: 0.777 }, { filter: 'brightness(.14)', offset: 0.79 }, { filter: 'brightness(0)', transform: 'scale(1)' }],
      { duration: 4.5 * BEAT, fill: 'forwards' }
    );
    introT(3.5 * BEAT, () => ihit('ui_tap', 1.6));
  });
}
/* ---------- the rescue ---------- */
/* the last shot before the title, seven beats: a glimpse of a rescue later in the story, on a cliff above a broken rope bridge.
   It's a short video (op_rescue.mp4, slowed to fill the seven beats), not a picture: the camera pans across it from Sloane carrying
   Tamsin over to Rafe and Beck on the rock, then everything cuts to black for a beat before the title.
   op_rescue.webp is its first frame, shown underneath while the video loads (and behind the strip on a computer). */
const IRESCUE_SRC = 'art/cutscenes/opening/op_rescue.mp4';
const irescue = document.createElement('video');
irescue.src = IRESCUE_SRC;
irescue.muted = true;
irescue.playsInline = true;
irescue.setAttribute('playsinline', '');
irescue.preload = 'auto';
irescue.className = 'irv';
irescue.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:15% 50%;z-index:2';
INTRO_ART.push('op_rescue');
function shotRescue() {
  const s = introShot(ibg('op_rescue', 'background-position:15% 50%'), 'iflash');
  s.appendChild(irescue);
  try {
    irescue.currentTime = 0;
    const p = irescue.play();
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
  const pan = [{ objectPosition: '15% 50%' }, { objectPosition: '85% 50%' }];
  irescue.animate(pan, { duration: 7 * BEAT, easing: 'ease-in-out', fill: 'forwards' });
  s.querySelector('.ibg').animate([{ backgroundPosition: '15% 50%' }, { backgroundPosition: '85% 50%' }], { duration: 7 * BEAT, easing: 'ease-in-out', fill: 'forwards' });
  introGlitch();
  /* everything goes dark for a beat before the title */
  introT(7 * BEAT, () => {
    irescue.pause();
    introShot('', 'iblack');
  });
}
/* ---------- the title stamp ---------- */
/* the title's LONG OVERDUE stamp thumps down two beats in */
{
  const title = shotTitle;
  shotTitle = function () {
    title();
    introT(2 * BEAT + 150, () => ihit('stamp', 0.8));
  };
}
/* ---------- the desktop backdrop ---------- */
/* on a computer the tall shots play in a strip down the middle: behind it, a blurred, darkened copy of each shot fills the sides */
{
  const shot = introShot;
  introShot = function (html, cls) {
    const s = shot(html, cls),
      el = introOn.el;
    let back = el.querySelector('.iback');
    if (!back) {
      back = document.createElement('div');
      back.className = 'iback';
      el.insertBefore(back, el.firstChild);
    }
    const pic = s.querySelector('.ibg[style*="url"], img');
    const src = pic ? (pic.tagName === 'IMG' ? `url(${pic.getAttribute('src')})` : pic.style.backgroundImage) : '';
    back.style.backgroundImage = src || 'none';
    return s;
  };
}
/* ---------- skipping ---------- */
/* after the intro has played once on this device, one tap skips it (the first time it still takes two) */
{
  const play = playIntro,
    end = endIntro;
  playIntro = function (onDone) {
    const seen = store.get('sg_intro_seen', false);
    play(onDone);
    if (!seen || !introOn) return;
    const lab = introOn.el.querySelector('.iskip');
    lab.textContent = 'TAP TO SKIP';
    introOn.el.addEventListener('click', () => endIntro(), true);
  };
  endIntro = function () {
    if (introOn) store.set('sg_intro_seen', true);
    irescue.pause();
    end();
  };
}
/* ---------- the schedule ---------- */
/* every shot, in beats from the first bar */
introRun = function () {
  const at = (b, fn) => introT(INTRO_START + b * BEAT, fn);
  at(0, shotInk);
  at(2, shotFinder);
  at(4, shotLine);
  at(6, shotStep);
  FLASHES.forEach(i => at(8 + i, () => shotFlash(i)));
  INTRO_CAST.forEach((c, i) => at(12 + 4 * i, () => shotChar(c)));
  at(28, shotWindow);
  at(30, shotMirror);
  at(36, shotTeam);
  at(40, shotBoard);
  at(46, shotSides);
  at(60, shotClosing);
  at(72, shotMontage);
  at(84, shotRescue);
  at(92, shotTitle);
  at(96, () => endIntro());
};
