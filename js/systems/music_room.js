/* The Music Room (Extras) and the music credit: the game's six tracks, each unlocked the first time it plays in the story (After Hours, the title
   track, is always there). It plays through the same single music player as the game, so a track picked here replaces whatever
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
      roomOpen = false;
      if (Mus.want !== prev) {
        if (prev) musicPlay(prev);
        else musicStop();
      }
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
            if (Mus.want === n && Mus.name === n) musicStop();
            else musicPlay(n);
            me();
          }
        }
      : { l: '? ? ?', off: true, cls: 'off' }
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
