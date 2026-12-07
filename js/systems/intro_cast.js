/* The side cast in the opening (loaded after intro.js): the Case Board, both sides, and closing time, forty beats
   (a phrase of the song and two bars more, so the names can be read) between the team and the montage. This makes the intro about 64 seconds: it replaces introRun with the full schedule.
   the shots, in beats: the wet ink 0, the Finder 2, the door 4, stepping in 6, the floor and the fall 8 to 12, cast 12 to 28,
   the window 28, the reflection 30 to 36, team 36, the Case Board 40 to 46, both sides 46 to 68, closing time 68 to 80,
   the run, the case, the castle, the school, and the tease 80 to 92, the rescue 92 to 99, title 100, fade 104
   CONTENTS (search for the dashed headings)
     art
     the Case Board
     both sides
     closing time
     the rescue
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
/* both sides, twenty-two beats, like the character cuts in an anime opening: the eight side characters burst in one at a time,
   two beats each (long enough to read the names), alternating the mall (on red) and Saint Gruesome's (on black and violet). Each one punches in big,
   cropped off the edge of the frame, over speed lines and halftone dots, with their name running huge up the far side.
   Then all eight line up on either side of the slash for six beats, with two dark ??? silhouettes standing behind each row for the cast still to come.
   The mall pictures sit low enough that the slash cuts them off, so none of their bottom edges show. */
const ISIDES = [
  ['pryce', 'gloam'],
  ['dunmore', 'linen'],
  ['wren', 'ottoline'],
  ['abernathy', 'pip']
];
const ICAST_BEATS = 2;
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
/* a cast member still to come: a dark full-body shape with a question mark (horns on the school side). It stands tall enough
   that the slash (or the bottom of the screen) cuts it off, the same way it cuts off everyone in front of it */
const isil = (school, style) =>
  `<div class="isil${school ? ' isil-s' : ''}" style="${style}"><svg viewBox="0 0 100 230" aria-hidden="true">` +
  (school ? '<path d="M37 18 L30 0 L44 12 Z M63 18 L70 0 L56 12 Z"/>' : '') +
  '<ellipse cx="50" cy="26" rx="15" ry="18"/><path d="M43 40 L57 40 L58 50 C74 52 84 58 86 72 L90 130 L80 132 L76 92 L72 132 L74 230 L54 230 L50 150 L46 230 L26 230 L28 132 L24 92 L20 132 L10 130 L14 72 C16 58 26 52 42 50 Z"/>' +
  '<text x="50" y="35" text-anchor="middle">?</text></svg></div>';
function shotSides() {
  /* the eight solo cuts, mall and school in turn */
  const order = ISIDES.flatMap(([m, a]) => [[m, 0], [a, 1]]);
  order.forEach(([w, school], k) =>
    introT(k * ICAST_BEATS * BEAT, () => {
      const left = k % 2 === 0,
        s = introShot(
          `<div class="icw2"><div class="ispd"></div><div class="ihalf"></div><div class="ibig">${inm(w)}</div>` +
            iface(w, 'ihero', left ? 'left:-24%' : 'right:-24%') +
            `<div class="iname isn2"><span>${inm(w)}</span></div></div>`,
          `icast ${school ? 'icast-s' : 'icast-m'} ${left ? 'icast-l' : 'icast-r'}`
        ),
        hero = s.querySelector('.ihero'),
        d = ICAST_BEATS * BEAT;
      /* punch in from the side, then a slow push for the rest of the cut */
      hero.animate(
        [
          { transform: `translateX(${left ? -28 : 28}%) scale(1.18)`, opacity: 0 },
          { transform: 'none', opacity: 1, offset: 0.22 },
          { transform: 'scale(1.05)' }
        ],
        { duration: d, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' }
      );
      s.querySelector('.ibig').animate([{ transform: 'translateY(18%)' }, { transform: 'translateY(-6%)' }], { duration: d, easing: 'ease-out', fill: 'forwards' });
      s.querySelector('.ispd').animate([{ transform: 'scale(1.3) rotate(-4deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: d, easing: 'ease-out', fill: 'forwards' });
      if (w === 'pip') introT(0.6 * BEAT, () => hero.classList.add('grin'));
      else iblink(hero, 0.7);
      introGlitch();
    })
  );
  /* the lineup: everyone on either side of the slash, with two silhouettes still to come on each side */
  introT(order.length * ICAST_BEATS * BEAT, () => {
    const s = introShot(`<div class="isw"><div class="iside itop"><div class="ihalf"></div></div><div class="iside ibot"><div class="ihalf"></div></div><div class="islash"></div></div>`, 'isides');
    const [top, bot] = s.querySelectorAll('.iside');
    introGlitch();
    /* the silhouettes stand in a row behind, between the faces; the eight stand in front where they always have */
    const back = side =>
      [14, 50].map((x, k) => isil(side, `left:${x}%;--d:${k * 0.25 * BEAT}ms;bottom:${side ? 0 : 30}%`)).join('');
    const row = (side, ws) =>
      ws.map((w, k) => iface(w, 'irow', `left:${-6 + 22 * k}%;--d:${(k + 1) * 0.125 * BEAT}ms${side ? '' : `;bottom:${40 + 2 * k}%`}`)).join('');
    top.insertAdjacentHTML('beforeend', back(0) + row(0, ISIDES.map(p => p[0])));
    bot.insertAdjacentHTML('beforeend', back(1) + row(1, ISIDES.map(p => p[1])));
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
    /* the light snaps off on the fourth beat, and the dark shop fades to black */
    s.querySelector('.ibg').animate(
      [{ filter: 'brightness(1)', transform: 'scale(1.06)' }, { filter: 'brightness(1)', offset: 0.777 }, { filter: 'brightness(.14)', offset: 0.79 }, { filter: 'brightness(0)', transform: 'scale(1)' }],
      { duration: 4.5 * BEAT, fill: 'forwards' }
    );
  });
}
/* ---------- the rescue ---------- */
/* the last shot before the title, seven beats: a glimpse of a rescue later in the story, on a cliff above a broken rope bridge.
   op_rescue is a wide picture, so the camera pans slowly across it on a phone, from Sloane carrying Tamsin over to Rafe and Beck
   on the rock, pushing in a little as it goes, then everything cuts to black for a beat before the title. */
function shotRescue() {
  const s = introShot(ibg('op_rescue', 'background-position:36% 50%;transform-origin:50% 50%'), 'iflash');
  s.querySelector('.ibg').animate(
    [
      { backgroundPosition: '36% 50%', transform: 'scale(1)' },
      { backgroundPosition: '78% 50%', transform: 'scale(1.08)' }
    ],
    { duration: 7 * BEAT, easing: 'ease-in-out', fill: 'forwards' }
  );
  introGlitch();
  /* everything goes dark for a beat before the title */
  introT(7 * BEAT, () => introShot('', 'iblack'));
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
    end();
  };
}
/* ---------- the schedule ---------- */
/* every shot, in beats from the first bar */
introRun = function () {
  const at = introCue;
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
  at(68, shotClosing);
  at(80, shotMontage);
  at(92, shotRescue);
  at(100, shotTitle);
  at(104, () => endIntro());
};
