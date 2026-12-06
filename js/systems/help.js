/* How to Play: training cards, each coached by a teammate, with a small picture of the real thing it explains */
const HB_HUD = x => `<span class="tmk hud">${x}</span>`;
const HELP = [
  [
    'The Basics',
    'sloane',
    [
      'Tap anywhere to read on. On a computer, press the space bar or Enter.',
      'A red arrow in the corner means the line is finished.',
      'Sparkles mark things you can look at. Tap one to look closer.',
      'If a scene is wider than your screen, swipe to see the rest.',
      "Tap LOG to reread recent lines. Tap SKIP to speed through lines you've already read. It stops at anything new and at every choice.",
      'Tap AUTO to let the story read on by itself. Tap anywhere to stop it.',
      'On a computer, the arrow keys move between choices and Escape opens the menu. A game controller works too.',
      "Stuck in a room? After a while, the sparkles you haven't checked yet start to pulse."
    ],
    `<span class="tmk tspot"><i></i><b>Glass case</b></span><span class="tmk arrow"></span>`
  ],
  [
    'Choices and Questions',
    'sloane',
    [
      'Your choices change what people tell you, what you find, and how your friends feel about you.',
      "When you question someone, you can ask more than one thing. Questions you've already asked turn gray."
    ],
    `<span class="tmk opt">"Who else has a key?"</span><span class="tmk opt done">"Why a bookstore?"</span>`
  ],
  [
    'Clues and the Case Board',
    'beck',
    [
      'Anything important becomes a clue, and a purple CLUE ADDED card pops up.',
      "Tap BOARD to see your clues and how many you've found out of the chapter's total.",
      "Some clues depend on your choices, so you can't find them all in one playthrough."
    ],
    `<span class="tmk clue"><small>CLUE ADDED</small>THE GATE WORKS</span>${HB_HUD('BOARD')}`
  ],
  [
    'Items and the Handbook',
    'rafe',
    [
      "Tap ITEMS to see what you're carrying.",
      'Your handbook is in there too, with the agency rules, the how-to pages, your library cards, and your case notes.'
    ],
    `${HB_HUD('ITEMS')}<span class="tmk icon"><img src="art/items/i_book.webp" alt="" style="display:block;width:56px;height:56px;object-fit:contain"></span>`
  ],
  [
    'Friend Files',
    'beck',
    [
      'Spending time with a friend builds your bond.',
      'Stronger bonds uncover new lines in their file, and a yellow FILE UPDATED card pops up.',
      "Tap FRIENDS to read every file you've opened."
    ],
    `<span class="tmk file"><small>FILE UPDATED</small>BECK, LINE 2</span>${HB_HUD('FRIENDS')}`
  ],
  [
    'Library Cards and Skills',
    'rafe',
    [
      'You have five skills: Book Smarts, Read People, Sneak, Nerve, and Monster Manners.',
      'Choices that use a skill stamp its library card, and every five stamps raises that skill a level.',
      "Higher levels open choices you couldn't pick before.",
      'To see your cards, tap ITEMS, then OPEN THE HANDBOOK, and turn to CARDS.'
    ],
    `<span class="tmk stamp"><small>STAMP EARNED</small>BOOK SMARTS<em>AHA!</em></span>`
  ],
  [
    'Free Time',
    'beck',
    [
      'Some afternoons give you free time, and you can only pick one thing to do.',
      "Some choices stamp a library card, and some uncover a line in a friend's file.",
      "There's never time for everything, so try something different next time."
    ],
    `<span class="tmk cal">MON · FREE TIME</span>`
  ],
  [
    'Suspicion',
    'pip',
    [
      "At Saint Gruesome's Academy, slip-ups fill the suspicion meter in the corner.",
      "If it fills all the way, you're caught.",
      "Getting caught isn't the end. Restart the Day takes you back to that morning."
    ],
    `<span class="tmk sus"><b>SUSPICION</b><span>${'<i class="on"></i>'.repeat(3)}${'<i></i>'.repeat(7)}</span></span>`
  ],
  [
    'Saving',
    'sloane',
    [
      "The game saves on its own every time the story moves forward. That's the Autosave slot, and Continue on the main menu loads it.",
      'Each new day also saves a restart point, so Restart the Day can take you back to that morning.',
      'Your five save slots only change when you save to them. Tap MENU, then Save Game.',
      'You can also save at the end of every chapter.'
    ],
    `${HB_HUD('MENU')}<span class="tmk slot">SLOT 1<small>MON 4:15 PM · Long Overdue Books</small></span>`
  ],
  [
    'Achievements',
    'rafe',
    [
      'An achievement pops up at the top of the screen when you unlock it.',
      "The game remembers what you've done across playthroughs, so clues and choices from earlier games still count.",
      'See them all under Extras, then Achievements, in the main menu or the pause menu.'
    ],
    `<span class="tmk ach"><span class="ai"><img src="art/items/i_ink.webp" alt=""></span><span><small>ACHIEVEMENT UNLOCKED</small>???</span></span>`
  ]
];
function helpMenu(back) {
  showMenu(
    'HOW TO PLAY',
    'Training',
    HELP.map(([t, w], i) => ({
      l: `<em class="tnum">${String(i + 1).padStart(2, '0')}</em>${t}`,
      fn: () => helpCard(i, back)
    })),
    back
  );
}
function helpCard(i, back) {
  const [t, w, ps, mk] = HELP[i];
  menuEl.hidden = false;
  menuEl.innerHTML = `<div class="mk">TRAINING ${String(i + 1).padStart(2, '0')} OF ${HELP.length}</div><h2>${t}</h2><div class="tcard"><div class="tcoach"><img src="${artPath(`d_${w}`)}" alt=""><b>${NAMES[w]}</b></div><ul class="tlist">${ps.map(p => `<li>${p}</li>`).join('')}</ul><div class="tmock">${mk}</div></div><div class="tnav"><button id="tpv" ${i ? '' : 'disabled'}>‹ PREV</button><button id="tls">ALL</button><button id="tnx" ${i < HELP.length - 1 ? '' : 'disabled'}>NEXT ›</button></div>`;
  $('#tpv').onclick = () => {
    sfx.pick();
    helpCard(i - 1, back);
  };
  $('#tnx').onclick = () => {
    sfx.pick();
    helpCard(i + 1, back);
  };
  $('#tls').onclick = () => {
    sfx.pick();
    helpMenu(back);
  };
}
