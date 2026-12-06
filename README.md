# Saint Gruesome's Academy: Long Overdue

A point-and-click mystery set in Westhaven Mall, from *The After Hours Agency* by P. D. Hubbard.

Rare books keep disappearing from Long Overdue Books on the mall's lower level. Tamsin, the agency's newest trainee, joins Sloane, Beck, and Rafe to find out where they're going. The trail leads through a floatation portal in the store's closet to Saint Gruesome's Academy, a boarding school for monsters, where the team has to pass as transfer students while they investigate.

**Play it here:** https://stamina4days.github.io/saint-gruesomes-academy/

## Chapters

1. **Long Overdue.** The agency takes the case, interviews the suspects, and makes the first crossing.
2. **Transfer Students.** Three nights at Saint Gruesome's: the headmistress, the hall prefect, Monster Manners, and a clue in a first-year's room that came from the bookstore.

Chapter Two is locked for now and opens with a password. Chapters 3 through 10 are coming.

## How to play

- Tap to read on. Tap anything that sparkles to look around.
- Choices shape your bonds with the team, the library card stamps you earn, and the clues you find.
- At Saint Gruesome's, a suspicion meter fills when you slip up. If it fills all the way, you're caught and can restart the day.
- How to Play, in the main menu and the pause menu, walks through every part of the game with the team.
- Headphones recommended.

## Features

- **Screen fit:** the game detects phones, tablets, and computers. Phones and tablets get a tall layout; computers get a widescreen layout. Both can be changed in Options.
- **Saves:** an autosave at every step, five save slots, and a day save for restarting after getting caught. Saving over a slot or deleting one asks first. Move Saves can download a save file to keep in Files or Drive, so progress survives clearing the browser, or make a save code to move to another device.
- **Text history, auto, and skip:** LOG rereads recent lines, AUTO reads on by itself, and SKIP speeds through lines you've already read, stopping at anything new and at every choice.
- **Keyboard and controller:** the arrow keys or a controller's d-pad move between choices, sparkles, and menus. Enter, Space, or A picks, and Escape or B goes back.
- **Hints:** if you're stuck in a room, the sparkles you haven't checked yet start to pulse.
- **Recaps:** loading a save shows the last few lines you read, and starting Chapter Two from Chapter Select opens with a short recap of Chapter One.
- **Home screen and offline:** add the game to your phone's home screen to play it like an app. Once it's added, it downloads everything it needs to play with no connection.
- **Chapter Select:** bonds, stamps, clues, and items carry from one chapter to the next. Locked chapters open with a password.
- **End of a chapter:** a case report with your rank and how many clues you found out of the chapter's total, then continue, replay the chapter, save, load, or go to the main menu.
- **Achievements:** thirteen to unlock, two of them secret. A banner pops up when you earn one, and the game remembers your clues and choices across playthroughs.
- **Scrapbook:** every picture you've unlocked, from free-time moments to case Polaroids, kept to look at again.
- **How to Play:** ten training cards, each coached by a member of the team.
- **Friend files:** bonding with a friend uncovers lines in their file, up to eight each.
- **Library cards:** five skills (Book Smarts, Read People, Sneak, Nerve, and Monster Manners) that level up as you earn stamps.
- **The handbook:** the agency's rules, how to cross a floatation portal, the Float Finder, your library cards, your oath, and your case notes.
- **Case board and inventory:** every clue and item you collect, with a count of the chapter's clues found so far.
- **Options:** sound, music volume, effects volume, vibration, text speed, text size, screen size, an easy-read font, and switches for screen shake and flashes. Delete All Data at the bottom erases everything the game keeps on the device for a fresh start.
- **Opening:** a short motion comic introduces the team and the suspects each time the game is opened. Double tap to skip the first time, then a single tap after that, or replay it from Extras.
- **The crossing:** the trip through the floatation portal plays as a motion comic, and you open the door on the other side yourself. The trip home plays too: in full the first time, then a short version.
- **Extras:** Achievements, the Scrapbook, Credits, Replay Intro, and the Music Room (each track unlocks the first time it plays in the story, including Case Closed, which plays once at the end of each chapter), from the main menu and the pause menu.

## Running it yourself

Open `index.html` through a web server, since music won't load from a plain file. On GitHub, the game plays at the Pages address once Pages is turned on for the `main` branch.

## Files

- `index.html`: the page that loads everything else

Each code file opens with a contents list, and its sections are marked with dashed headings, so you can search for a heading to jump to it.

Styles (`css/`)
- `game.css`: the main styles, from the top bar to the title screen
- `menus.css`: menu pages (achievements, How to Play, the Scrapbook, credits, save codes, the password box, and the LAST TIME card)
- `school.css`: Saint Gruesome's (the suspicion meter, lost-item and item-flash cards, and the Chapter One window picture)
- `desktop.css`: the widescreen layout for computers
- `ambient.css`: dust, fog, candlelight, and portrait motion

The engine (`js/engine/`)
- `display.js`: screen detection and fit
- `assets.js`: where every picture, song, and sound effect lives, looked up by name (written automatically, see below)
- `core.js`: game state, library cards, friend files, and character names
- `sound.js`: sound effects, character voices, and music
- `art.js`: backgrounds, portraits, talking frames, and scene overlays
- `engine.js`: the script runner, dialogue, choices, cutscenes, suspicion meter, card proofs, case board, and chapter flow

The story (`js/chapters/`)
- `ch1.js`: Chapter One's script, interviews, and deduction
- `ch2.js`: Chapter Two's script

Menus and extras (`js/systems/`)
- `menus.js`: the handbook, inventory, options, saves (including finding a save's place again after the script changes), menus, Extras, credits, and chapter locks
- `help.js`: How to Play
- `achieve.js`: achievements, the Scrapbook, and what the game remembers across playthroughs
- `ambient.js`: scene effects and portrait reactions
- `secrets.js`: the hidden secrets and their page in the Scrapbook
- `intro.js`: the opening motion comic (styles in `css/intro.css`)
- `intro_cast.js`: the side cast in the opening, its sound hits, and the one-tap skip after the first viewing (styles in `css/intro_cast.css`)
- `music_room.js`: the Music Room in Extras
- `sprites.js`: full-body sprites standing in scenes, with each room's light
- `stakeout.js`: the stakeout mini-game in Chapter Two, hiding from Mr. Pruitt's flashlight at closing time
- `portal.js`: the floatation portal crossing and the trip home (styles in `css/portal.css`)
- `sounds.js`: the recorded sound effects and background sound, with the coded sounds as a backup for any file that isn't there

Everything else
- `sw.js` and `manifest.webmanifest`: home-screen install and offline play
- `icons/`: the app icon, browser icons, and the picture shown when the link is shared
- `music/`: the background tracks and Case Closed, the chapter-end theme
- `tools/sort_assets.py` and `.github/workflows/assets.yml`: keep the art and sound folders sorted and the file lists up to date (see below)

## Art and sound folders

Pictures (`art/`)
- `characters/<name>/`: everyone's talking frames (`d_`), small portraits (`p_`), and monster-form talking frames (`m_`), and full-body sprites (`sp_`, with `sp_<name>_m_` for monster form), one folder per character
- `backgrounds/`: every room and place (`bg_`)
- `scenes/`: free-time pictures (`ft_`), case Polaroids, and other full-screen story pictures
- `cutscenes/opening/` and `cutscenes/portal/`: the opening motion comic (`op_`) and the portal crossing and trip home (`cx_`, `rt_`, `x_`)
- `items/`: item icons (`i_`) and objects placed in scenes (`ov_`)
- `ui/`: menus, the handbook, the title screen, and chapter cards

Sound effects (`sfx/`)
- `ambient/`: background sound (`amb_`)
- `ui/`: menu sounds (`ui_`)
- `story/`: everything else

### Adding or replacing a file

Upload new pictures straight into `art/` and new sound effects straight into `sfx/`. A minute or two later, GitHub sorts each one into its folder by the start of its name, adds it to the game's file lists, and updates the offline download, so nothing else needs to change. Uploading a file with the same name as one already in the game replaces the old one.

The game asks for files by name only, never by folder, so files can move between folders without breaking anything. The folder rules are at the top of `tools/sort_assets.py`. A picture whose name doesn't match a rule stays wherever it was uploaded and still works.
