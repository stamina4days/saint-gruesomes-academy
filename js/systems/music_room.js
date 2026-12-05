/* The Music Room (Extras) and the music credit: the game's six tracks, each unlocked the first time it plays in the story (After Hours, the title
   track, is always there). A locked track offers a 10-second sample from its chorus. It plays through the same single music player as the game, so a track picked here replaces whatever
   was playing instead of playing over it, and leaving the room puts back the music that was playing when it opened.
   Loaded after intro.js, which adds Replay Intro to Extras the same way. */
const ROOM_TRACKS = [
  ['title', 'After Hours', 'Title screen'],
  ['agency', 'The Agency Table', 'The agency'],
  ['mall', 'Free Time', 'The food court and the mall'],
  ['shop', 'Long Overdue', 'The bookstore'],
  ['night', 'Closing Time', 'The bookstore at night'],
  ['school', "Saint Gruesome's", 'The school']
];
/* where each locked track's 10-second sample starts: the busiest, fullest stretch of the song (its chorus), not the opening */
const SAMPLE_AT = { agency: 74, mall: 140, shop: 94, night: 75, school: 139 };
let sample = null;
/* a sample plays through its own short-lived channel after the music fades out, so the two never overlap;
   when it ends (or is stopped), whatever music was on comes back */
function sampleStop(resume) {
  const h = sample;
  sample = null;
  if (h && AC) {
    try {
      h.g.gain.cancelScheduledValues(AC.currentTime);
      h.g.gain.setValueAtTime(h.g.gain.value, AC.currentTime);
      h.g.gain.linearRampToValueAtTime(0.0001, AC.currentTime + 0.4);
      h.src.stop(AC.currentTime + 0.45);
    } catch (e) {}
  }
  if (resume && Mus.want && soundMode === 2) musicPlay(Mus.want);
}
function samplePlay(n, redraw) {
  sampleStop(false);
  const a = ac();
  if (!a || soundMode < 2 || !MUSIC_FILES[n]) return;
  const want = Mus.want;
  musicStop(true);
  Mus.want = want;
  const me = (sample = { n, src: null, g: null });
  musBuf(n)
    .then(buf => {
      if (sample !== me) return;
      const src = a.createBufferSource(),
        g = a.createGain(),
        t = a.currentTime,
        v = 0.8 * MUSVOLS[OPT.music],
        at = Math.min(SAMPLE_AT[n] || 30, Math.max(0, buf.duration - 10));
      src.buffer = buf;
      src.connect(g).connect(a.destination);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.3);
      g.gain.setValueAtTime(v, t + 9);
      g.gain.linearRampToValueAtTime(0.0001, t + 10);
      src.start(t, at, 10);
      me.src = src;
      me.g = g;
      src.onended = () => {
        if (sample !== me) return;
        sampleStop(true);
        redraw();
      };
    })
    .catch(() => {
      if (sample === me) sampleStop(true);
    });
}
/* which tracks this device has heard, kept apart from save slots so starting over never locks them again */
const roomHeard = () => new Set(['title', ...store.get('sg_heard', [])]);
let roomOpen = false;
{
  const play = musicPlay;
  musicPlay = function (name) {
    if (name && !roomOpen && ROOM_TRACKS.some(t => t[0] === name)) {
      const h = roomHeard();
      if (!h.has(name)) store.set('sg_heard', [...h, name].filter(n => n !== 'title'));
    }
    return play(name);
  };
}
function musicRoom(back, prev) {
  roomOpen = true;
  const heard = roomHeard(),
    me = () => musicRoom(back, prev),
    leave = () => {
      sampleStop(false);
      roomOpen = false;
      /* put back what was playing when the room opened (also after a sample cut it off) */
      if (prev) {
        if (Mus.want !== prev || !Mus.bus) musicPlay(prev);
      } else if (Mus.want) musicStop();
      back();
    };
  const items = ROOM_TRACKS.map(([n, name, where]) =>
    heard.has(n)
      ? {
          l: name,
          s: where,
          cls: Mus.want === n && Mus.name === n ? 'red' : '',
          fn: () => {
            /* tap a track to play it, tap the one playing to stop it */
            sampleStop(false);
            if (Mus.want === n && Mus.name === n) musicStop();
            else musicPlay(n);
            me();
          }
        }
      : {
          /* a locked track can't be played whole yet, but tapping it plays a 10-second sample (tap again to stop it) */
          l: '? ? ?',
          val: sample && sample.n === n ? 'PLAYING' : 'SAMPLE',
          cls: 'off',
          fn: () => {
            if (sample && sample.n === n) sampleStop(true);
            else samplePlay(n, () => menuEl.querySelector('h2') && menuEl.querySelector('h2').textContent === 'Music Room' && me());
            me();
          }
        }
  );
  if (soundMode < 2) items.unshift({ note: 'Music is off. Set Sound to ALL in Options to listen.' });
  showMenu('EXTRAS', 'Music Room', items, leave);
}
{
  const _extras = extrasMenu;
  extrasMenu = function (back) {
    _extras(back);
    const me = () => extrasMenu(back);
    const b = document.createElement('button');
    b.className = 'mb';
    b.innerHTML = `<span>Music Room</span><small>${roomHeard().size} of ${ROOM_TRACKS.length}</small>`;
    b.onclick = () => {
      sfx.pick();
      musicRoom(me, Mus.want);
    };
    menuEl.querySelector('.mlist').appendChild(b);
  };
}
/* Credits: the music is P. D. Hubbard's own (the sound effects are still from Pixabay), so the credits page lists them separately */
{
  const credits = creditsMenu;
  creditsMenu = function (back) {
    credits(back);
    const cr = [...menuEl.querySelectorAll('.credits .cr')].find(c => /MUSIC AND SOUND EFFECTS/.test(c.textContent));
    if (cr) cr.outerHTML = '<div class="cr"><small>MUSIC</small><b>P. D. Hubbard</b></div><div class="cr"><small>SOUND EFFECTS</small><b>From Pixabay</b></div>';
  };
}
