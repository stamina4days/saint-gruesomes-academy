/* The side cast in the opening (loaded after intro.js): the Case Board, both sides, and closing time, thirty-two beats
   (one full phrase of the song) between the team and the montage. This makes the intro about 60 seconds: it replaces introRun with the full schedule.
   the shots, in beats: the wet ink 0, the Finder 2, the door 4, stepping in 6, the floor and the fall 8 to 12, cast 12 to 28,
   the window 28, the reflection 30 to 36, team 36, the Case Board 40 to 48, both sides 48 to 60, closing time 60 to 72,
   the run, the case, the castle, the school, and the tease 72 to 84, the arched door 84 to 91, title 92, fade 96 */
{
  const art = ['d_pryce', 'd_wren', 'd_dunmore', 'd_abernathy', 'd_gloam', 'd_linen', 'd_ottoline', 'd_pip', 'd_pruitt', 'd_dax', 'd_odell', 'bg_lowerlevel', 'bg_comics', 'bg_arcade'];
  INTRO_ART.push(...art);
  art.forEach(n => {
    const i = new Image();
    i.src = 'art/' + n + '.webp';
  });
}
/* the Case Board, eight beats, two on each suspect: the camera whips from suspect to suspect as the red string snaps tight between their Polaroids,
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
            w ? `<div style="background-image:url(art/d_${w}.webp)"></div>` : '<div class="iq">?</div>'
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
  [0, 1, 3, 5].forEach(push);
  whip(1, 2);
  whip(2, 4);
  whip(3, 6);
  whip(4, 7, 1);
}
/* both sides, twelve beats: one pair every two and a half beats (about a second and a half), a mall suspect sliding in from the left on red and someone from Saint Gruesome's
   sliding in from the right on black, crossing at the slash; then all eight line up on either side of it */
const ISIDES = [
  ['pryce', 'gloam'],
  ['dunmore', 'linen'],
  ['wren', 'ottoline'],
  ['abernathy', 'pip']
];
const inm = w => (typeof CARDN !== 'undefined' && CARDN[w]) || NAMES[w];
function shotSides() {
  const s = introShot(`<div class="isw"><div class="iside itop"></div><div class="iside ibot"></div><div class="islash"></div></div>`, 'isides');
  const [top, bot] = s.querySelectorAll('.iside');
  const slide = (el, from) => el.animate([{ transform: `translateX(${from}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 0.3 * BEAT, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'both' });
  ISIDES.forEach(([m, a], k) =>
    introT(2.5 * k * BEAT, () => {
      top.innerHTML = `<img class="ipair" src="art/d_${m}.webp" alt=""><div class="iname isn"><span>${inm(m)}</span></div>`;
      bot.innerHTML = `<img class="ipair" src="art/d_${a}.webp" alt=""><div class="iname isn"><span>${inm(a)}</span></div>`;
      slide(top.querySelector('img'), -70);
      slide(bot.querySelector('img'), 70);
      if (k) introGlitch();
    })
  );
  introT(10 * BEAT, () => {
    introGlitch();
    const row = (side, ws) =>
      ws.map((w, k) => `<img class="irow" style="left:${-6 + 22 * k}%;--d:${k * 0.125 * BEAT}ms${side ? '' : `;bottom:${47 + 2 * k}%`}" src="art/d_${w}.webp" alt="">`).join('');
    top.innerHTML = row(0, ISIDES.map(p => p[0]));
    bot.innerHTML = row(1, ISIDES.map(p => p[1]));
    s.querySelector('.isw').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }], { duration: 2 * BEAT, easing: 'ease-in', fill: 'forwards' });
    introT(BEAT, introGlitch);
  });
}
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
      const s = introShot(`${ibg(bg, `background-position:${x}% 50%`)}<div class="icband"></div><img class="icw" src="art/d_${w}.webp" alt=""><div class="iname icn"><span>${NAMES[w]}</span></div>`, 'iclose');
      dim(s.querySelector('.ibg'));
      s.querySelector('.icw').animate([{ transform: 'translateY(30%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 0.3 * BEAT, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'both' });
      if (k) introGlitch();
    })
  );
  introT(7.5 * BEAT, () => {
    const s = introShot(ibg('bg_shopnight', 'background-position:40% 50%'));
    s.querySelector('.ibg').animate([{ filter: 'brightness(1)', transform: 'scale(1.06)' }, { filter: 'brightness(1)', offset: 0.6 }, { filter: 'brightness(0)', transform: 'scale(1)' }], { duration: 4.5 * BEAT, fill: 'forwards' });
  });
}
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
  at(48, shotSides);
  at(60, shotClosing);
  at(72, shotMontage);
  at(84, shotArrive);
  at(86, shotReach);
  at(87, shotGrab);
  at(88, shotOpenDoor);
  at(92, shotTitle);
  at(96, () => endIntro());
};
