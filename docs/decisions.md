# Wizzy Type — Decision Record

Each entry records a technical or design decision, why it was made, and its
status. New decisions go at the bottom. Change a decision by adding a new entry
that supersedes the old one; don't rewrite history.

Status values: **Accepted**, **Proposed** (awaiting project owner), **Superseded**.

---

### D-001 — Phaser 3.90.0 rather than Phaser 4
_2026-11-16 · Accepted_

Phaser 4 is now the newest major version, but the GDD specifies Phaser 3.
3.90.0 is the final, stable Phaser 3 release with the largest body of
documentation, examples and community answers, which matters for a project
owner who is not a full-time programmer. Revisit only if a Phaser 4 feature
becomes necessary.

### D-002 — TypeScript 5.9, Vite 8, Vitest 5, exact version pins
_2026-11-16 · Accepted_

TypeScript 7 (the new native compiler) exists but is very new; 5.9.3 is the
mature, widely supported line. Vite 8 has been stable since March 2026.
Vitest is added for automated tests (GDD Rule 8) and reuses Vite's config, so
it adds no extra build setup. Versions are pinned exactly for reproducibility.

### D-003 — Split simulation from presentation; add `src/render/`
_2026-11-16 · Accepted_

Change from the GDD's proposed tree: a new `src/render/` folder holds Phaser
display code, and `core/ gameplay/ difficulty/ spells/ modifiers/ modes/` must
not import Phaser or the DOM.

Why: GDD §6 requires that the server validate word generation, scoring and
spell use. The cleanest way is for the server to run the very same rule code.
That is only possible if the rules don't depend on a browser. It also makes
the rules unit-testable in milliseconds.

### D-004 — Fixed 60 Hz simulation tick
_2026-11-16 · Accepted_

Gameplay advances in fixed steps independent of screen refresh rate. Needed
for deterministic replays and multiplayer validation; also makes fall speeds
consistent on 60 Hz and 144 Hz monitors.

### D-005 — Seeded random number generator (Mulberry32)
_2026-11-16 · Accepted_

`src/core/Random.ts`. Small, fast, good enough statistical quality for a game,
and its whole state is a single 32-bit number, which is easy to send over the
network or save.

### D-006 — `base: './'` in Vite config
_2026-11-16 · Accepted_

Makes the production build work from any sub-path (GitHub Pages serves
project sites from `/<repo-name>/`).

### D-007 — No server dependencies until Milestone 5
_2026-11-16 · Accepted_

`server/` exists but has no code or packages yet. The WebSocket library choice
(likely `ws`) will be made and justified at the start of Milestone 5, along
with how the server shares code from `src/` (likely an npm workspace).

### D-008 — Where menus live (Phaser vs. HTML/CSS)
_2026-11-16 · **Accepted: Option B** (project owner, before Milestone 2)_

Implemented in Milestone 2: `src/ui/UIRoot.ts` + `src/ui/screens.ts` render
the main menu, level select, pause, results and credits as HTML over the
canvas; `src/app/App.ts` switches between them and the Phaser scenes. The
Phaser `MainMenuScene` was replaced by `BackdropScene` (animated sky only).

Option A: everything in Phaser (one rendering system, consistent look; text
fields like room codes are more work).
Option B: playing field + HUD in Phaser, menus and settings as HTML/CSS
overlays (easier forms and accessibility; two styling systems).
Recommendation: **B**. Not needed for Milestone 1, which only has a playing
field and HUD.

### D-010 — Targeting rules
_2026-11-16 · Accepted_

- No target: the first letter typed picks the word starting with that letter
  that is closest to the ward line (ties → oldest word).
- Once chosen, the target is locked. Keys that don't match it are errors;
  they never switch to another word (GDD §7: "avoid accidental target
  switching").
- Clicking a word targets it explicitly; the previous target's progress resets.
- To make the first keystroke unambiguous, the word generator avoids spawning
  a word whose first letter is already used on the field, falling back only
  when it can't find one.

### D-011 — Error handling and controls
_2026-11-16 · Accepted (wrong-key acceleration pending verification)_

| Situation (GDD §7) | Consequence |
|---|---|
| Wrong key on the target | Counts as an error, breaks the combo, target falls faster by `errorAcceleration` (based on reports of the original; not yet verified) |
| Key that matches no word | Counts as an error, breaks the combo, nothing else |
| Abandoned word (Backspace) | Progress on that word resets; no other penalty |
| Incorrect word submission | Not applicable: words complete automatically on their last correct letter; there is no Enter-to-submit |
| Missed word | Instability `+instabilityPerMiss`, combo breaks |

Controls: letters type, Backspace drops the current word, Esc pauses (and the
game auto-pauses when the window loses focus), mouse click targets a word.
Holding a key doesn't repeat it.

### D-012 — Provisional scoring
_2026-11-16 · Proposed — to be revisited after research #8_

10 points per letter × combo bonus (+5% per consecutive clean word, max
+100%). The combo resets on any error or miss.

### D-013 — Command log and replay
_2026-11-16 · Accepted_

Every player action is recorded as a small command stamped with its tick
(`char`, `abandon`, `select`). `GameEngine.replay(seed, config, commands)`
reproduces the exact game; a unit test checks this. This is what the
multiplayer server will use to validate results (GDD §6), and is all that
needs to travel over the network.

### D-014 — Campaign levels as validated JSON
_2026-11-16 · Accepted_

Levels live in `src/data/levels.json` (GDD §6: configuration files, not
hard-coded). `validateLevels()` checks every field at start-up and lists all
problems at once. A unit test enforces progressive difficulty: every level
must be faster, spawn more often, need more words and produce at least as
long words as the one before.

### D-015 — Campaign progression and saving
_2026-11-16 · Accepted_

- Winning level N unlocks N+1. Losing unlocks nothing but counts as an attempt.
- Personal bests (score, WPM, accuracy, combo) only come from completed runs,
  so a long losing run can't outrank a real clear.
- Progress is stored in the browser (`localStorage`, one key
  `spellbound.save`, versioned). Corrupt or tampered data falls back to a
  fresh save; if storage is blocked the game still runs and the main menu
  says progress can't be saved.

### D-016 — Campaign is a single run (supersedes the level-select part of D-015)
_2026-11-16 · Accepted (project owner)_

- Campaign always starts at level 1 and plays straight through; there is no
  level select in Campaign. Choosing a level is only for Endless Practice.
- Score and spell charges carry from level to level. **Instability resets to
  0% at the start of each level** (Claude's default — easy to change if the
  owner prefers it to carry over).
- Between levels a "Level N Cleared" screen shows level stats, the run score
  and carried spells; Enter continues.
- The run ends when the wards fall or the last level is cleared. Records kept:
  best run (score, levels cleared, accuracy, WPM…), furthest level reached
  (this will decide which levels Practice offers), runs started/completed.
- Pause offers Resume, Restart run, Abandon run. Abandoned runs aren't recorded.
- Save format v2; v1 saves migrate (their highest unlocked level becomes the
  furthest level reached).

### D-017 — Original spells: how they're found, cast and what they do
_2026-11-16 · Accepted as adaptation (sources are fan guides, not the game file)_

Research (original-game-research.md #9–13): fan guides say the four books
were used by typing FIRE / ICE / SLOW / WIND; Fire "burns all words", Ice
"freezes all words", Slow slows them, Wind "renews your life", resets the
danger bar to 0% and erases mistyped words.

| Spell | Wizzy Type behaviour |
|---|---|
| Fire — Incineration | Destroys every word on the field. Each scores base points (no combo bonus, combo kept), counts toward the level quota, and any tome it carried is collected. |
| Ice — Frostbinding | 5 s: no word moves and no new word appears. Typing still works. |
| Slow — Temporal Distortion | 8 s: words fall at 50% speed. |
| Wind — Arcane Purge | Instability → 0% and every word loses the extra speed mistakes gave it (our version of "erases mistyped words"). |

- **Finding spells:** some falling words are *tomes* (book marker, coloured
  text). Completing or burning one adds a charge. Each level lists which
  tomes can appear (`availableSpells`) and how often (`spellDropChance`):
  Fire from level 1, Ice from 2, Slow from 3, Wind from 4.
- **Casting:** keys **1–4**. *Changed from the original's "type the spell
  word"*: typing letters would collide with auto-targeting (typing "f" would
  target a word starting with f).
- Max 3 charges per spell; a tome for a full spell still scores but is lost.
  Casting with no charges is refused with a red shake on that slot.
- Re-casting Ice/Slow while active extends to the longer remaining time.
- Timings and text live in `src/data/spells.json`; effects in
  `src/spells/SpellRegistry.ts`. Casts are commands, so replays and future
  multiplayer validation include them.

### D-018 — HUD bottom panel and field height
_2026-11-16 · Accepted (project owner asked for a progress bar)_

The bottom panel holds Level Progress (gold, left), the four spell slots
(centre) and Ward Instability (right). To fit it, the fall distance
shrank from 600 to 560 px, so every level is about 7% quicker to fall
through at the same speed. Spell casts use a soft colour wash
(≤25% opacity) instead of a full-screen flash, for comfort and
photosensitivity.

### D-019 — Higher difficulty floor
_2026-11-16 · Accepted (project owner)_

Level N now uses the old level N+2's parameters (level 1 = old level 3:
45 px/s, a word every 2.2 s, 5 on screen, 3–7 letters). Levels 9–10 continue
the same per-level steps (+9 px/s, −100 ms spawn, +1 max word every other
level, +2 error acceleration), up to 108 px/s and a word per second. Word
quotas (25→70), spell availability and tome rates stay per level number.
Instability still resets every level (D-016, confirmed by the owner).

### D-020 — Typing console (supersedes the targeting/controls parts of D-010 and D-011)
_2026-11-16 · Accepted (project owner)_

- The player types into a visible console (bottom centre) and can edit it:
  letters add, Backspace deletes one character (holding it repeats),
  Ctrl+Backspace or Delete clears it.
- The console text is matched against falling words, **ignoring case**. The
  most urgent matching word is highlighted with the matched letters in gold.
  If the text stops matching, the extra letters show red in the console.
- **Every word needs Enter** (owner's choice, D-022). Enter checks, in order:
  1. the text is exactly a falling word → destroy it (the most urgent if
  several); 2. the text is a spell name (`fire`, `ice`, `slow`, `wind`) → cast
  it; 3. otherwise it's an incomplete or misspelled submission — the game guesses
  the intended word (closest by edit distance to the start of each word, ties
  to the longer shared prefix, then the most urgent word; no guess for
  unrelated text) and that word speeds up. The console then clears.
- Errors: the keystroke that breaks the match is one error and speeds up the
  word being attempted. Further letters typed after it aren't extra errors.
  Enter on the same word in the same entry doesn't add a second speed-up.
- Spell names are always valid console text (typing "s-l" won't count as a
  mistake even if no word starts with "sl"), and the four spell words never
  fall as words. If a falling word shares the start ("firebolt"), Enter on
  "fire" casts the spell.
- Clicking a word aims the console only at that word until it's done or
  cleared.
- The spell slots moved to the top bar and show the word to type.
  Accuracy/WPM sit under the console.

### D-021 — Wider word pool, including fantasy references
_2026-11-16 · Accepted (project owner)_

`words.json`: 875 themed words (was 427). `words-references.json`: 148 names
from fantasy fiction and mythology (Frodo, Gandalf, Eragon, Saphira, Hogwarts,
Merlin, Odin, Medusa…), shown with their capitals but typed in any case.
Some of these names are trademarks of their owners (e.g. the Tolkien Estate,
Warner Bros./Harry Potter, Christopher Paolini/Eragon). That's fine for a
personal or hobby game; before any commercial release, set
`INCLUDE_REFERENCES = false` in `src/data/wordList.ts` (one switch) or review
the list.

### D-022 — Words need Enter
_2026-11-16 · Accepted (project owner; supersedes "destroyed as soon as typed" in D-020)_

A fully typed word stays on the field until Enter. While the console holds an
exact word it turns gold and shows "↵ Enter". When the text exactly matches a
word that is also the start of a longer one ("star" / "starlight"), the exact
word is highlighted and Enter destroys it.

### D-023 — Endless Practice
_2026-11-16 · Accepted_

- **Levels offered:** every level reached in Campaign (furthest level reached,
  D-016). Locked ones show "Reach it in Campaign". Campaign itself has no level
  select (owner, D-016).
- **Exact difficulty:** `practiceConfig()` copies the campaign level object and
  changes only `requiredWords` (→ endless) and the specials below. A test checks
  every difficulty field for every level, and that a practice game with the
  same seed produces identical words, positions, speeds and tomes.
- **Specials (GDD "modifier selection"):** "Spell tomes" = the original
  power-ups as in Campaign; "Pure typing" = no tomes or modifiers; "All
  specials" = tomes + alchemical modifiers, shown but disabled until Milestone 6.
- **Ending:** the wards fall, or Pause → "End session and see results". Pause
  also offers Restart session / Change level (those discard the session).
  Spell charges start at 0 each session.
- **Records:** per level *and* specials setting (`"3:original"`), stored in
  `save.practice`, never touching Campaign. Tracked: best score, most words,
  longest time, best WPM, best combo, best accuracy and fastest average time
  per word (the last two need ≥ 10 words in the session). Results mark each
  stat that set a new best. The last level/specials used are pre-selected.
- Save format v3; v2 saves migrate with empty practice records.

### D-009 — Original game is a mechanics reference only
_2026-11-16 · Accepted_

Research into the archived Typing Maniac SWF is limited to understanding
gameplay rules (speeds, penalties, spell effects). No art, audio, text,
branding or code from it is copied into Wizzy Type. See
`docs/original-game-research.md`.

### D-025 — Campaign v2: 20 levels, 4 chapters, survival bosses, Normal/Hardcore
_2026-11-16 · Accepted (project owner) · supersedes the 10-level list in D-014 and the instability rule in D-016_

Full design: [`plans/campaign-v2.md`](plans/campaign-v2.md).

- 20 levels in 4 chapters (`chapter` in levels.json). Levels 5, 10, 15 and 20
  are **survival bosses**: `survivalMs` (60/75/90/120 s) instead of a word
  quota. A boss starts at the previous level's pace and moves smoothly to its
  `ramp` values by the end of the timer (`GameEngine.pace`).
- The run is still one go from level 1, and losing ends it. A full run is
  about 20 minutes. Today's old level 10 pace is the new level 19/20.
- **Normal**: instability resets every level. **Hardcore**: instability
  carries through the run (`EngineOptions.initialInstability`); surviving a
  boss heals 25%; Arcane Purge only halves it. Hardcore has its own records
  (save v4, `SaveData.hardcore`); Practice unlocks follow the furthest level
  in either mode.
- **Boss reward:** surviving a boss offers 3 different unlocked spells,
  picked by drop weight; the player takes one charge (with a full pool they
  give one up, or skip). Uses `Math.random` — it's a menu choice, not
  simulation, so replays are unaffected.
- **New-spell pop-up:** a level with `introducesSpell` waits for an HTML
  pop-up (cast word, what it does, how scrolls work) before it starts.
- Practice and Wizard Duels play boss levels as endless at their starting
  pace (no timer, no ramp).

### D-026 — Spell system v2: eight spells, one shared pool, drop weights
_2026-11-16 · Accepted (project owner) · supersedes D-017_

Full design: [`plans/spells-v2.md`](plans/spells-v2.md).

- Eight spells, in power order (also the order the Campaign introduces
  them): `slow`, `ice`, `barrier`, `shock`, `alter`, `fire`, `wind`,
  `harvest`. The id is the cast word.
- One **shared pool of 8 charges**, no per-spell cap. Rarity comes only from
  `dropWeight` in spells.json (5 / 4 / 4 / 3 / 3 / 2 / 1.5 / 1). The spell a
  level introduces drops ×3 as often there.
- "Tomes" are now **scrolls**: a falling word with the spell's colour and
  marker; type it to collect a charge.
- Changes to the original four: **Fire** is a bailout (clears the board,
  no points, no progress, scrolls lost). **Ice** stacks (+5 s per cast).
  **Slow** stacks: each cast is its own 8 s timer and the factor (×0.6) is
  applied once per active stack; stacks pause while frozen. **Wind** halves
  instability in Hardcore.
- New: **Barrier** (Arcane Shield) blocks the next 2 misses, +2 per cast,
  until the level ends. **Shock** (Chain Lightning) destroys the most urgent
  word and the 3 nearest, scoring them. **Alter** (Transmutation) turns 6+
  letter words into 3–4 letter words in place — it uses its own random
  stream so the spawn sequence (and duels) stay identical. **Harvest**
  claims every word toward the quota at half points.
- **Cast words are reserved:** no falling word may equal a cast word, start
  with one, or be the start of one (`clashesWithCastWord`, checked by a test
  and filtered in `WORDS`). Removed from words.json for this: fir, fireball,
  firebolt, firebrand, firestorm.
- Meteor was considered and removed for now; Alchemical Cleansing waits for
  Cursed words; Rejuvenation was dropped (overlaps Wind).

### D-027 — Two word banks (Fantasy, Modern), chosen in Options; no modern-fiction names
_2026-11-16 · Accepted (project owner) · supersedes D-021_

- `words-references.json` (names from Tolkien, Harry Potter, Eragon, The
  Witcher, Narnia, Discworld…) is **removed**: trademark/copyright risk.
- **Fantasy dictionary** (`words-fantasy.json`, ~1,500 words): medieval
  life, castles, creatures, wizardry, magic and alchemy, plus names from
  **public-domain** myth, folklore, Arthurian legend and Shakespeare
  (Merlin, Camelot, Odin, Athena, Oberon…). Obscure words, invented
  compounds and duplicate spellings (sabre/saber…) were pruned.
- **Modern dictionary** (`words-modern.json`, ~1,450 words): everyday
  words (home, school, food, sport, travel, nature). No brand names.
- **Options** screen (main menu): each dictionary is a switch; at least
  one stays on. Saved in `SaveData.settings.wordBanks` (added within v4).
  Default: Fantasy only. Campaign and Practice use the chosen banks.
- **Wizard Duels always use the Fantasy dictionary** (`WORDS`), because the
  server replays both players' games and must have the same list.
- Every bank alone has 800+ words for every level's length range (tested).

### D-028 — Gritty 16-bit pixel art, drawn in code
_2026-11-16 · Accepted (project owner)_

Design canvas: "Wizzy Type — pixel art direction" (claude.ai artifact).

- **Look:** old-school pixel art with an isometric (3/4) feel; gameplay
  stays 2D. Dark and gritty, in the spirit of late-'90s isometric RPGs
  (mood only — no borrowed interface or logos): desaturated soot, rust,
  olive and bone; heavy shadow and vignette; candlelight as the one warm
  light; grimy, noisy surfaces.
- **Scale:** everything is drawn at 320×180 and shown at 4× with
  nearest-neighbour filtering (`ART_SCALE`). `tools/pixelart/` (Python +
  Pillow) generates the PNGs in `public/assets/`: one backdrop per chapter
  (scene, ward line, the wizard's study, the iron HUD plate), a menu
  backdrop and the spell icon strip. Run `python3 tools/pixelart/build.py`.
- **Layout:** the study fills the bottom: the wizard at an alchemic
  typewriter between shelves of scrolls. The **typewriter's paper is the
  typing console**; accuracy/WPM sit on the desk plaque. Meters and spell
  slots live in the iron plate at the top. The simulation keeps its field
  height (560); the screen maps it onto the shorter field above the ward
  line (`LAYOUT.fieldScale`, `screenY`), so difficulty is unchanged.
- **Words are scrolls:** stained, torn, singed parchment drawn in code in
  art pixels (`WordView`), ink letters, typed letters in rust, a rust frame
  on the target, a coloured ribbon and wax seal on spell scrolls.
- **Fonts:** Pixelify Sans (scroll words, typewriter, menu text) and VT323
  (readouts, banners), from Google Fonts, both SIL Open Font License. Boot
  waits up to 3 s for them, then falls back to system fonts.
- Not done yet: boss creatures, animation (wizard, typewriter keys,
  flasks), audio.

### D-029 — Legible fonts; louder spell scrolls
_2026-11-16 · Accepted (project owner) · amends D-028_

- Fonts: **Atkinson Hyperlegible** (bold) for scroll words, the typewriter
  and menu text; **Pixelify Sans** for HUD readouts and banners. VT323 is
  dropped (hard to read at small sizes). Both are SIL Open Font License.
- Spell scrolls: a pulsing border and glow in the spell's colour, tinted
  paper, ribbons at both ends, a wax seal, and the spell's pixel icon at
  the left of the scroll.

### D-030 — Renamed to Wizzy Type; difficulty by word complexity and varied speeds; Fire first
_2026-11-16 · Accepted (project owner)_

- **Name:** the game is **Wizzy Type** (was the working title "Spellbound").
  The save moved to `wizzytype.save`; an old `spellbound.save` is read once
  and carried over. The GitHub repository and its Pages address keep the
  old name until the owner renames the repository.
- **Spells in game are one line** (`summary` in spells.json, ≤ 8 words);
  the longer `description` is kept for the future spellbook.
- **Intro order:** Fire at level 1, then Slow 3, Ice 6, Barrier 8, Shock 11,
  Alter 13, Wind 16, Harvest 18.
- **Word difficulty:** lengths start at 3–5 letters (level 1) and grow to
  6–12 (levels 18–20), with weights centred on longer words as levels rise.
  `wordComplexity` scores rare letters, consonant clusters and capitalised
  names; `maxComplexity` keeps early levels to plain words (0.5 at level 1,
  rising to no limit from level 16).
- **Fall speeds vary:** each word falls at ±25% of the level pace
  (`speedVariance`), and on quota levels the average rises from ×0.85 at the
  start to ×1.15 at the quota (`speedRamp`). Uses its own random stream, so
  the word sequence (and duels) are unaffected. Practice ramps over the
  Campaign level's word count (`rampWords`) so speeds still match exactly.
  Arcane Purge returns each word to its own starting speed (`baseSpeed`).

### D-031 — Gothic art direction built in (640×360 at 2×)
_2026-11-16 · Accepted (project owner) · supersedes the look in D-028_

Spec: [`art-direction.md`](art-direction.md); reference: `mockups/gothic-reference.png`.

- **Backdrop:** the owner's reference image, scaled to 640×360 and shown
  at 2×, with everything the game draws live removed
  (`tools/pixelart/gothic_backdrop.py`): sample words patched with nearby
  sky; the spell rack, progress roll, score wheels, combo plate and
  status-bar panels cleared. One library for all chapters, with a light
  colour grade per chapter.
- **Live elements, drawn in the same style:** parchment word plaques with
  brass studs (magenta glow on the target; spell words coloured all over
  with their icon); the progress roll on the typewriter (segments + exact
  count + the typing line); brass score wheels with a gold flash and the
  combo plate; a vertical rack of fully coloured spell scrolls (desaturated
  when empty); a status bar with level, words, score/accuracy and ward
  health (exact numbers + bars); the runic seal dims, flickers, reddens and
  cracks as the ward weakens.
- **Field:** words fall through the window area (screen x 24–1084, ward
  line at y 418); the simulation is unchanged and is mapped onto it.
- **Colours** (art-direction §2/§8): magenta arcane, teal secondary, amber
  light; spells slow magenta, ice teal, barrier silver-blue, shock gold,
  alter rose, fire burnt orange, wind green, harvest aged gold.
- The earlier code-drawn chapter backdrops are retired; `tools/pixelart`
  still builds the spell icon strip.

### D-032 — Lore: scrolls of knowledge, powered scrolls hold mana
_2026-11-16 · Accepted (project owner)_

Story and terms in [`lore.md`](lore.md); text in `src/data/lore.json`.
Words are scrolls of knowledge captured by the wizard's typewriter; spell
scrolls are powered scrolls that store mana; the shared pool is the
wizard's mana capacity. The premise and a chapter story appear on the
pop-up at the start of each chapter; run-over screens close the story.
No rule changes. A roguelite expansion (wizards with different mana
capacities and unique spells, boons between levels, a persistent Library)
is proposed in lore.md, not built.

### D-033 — A backdrop per chapter and per boss; weather builds with difficulty
_2026-11-16 · Accepted (project owner) · amends D-031_

- `tools/pixelart/gothic_chapters.py` derives eight backdrops from the
  cleaned reference (`gothic.png`): chapter 1 moonlit tower / blood-moon
  boss; 2 drowned teal library with light shafts and bubbles / a vast shape
  passing the windows; 3 furnace-lit vault with smoke and embers / inferno;
  4 storm with rain and lightning / full storm.
- In game, each level within a chapter deepens the night over the windows
  and adds more weather (motes, bubbles, embers, or rain with lightning
  that strikes more often); boss levels use the boss backdrop at full
  intensity. Practice and duels use the same scene as the level they play.

### D-034 — The lore is implied, never told
_2026-11-16 · Accepted (project owner) · amends D-032_

Chapter story cards, the premise, the menu tagline and the victory/defeat
lines are removed. `docs/lore.md` stays as an internal world bible that
guides art and naming. Game-rule words (mana, ward, spell) stay because
they describe how to play.

### D-035 — Art v4: one study, a view per chapter; the wizard faces the player; longer fall
_2026-11-16 · Accepted (project owner) · replaces D-031's fixed backdrop and D-033's derived backdrops_

- All art is generated by `tools/pixelart/v4/build.py` into `public/assets/art/`
  (640×360, shown 2×). The reference image sets mood and detail, not layout:
  gothic arches, crowded shelves, candles, a magenta rune seal, brass, gems.
- The study is the same room every chapter; through its two arched windows
  each chapter and boss shows its own world (moonlit spires, drowned archive,
  forge, storm; antlered king, deep eye, iron colossus, eclipse). Light and a
  desk prop change with the world. Darker, grittier grade over everything.
- The wizard sits behind the typewriter facing the player (keys face the
  wizard), like Typing Maniac; three layers: backdrop, wizard, typewriter.
- Scrolls fall further: the ward line moves from screen y 418 to 470 (+13%).
  The simulation is unchanged, so each word takes the same time to fall.
- Menus use their own scenes (a tower on a sea cliff; a candlelit library
  for wizard select later).

### D-036 — One dictionary; more scrolls on screen at the same difficulty
_2026-11-16 · Accepted (project owner) · replaces D-027's word banks_

- The fantasy and modern banks merge into `src/data/words.json` (2,910 words,
  plus new medieval, nature and everyday words). The Options screen (which
  only held the word-bank switches) is removed; old saved settings are ignored.
  Spell cast words stay out of the dictionary.
- The fall is longer: `FIELD.height` 560 → 760 at the same fall speeds and
  spawn rates, so each word stays ~36% longer and more are on screen;
  `maxActiveWords` rises ×1.5 on every level. The typing speed needed (spawn
  rate) and its scaling are unchanged.

### D-037 — Zoomed-out study in the reference's arrangement, realistic light
_2026-11-16 · Accepted (project owner) · amends D-035_

- Art from `tools/pixelart/v5/build.py`: albedo × light from every candle,
  the seal, glowing glass and the moon, with bloom, texture and no outlines;
  the wizard is shaded from a height field (rounded, rim-lit, face in shadow).
- Layout (screen px): scrolls fall from y 20 to the sill at 506 across
  x 150–1076; the wizard sits at lower left; the typewriter faces the player
  at bottom centre with the paper roll on top and the counter beside it;
  the seal glows behind the typewriter; rack and status bar unchanged.

### D-038 — Music and sound effects, synthesised, on separate switches
_2026-11-16 · Accepted (project owner)_

- `src/audio/Audio.ts` makes all sound with the Web Audio API (no audio
  files): a slow, dark D-minor soundtrack (pad, drone, plucked arpeggio, low
  bells, stone-room reverb) whose arpeggio quickens in boss fights, and sound
  effects for typing, captures (rising with the combo), errors, misses,
  barrier blocks, spell pickups, each spell's cast, level cleared and defeat.
- Music and sound effects are separate buses, each on/off in Options (back on
  the main menu) and in the pause menu; saved in `settings: { music, sfx }`.
- Sound starts after the first click or key press (browser rule).

### D-039 — Shorter rounds; Alter opens a window of easy words
_2026-11-16 · Accepted (project owner)_

- Every level needs 5 fewer words (level 1: 15 → 10 … level 19: 35 → 30;
  bosses are timed and unchanged). Spell drop chance ×1.25 so about as many
  spell scrolls fall per level.
- Alter: long words on screen become short ones for good, and for 8 s every
  new word is short and easy (3–5 letters, complexity ≤ 0.5). Then new words
  return to the level's difficulty. The window pauses while frozen.

### D-040 — Combo multiplier tiers, bonuses, and an over-the-top finale
_2026-11-17 · Accepted (project owner)_

- Points: 10 per letter × (1 + bonus rates) × multiplier, plus flat bonuses ×
  multiplier. Multiplier tiers by combo: ×1, ×2 at 5, ×3 at 12, ×5 at 25,
  ×10 at 45. In a Campaign run the combo carries from level to level.
- Mistakes: a typo fixed before Enter keeps the combo (the word loses
  Perfect); Enter on a wrong word drops one tier; a miss resets the combo.
- Word bonuses: Perfect, Quick (top 30% of the fall), Clutch (last 15%),
  Arcane word (complexity), Long word (9+), Name-Caller, Volley (3+ in 2 s),
  Alliteration (same first letter chain), Librarian (alphabetical chain),
  Metronome (even rhythm), Clean Sweep (screen emptied after 3+).
- Level bonuses on a win: Flawless (no misses, +25% of the level's points),
  Under Par (+15%), Comeback (ward reached critical, +20%).
- Tone: the world is serious; the celebrations are absurdly grand (Latin
  banners, choir, organ, confetti, deadpan quips) — "serious, but becomes silly".

### D-041 — Sound rebuild: dynamic score and themed effects
_2026-11-17 · Accepted (project owner asked for it; details open to review)_

- Score: eleven synced layers (bed, arpeggio, heartbeat, tick, dissonance,
  wind, bells, choir, fever, ostinato, drums). Two dials move their volumes:
  stress (ward stage) darkens, heat (multiplier tier) brightens. Changes wait
  for the next bar line and glide over it; rising stress lands with a swell,
  recovery with a release chime. Menu / level / boss change tempo on a bar.
- Effects are tuned to D minor pentatonic. Captures climb the scale with the
  combo; bonuses add quicker, higher ticks. Typo = wooden knock, wrong word =
  crumpled paper, miss = stone crack and boom. Each spell sounds like its
  element. Level start = carriage return; level won = bell, then choir,
  organ, timpani over the ducked score.
- Code: src/audio/synth.ts (voices), Music.ts (score), Audio.ts (effects and API).

### D-042 — Wizards with sigil-scroll powers; score roll-up; lifetime stats
_2026-11-17 · Accepted (project owner chose: wizard selection, score roll-up + stats, sigil scrolls)_

- Campaign → Normal/Hardcore → **Choose your wizard** (six; the last pick is
  remembered). Each has a passive and a signature power (src/gameplay/Wizards.ts):
  Apprentice (Second Wind), Archivist (Recall; long words fall slower),
  Chronomancer (Rewind; a miss drops a tier instead of resetting), Pyromancer
  (Kindle; +20% points, +20% ward damage), Hedge Witch (Overgrowth; more spell
  scrolls), Warden (Bastion; starts each level with one Barrier block).
- Powers fire when you type a **sigil scroll**: a rare word in the wizard's
  colour with a diamond rune (7% per word after 4 captures, one at a time, never
  while a power runs). Sigils use their own random stream, so the word sequence
  is the same for every wizard. Practice and duels have no wizard.
- The score counter rolls up with a ticking sound that climbs as it goes.
- Lifetime stats (src/storage/LifetimeStats.ts) in the save file, shown on a new
  Stats screen: totals, records, bonuses, spells and per-wizard results.

### D-043 — Roster change; per-wizard cosmetic unlock tracks; brief finale
_2026-11-17 · Accepted (project owner)_

- The Hedge Witch and Warden are retired. New: the **Cartographer** (words fall
  in 5 lanes; Compass Rose: for 6 s a capture takes its whole lane) and the
  **Lexicant** (typos are free; Malapropism: every word becomes the same short
  word, and one Enter takes them all).
- Each wizard has their own unlock track (src/gameplay/Cosmetics.ts), Peggle 2
  style: mastery XP = points scored with that wizard; 10 mastery levels, one
  unlock each, plus three feats (Flawless level, ×10 multiplier, clear the
  Campaign). Slots: outfit (3 sprite looks), familiar (2 companions who react to
  play), capture flourish, sigil rune, ink colour, title. Cosmetic only.
  Wizard select → Wardrobe to equip; results show mastery gained and unlocks.
- Level-end finale is now ~2 s (boss ~2.4 s) and the level score counts up.
- Fixed: the game froze at the end of a won level. The finale's camera zoom used
  the short ease name 'Sine.Out', which cameras don't accept; the scene stopped
  updating, so the results never appeared. A browser-timer backup now guarantees
  the results screen.

### D-044 — The journey: the wizard's domain, then into the darkness
_2026-11-17 · Accepted (project owner); art is placeholder until the art style is chosen_

- Chapter 1 is played in the chosen wizard's domain (The Kiln, The Map Room…),
  with its own level names and a study lit in the wizard's colours. Chapters 2–4
  are the shared road outward: The Drowned Archive → The Ember Depths → The
  Storm's Edge. Results show the journey strip.
- Domain backdrops are recolours of the tower study for now; real domain art
  waits for the art-style decision.

### D-045 — Roster shelved; weighty spells; rounder sound, brassy typewriter
_2026-11-17 · Accepted (project owner)_

- The wizard roster, sigil powers and wardrobes are shelved (switched off by
  `WIZARD_ROSTER` in App.ts; code kept). Campaign starts straight away. The
  direction instead: one wizard that belongs to the player and grows with them
  (plan to be agreed).
- Every cast is a moment: 140 ms hit-stop, the spell's name slams in, a
  shockwave rolls out from the seal, the camera kicks, the score ducks under a
  sub-bass drop. Each spell has its own big effect: a wall of flame
  (Incineration), ice crystals and snow (Frostbinding), a flash and thunder
  (Chain Lightning), a great clock turning back (Temporal Distortion), a rising
  wall of light (Arcane Shield), ink ripples (Transmutation), a gust and ward
  glow (Arcane Purge), a golden crescent sweep (Harvest).
- Sound: all effects pass through a gentle low-pass with extra low end; square
  waves and bright noise replaced with rounder voices. The typewriter key is now
  a wooden thunk, a brass typebar ring and a mechanical clunk.

### D-046 — Clean Streak: a third scoring layer for mastery
_2026-11-17 · Accepted (owner + design review); multipliers provisional_

- Word score = (10 × letters × (1 + bonus %) + flat bonuses) × combo multiplier
  × Clean Streak multiplier, rounded once.
- Clean Streak counts words captured with no typo. Milestones (configurable in
  `STREAK_MILESTONES`, src/gameplay/ScoringSystem.ts): 0 ×1.00 · 5 ×1.20 ·
  15 ×1.40 · 25 ×1.65 · 50 ×2.00 · 100 ×2.75 · 200 ×3.50. The capture that
  reaches a milestone already scores at it.
- A typo (even one fixed with Backspace) steps back to the start of the
  milestone below the one reached (50 → 25; 21 → 5; 3 → 0); one slip = one step.
  The combo is untouched. A wrong Enter resets the streak to 0 (combo still drops
  a tier). A miss resets streak and combo. Words taken by spells, or stopped by
  Barrier, leave the streak alone.
- Carried between levels of the same chapter (a stage = 4 levels + boss), reset
  at each new chapter and at a new run. Practice keeps it for the session.
- HUD: status panel 3 shows the count, multiplier and a bar to the next
  milestone (accuracy and WPM moved under the level name). Milestones get an
  illuminated proclamation and chord, grander each tier; typos an ink blot and
  "×a → ×b"; a wrong Enter "STREAK LOST"; a miss "STREAK BROKEN".

### D-047 — Stage campaign: 2 modes × 5 stages × 20 levels (supersedes D-016 chapters, D-044 journey chapters)

**Decision (owner, 2026-11-17):** The campaign is two modes, Normal and Hardcore.
Each mode has 5 stages that get progressively harder. A stage is one run of 20
levels: levels 1–19 are standard and level 20 is the stage's only boss. Ten
stages, ten bosses in all. Chapters are removed. Two spells are introduced per
stage: one at level 10, one by beating the boss.

**Implementation choices (Claude's recommendations, built because the build
question went unanswered; open to change):**
- A run is one stage. Falling restarts the stage from level 1.
- Stages unlock in order, per mode (clear stage N to open N+1).
- The run is saved between levels: "Continue" on the stage screen, "Save and
  quit" in the pause menu.
- Difficulty is generated from WPM targets (src/difficulty/Stages.ts), not hand
  tables. Normal: 12 → 18/22/26/30/35. Hardcore: 18 → 25/30/35/40/45. Each
  stage starts where the previous stage's target was, reaches 95% by level 19,
  and the boss ramps from 90% to 112% of target.
- Spells: S1 Slow at L10, Ice from boss · S2 Barrier, Shock · S3 Alter, Fire ·
  S4 Wind, Harvest · S5 none. The boss spell is first playable next stage,
  which starts with 1 charge of it. The pick-1-of-3 boss reward is removed.
- Clean Streak carries across all 20 levels of a stage.
- Hardcore heals 25% after levels 5, 10 and 15; each stage starts with a full ward.
- Stage names: The Apprentice's Tower, The Forgotten Stacks, The Alchemist's
  Vault, The Storm Spire, The Unwritten. Bosses: The Bell Tower, The Last Index,
  The Crucible, Eye of the Storm, The Last Word.
- Save v5: old campaign and practice records are cleared with a one-time notice;
  profile, settings, lifetime stats and wardrobe are kept.
- Practice picks mode, stage and level. Duels use the 100 Normal levels in order.

**Calibration (bot-measured, not yet rebalanced):** see
docs/calibration-2026-11-17.md. Measured WPM matches the plan within ±2. A
steady typist at exactly the target speed, casting no spells, loses the bosses
of Normal stages 4–5 and Hardcore stage 5.

### D-048 — Livelier pacing, Fire first, spells that matter, one Apprentice (2026-11-17)

**Owner decisions:**
- Spell pool stays one shared pool of 8 charges.
- Claiming a scroll with a full pool: the scroll fizzles to grey smoke where it
  was claimed, the spell rack flashes red and shakes, a dull clunk plays, and
  the player gets **Overflow** points: 50 × the combo multiplier.
- A starter spell at Stage 1 level 2: **Fire**. The rest of the schedule moves
  up one: S1 Fire (L2), Slow (L10), Ice (boss) · S2 Barrier, Shock · S3 Alter,
  Wind · S4 Harvest (L10), no boss spell · S5 none.
- Scoring stays uncapped (combo × Clean Streak can reach ×35) unless it
  becomes a problem.
- Best scores are per stage. The main menu shows stages cleared per mode.
- Difficulty floor raised by a third, same shape. Normal 16 → 24/29/35/40/47
  WPM; Hardcore 24 → 33/40/47/53/60.
- Early game must be more engaged: more words to choose from (shorter words,
  slower fall, more of them), more scrolls (20% of words), ~15-minute stages.
- Spells should feel useful by level 6–7 and be necessary at the boss.
- The six-wizard roster, sigil powers, familiars and the wardrobe/mastery track
  are removed. One plain Apprentice. An ability layer may come back once the
  core loop is solid.
- Art is parked; gameplay feel first.

**Implementation:**
- Each level opens with 4 words (Hardcore 5) already falling, spread down the
  top of the field.
- Surges: short bursts where words come 1/0.6× as often (and 3 more may be on
  screen). Levels 6–12: one 5 s surge mid-level. Levels 13–19: two 4.5 s
  surges. Boss: three 6 s surges. Hardcore surges last 1 s longer. Endless
  Practice repeats a level's surges every quota's worth of words.
- Levels last about 37 s at their own pace; bosses 60/70/80/90/100 s.
- Calibration: docs/calibration-2026-11-17.md (v0.20.0 section).

### D-049 — Spell rebalance, quick-cast in Normal, Spellbook (2026-11-17)

**Owner decisions (with ChatGPT's design handoff):**
- **Fire:** destroys every word for its full base points (10 per letter), with
  no combo or Clean Streak, and does not count toward the quota. A bailout.
- **Harvest:** claims every word for half base points × the combo and Clean
  Streak multipliers at the moment of casting; counts toward the quota; does
  not change combo or streak.
- **Wind:** restores a flat 50% of the ward (never above full), same in both
  modes, and still removes the extra speed mistakes gave words.
- **Ice:** freezes for 8 s. Casting again while frozen adds 70% of the previous
  cast's time (8, 5.6, 3.9, 2.7 … at most ~27 s); after a thaw it's 8 s again.
- **Slow:** unchanged (do not nerf).
- **Barrier:** unchanged; blocking a word already protects combo and streak.
- **Casting:** Normal casts with number keys 1–8 *or* by typing the name +
  Enter. Hardcore is typing only.
- **Spellbook:** main-menu screen to choose which spell is on each key. One
  layout for both modes. Default = discovery order: 1 Fire, 2 Slow, 3 Ice,
  4 Barrier, 5 Shock, 6 Alter, 7 Wind, 8 Harvest.
- **Word list:** no falling word may equal a spell name (kept stricter: words
  that start with a spell name are also left out, so typing a spell never
  half-matches a word).
- Future, not approved: boss "spell scramble", Triumphs, medals, shop.

### D-050 — Difficulty +20% via spawn rate only (2026-11-17)

**Owner:** raise the whole difficulty floor by about 20%, only by making words
arrive more often. Fall speed and word lengths unchanged; levels keep their
length in time (so quotas grow by ~20%).
- Normal: 19 → 29/35/42/48/56 WPM (was 16 → 24/29/35/40/47).
- Hardcore: 29 → 40/48/56/64/72 WPM (was 24 → 33/40/47/53/60).
- More words on screen at once (up to ~12–15 early); the word generator still
  avoids shared first letters where it can.

### D-051 — In-level intensity, fewer scrolls, the announcer (2026-11-17)

**Owner:** the stage curve feels right; individual levels should build to the
end. By the back half of a stage the player should feel pressure; by the last
quarter they should be relieved to reach the break between levels.
- Each quota level speeds up from start to end, in fall speed and in how often
  words arrive. Levels 1–9: fall ±15%, spawn ±10%. Levels 10–14: ±22% / ±20%.
  Levels 15–19: ±30% / ±30% (start calm, end fierce; average pace unchanged,
  so stage targets and stage length hold).
- Spell scrolls: 10% fewer (18% of words, was 20%).
- **Announcer:** calls out per-word bonuses (Perfect, Quick, Clutch, Arcane,
  Long word, Name-caller, Volley, Alliteration, Librarian, Metronome, Clean
  Sweep) in a deep, showy, slightly sarcastic arena-announcer style (tone
  inspired by Halo / Knightsquad, no copied lines). Built on the browser's
  speech voice, pitched down. Only the best bonus on a word is called, common
  ones only sometimes, at most one call every 1.4 s. Off when sound effects are
  off. A recorded voice could replace it later.
- Owner likes the music ("feels very RuneScape"): keep its direction.

### D-052 — Announcer removed for now (2026-11-17)

The browser speech voice sounded too robotic. The owner wants a real person's
voice. The announcer comes back only with recorded voice lines.

### D-053 — Audio channels: music, sound effects, announcer (2026-11-17)

Options has three channels, each with an on/off switch and a 0–100% volume
slider: Music, Sound effects, and Announcer (its own channel, ready for
recorded voice lines; none yet). Settings are saved. The pause menu keeps the
quick music/sound switches. Plan for the announcer: the owner records basic
lines; Claude processes them offline (pitch, EQ, compression, saturation,
arena reverb) into a deep, showy announcer voice.

### D-054 — Fewer scrolls, steeper levels, stage music, menu theme, open Campaign (2026-11-17)

- Spell scrolls 20% rarer: 14.4% of words (was 18%).
- Each Campaign quota level gets an extra +30% fall speed by its end (start
  unchanged): about 15% harder overall, all of it in the back of each level.
  Bosses unchanged.
- Stage music "drive": the music speeds up (up to +28% tempo) and adds ticking,
  an ostinato and drums as the stage goes on and as each level nears its end.
- A separate menu theme: a warm, slower F-major loop, distinct from the stage
  music.
- Testing build: every Campaign stage is open, and a run can start at any of a
  stage's 20 levels (with 1 charge of each spell known there).
  `CAMPAIGN_UNLOCK_ALL` in src/app/flags.ts — set false for release.

### D-055 — Endless after the boss, words carry between levels, Campaign test toggles (2026-11-17)

- After beating a stage's boss, the results offer **Endless mode**: endless play
  at that stage's level-19 pace (the stage's peak), recorded as Practice.
- **Words stay on the field between levels** of a stage: the next level begins
  with the words where they were (instead of an opening cluster). Not kept when
  a saved run is continued later.
- Campaign screen testing controls: **Testing: all unlocked / real progress**
  (all stages and level picking vs. normal unlocking; remembered) and **Reset
  campaign** (clears Campaign progress and the saved run, switches to real
  progress for a fresh-run test).

### D-056 — Codex: how the mechanics work (2026-11-18)

Main menu → **Codex** (not reachable during a run): tabs for The basics, Stages
and pace, Spells, Scoring, Mistakes and Bonuses. Built from the game's own
numbers (src/ui/codex.ts), so it stays accurate; the same source exports
docs/mechanics.md.

### D-057 — Playtest pass: busy opening, intake readout, growing mana, endless (2026-11-18)

**Owner decisions after play-testing:**
- **Spell order:** Slow at Stage 1 level 2, Fire at level 10, Ice from the boss.
  The rest of the schedule is unchanged.
- **Boss wind-down:** when the timer ends no new words come; the stage ends once
  the field is clear. The win is already secured, so a late miss cannot end the
  run. Normal levels keep ending on their quota (words carry to the next level,
  so a level already feels like a continuation).
- **Endless mode** is offered after beating a stage's boss: it opens at the
  stage's finishing pace and keeps climbing (+4% speed and arrival every 25
  words), with a best score kept per stage.
- **Word library doubled:** 2,910 → 6,780 words, weighted to short ones
  (2–4 letters: ~620 → 2,070). Two-letter words added.
- **Capture readout moved off the field:** a captured word is swept to the desk
  in the left margin, where its points and bonuses are read out. Spell effects
  and the capture burst stay on the field.
- **Level summary no longer hides the field:** the dim behind it is light, so
  the words still falling stay visible.
- **Mana pool grows with accuracy:** 8 charges, then 9/10/11/12 at 25/50/100/200
  clean captures. A missed word or wrong Enter drops it back to 8 and anything
  that no longer fits is lost. A corrected typo costs nothing (option C).
- **Fire** only burns words below the top fifth of the field, so freshly spawned
  words are not wasted.
- **Alter** now turns the field into 2–3 letter words.
- **Busy from level 1:** stage 1 opens at the rhythm of the later stages (a word
  about every 1.3 s, falling in ~15 s) with 2–4 letter words. Arrival stays
  roughly flat (1.2–1.4 s) across all stages; difficulty grows through word
  length and fall speed. Normal starts at 23 WPM, Hardcore at 35.

**Open:** whether Clean Streak should count words or letters, now that early
words are tiny (the milestones are unchanged for now).

### D-058 — Core gameplay integrity takes precedence over optional rewards
_2026-11-20 · Accepted (project owner)_

**Design invariant:** Typal must not change its established core gameplay merely to make a Rune, Triumph, grammar combination, medal, or other optional reward easier or more common to obtain. Rarity, including exceptionally rare rewards, is acceptable; reward frequency is not itself a reason to alter the word generator, typing feel, difficulty progression, targeting, or player agency.

- The default word generator remains the authority for normal play. Grammatical patterns may be **observed from actual captures** and rewarded, but must not bias spawning to manufacture those patterns.
- Elemental spells and other intentionally gameplay-changing mechanics are distinct: their effects must be intuitive, visible and consistent with their agreed design. This principle does not prohibit intentional core mechanics approved by the owner.
- Experimental implementations may remain in offline tests and documentation. They are **not** approved for live preview or production simply because a synthetic benchmark reports more rewards.
- Before implementing any recommendation that significantly changes agreed design, the assistant or contributor must identify the design conflict, expected player-facing impact, and alternatives, then obtain explicit owner approval. Default to preserving the existing behavior.
- Do not treat low Rune/Triumph acquisition rates as a defect by themselves. Evaluate fairness, clarity, and player experience separately from reward frequency.

**Application:** The grammar-biased Wordcraft generator and its preview opt-in are retired from active gameplay. Offline research and replay tests may remain for historical analysis; the existing capture-order PhraseTracker and optional awards remain.

### D-059 — Arcane Volley: immediate buildup, ignition, extended Surge, soft-cap mastery
_2026-11-20 · Accepted design direction; numeric balance and live implementation not approved_

Volley should reward a chain of timely, flawless captures with **immediate visible multiplier progression** (candidate ×1.2, ×1.4, ×1.6, ×1.8), then an **earned arcane eruption** (candidate near ×2), followed by a sustained, escalating Surge. Explore a long Surge arc through approximately ×5, then a **soft cap** where increments become +0.1 (×5.1, ×5.2, ×5.3…) and require progressively more exceptional sustained play. No arbitrary hard ceiling. This replaces the earlier *design target* of a fixed ×1.5/×2/×3 Volley ladder; it does not change the currently deployed prototype.

The emotional sequence—**build → anticipate → erupt → sustain → rare mastery**—is accepted. The exact ignition threshold, stage boundaries, timing, qualification, decay, progression costs and soft-cap position remain intentionally tunable through playtesting. Normal should be accessible; Hardcore should demand more, without changing the reward ceiling. Preserve clear word-length-aware capture rhythm, fair target availability, typing readability, the simple score formula, and D-058's ban on manipulating word generation to accommodate rewards.

**Implementation status:** documentation only. See `docs/arcane-volley-design-goal.md`. Prototype and owner review are required before activating a new Volley mechanic in preview; production stays unchanged.


### D-060 — Volley Flow Preservation and two-word activation (2026-11-20)
_2026-11-20 · Accepted design (project owner); dev implementation committed; deployment unverified_

**Design:** Flow Preservation is part of Arcane Volley itself, not a separate power, bonus or optional reward. A first flawless capture arms Volley; a second timely flawless capture activates the initial ×1.2 multiplier. No multiplier is earned from a single capture or from waiting. When there are no actionable words, Volley's capture clock pauses without altering spawn pacing, enemy movement, difficulty, or other gameplay clocks. Once an actionable target returns, restore the preserved window with a one-time, capped 0.4-second re-engagement grace. Mistakes and misses follow existing chain-break rules. Protect the one-word buildup as well as an active Volley. This is consistent with D-058 (do not manipulate word generation) and extends D-059 (Arcane Volley progression).

**Implementation:** Commit `01fce963` on `dev/apprenticeship-prototype-20261119` introduces a Volley-only virtual clock and empty-field grace in `src/core/GameEngine.ts`, using existing `src/gameplay/ArcaneVolley.ts`. Treat it as a prototype pending verification of actionable-target semantics, timing cap, transitions and regression tests; commit alone does not establish full specification compliance.

**Deployment:** Main's Pages workflow builds production from `main` and preview from `dev/apprenticeship-prototype-20261119` into `/spellbound/preview/`. Workflow refresh commit `63ca72c` was pushed to `main` to trigger rebuilding. Whether that run succeeded and what exact commit is live must be confirmed from GitHub Actions and the preview build stamp; do not infer deployed status from a push.

**Tracking convention:** Every future change should explicitly distinguish (1) design status (proposed/accepted/superseded), (2) implementation status (not started/in progress/committed/tested), and (3) deployment status (not deployed/preview verified/production verified), with branch and commit when known. Append superseding decisions instead of rewriting historical entries.


### D-061 — Level-cleared ledger reflects the active scoring model (2026-11-20)
_2026-11-20 · Owner-requested; implementation committed to dev preview; build/deployment verification pending_

The between-level results ledger must show scoring rules actually used for that level. For experimental Arcane scoring, display the formula `round(letters × 10 × Combo × Volley)`, peak/end precision Combo and peak/end Arcane Volley, words captured, accuracy, WPM, errors, misses, and capture timing. Explain two-word Volley ignition and Flow Preservation. Remove legacy `3 words in 2 seconds` Volley and Clean Streak scoring claims from the Arcane results panel. Preserve legacy results presentation when the legacy engine is in use. Runes and other systems still using historical peak Volley statistics are not redefined by this UI change; audit their criteria separately before purging underlying mechanics. Implementation: `src/ui/screens.ts`, `src/core/GameEngine.ts`, `src/gameplay/ScoringSystem.ts` (dev commit `699406f` and preceding commits). Production remains unchanged; verify the Pages workflow before marking deployed.


### D-062 — Scoring knowledge in menu Codex; preserve mystery during play (2026-11-20)
_2026-11-20 · Accepted design (project owner); dev UI committed; deployment verification pending_

Inspired by Balatro's strategic legibility without score prediction: players can inspect the accurate underlying scoring rules in the **main-menu Codex** and develop their own high-score strategies, but gameplay and the level-cleared ledger should not turn into a scoring tutorial or display projected future scores. Keep the ledger celebratory and performance-oriented (actual earned score, Combo/Volley peaks, accuracy and other run facts), remove the verbatim scoring formula and explanatory paragraphs from the between-level screen. The Codex may give exact calculation mechanics alongside evocative strategy descriptions; avoid implying that future outcomes are guaranteed. Replace legacy Combo/Clean Streak/Volley descriptions in the Codex for the current solo Arcane scoring model. No scoring mathematics are changed by this decision. Dev implementation: `src/ui/screens.ts`, `src/ui/codex.ts`.


### D-063 — Strategic predictability, mechanical transparency, emergent uncertainty (2026-11-20)
_2026-11-20 · Accepted design principle (project owner); documentation only_

**The outcome can be uncertain; the rules should not be.** A player who understands the mechanics must be able to formulate a sound scoring or combat strategy, execute it consistently, and expect the intended result whenever the necessary RNG conditions and player execution occur. Randomness may change opportunities, constraints, risk and timing, but must not secretly override a valid strategy or create unexplained exceptions. Mechanics, interactions, thresholds and scoring calculations must be deterministic and inspectable, with player-visible feedback sufficient to understand success or failure. The main-menu Codex may explicitly disclose the full score formula and relevant rules so players can calculate hypothetical outcomes and plan strategically.

**Preserve wonder in the moment:** Avoid in-run score projections, prescribed optimal strategies, constant formula explanations or other interfaces that turn play into bookkeeping. Surprise should arise from encounter composition, timing, combinations, presentation, sound, and player decisions—not hidden arithmetic or deceptive rules. A strategy is not guaranteed to succeed in every random run, but when its conditions are met it should behave predictably. Apply this principle to future mechanics, elemental interactions, Volley, Runes and Triumphs, and evaluate proposed RNG against it before implementation. This clarifies and extends D-058 and D-062; it does not itself authorize changes to gameplay code or production.


### D-064 — Lightweight level-clear performance snapshot (2026-11-20)
_2026-11-20 · Accepted owner direction; dev UI committed; deployment unverified_

The between-level screen should communicate overall performance at a glance and return the player to the action. Show cumulative stage score prominently and just four level indicators: level score, accuracy, WPM and peak Arcane Volley (legacy scoring may show best combo instead). Remove the dense stat grid, routine Rune award grid, scoring tutorial and journey strip from the between-level screen; preserve meaningful newly unlocked Triumph announcements, Hardcore ward carry information, held mana and next-level navigation. The end-of-stage screen is the preferred home for a more detailed performance review; expanding that screen requires separate implementation and accurate stage-level aggregates. This refines D-061/D-062 without changing scoring or Rune eligibility.


### D-065 — End-of-stage performance review prototype (2026-11-20)
_2026-11-20 · Owner authorized prototype; implementation committed to dev; build and preview verification pending_

Keep between-level results minimal (D-064), and offer a richer review at stage completion or run end. The run-over screen now displays final score and best-run status with stage-level accuracy, WPM, words captured/missed, typing errors, best precision chain, levels cleared, elapsed time and, when recorded under Arcane scoring, peak Arcane Volley multiplier. Add optional aggregate fields to CampaignRun totals and RunSummary so older saves remain readable; aggregate peak Volley from actual level stats and avoid invented metrics. No scoring mechanics, level pacing, or production gameplay changed. Future iteration may add stage score progression and more nuanced precision consistency, but requires genuine tracked data. Files: `src/modes/CampaignMode.ts`, `src/ui/screens.ts`.


### D-066 — Foundation-first risk retirement roadmap (2026-11-20)
_2026-11-20 · Owner-requested roadmap; proposed prioritization; implementation not started_

Before expanding systems, prioritize Arcane Volley timing correctness (including monotonic clock and bounded Flow Preservation grace), scoring/Codex/Rune consistency, deterministic regression coverage, campaign continuity, save/replay correctness, and preview/production isolation. Adopt small independently testable preview slices; implement accepted, sufficiently specified fixes without additional design meetings; escalate underspecified player-facing rules to the owner before implementation. Keep production unchanged until explicitly approved. See `docs/foundation-roadmap.md` for phases, acceptance gates, and severity classifications.


### D-067 — Monotonic Arcane Volley Flow Preservation prototype (2026-11-20)
_2026-11-20 · Implements accepted D-060/D-063; dev implementation committed; CI and preview playtest pending_

Fix the known virtual-clock rewind bug: never decrement `volleyFlowTick`. Freeze it while no actionable words exist, and grant at most 0.4 seconds of additional frozen Volley time on the first field refill after a successful capture. Consume this allowance once per capture so repeated empty/refill cycles cannot accumulate grace. A new capture resets the allowance; incorrect captures do not earn it. Ice pauses Volley time without changing spawn rules. This is a scoped correctness prototype; verify with CI and focused manual playtesting, especially empty-field Volley ignition and repeated empty/refill cycles. Engine commit `7680c9c`; no production gameplay change.


### D-068 — Restore live typewriter preview and ease Volley timing (2026-11-20)
_2026-11-20 · Owner-directed prototype; dev implementation committed; CI and deployment pending_

Restore a compact always-visible live transcription of the current console input on the physical typewriter. The desk scenery's higher render depth could cover the pre-existing HUD console. Show typed characters and a caret above the desk, with muted placeholder when empty and a gentle error tint for invalid prefixes; the authoritative input remains GameEngine state and no input controls change. Slightly widen the Arcane Volley timing allowance: Normal from 42 + 12 ticks/letter to 52 + 13, Hardcore from 28 + 9 to 34 + 10, preserving the two-capture ignition and Hardcore pressure. Test and tune on preview; do not change production gameplay. Files: `src/scenes/GameScene.ts`, `src/gameplay/ArcaneVolley.ts`, `src/gameplay/ArcaneVolley.test.ts`.


### D-069 — Physical sandbox spell contracts and Temporal Flow (2026-11-20)
_2026-11-20 · Owner-approved direction; Temporal Flow preview implemented; broader contracts provisional_

Treat Time and the physical identities of all eight spells as coherent sandbox properties. Separate player input, world motion, Volley opportunity, spell duration and spawning clocks. Preserve existing spell mechanics unless an interaction is intentionally prototyped. Implement the first testable interaction: while Slow is active, the monotonic Volley clock runs at 80% normal rate (a 25% longer real-time capture opportunity); Slow stacks do not compound the Volley benefit. Player typing remains fully responsive, and Slow does not award a multiplier directly. See `docs/sandbox-interactions.md` for the full spell-by-spell default interaction contracts, current implementations and explicitly unimplemented future possibilities. Engine implementation `3318003` on dev; preview CI and manual validation pending.


### D-070 — Deterministic Temporal Flow regression suite (2026-11-20)
_2026-11-20 · Dev implementation committed; CI and preview validation pending_

Isolate the Volley-only fractional clock in `src/gameplay/TemporalFlow.ts` and test Slow's 80% clock rate, pauses for Ice/empty field, fractional remainder across expiry, two-word Volley ignition and deterministic stepping. Keep world movement, player typing, spawning and spell durations unchanged. `GameEngine` now consumes the shared clock helper rather than maintaining a separate Slow remainder. Tests are in `src/gameplay/TemporalFlow.test.ts`; end-to-end engine overlap and manual preview playtesting remain necessary before calling this fully verified.


### D-071 — Spell action preserves Volley; separate level and stage best streaks (2026-11-20)
_2026-11-20 · Preview implementation; CI and manual testing pending_

Successful spell casts while an active Arcane Volley multiplier is above ×1 grant a bounded 1.5-second pause of the Volley opportunity clock. This is a deliberate tactical window to cast Slow or another spell and re-engage; it does not automatically add a capture or multiplier, and repeated casts while the pause is active do not bank additional time. Failed casts do not qualify. The Level Cleared screen displays only the highest number of consecutive successful Volley captures in that level; the stage-end screen displays the best such streak across the entire stage. Stage aggregation is max, not sum. Historical saved runs may lack this new statistic and display zero until played under the new build. Production unchanged pending approval.


### D-072 — Spell rhythm refresh and Hardcore typed-spell rewards (2026-11-20)
_2026-11-20 · User-approved prototype; CI and gameplay verification pending_

Replace the 1.5-second spell pause with an immediate Volley-window refresh when a charged spell is successfully cast during an active (greater than ×1) Volley. A spell does not add a Volley capture or raise its multiplier. Allow at most one refresh between successful word captures, preventing spell chains from sustaining Volley indefinitely. In Hardcore, a correctly typed and submitted spell name also advances the regular precision combo and earns length-based points using the existing precision-combo formula, without counting as a captured enemy, granting Volley multiplier, or advancing level quotas. Direct cast commands and corrected spell entries do not receive this typed-precision reward. Normal spells do not earn these points. Scope remains preview-only pending validation.


### D-073 — Pressure-Driven Spell Utility (2026-11-20)
_2026-11-20 · Core gameplay pillar approved in design discussion; no balance changes yet_

A spell's mechanical identity remains consistent across difficulties, but its strategic role emerges from battlefield pressure. At low pressure, players should find offensive opportunities to use spells to build Volley, score and mastery rather than hoard charges for defense. At medium pressure, using a spell for offense versus conserving it for survival should be a genuine, legible and consequential decision. At high pressure, the same spell should naturally become a survival resource because difficult typing and dangerous field states demand defense. Slow plus Volley is the reference interaction: temporal control creates offensive scoring opportunity in easy levels, a risk/reward dilemma in medium levels, and needed protection in hard levels. Extend the design lens to other spells wherever physically intuitive, without forcing artificial offense/defense modes or changing spell behavior by difficulty. Evaluate opportunities, charge scarcity, visible threat, recovery options, and offensive payoff. Protect player agency: expert players can still choose aggressive lines in difficult encounters. This is a design target, not proof of achieved balance; validate through player tests and deterministic simulations before adjusting numbers.


### D-076 — Spell scoring identity informs Rune and announcer themes (2026-11-20)
_2026-11-20 · Design direction accepted; individual Rune thresholds and mechanics not yet approved_

Each spell should have one primary natural offensive relationship to the scoring system, with defensive utility retained and no forced multi-system scoring bonuses. Slow's approved identity is Volley through its existing timing effect, without additional combo or points buffs. The scoring lever a player skillfully exploits through a spell should inspire the theme of associated Runes and announcer callouts. Award for demonstrated gameplay mastery rather than mere spell activation; example concept: a temporal-themed Rune for an exceptional Volley sustained during Slow. Rune names, eligibility thresholds, exclusivity and announcement priority remain proposals until reviewed spell by spell. Do not alter normal word generation, secretly award Volley captures, or invent unapproved score multipliers to trigger Runes. Keep Rune eligibility legible, deterministic, and consistent with D-058 and existing achievement rules.


### D-077 — Ice Frostbound Focus approved; Barrier score insurance candidate (2026-11-20)
_2026-11-20 · User-approved design; not yet implemented or deployed_

Ice retains its eight-second freeze of falling words and spawning while allowing typing. Unlike the previous implementation, Volley opportunity time continues during Ice, preserving Slow's primary Volley identity. During a single freeze, successive perfectly typed word captures award enhanced Precision Combo increments of +2, +4, +8, then +8 per additional perfect word (cap +8 per word), rather than the ordinary +1. A typing mistake breaks the Frostbound Focus sequence; earned Combo persists after Ice ends; the Focus sequence resets when Ice expires. A precision-themed Rune/announcer callout should recognize mastery, with exact thresholds pending review. Audit how corrected words, Ice recasts, and overlapping freezes interact before implementation; preserve deterministic scoring and explain that Combo represents a precision reward meter, not simply literal consecutive word count. Separately, Barrier's potential offensive scoring identity is *score preservation/insurance* (possibly protecting Combo or Clean Streak); this is a candidate only, with exact rules deferred until Barrier review. No other spell changes approved here.


### D-078 — Fire provisional risk-based base scoring and defensive alternatives (2026-11-20)
_2026-11-20 · Tentative design only; no gameplay change authorized_

Fire's provisional offensive scoring identity is danger-sensitive **base points**: words burned closer to the ward might yield a modestly higher base-point payout, with no Volley captures, Precision Combo, Clean Streak multiplication, or level progress. Exact curve, ceiling, and thresholds are not approved. Retain current full-board emergency incineration for now. The owner senses potential to improve Fire's defensive battlefield management but has not selected a change; avoid change for its own sake. Future candidate experiments: (1) Controlled Burn prioritizes dangerous words while leaving safe typing opportunities, at the cost of less reliable full-board protection; (2) Lingering Embers leaves a brief protective burn zone after clearing, subject to overlap with Barrier; (3) Combustion Chain spreads spatially among nearby words, requiring deterministic and legible targeting. Controlled Burn is the first candidate to test, not a decision. Continue spell-by-spell review without implementing Fire yet.


### D-079 — Fire future rework favors Combustion Chain exploration (2026-11-20)
_2026-11-20 · Deferred design exploration, not an implementation approval_

The owner identifies Fire's complete predictable full-screen reset as a potential limitation. Prioritize **Combustion Chain** for a future design exploration: fire spreads among nearby words and may clear a variable portion of the field based on spatial arrangement. The amount cleared, targeting/spread rules, predictability and reliability of its defensive emergency role remain undecided. The previously tentative danger-sensitive base-score concept remains open, not finalized. Do not change Fire yet; continue the spell-by-spell review with Shock.


### D-080 — Shock as a seeded chain-propagation scoring gamble (2026-11-20)
_2026-11-20 · User-approved direction, mechanics/odds and scoring formula pending; no implementation yet_

Shock should become the high-variance **cash-out gamble** for an existing hard-earned scoring position (Precision Combo and potentially Volley), unlike Slow's Volley opportunity-building or Ice's Combo-building. Preserve a guaranteed minimum defensive strike that claims a word and counts toward score/quota; uncertain further electrical propagation can produce exceptional upside. Favor physically intuitive chain likelihood influenced by word proximity/density, while preserving deterministic replay by using seeded RNG and visible, understandable targeting rules. Shock should not fabricate typed captures, increase Combo, or directly extend Volley. Review whether it may use existing Volley and Combo scoring together, bounded against runaway amplification; exact arc count, probabilities, payout curve, and maximum remain undecided. Avoid true unseeded randomness, hidden difficulty manipulation, and Rune triggers that depend on forced word generation. Potential Rune theme: Chain Reaction for a remarkable propagated cash-out. Do not implement before agreeing on baseline, odds, and scoring safeguards.


### D-081 — Wind full-Ward Final Wager and cosmetic gust (2026-11-20)
_2026-11-20 · Direction approved; once-per-level guard and numerical tuning proposed, not implemented_

Wind's offensive opportunity is available **only when cast at exactly 100% Ward stability**. Such a cast should voluntarily drop Ward to a critical near-death threshold in exchange for an extraordinary temporary scoring opportunity earned by subsequent successful typing, not an immediate payout. The sacrifice does not automatically restore at effect expiry. Normal and Hardcore may differ in strictness, with Hardcore requiring near-perfect or perfect execution; exact scoring formula, threshold, duration, and mistake rules require testing. Wind cast below full Ward retains its existing defensive heal and mistake-acceleration reset, without scoring bonus. Prevent recovery-to-100% plus repeated Wind casts from farming the offensive wager; a once-per-level offensive activation is a proposed simple guard, pending owner approval and review of level boundaries. Additional Wind charges should remain useful for recovery, without allowing repeated wagers in the same eligible scope. Casting Wind should create physically intuitive **cosmetic** gust reactions: scroll sway/tilt, environment and particles respond, but scroll gameplay positions, fall speeds, target/collision geometry, word readability, and input difficulty remain unchanged; support reduced motion. Existing workshop candle reaction should be respected. No gameplay code or balance values changed in this decision record.


### D-082 — Wind Ward scarring by Normal level / Hardcore stage (2026-11-20)
_2026-11-20 · Owner-approved design direction; code audit completed; implementation pending_

The Wind offensive Final Wager requires exactly full (100%) Ward stability. On activation, Ward is reduced to critical and its recoverable maximum is scarred below 100%, preventing repeated offensive Wind casts by healing back to full. In **Normal**, the scar and wager-used state expire at the next level boundary; in **Hardcore**, they expire only at the next stage boundary (a 20-level run). The scar's expiry restores maximum Ward *capacity*, not lost Ward stability. Additional Wind casts remain valuable defensively by healing up to the scarred cap and removing mistake-induced word acceleration, without retriggering Final Wager. Keep visual gust cosmetic and text/input stable as D-081. The exact critical post-cast Ward, scarred maximum, scoring formula/duration, and Normal/Hardcore failure rules remain for bounded preview prototyping and testing; no production changes.

**Audit note:** GameEngine/InstabilityManager use instability 0=fully stable, 100=collapsed, with critical instability at >=75. CampaignMode documents Normal resetting instability each level and Hardcore carrying it across levels with recovery at 5/10/15. `SpellRegistry` currently calls `restoreWard(50)` for Wind, but CampaignMode comments describe Hardcore Wind as halving instability; audit gameplay/UI/Codex against authoritative behaviour before shipping. Persist the scar state across Hardcore levels and saves, reset at stage start; clamp every healing path, including milestone recovery, to the scarred capacity. Preserve seeded replay, score integrity, and preview/production isolation. Implementation should start with isolated state-transition tests.


### D-083 — Progressive Wind scarring and spell-master apprenticeship (2026-11-20)
_2026-11-20 · Owner-directed design evolution; implementation and tuning pending_

**Wind supersedes the single-wager limitation in D-081/D-082 as a design direction.** Keep Wind a reusable defensive spell: subsequent charges may restore Ward up to its current scarred maximum and clear error-induced acceleration. Explore repeatable offensive All-In activation when Ward is at its **current recoverable maximum**, not necessarily the original 100%, with each offensive cast reducing both current stability to a dangerous threshold and the recoverable maximum further. The cumulative scar is the visible, physically motivated consequence of drawing extraordinary arcane power from the Ward; don't impose arbitrary once-per-level/stage use limits when natural capacity, charge supply and risk can constrain repeats. Normal scars tentatively clear at level boundaries; Hardcore scars tentatively persist through a stage, subject to progression/continuity testing. Avoid multiplicative stacking of concurrent Wind bonuses; repeated casts should replace/refresh, not compound. Preserve intuitive Wind interaction with other spells, including Harvest and Shock, under shared, deterministic scoring rules rather than special-case prohibitions. Exact wager eligibility floor, scar progression, scoring bonus and duration, cast behaviour during active wager, and failure rules remain for prototyping and playtesting. Cosmetic gust reactions must not meaningfully alter typing difficulty (D-081). No additional mana meter approved; assess existing clean-typing-based charge pool first.

**Campaign / meta-game vision:** Spellbound is an apprenticeship overseen by the **Grand Wizard**, who remains the overarching mentor, announcer and narrative presence. Each spell can have a distinctive **Master Wizard** specialist who guides a stage/training course centered on that spell's physical properties, defensive and offensive uses, opportunity costs, and expressive combinations. The stage is a learning journey, not merely a linear difficulty staircase: teach through approachable situations, mentor hints, discovery opportunities, then genuine mastery tests. Defensive/offensive teaching order may differ by spell. Preserve room for unprompted player discoveries and Rune announcements; do not force a single prescribed solution or make mentors explain every combination. The current 20-level stage structure is provisional scaffolding, not a permanent narrative constraint. Character designs, stage length/order, progression gates, dialog, and mastery tests are future design tasks; no campaign restructure or gameplay code change authorized by this record.


### D-084 — Wind/Harvest apprenticeship prototype: implementation choices (2026-11-20)
_2026-11-20 · Implemented on `dev/apprenticeship-prototype-20261119` for owner playtest. Every number is EXPERIMENTAL; nothing here is final balance._

Implements the D-083 direction and the 2026-11-20 Claude prototype handoff in the Arcane preview path only (legacy/duel scoring and replays unchanged). Reversible prototype choices, made without owner sign-off and open to change after playtesting:
- **One Wind decision** (`src/gameplay/WardScar.ts`): below the current scarred maximum, Wind heals *to* that maximum (not +50) and resets mistake speed-ups; healing ends an active All-In. At the maximum, Wind **always** wagers if viable (there is no separate defensive-only cast at full Ward; open question). If a wager would leave the maximum below 40%, Wind is a calm gust (speed reset only).
- **Wager:** Ward drops to 25%; maximum scarred −15, then −20, −25 … (so 100 → 85 → 65 → 40: three wagers per scope); All-In ×2 for 10 s on typed captures, Hardcore typed spells, Harvest and Shock. Windows replace, never stack (physically impossible to overlap under these numbers, and coded as replace). No per-level/stage wager limit (D-083 supersedes D-081/D-082).
- **Failure rules:** Normal — a Ward breach ends All-In; Hardcore — a breach, typo or wrong Enter ends it. The scar remains either way.
- **Scope:** Normal clears scars every level; Hardcore keeps maximum and wager count through the stage (run save fields `wardCap`, `wardWagers`, optional for old saves). All heals, including Hardcore milestone heals, are capped by the scarred maximum. Scars never restore lost stability.
- **Shared score rule:** `arcaneScore(base, Combo, Volley, All-In)`, rounded once. Harvest = whole-field original base × Combo × active Volley × All-In, consumes Volley, keeps Combo, adds no captures, counts all toward quota. Shock keeps its fixed 3 arcs (D-080 odds undecided) and pays base × Combo × All-In.
- **Ice (D-077):** Volley clock now runs during Ice (a paused Slow does not slow it). Frostbound Focus +2/+4/+8/+8 Combo per perfect capture in one freeze; typo or wrong Enter breaks the run (and, under current Arcane rules, the Combo too — see contradiction note); recasting while frozen keeps the run; it resets when the freeze ends.
- **Barrier insurance:** one layer absorbs all corrected typos in one entry, preserving Combo/Volley/pool; that capture is not perfect (no +Combo, no Focus). Wrong Enter is not covered.
- **Alter:** a shortened word pays its original base value; the 8 s easy-word window is kept.
- **Fire, Slow:** unchanged.
- **Apprenticeship slice:** four skippable, replayable Wind Master lessons with Grand Wizard framing (placeholder text, no canon) and a Spell Sandbox with a 40-charge stock. Neither records stats, Runes, Triumphs or Campaign progress.

Details, audit and tuning table: `docs/wind-apprenticeship-prototype-2026-11-20.md`.


### D-085 — Typel integrated prototype: new front end, nine apprenticeships, provisional Shock/Fire chains, Runes (2026-11-20)
_2026-11-20 · Owner-directed (structure decided in chat); implementation built on dev; content and numbers are prototype choices_

**Owner decisions recorded (2026-11-20 chat):** the apprenticeship replaces the 5 × 20 campaign as the main mode. Nine apprenticeships: one per spell in a fixed order (Slow, Fire, Ice, Barrier, Shock, Alter, Wind, Harvest), spells cumulative, then a ninth against the Grand Wizard using every spell. Each apprenticeship extracts the old stage difficulty scaling (not 20 literal levels), ends in a spell boss, and only then offers Endless. Difficulty rises across apprenticeships along the old stage 1→5 curve. Normal teaches; Hardcore is the same content expecting mastery and will eventually unlock after Normal (unlocked now for testing). The Sandbox replaces Endless Practice in the menu. Add Typing Trials (raw-speed passages), a Codex with Runes and Triumphs, and the foundation for spell "rune sequences". Prototype Shock's seeded chain and Fire's Combustion Chain. Rebuild audio from scratch with the same character (warm wood/brass keys, sense of wonder). Do not reuse old visual or sound assets. Working title **Typel**. End state is a definitive typing game (possibly Steam), not a browser mini-game.

**Prototype choices (reversible, not owner-approved):** procedural Canvas-2D painting at 1920×1080 (not pixel art); workstation layout (window battlefield, centre typewriter, left score/Combo, right Volley tube and Ward flask, right spell shelf, left mentor letter); 12 levels + boss per apprenticeship; Shock and Fire tuning; 25-Rune catalogue and point values; 8 Triumphs; Hardcore recovery after levels 4 and 8; placeholder Masters and lines; legacy end-of-level bonuses disabled under Arcane scoring. Details: `docs/typel-prototype-2026-11-20.md`. Production `main` unchanged.


### D-086 — Typel direction after the first prototype playtest: Peggle-bright identity, owner layout, Arcane Rush, catch loop, spell fixes (2026-11-21)
_2026-11-21 · Owner decisions from playtest feedback; implementation on dev; values marked provisional_

**Owner decisions:**
- **Identity:** Typel is "Peggle for typing, with Bejeweled Blitz excitement and Balatro score chasing": loud, saturated, timeless, magical. The dark and gritty direction is retired. Animations are encouraged wherever they help the feel and clarity, grounded by sound.
- **Steam:** the end state is likely a Steam game, so final sound design must be full-scale.
- **Title:** the title shows the pronunciation "Tie-pull".
- **Rename:** the flow state "Arcane Volley" becomes **Arcane Rush**. It should feel like the most powerful part of the game, offensively and as a defensive layer.
- **Layout zones:** field; Ward floor beneath it; spell rack on the right; wizard and reactive typewriter bottom-left; Combo and Rush meters with an arcade points counter top-left. Claimed spells knock into the rack.
- **Scroll font:** blockier and slightly handwritten, clear and bold.
- **Backspace:** fix the stale highlight and make deleting uniquely satisfying.
- **Catch loop:** a mistype makes the aimed word plunge at varying urgencies, as a recovery opportunity.
- **Shock:** starts from the bottom, always takes the 3 words nearest the Ward, then chains normally.
- **Alter:** turns all words into 2–3 letters.
- **Ice:** melts shortly after the board is cleared.
- **Music:** orchestral, whimsical, quirky and satirical.
- **Documentation:** every decision is documented.

**Prototype choices (reversible):**
- **Fonts:** Kalam Bold (scrolls), Lilita One (arcade), Cinzel Decorative (titles).
- **Plunge:** tiers ×2.2 / ×3.2 / ×4.5 at 50/35/15% odds, escalating on repeat; Runes Saving Grace (+75) and Daring Rescue (+200).
- **Ice melt:** 2 s.
- **Music:** a synthesized orchestra (menu waltz, F-major scherzo, D-minor galop).
- **Visuals:** wizard character design, palette and every effect.

Full record, open items O-1–O-5 and the playtest table: `docs/typel-direction-2026-11-21.md`. Production `main` unchanged.


### D-087 — Grounded, mature visual direction; over-the-shoulder wizard (2026-11-21)
_2026-11-21 · Owner decision (chat); implemented on dev as a prototype pass; visuals only_

**Owner decisions:** the D-086 gameplay and feel are "exactly what I have been envisioning" and are kept. Only the visual design changes: the D-086 look is **too childish**. Typel is a **mature** game that will be **satirical and may involve adult humour**; the vibe shifts to **grounded fantasy**, not a "childish funland". The wizard sits **looking down into the Ward with the player**: the player sees the **wizard's back from a 3/4 view**, and the **typewriter likewise from behind him**, like a person photographed over the shoulder at a desk (owner reference image, 2026-11-21).

**Supersedes:** D-086's bright cartoon palette, the front-facing cartoon wizard (starry hat, big eyes) and the chunky arcade font. Keeps: D-086 layout zones, Arcane Rush, the catch loop, all effects and audio, and "Peggle/Bejeweled/Balatro" energy *in the moment-to-moment feedback*.

**Prototype choices (reversible):** dusk sky with a real moon, layered mountains, a spired city and a faint aurora; leather-bound library; carved walnut field frame with brass; aged, stained parchment scrolls with rough wax seals; deeper jewel-tone spell colours; Cinzel for numbers, buttons and callouts; menus in parchment and walnut. The wizard is an old scholar in a battered felt hat with a grey mane, beard edge and pipe, seen over his left shoulder; he reacts by body language and pipe smoke, and occasionally grumbles (*tsk, blast, #@%!*) as a first hint of the satirical tone. Typewriter: black enamel with brass, black glass keys in perspective, the paper facing the player. Character art, humour writing and final rendering remain open.


### D-088 — The typewriter is the centre and the Ward; hidden sequence score (2026-11-21)
_2026-11-21 · Owner decision (chat, with annotated screenshot); implemented on dev as a prototype pass_

**Owner decisions:**
- **Typed-word confirmation** was the biggest thing missing: the word being typed must be **enlarged and central**. The typewriter returns to the centre, as in the earlier look.
- **Layout (annotated screenshot):** the **centre of the typewriter** sits at the bottom middle under the battlefield. Letters are **stamped into the paper** in a band along the bottom of the field. The **left column becomes a continuation of the typewriter**: gauges and meters showing arcane power building up, still showing score information.
- **Cohesion:** everything should feel like one **big metal arcane analog clacking typewriter**, and the scene like a **world we're in**, not an arcade screen. The player is a wizard in a magical world, harnessing a magical typewriter to ward off the darkness while training under the Masters. The prototype art style is acceptable.
- **Sequence score is hidden in the definitive modes:** keep showing each capture's **base, Combo multiplier and Rush multiplier**, but never the exact points a capture or chain earned. A practice mode may show them for players who want to understand the maths.

**Prototype choices:**
- **The machine is the Ward.** The field now ends at the top edge of the paper (y 790): scrolls breach by reaching the typewriter, and the Ward's health, scar and Barrier layers glow along that edge.
- **Stamping:** letters land at a fixed strike point marked by a brass pointer. The carriage slides left as you type, so the newest letter is always large (66 px) and central. Each keystroke swings a typebar, punches the letter in and sends ink specks; wrong letters stamp red.
- **The left column is the engine:** score drum, brass BASE / ×COMBO / ×RUSH plates (no POINTS), taller Combo and Rush tubes, a level plate, and a gear housing whose gears turn faster as Rush and Combo build, piped into the typewriter.
- **The wizard** sits over his shoulder at the typewriter's lower left.
- **The desk:** the area under the field is his walnut desk. Its corner carries the Ward reading and the Master's notes.
- **Less arcade:**
  - confetti becomes embers and sparks;
  - Rune notices become sealed parchment slips that show the Rune's rule instead of its points;
  - Harvest callouts drop the points.
- **The Sandbox counts as the practice view** and shows exact points. The Codex explains the rule.


### D-089 — Rune tray, medal identities, Flawless and Participation Runes; hands replace the wizard; block-letter scrolls; spell shimmer (2026-11-21)
_2026-11-21 · Owner decisions (chat); implemented on dev as a prototype pass_

**Owner decisions (this chat):**
- Add a **Rune tray on the left of the screen** where Runes/medals are awarded, giving the score feats happening during play **unique visual identities**.
- **Remove the wizard character for now**; show a **pair of wizard hands at the keyboard** instead.
- Scroll words must be **easier to read**: force **BLOCK capitals** that keep a **handwritten** look.
- **Spell scrolls shimmer** to show their magic and spell type.
- **Bug (owner report):** the old wizard's hand rose a little further into the field with every spell cast. Cause: each raise animation returned to wherever the hand was mid-animation. Fixed in the new hands, where every move ends at a fixed home position (verified: back at home after repeated casts).

**Built on earlier confirmed Rune decisions** (`docs/research/runes-triumphs-design.md`, 2026-11-19, branch `docs/cleanup-current-gameplay-20261119`):
- a fixed, analog **rolling carousel** built into the typewriter (Halo-style medal feed, mechanical slot shifts, no gambling);
- awards **never pause play, steal focus or obscure words**, and multiple awards **queue**;
- **Flawless** (level) and **Flawless Perfection** (stage), meaning zero typing mistakes, zero missed scrolls and zero damage;
- **Participation Runes**: comedic fumbles, **zero points**, tiered by the streak ruined, topped by **Generational Fumble**;
- the **Grand Wizard as a Rune-only announcer** who occasionally says "HA! FAIL!" on a major fumble.

**Prototype choices (reversible):**
- **Tray:** a brass housing in the machine column between the meter tubes and the level plate.
  - Three medal slots; each new medal flips into the right slot while older ones roll left and drop out.
  - A parchment ribbon shows the Rune's name and family.
  - Awards queue about half a second apart.
- **Medal identity:**
  - shape by category: typing = milled coin, wordplay = lozenge, spellcraft = heater shield, participation = cracked wooden token;
  - metal by tier: bronze, silver, gold, with ribbon tails at tier 3;
  - enamel by family (spell colour for spellcraft), a unique emblem per Rune, and tier pips.
  - The Codex shows the same medals, greyed out until earned.
- **Flawless:** a level with no typo, no wrong Enter and no scroll reaching the Ward (a Barrier-blocked scroll counts as reaching it). 300 points.
- **Flawless Perfection:** catalogued, but not yet awarded by the apprenticeship flow.
- **Participation tiers:** Butterfingers (10+ streak ruined), Spectacular Fumble (25+), Generational Fumble (50+). All 0 points.
- **Grand Wizard remarks** are text-only placeholders on Rune awards (no voice exists yet):
  - "HA! FAIL!" 40% of the time on Generational Fumble;
  - occasional dry lines on tier-2/3 Runes and fumbles.
- **The in-field Rune notice is removed:** the tray is the only display.
- **Hands:** weathered, ringed hands in burgundy sleeves rest on the keys. They tap, flinch, grip, jump, fist-pump, raise to cast, glow during Rush and tremble at low Ward.
- **Scroll lettering:** words render in capitals with the bold handwritten font, slightly letter-spaced; the paper stamps capitals too. Matching stays case-insensitive.
- **Spell shimmer:** spell scrolls get a breathing aura in their spell colour, a sweeping sheen and twinkling motes.

**Still open:**
- Rune announcer voice and its queue rules;
- spell-window progress pips;
- awarding Flawless Perfection in the apprenticeship;
- anti-farming details;
- the final medal art.


### D-090 — Flawless Perfection awarded; Grand Wizard placeholder voice; recording script (2026-11-21)
_2026-11-21 · Owner decisions (chat); implemented on dev_

**Owner decisions:**
- Award **Flawless Perfection** for a whole apprenticeship played flawlessly.
- Flesh out the Grand Wizard announcer: implement a **simple Grand Wizard voice for now**.
- **Generate a list of phrases the owner can record**, to add his own personality.

**Prototype choices (reversible):**
- **Flawless Perfection rule:** the apprenticeship must start at level 1 (not from the testing level picker), never fall (no lost level and retry), and every level must be Flawless, boss included. It's shown on the apprenticeship's victory panel with its medal, recorded in the Rune collection and announced. 0 points, as catalogued.
- **The voice is a synthesized "babble", not text-to-speech.** D-052 rejected robotic browser speech, so the placeholder is a gravelly old voice muttering vowel-formant syllables that follow the line's rhythm and punctuation (statements fall, questions rise, exclamations bark). The real words show on the Rune tray ribbon. It plays on the Announcer channel, now labelled "Grand Wizard voice".
- **Queue rules:**
  - he speaks only when a Rune is awarded;
  - one utterance at a time (a callout plus an optional remark), with a 2.5 s cooldown;
  - priority runs tier 1 to 3, and Generational Fumble and Flawless are 4;
  - a waiting line is replaced by a more important one, and less important lines are dropped (the tray still shows every Rune).
- **What he says:**
  - callouts for every tier-2/3 Rune and every fumble, and about half the tier-1 Runes;
  - praise after tier-2/3 Runes about 30% of the time, with more admiring lines unlocking as the player's Rune collection grows ("teasing at first, gradually impressed");
  - mockery after fumbles about 50% of the time;
  - "HA! FAIL!" on 40% of Generational Fumbles.
- **Recordings plug in later:** list a line's ID in `src/data/voice-manifest.json` and put the file at `public/assets/voice/<id>.mp3`, and that line plays the recording instead of the babble.
- **Script:** `docs/grand-wizard-voice-script.md` is generated from `src/typel/voiceLines.ts`. It has 65 placeholder lines with IDs and direction: callouts, praise, mockery, specials, and optional menu lines (the menu lines aren't voiced in play, per the Rune-only rule).


### D-092 — Relaxed Renaissance score that hurries only under danger; the catch loop plunges on submission, gentler odds (2026-11-21)
_2026-11-21 · Owner decisions (chat); implemented on dev. Numbered D-092 because two other sessions already used D-091 (key art; the Ward hub)._

**Owner decisions:**
- **Music, replaced entirely.** The old score was a little too fast and stressful. While a level is starting and going well, it should be a slightly more relaxed fantasy Renaissance world. When the situation demands it, the tempo rises and the music turns fast and stressful. It should match the magical, echoey sound of the typing. The sound effects stay as they are.
- **Catch loop:** plunges lean towards the slower tier: varied, but not annoying. Mostly fair, occasionally a challenge, and now and then one catches the player off guard.
- **The catch triggers only on a submission attempt,** never on a mistyped character.
- **Bug:** a mistype could send several words that share opening letters plunging at once. Fixed.

**Prototype choices (reversible):**
- **Score (all original, synthesized stand-ins):**
  - Gameplay is a lilting 6/8 dance in D Dorian, 16 bars: lute arpeggios, a recorder melody, a soft viol consort and a bass viol.
  - The menu is a slow 3/4 air in G Mixolydian.
  - The boss uses the dance in a darker key (B♭, phrygian-leaning chords) with a higher floor of stress.
- **Echo:** the music has its own tempo-synced stereo ping-pong echo (a dotted eighth, each repeat a little darker) and a 4.2 s stone hall. Effects keep the study room.
- **Stress comes from danger, not progress.** It's set from:
  - how close the lowest word is to the Ward;
  - how crowded the field is;
  - Ward damage.

  Stress rises within about a second and a half and relaxes over about six. Level progress no longer speeds the music up (the old score sped up as you advanced).
- **How the music escalates with stress:**

  | Situation | Tempo (dotted-quarter beats per minute) | What changes |
  |---|---|---|
  | Calm | ~50 | — |
  | Stress 0.22+ | rising | Hand drum enters |
  | Stress 0.5+ | rising | Tambourine; the bass drives the off-beats; a nasal crumhorn doubles the tune |
  | Stress 0.68+ | rising | Lute picks sixteenths |
  | Ward below 40% | rising | Trembling viols |
  | Ward below 40% | rising | Dorian darkens to B♭ |
  | Full stress | ~90 | — |
  | Boss | 56–94 | — |
  | Menu | ~62 (3/4) | — |

- **Arcane Rush** adds a shimmering harp climbing through the chord, a high glockenspiel and more echo; the tempo rises only slightly (+3). Rush feels magical, not stressful.
- **Catch loop (Typel scoring only; legacy and duels unchanged):**
  - A wrong letter still costs Perfect, Combo and so on, but no longer plunges anything.
  - A wrong submission plunges exactly one word: the word the entry most resembles, or the aimed word if the entry is too garbled to guess.
  - A further wrong submission escalates that word one tier.
  - A wrong letter fixed with Backspace never plunges.
  - The odds change from 50/35/15 to **72/22/6** (brisk ×2.2, urgent ×3.2, desperate ×4.5; the speeds are unchanged).
  - The help text is updated.
- **Tests:**
  - a wrong letter doesn't plunge, but the submission does;
  - one submission plunges exactly one word among five words starting with "l";
  - the odds lean gentle.

**Resolved (owner, 2026-11-21): remove the clockwork sound.** When the unpushed D-091 key-art patch (`dev/typel-keyart-20261121`) lands, drop its clockwork music layer (it was scheduled by the old scherzo and sped up with Rush and Combo). Its other new sound effects stay. The Slow spell's ticking is a sound effect, not this layer, and is kept.


### D-093 — The owner's key-art painting is Typel's visual source of truth; the game is rebuilt on it (2026-11-21)
_2026-11-21 · Owner decisions (chat); implemented on dev · details in `docs/typel-keyart-reconstruction-2026-11-21.md`_

**Owner decisions:**
- The supplied painterly key art is the **approved primary visual reference** ("literally a picture of what I want to play"). It replaces the open-ended art exploration and the D-087 to D-089 look. The style and composition are approved, not every prop or label; inferences are allowed.
- Rebuild the presentation around it while preserving gameplay, sound and progression. Cut up the painting now and list assets for better art later.
- Keep the name **Arcane Rush** (D-086); the painting's ×RUSH is that system, not a new mechanic.
- Shelve the unpushed **D-091** key-art patch: its code-drawn look is replaced, and its sound effects wait for a separate audio proposal (the clockwork layer stays removed).

**Prototype choices (reversible):**
- The painting is sliced into layers from the 5376×3024 original by `tools/keyart/`. Every game-state element is live: score drums, plates, tubes, level plate, medal tray, paper and typebar, keys, hands, the 8-scroll shelf, the Ward Strength gauge, the Master's note, the Grand Wizard, and the rune arch as the Ward.
- The field is the sky between the score engine and the shelf, and **the paper's top edge is the Ward line**.
- The gauge reads 100% on the left, with the red zone as weakness. The scar is a dead arc behind a stop pin.
- **Supersedes:** D-087's wizard and palette, D-088's left column and desk-note layout (its rules, such as hidden exact points and the strike-point paper, carry over), and D-089's medal shapes and the code-drawn hands and scrolls.
- **Placeholder or inferred:** the filled-in patches, the fixed poses of the wizard and hands, the particle spell effects, and Barrier's rebuilt shelf scroll. The asset list for replacement art is in the details doc.


### D-094 — Human-in-the-loop asset production replaces the D-093 cut-up layers piece by piece (2026-11-21)
_2026-11-21 · Owner decisions (workflow brief in chat); system set up on dev; no game code changed. Builds on D-093._

**Owner decisions:**
- The owner's concept/key-art painting (D-093) stays the **approved primary visual reference**. Its original is kept byte-identical as `assets-src/reference/REF-001_typel-concept-primary_v1.png`.
- **Roles:** the owner is creative director and final approver and generates art (Google Flow) and audio; Claude specifies each asset with a complete prompt, processes, integrates, tests and keeps the records. Claude doesn't substitute code-drawn approximations where an illustrated asset should be requested.
- The game is built from **independent functional components**; changing text and numbers stay live. Gameplay, audio, saves and progression are preserved; the renderer keeps reading engine state. An upload is not an approval. Third-party audio needs confirmed commercial rights.

**Prototype choices (reversible):**
- Records in `docs/assets/`; tools in `tools/assets/`.
- **IDs and lifecycle:** asset IDs by family; lifecycle PLANNED → REQUESTED → GENERATED → UNDER REVIEW → APPROVED → INTEGRATED → VERIFIED (+ REJECTED / NEEDS REVISION).
- **Clean plates come from edits, not redraws.** Because the D-093 game is laid out exactly as the painting (keyart.json is the painting's 1920×1080 space), clean plates are made by asking Flow to *edit* the painting (remove only the live content in one region). The edit is aligned back to the painting, and only that region is composited in. The D-093 slicing then runs on the clean plate.
- New isolated objects are generated on flat magenta and keyed. Originals stay untouched in `assets-src/`; replacement layers keep the D-093 file names, sizes and positions.
- **Batch 01 requested:** four region edits (sky, score engine, typewriter and desk, shelf) and the plain scroll kit.
### D-095 — Larger scrolls; calmer spell scrolls that still show their spell (2026-11-21)
_2026-11-21 · Owner decisions (chat); implemented on dev. Numbered D-095 because another session used D-094 for the asset production system._

**Owner decisions:**
- Scrolls about **15% larger** for readability.
- Spell scrolls on the field must be **less visually distracting**, but still **visually represent their spell**.

**Prototype choices (reversible):**
- **Size:** the scroll art scale goes from 0.86 to 0.99 and the word font from 25 px to 29 px.
- **Removed:** the pulsing aura, sweeping sheen and twinkling motes (D-089's shimmer, superseded).
- **Spell scrolls now have:**
  - parchment washed lightly in the spell's colour (Ice keeps its frosted look);
  - a steady, soft glow in that colour;
  - a **wax seal** in the spell's colour bearing its glyph;
  - for Fire only, a small, slowly breathing painted flame on the rolled end.
- **Unchanged:** plain scrolls, targeting and plunge visuals.


### D-096 — HUD revision: larger field, title above the shelf with a stage banner, Rune conveyor, Ward orb, spell keys, shelf ribbons (2026-11-21)
_2026-11-21 · Owner decisions (chat, on reviewing batch 01); art requested as batch 01b; not yet built_

**Owner decisions:**
- **Field 10 % larger.**
- **Title:** remove the TYPEL title from the top of the screen and put it above the spell shelf. Under it, a small banner shows the stage (e.g. "Flame · Level 2") and whether the session is Normal or Hardcore.
- **Score machine:** the medal tray moves up into the machine, where the level plate was, and becomes an arcane display for a **Rune conveyor**.
- **Typewriter and desk:**
  - a large smoking wizard's pipe on the desk;
  - the Ward Strength meter is integrated into the typewriter as an **arcane orb** that starts full and empties as the Ward is damaged;
  - **8 spell keys** in the number-row position, with indicators for casting, and a clear sign that they don't work in Hardcore (D-049: Hardcore casts by typing spell names).
- **Shelf:** a **ribbon in each spell's colour** on its shelf, so an empty slot still shows its spell; visible only once that spell is unlocked.

**Prototype choices (reversible):**
- **Field:** x 548–1582, y 0–655 (was 610–1550, y 60–655): 10 % wider and 10 % taller. The Ward line (paper top) is unchanged.
- **Banner text:** `<trial short name> · Level N` (e.g. FLAME · LEVEL 2; boss name on boss levels). A blue quill seal means Normal, a red skull seal means Hardcore.
- **Ward orb:** liquid level = Ward stability; the scarred maximum shows as a dark, cracked cap at the top of the orb. The rune arch keeps showing the Ward (D-093). The desk gauge is removed and the pipe takes its place.
- **Spell keys:**
  - Each key carries a spell-coloured gem: lit when that spell has charges, flashing on a cast, dim when empty.
  - Number labels show in Normal.
  - In Hardcore an iron locking bar with a padlock lies across the row, and the gems are dark.
- **Ribbons:** show when the spell is learned in the current mode, whether or not it has charges.
- **Art (batch 01b):** four region edits of the batch-01 clean plate (title off the arch; shorter shelf with title and blank banner; conveyor display; spell keys, orb and pipe) and three sprite sheets (ribbons, gems, lock bar + seals + orb liquid). All text stays live.


### D-097 — Shared exponential-feeling difficulty loop across all apprenticeships (2026-11-21)
_2026-11-21 · **Owner-approved core gameplay direction; numeric director is not yet implemented**_

Every apprenticeship uses the same core difficulty language: **word length AND word fall speed from the first lesson**, including short/slow, long/slow, short/fast and long/fast combinations. The baseline **floor rises gradually across apprenticeships** while the internal loop has **nonlinear, exponential-feeling pressure escalation**, peaks and relief. Difficulty is the *experienced interaction* of word length, fall speed and their changing distribution, not a predetermined stage-specific word-length bracket or simple linear WPM ramp. Spawn density, surges and complexity remain secondary levers. Preserve readability, skill-based fairness, recovery opportunities, seeded deterministic replay, spell interactions and the existing gameplay/audio/visual decisions. Exponential feeling does not mean uncapped exponential physical speeds. **Exact curve, probabilities, caps, length ranges, timing and optional adaptive behavior remain exploratory.** Existing `src/difficulty/Stages.ts` is historical implementation and must not be described as satisfying this direction. Audit current apprenticeship entrypoints first, implement a pure deterministic director behind a dev flag, simulate and test, then integrate into isolated preview for owner playtest. No production edits. Full specification: `docs/apprenticeship-difficulty-director-2026-11-21.md`.


### D-098 — The Rune conveyor becomes a Rune display that absorbs and shows recent Runes, Halo-medal style (2026-11-21)
_2026-11-21 · Owner decision (chat); refines D-096; art requested (PLT-007 v2); not yet built. Numbered D-098 because D-097 is taken._

**Owner decision:** the "Rune conveyor" is not a conveyor belt. It is a **large display area** in the score machine. Runes earned in play are **absorbed** into it and shown there as a nod to the Runes recently gained. The model is **Halo medals**, strictly for how they work and are displayed, not their values or triggers.

**Prototype choices (reversible):**
- **Where:** the whole front of the score machine below the two tubes, plus the old desk tray area, becomes one large dark scrying pane in a brass frame. An intake lens sits at the top and a blank name strip at the bottom.
- **How a Rune arrives:**
  1. A glowing sigil flies from where the Rune was earned into the intake lens.
  2. The pane flares.
  3. The Rune's medal pops in large at the centre, with its name on the strip.
  4. After about 2.5 s it shrinks into a row of recent Runes along the bottom of the pane.
- **The recent row:**
  - It holds the last 4 Runes. The newest enters on the left, pushes the others right, and the oldest fades out.
  - After a quiet spell the row dims but stays visible.
- **Queueing and play:** awards in quick succession queue about 0.5 s apart (D-089), and each still gets its moment. Nothing pauses play, takes focus or covers words (D-089). The Grand Wizard's remarks (D-090) are unchanged.
- **Art:** the medals are the D-093 cut-outs until MED-001.
- **Supersedes:** D-096's conveyor wording and D-089's three-slot tray roll.

### D-099 — The game is renamed TypeL everywhere (2026-11-22)

**Owner decision:** the game, the repository and every in-code name become **TypeL**, replacing Spellbound, Wizzy Type, Typal and Typel.

- **Repository:** `robbynpicard-gif/spellbound` → `robbynpicard-gif/TypeL`. Live site: https://robbynpicard-gif.github.io/TypeL/ (preview at `/TypeL/preview/`).
- **Code and docs:** titles, package name, class names (`TypeLApp`, `TypeLPlayScene`…), debug globals (`typelGame`, `typelApp`, `typelEngine`), CI artifact names and file names now say TypeL / `typel`. This log and development-log.md keep their historical wording.
- **Saves:** storage keys move to `typel.*` (`typel.save`, `typel.preview.*`). `src/storage/legacyKeys.ts` copies any `spellbound.*` / `wizzytype.*` key to its `typel.*` name on start-up without overwriting, and leaves the old keys in place, so no progress is lost.
- **Unchanged:** the falling word "spellbound" stays in words.json.

### D-100 — Difficulty Director prototype implemented for D-097, behind a dev flag (2026-11-22)
_2026-11-22 · Numbered D-100 because another session used D-099 for the TypeL rename · Prototype choices (reversible) implementing the owner's D-097 direction; numeric tuning NOT approved · details in `docs/apprenticeship-difficulty-director-2026-11-22-implementation.md`, results in `docs/difficulty-director-simulation-2026-11-22.md`_

**What was built:**
- `src/difficulty/DifficultyDirector.ts`: a pure, deterministic director with:
  - a slowly rising journey floor (smoothstep over all 117 apprenticeship levels);
  - a convex in-encounter pressure arc (`(e^{kp}−1)/(e^k−1)`) with two relief windows, and saturating Endless laps;
  - joint 3×3 length-band × speed-band sampling, where all four quadrants are possible from lesson 1;
  - a hard speed cap, a short+slow minimum share, a limit on stacked long+fast words, and a per-word fairness floor;
  - spawn pace and density as secondary levers.
- **Engine:** an optional `config.director` seam with its own RNG stream.

**Unchanged:** spells, scoring, Rush, the catch loop, audio, visuals, the old campaign, duels and production. Classic configs and replays are untouched.

**The dev flag:**
- "Difficulty (dev)" on the Apprenticeship and Sandbox screens, **defaulting to Director on the preview**; Classic stays one click away.
- Records are kept per system.
- The Codex and the Endless text describe the active system.

**Not done, per D-097:** no player-skill adaptation, and no hidden assistance.

**Open for the owner:** ramp intensity, breather cadence, how the late floor rises, lesson-1 long+fast tolerance, and boss and Endless shapes.

**Superseded on the preview (owner, 2026-11-22):** this prototype was replaced on `dev/apprenticeship-prototype-20261119` by the independently built director from `dev/difficulty-director-20261122`, reconciled with the D-098 length-window refinement below. Its code remains in history (`cfc8b0e`, `4cfc06f`). Current implementation: `docs/difficulty-director-implementation-2026-11-22.md`. The new director is behind a dev flag that is **off by default** (Options → Experimental Difficulty Director, or `?director=1`).


### D-101 — Apprenticeship-specific dominant word-length windows and rare outliers (2026-11-22)

_Renumbered 2026-11-22: first recorded as a second "D-098", which already identifies the Rune display decision (2026-11-21). Both decisions stand unchanged; only this identifier moved. References to "D-098" about word-length windows mean D-101._
**Owner-approved refinement to D-097.** Preserve the recognizable original progression feel: each apprenticeship has a **dominant soft word-length range**, with rare words outside it. At **Slow level 1**, the illustrative normal range is **3–6 letters**; seven-letter words should be extremely uncommon, particularly at the start. By **Harvest**, **6+ letters** should dominate and shorter words appear only rarely as relief. Intermediate apprenticeship ranges transition naturally. This **does not restore hard stage length gates**: the Difficulty Director uses weighted distributions with low-probability tails, escalating pressure and fall-speed variation. All four length/speed situations may occur, but not with equal frequency; early long-fast combinations must be rare. Exact percentages, intermediate windows and upper caps are exploratory, not decided. See `docs/apprenticeship-difficulty-director-2026-11-21.md` D-098 addendum.


### D-102 — Continuous apprenticeship, persistent scoring and the living Difficulty Director (2026-11-22)
**Owner-approved direction** (handoff "Continuous Apprenticeship, Living Difficulty & Persistent Scoring"). Implemented on the development preview; numeric tuning is experimental.

- Each apprenticeship is **one continuous run**: Phase I **Learn** (≈30 % of the non-boss progression), Phase II **Master** (≈70 %), Phase III the **Boss Examination**. The old 12 levels are internal checkpoints with no screens, buttons or resets.
- **Score, Combo and Arcane Rush persist** through checkpoints, phases, the boss and Endless. Nothing is granted or ended at a boundary, and scoring formulas are unchanged.
- **Established per-level rules map to checkpoints:**
  - Normal's Ward is restored;
  - Hardcore's Ward carries, with its recoveries;
  - Barrier layers end;
  - Flawless is judged per checkpoint.
- **Living Director:**
  - one baseline across the run;
  - seeded short pressure events (~8–15 s) and major surges (~25–40 s);
  - recoveries about half as deep and 40 % shorter, which keep words coming;
  - spawn-timing variation;
  - a boss climax, with the last recovery done by 85 % and the maximum at the final second;
  - no adaptation to the player.
- **Endless has no permanent ceiling.** An unbounded Endless level drives bounded levers, so every typist eventually falls. The physical plateau (field cap, spawn floor, speed bound) is documented as an owner decision.
- **Checkpoint save/resume** uses deterministic replay. Records are versioned (`:run-1`); old records are kept.
- **Classic/Director selection is removed.** There is one player-facing system; Normal and Hardcore remain.
- **Spell order unchanged.** A separate proposal evaluates it: `docs/spell-order-proposal-2026-11-22.md`.

Details: `docs/continuous-apprenticeship-2026-11-22.md`. Supersedes, on the preview, the per-level director described in D-100's note and in `docs/difficulty-director-implementation-2026-11-22.md`.


### D-103 — Academy teacher examinations, graduation and Arcade Campaign (2026-11-22)
**Owner-approved gameplay direction; detailed tuning and content not yet implemented.** Keep current eight-spell apprenticeship order: Slow → Fire → Ice → Barrier → Shock → Alter → Wind → Harvest; Final Examination tests all. Academy apprenticeships remain continuous Learn → Master → Boss runs (D-102). Each featured spell is taught through naturally useful, recognizable encounter situations, not forced casting. **Apprenticeship bosses are the teachers themselves**, presenting a culminating examination that expects understanding of the featured spell **and previously learned spell bank**, with multiple viable solutions and no mandatory charge. Defeating the Headmaster graduates the wizard and **unlocks a distinct Arcade Campaign**. The Campaign assumes spell mastery and becomes the main home for additional scroll types, previously discussed spawn behavior variants including suspended scattered scrolls with variable hang times, and compound challenges. Academy may preview mechanics pedagogically. Preserve skill-based typing, score continuity, fairness, deterministic play, and Endless escalation. Teacher identities, exact encounter weights, campaign stages, elemental scroll contracts and numbers are exploratory, not approved implementations.

**Cohesion review (recommendations, not yet owner-approved mechanical changes):** D-102's invisible Normal Ward full-heals at internal checkpoints and Barrier expiration at those checkpoints are inconsistent with continuous play; propose visible, learnable resource boundaries. Review Wind scar expiry, spell availability for teacher tests, Rush timing on empty fields, save/retry farming, and legible scoring communication before finalizing. Do not quietly change these rules. Full canonical consolidation, implementation distinctions, test matrix and unresolved choices: `docs/academy-campaign-canonical-gameplay-2026-11-22.md`.

### D-104 — One shared context system for every assistant (2026-11-22)
_2026-11-22 · Owner-requested (synchronization brief); structure proposed by Claude · **Design status: Proposed** until the owner merges the PR · Implementation: docs and CI only, branch `docs/shared-context-system` · no gameplay code changed_

**Owner request:** ChatGPT and Claude must not keep separate, competing definitions of TypeL. Both read the same repository documents, record accepted decisions in this log, update docs when code changes, keep historical context, and verify the repository before substantial work.

**Proposed structure:**
- `AGENTS.md` holds the rules for every assistant: the source-of-truth hierarchy, status labels, the ten-step verification workflow and the doc-update duties. `CLAUDE.md` only imports it.
- `docs/README.md` is the single entry point. It classifies every document as current, reference or historical, and holds the current-state snapshot.
- `docs/system-map.md` maps each mechanic to its files, tests, status and decisions, verified from code.
- `docs/open-questions.md` is the one register of questions for the owner.
- Historical documents keep their content and get a "Document status: HISTORICAL" banner. Nothing is deleted.
- `tools/check-docs.mjs` (`npm run docs:check`, CI `docs-check.yml`) fails on:
  - unclassified docs;
  - historical docs without the banner;
  - broken links and paths in the current shared-context files;
  - duplicate decision IDs;
  - an index whose "current through" ID is behind this log.

**Supersedes as entry points (documents kept):** `docs/current-game-model.md`, `docs/TYPEL-CURRENT-DESIGN-AND-CLAUDE-BRIDGE.md`, `docs/typel-four-pillar-decision-register-2026-11-20.md`, and README's claim that `docs/GDD.md` is the source of truth. Their remaining valid principles already live in this log (D-058, D-059, D-063 and later).

**Audit findings that prompted this:**
- seven documents each claimed to be the source of truth;
- three different repository names were in use (see open question Q-1);
- `main` and the dev branch run different games;
- several decision IDs are missing (Q-7).

Details: `docs/open-questions.md`.

### D-105 — Owner gameplay direction from the synchronization brief (2026-11-22)
_2026-11-22 · Owner statements, recorded verbatim in substance · **Spellcasting and gameplay philosophy: Approved direction. Difficulty and spell economy: balancing hypotheses, not quotas.** · Implementation: none · open questions Q-5, Q-6_

**Spellcasting:**
- Hardcore casts by typing a spell's name; number-key quick-cast is off in Hardcore and on in Normal.
  - Verified in code: `GameEngine.quickCast`, `PlayScene.bindInput`, `tests/spells.test.ts`.
- The owner prefers Hardcore's typed casting as the model for normal gameplay. Whether Normal keeps quick-cast is open (Q-5).
- Spell commands must stay simple, recognizable and consistent.
- The word bank keeps reserving spell commands (D-049).
- Don't redesign spell targeting or add a Tab-style casting mode without a verified reason.

**Difficulty:**
- The current early-game baseline feels too forgiving.
- The enjoyable late game, where spells become useful and necessary, should inform the new normal baseline.
- The current gentler experience may become an introductory teaching phase.
- The game stays primarily about typing.

**Spell economy (hypotheses, to be tested):**
- Initial target: a cast roughly every 10–15 s of active play.
- A cast every ~5–10 s is a possible future direction, subject to playtesting.
- Charge supply should allow meaningful spending without excessive hoarding.

**Exploratory only, not approved for implementation:**
- a campaign stage that replaces fixed spell commands with the captured scroll's word;
- stages with longer incantations.

**Philosophy:**
- Apprenticeships teach mechanics.
- Teacher-bosses test accumulated knowledge (consistent with D-103).
- Arcade progression gives replayability and mastery.
- Accuracy, consistency, flow, tactical choices and spell knowledge all matter.
- Difficulty should not rely only on faster spawning or longer words.

### D-106 — Production Bible adopted as the design source of truth (2026-11-23)
_2026-11-23 · **Owner decision** ("Treat the bible as your source of truth") · Design status: **Approved** · Implementation: documents only; gameplay changes are staged for approval in `docs/production-bible-reconciliation-2026-11-23.md` · Deployment: none_

**Decision:** `docs/production-bible.md` (TypeL Production Bible v1.0, Eighteen Ninjas, 2026-11-22) is the authoritative design document. Its item IDs (PROD-, SCOPE-, RELIC-, GAME-, VIS-, AUD-, TECH-, GOV-) are cited alongside D-numbers. This log remains the single append-only record of changes. Changes to the Bible need owner approval and a new entry here.

**Precedence:**
- Where the Bible conflicts with an earlier decision, the Bible wins.
- Where the Bible is silent, existing decisions and mechanics stay unchanged (its integrity note). Hardcore, Runes, the Ward, Wind/All-In, the Difficulty Director, Endless and Arcane Rush's built mechanics all carry on.
- The Bible states intent; code still proves implementation.
- Approved items aren't built until a staged plan is approved (Bible §8).

**Superseded in part by this decision:**
- **D-103:** the "Arcade Campaign" as a committed graduation mode. Its ideas move to the Arcane Trials exploration (SCOPE-002). "Headmaster" becomes Grandmaster (GAME-004).
- **D-085 and D-090:** the "Grand Wizard" name for the final figure becomes Grandmaster.
- **D-042 / `docs/lore.md`:** "Chronomancer" no longer means the removed Rewind wizard. It is the teacher of `SLOW` (GAME-003).
- **D-049 (as applied to TypeL Normal):** default Normal no longer offers number-key casting (GAME-001). Not yet implemented.
- **D-092:** music that follows danger is to be replaced by restrained atmosphere with performance-responsive layers, tested through AUDIO-EXP-001 (AUD-001, AUD-002). Not yet implemented.
- **D-105:** confirmed and absorbed; its spellcasting, cadence and philosophy notes match Bible §3.

**Also adopted:** the Bible's status labels (Deferred; Recommended — not approved; Needs audit verification), now in `AGENTS.md` §3. A preserved baseline (Bible §8 step 1) exists as the branches `baseline/main-2026-11-23` (`81bedb5`) and `baseline/dev-2026-11-23` (`cb41e71`); tag pushes are blocked from the session that made them.

### D-107 — Owner answers Q-12 to Q-15: typing is the only input, Academy opens with a challenge, spawn variety lives in Arcane Trials, Volley becomes Rush (2026-11-23)
_2026-11-23 · **Owner decision** · Design status: **Approved** · Amends the Production Bible (recorded in its §12) · Implementation: none yet; planned in M1 and M3 of `docs/production-bible-reconciliation-2026-11-23.md`_

**Q-12: number-key casting is removed completely.** It isn't kept as an opt-in setting. "This is a typing game and typing should always be the input." This applies to Normal and every other mode; Hardcore already has none. Relics, when they exist, are also expected to be used by typing their names. *Supersedes D-049's number keys (quick-cast slots) for TypeL.* Whether clicking a word to pin it as the target also goes is still open (Q-17).

**Q-13: the challenge is the starting stage.** The Academy opens with a spell-free challenge (GAME-002). It establishes the loop: type to claim a scroll and earn score. Its chaos escalates naturally until spells are clearly needed. The apprenticeships then give the tools and lessons for managing that chaos, and teachers examine them (GAME-004). Apprenticeships do not each open with their own challenge. GAME-004's "challenge → lesson → examination → Grandmaster" is read as: opening challenge → apprenticeship lessons and examinations → Grandmaster.

**Q-14: advanced spawn behaviours belong to Arcane Trials** (SCOPE-002, GAME-006). This may change if testing shows that spawn variety helps apprenticeships teach their spells. The Academy's pressure comes from natural escalation, so that spells become the answer to the chaos.

**Q-15: the name "Volley" is retired.** The flow multiplier is **Rush** (shown to players as "Arcane Rush" since D-086). Remaining "Volley" wording should be renamed: the apprenticeship hints in the UI, the code (`src/gameplay/ArcaneVolley.ts` and `volley` fields) and the Bible §3, §6 and GAME-005. The mechanics stay unchanged.

**Q-16:** the owner has asked ChatGPT for the six spawn behaviours and the prior approved Game Bible. Still open until they're in the repository.

### D-108 — No clicking during gameplay; Arcane Rush keeps its name (2026-11-23)
_2026-11-23 · **Owner decision** (answers Q-17, confirms the Rush name) · Design status: **Approved** (typed menu navigation: **Experimental idea**) · Implementation: none yet; click removal planned in M1_

**No clicking during gameplay.** During TypeL's gameplay loop, typing is the only input. Clicking a falling word to pin it as the target (`gameobjectdown` → `GameEngine.selectTarget`/`applySelect`, from D-020/D-022) is removed; typing a word already targets it. Clicking is allowed only in menus. Extends D-107 and GAME-001.

**Idea to explore (Experimental, not approved for building):** keep the typewriter active in the menus too, so menus can be navigated by typing, while still accepting clicks on menu options.

**Name:** the flow multiplier's player-facing name stays **Arcane Rush**, which represents the typing flow it rewards ("Rush" as shorthand). Refines D-107: Volley is retired, Arcane Rush is the name.

### D-109 — The six spatial spawn behaviours and suspended scattered spawning, recovered (2026-11-23)
_2026-11-23 · Recovered by ChatGPT from the 2026-11-22 owner design discussions, relayed by the owner (ChatGPT draft PR #14) · Design status: **Approved direction** (as recovered; owner to correct any wording) · Tuning: **Experimental** · Implementation: behaviour 1 approximated by the current default; the rest **not implemented** · Answers the first half of Q-16 (GAME-006)_

**The six spatial behaviours:**
1. **Even Distribution:** scrolls spread relatively evenly across the horizontal play area, for balanced pressure.
   - *Today:* the default placement picks a random x within the margins and avoids overlapping words near the top (`src/core/GameEngine.ts`, spawn placement).
2. **Uneven Distribution:** spawns favour some regions, creating asymmetric pressure.
3. **Clustered Spawning:** groups of scrolls appear close together, concentrating choices.
4. **Alternating Edges:** emphasis shifts between opposite sides, in recognizable phases.
5. **Staggered Vertical Pressure:** different vertical threat levels overlap, instead of one uniform falling front.
6. **Controlled Spatial Chaos:** several patterns combine within bounded, readable limits.

**Constraints, as recovered:**
- Behaviours run in short, recognizable phases spanning several spawns; they don't change on every scroll.
- Phases are chosen by seeded, weighted variability, so play stays deterministic and replays still work (D-004, D-005).
- Difficulty may change their frequency, intensity and limited combinations.
- Scrolls already on screen never jump when a phase changes.
- Readability, fair access to targets, determinism and Arcane Rush flow (including after a screen clear, D-067) come before visual complexity.
- Exact weights, phase lengths and combinations are left to playtesting.

**Suspended Scattered Spawning** is a separate, additional behaviour, not one of the six:
- scrolls appear at scattered positions and hang for independently varied times, then fall;
- they can be captured while suspended;
- their release must be clearly signalled;
- it must respect legibility, overlapping text, Ward timing, the seeded RNG and solvability.

**Where they live (reconciled with D-107):**
- Advanced spawn behaviours belong to **Arcane Trials**.
- The recovered note that an apprenticeship may *feature* a behaviour without owning it stays available, but only if testing shows the apprenticeships benefit (D-107's revisit clause).
- They are **not an M3 prerequisite.** The vertical slice uses natural escalation (D-107).
- None of this permits biasing word selection (D-058).

**Before building**, map each behaviour onto the Difficulty Director and the spawn-placement code. Write deterministic tests for:
- seed replay;
- valid coordinates;
- overlap and readability;
- phase transitions;
- capture while suspended;
- the empty-screen Rush pause;
- difficulty bounds.

### D-110 — ChatGPT PR #13 entries, renumbered and reconciled (2026-11-23)
_2026-11-23 · Recorded by Claude from ChatGPT's PR #13 (branch `docs/typel-design-roadmap-20261122`), where these were written on 2026-11-22 as D-106, D-107 and D-108. Those numbers collided with D-106 and D-107 on the shared branch, so they are kept here under one new number. Design status: as stated below · Implementation: none_

**PR #13 "D-106", Academy opening loop.** It matches GAME-002 and GAME-003, and adds detail kept as **Approved direction**:
- the opening trial is a real examination that introduces targeting, typing, Enter, score, Combo and Arcane Rush under the normal rules;
- no forced failure, fake difficulty or suppressed score;
- the outcome may vary without blocking the learning arc;
- the Temporal Trial never requires a cast.

Its "challenge → teacher lesson → practical examination" applied to every apprenticeship is **superseded by D-107**: only the Academy opens with a challenge. Mapping the opening onto D-102's checkpoints is open (Q-18).

**PR #13 "D-107", commercial scope.** It matches PROD-001/002 and SCOPE-001–003, and adds:
- the studio name is "Eighteen Ninjas", without "Dev Co.";
- prototype completion is not commercial readiness;
- green scope includes settings, onboarding, accessibility, stability and packaging;
- guardrails against feature creep and rewrites.

Its ten-step production order is **superseded by the Bible's §4 phase sequence (00–08)** and the milestones in the reconciliation plan. Acceptance criteria are open (Q-19).

**PR #13 "D-108", audio experiment.** It matches AUD-002 (AUDIO-EXP-001), and adds:
- mute and reduced-intensity options as accessibility checks;
- no tie between melody and a required typing cadence;
- no masking of error cues;
- no extra latency;
- prototype behind an isolated flag.

Sounds, thresholds and metrics are open (Q-20).

### D-111 — M1 implemented: typing-only input, renames, word additions, spell text (2026-11-23)
_2026-11-23 · Implements D-107 and D-108 and the M1 items of `docs/production-bible-reconciliation-2026-11-23.md` (approved by the owner 2026-11-23) · Implementation: branch `dev/m1-typing-only-20261123` · Verification: CI `npm run check` (see the PR) · Deployment: not deployed_

**Typing only (GAME-001, D-107, D-108):**
- TypeL's play scene no longer binds number keys or clicks; `src/typel/render/PlayScene.ts` `bindInput`, and scrolls are no longer interactive.
- `tests/typel-typing-only.test.ts` guards the play scene against number-key, click or pointer input coming back.
- The digit labels under the spell gems are gone.
- At the owner's direction, the Hardcore iron lock bar over the spell gems is removed. It meant "keys don't cast here", which is now true in every mode. Gems glow while a spell has charges in both modes. The lock-bar art files stay in `public/assets/typel/keyart/`, unused. The gems remain as charge indicators.
- Menu text now says spells are cast by typing their names in every mode.
- **Kept on purpose:**
  - The engine's `cast` and `select` commands still apply, so saved runs and replays recorded before this change replay exactly (`src/typel/runSave.ts` replays the command log).
  - `GameEngine.quickCast` and `selectTarget` stay as engine hooks for tests, simulations, multiplayer and the legacy campaign. No TypeL input reaches them. Remove them when the legacy code is retired (Q-11).

**Renames (GAME-003, GAME-004):**
- "Master of Time" → **The Chronomancer**; "The Unwinding Clock" → **The Temporal Trial**.
- "The Grand Wizard" → **The Grandmaster** in the TypeL apprenticeships, menus and Codex.
- Player-facing "Volley" → **Arcane Rush** in hints, Rune descriptions and the Triumph label.
- **Not renamed yet:** internal code identifiers (`ArcaneVolley.ts`, `volleyMultiplier`, event fields, the saved `peakVolley` stat). That is about 500 identifiers across 44 files, including a persisted save field that needs a migration, so it is split into its own behaviour-neutral PR (M1b). The legacy campaign's text is untouched.

**Words:** `main`'s typing-culture additions (`81bedb5`, 44 words) are cherry-picked into dev. None duplicates an existing word or clashes with a spell name.

**Spell text (Q-9):** `src/data/spells.json` now matches the continuous run as coded:
- Barrier layers last until the next checkpoint;
- captured, Shocked and Harvested words count toward the next checkpoint;
- Normal clears Ward scars at every checkpoint, and Hardcore keeps them for the whole apprenticeship.

Whether those lifetimes are the right *design* stays open in D-103's list.

### D-112 — The spell-free Opening Trial (2026-11-23)
_2026-11-23 · **Owner decisions** (2026-11-23: finite trial; separate stage; first in the menu, not a gate) implementing GAME-002 and D-107 · Design: **Approved** · Tuning: **Experimental** · Implementation: branch `dev/opening-trial-20261123` · Verification: `tests/opening-trial.test.ts` and CI · Deployment: not deployed until merged and redeployed · Answers Q-18 for the MVP_

**What it is:**
- The Academy opens with **The Opening Trial**, a real, spell-free typing examination given by the Grandmaster.
- There are no spells, no spell scrolls and no charges. The player types each falling word and presses Enter to claim it, building score, Combo and Arcane Rush under the normal rules.
- Pressure rises naturally until spells are clearly needed (D-107). It borrows the apprenticeships' own checkpoint configs along a rising path, so the same Difficulty Director, scoring and Ward apply (`src/typel/apprenticeship.ts`: `OPENING_TUNING`, `openingRun`).
- Nothing is scripted to fail.

**Owner choices:**
- **Finite.** Capture 90 words over 7 hidden checkpoints, about 2½–3 minutes. Clearing it is a pass.
- **If the Ward falls, the player still moves on.** The results screen always offers the Chronomancer's apprenticeship next, plus Try again.
- **Separate stage.** It has its own results screen. The Chronomancer's run starts fresh, and score does not carry over.
- **First in the menu, not a gate.** It's listed first in the Apprenticeship screen, marked "Start here" on a fresh save, and locks nothing. Its best score and cleared flag per mode are stored in `typel.progress.v1` under `opening`.

**Measured on the simulator** (real engine, synthetic typist that never casts; 5 seeds; a yardstick, not a human prediction):

| Mode | 45 WPM | 60 WPM | 80 WPM | 100+ WPM |
|---|---|---|---|---|
| Normal | falls at 150–176 s | clears in ~170 s | clears in ~160 s | clears in ~158 s |
| Hardcore | falls at 65–89 s | falls at 105–115 s | clears 4 of 5 (~130 s) | clears in ~120 s |

For comparison, the same typist clears the whole Chronomancer apprenticeship spell-free at 45 WPM. That bears out the Bible's note that the early game is too forgiving. Its rebalance is separate, later work.

**Not decided yet:** the Opening Trial's real name, its art, and whether Hardcore offers it (it does now, because the mode toggle applies).

### D-113 — Battlefield pressure is TypeL's primary difficulty: controlled chaos, mastered through typing and magic (2026-11-23)
_2026-11-23 · **Owner decision** ("Battlefield Pressure and Difficulty Identity Update") · Design: **Approved** · Tuning: **Experimental** · Implementation: branch `dev/battlefield-pressure-20261123` (first tuning pass) · Report: `docs/battlefield-pressure-report-2026-11-23.md`_

**Identity:** controlled chaos, mastered through typing and magic. Preserve the current layout and presentation.

**New difficulty hierarchy (highest first):**
1. Simultaneous scrolls competing for attention.
2. Descent speed and the limited time to respond.
3. Spawn timing, composition and overlapping threats.
4. Word length and complexity, more important later in progression.

- Word length stays variable everywhere, but it does **not** define early-game difficulty. Early play mostly uses short and medium words. Later play increasingly combines longer words with demanding field conditions.
- The player should be overwhelmed by tactical decisions before being overwhelmed by typing individual words.
- **Measurement:** difficulty is judged by the typing work competing within a limited time window (active scrolls, urgent scrolls, time to the Ward, arrival overlap, required throughput), not by the maximum number of scrolls. `src/difficulty/BattlefieldPressure.ts` measures it for simulations only; gameplay never reads it.
- **Readability and fairness:** more density must not bring unreadable overlaps, ambiguous targets, unavoidable simultaneous impacts, untelegraphed spikes, reliance on long words, or situations that invalidate spell effects.

**Opening Trial (D-112, structure kept):** opening = short words and manageable density; development = rising spawn frequency, varied speeds, several threats at once; climax = high competing urgency and fast scrolls, demanding but fair, with long words not the main source of stress. Skilled players can clear it; nothing is scripted to fail; it should show why SLOW will be valuable.

**Academy:** the same philosophy. The baseline rises with nonlinear peaks and recoveries. Each apprenticeship gives its spell and earlier spells tactical value. The 10–15 s cast cadence remains an experimental target, not a quota (Bible §3). No spell becomes mandatory maintenance, and no unavoidable damage is added to drive spell use. Advanced spatial spawning stays with Arcane Trials (D-107, D-109). Existing Academy spawning and the Difficulty Director are used first.

**Reconciliation with earlier decisions (nothing silently discarded):**
- **D-097 / the Difficulty Director spec — refined.** Word length and fall speed are no longer co-equal "primary" levers. Count, urgency and timing now lead, and length is a later-weighted lever. Still valid: one shared loop, a joint length × speed distribution, a rising apprenticeship floor, nonlinear escalation with peaks and recovery, determinism, and no skill adaptation.
- **D-101 — retained, refined.** Dominant soft length windows and rare outliers stay, and so do the Slow (≈ 3–6) and Harvest (6+) anchors. The intermediate windows now rise later: apprenticeships 2–4 stay closer to short and medium words. Within a window, early pressure drives speed and density more than length.
- **D-102 — retained.** The continuous Learn → Master → Boss run, persistent score, Combo and Rush, events and recovery, the boss climax, checkpoint saves and the Endless structure all stand. Its tuning values are revised by this pass.
- **D-107 — retained.** Typing is the only input, the Academy opens with the challenge, and advanced spawn behaviours belong to Arcane Trials.
- **D-112 — retained, retuned.** The Opening Trial keeps its structure, length (90 words, 7 checkpoints), results flow and menu placement. Only its pressure path changes.
- **Production Bible** §3 "Spawning as difficulty" and the spell-cadence hypothesis are consistent with this and are amended in §12.

**First tuning pass (Implemented on `dev/battlefield-pressure-20261123`, values Experimental):**
- `DIRECTOR_TUNING.lengths`: `earlyCurve` 1.5 (intermediate windows rise later); `longWeight` 0.5→1 and `mediumWeight` 0.85→1 over the vocabulary position; `tiltShare` 0.3→1 (early pressure pushes length less).
- `DirectorSpec.vocabulary` (optional, [0, 1]): where the words come from, separate from where the pressure comes from. The Opening Trial uses 0→0.15 (`OPENING_TUNING.vocabulary`).
- Events are bursts: `short.spawn` 0.18→0.4, `extraWords` 1→2; `major.spawn` 0.34→0.55, `extraWords` 3→4; `burstShare` 0.55→1 over the apprenticeships.
- `academyDensity` 1→0.72: later apprenticeships spawn more often, not only longer words.
- Endless (D-114): `endlessBurst` makes bursts denser as the Endless level rises, capped (`max` 0.8, `spawnCap` 0.75).
- Readability: `SPAWN_FAIRNESS` in `GameEngine.spawn()` keeps a new Director scroll's predicted Ward arrival ≥ 0.45 s from every other by slowing it by at most 1.2 s, and lane choice avoids overtaking a slower scroll. Deterministic, no random draws.
- `RUN_RULESET` `run-1` → `run-2`: old saved runs can't resume, and Academy records start a new table (old ones are kept under the old key).

### D-114 — Distinct difficulty objectives per mode: Academy masters the chaos, Arcane Trials survive it, Endless defies the inevitable (2026-11-23)
_2026-11-23 · **Owner decision** (Option C) · Design: **Approved** · Tuning, curves and thresholds: **Experimental until validated** · Supplements D-113 · Implementation: Academy and Endless on `dev/battlefield-pressure-20261123`; Arcane Trials not built (SCOPE-002)_

- **Academy — Master the chaos.**
  - A finite, fair, learnable progression.
  - Escalating field density, competing urgency and descent speed.
  - Designed to be conquered through typing skill, prioritization and intelligent spellcasting.
  - The Opening Trial shows why spells are valuable, without scripted failure.
  - Teacher examinations reward accumulated spell knowledge (D-103).
- **Arcane Trials — Survive the chaos.**
  - Authored encounters of about 15–20 minutes.
  - Distinctive tactical pressure and advanced spawn behaviours (D-107, D-109).
  - Demanding but winnable through mastery of the full spell bank.
  - The challenge comes mainly from simultaneous threats, movement, timing and spell decisions.
  - Not implemented. This records its objective for when the mode is prototyped (Bible §2 Yellow).
- **Endless — Defy the inevitable.**
  - Escalating survival with no final victory.
  - A rising combined workload eventually overwhelms even exceptional players.
  - Individual scrolls stay readable and mechanically fair.
  - No uncapped fall speeds, unreadable clutter or arbitrary unavoidable damage.
  - After the physical speed and density limits are reached, escalation continues through competing urgency and workload.

**Constraints:** no new gameplay systems just to differentiate the modes. Reuse the Difficulty Director and the shared mechanics. Numbers are experimental. Refines D-102's Endless section and D-097's Endless notes. Recorded in the Production Bible §12.


### D-115 — Owner-approved spell identities, Academy unlock curriculum and replay mastery (2026-11-23)
_2026-11-23 · **Approved design direction** by owner in TypeL design discussion · Implementation: **not reconciled or verified** · Balance values: **Experimental** · Supersedes contradictory prototype behavior in D-017, D-025, D-084 and related code where they conflict; does not discard unrelated accepted mechanics. GAME-001, GAME-003–005, SCOPE-001–002._

**Design authority:** TypeL is a typing-first magical battlefield. Spells must feel consequential, frequent enough to be used, and remain distinct. No number-key casting or gameplay clicking; fixed spell commands are typed and submitted with Enter. Score mastery comes from accuracy, consistency, tactical timing and emergent spell interactions. Do not force combination bonuses or add a ninth spell without a demonstrated mechanical gap.

**Eight approved spell identities (exact effects; numeric tuning remains experimental):**
1. **SLOW:** temporary slowdown of falling scrolls; typing and spawns continue. Everyday tempo control, distinct from ICE.
2. **BARRIER:** short-lived, limited layers preventing **Ward breaches only**. Does not protect Combo or Arcane Rush from typing errors. No indefinite protection or unlimited stacking. Two layers and ~6–8 seconds are experimental starting points.
3. **WIND:** physical repulsion of approaching scrolls away from the Ward; preserves them to type and score. **No healing, All-In, automatic capture or scoring.** Healing and All-In are exploratory relic/trial possibilities, not WIND features.
4. **FIRE:** emergency destruction of battlefield threats for **zero points**. No Combo/Rush payout or chain jackpot. Pure survival-versus-score sacrifice.
5. **ICE:** freezes scroll motion **and new spawns** while typing continues; precision/recovery window. Frostbound Focus perfect-typing Combo benefit is an approved direction; duration and diminishing recasts are tunable.
6. **SHOCK:** guaranteed initial strike on the most urgent eligible scroll; guaranteed conduction through its nearby cluster; seeded, diminishing probability of jumps to more distant clusters, with no arbitrary fixed total chain cap. Awards ordinary Combo-influenced capture points, **not** Arcane Rush cash-out or extra jackpot; does not itself build typing Combo/Rush.
7. **ALTER:** shortens existing difficult words on the field, preserving original base point value; **does not** affect future spawns, reposition scrolls, or strip modifiers.
8. **HARVEST:** captures the current full field at base value × existing Combo × active Arcane Rush; consumes Rush, preserves Combo, and creates no new Combo/Rush. Still captures base/Combo points without Rush. Avoid duplicate multiplier applications.

**Owner-accepted provisional unlock order:** SLOW → BARRIER → WIND → FIRE → ICE → SHOCK → ALTER → HARVEST. This is the curriculum to implement and test, not a ranking of power or rarity. The owner explicitly rejected treating FIRE → ICE as a required order merely because it was an illustrative example.

**Academy and replay:** spell-free Opening Trial (D-112) precedes spell apprenticeships. Each apprenticeship teaches its spell; a genuinely challenging Normal examination is intended to be achievable with the repertoire available then. Clearing Normal unlocks the next apprenticeship **and** an optional themed Hardcore challenge for that stage. Hardcore is designed primarily for a returning player with a broader repertoire and larger practical inventory, but remains attemptable immediately by an exceptional typist. Hardcore never gates spell acquisition. Earlier Normal challenges retain their original difficulty, while later-unlocked spells are usable and actually obtainable when replaying, so returning players feel stronger. Optional Hardcore retains each stage's theme and has distinct mastery recognition; it is not simply an across-the-board speed increase. This refines older global Normal/Hardcore semantics where inconsistent; exact stage migration requires an implementation audit. Advanced unrelated Arcane Trials remain separate Yellow scope, not automatically approved for full production.

**Spell economy:** retain a shared bank as testing baseline. Investigate per-spell caps to prevent stockpiling: SLOW 4, BARRIER 2, WIND 2, FIRE 3, ICE 2, SHOCK 2, ALTER 2, HARVEST 1 (**candidate values only, not approved balance**). Rarity, cap and unlock position are separate dimensions. Test charge acquisition versus spending, full-bank overflow, unused charges at defeat, hoarding, repeated-cast survival without typing, and whether early-stage replay actually offers unlocked spells. Target regular consequential casting, not an inventory chore or spell-only dominance. Avoid destructive bank trimming without examining existing approved rules and regression effects.

**Difficulty intent:** Academy emphasizes mastery, Arcane Trials survival, Endless eventually overwhelming every player without unreadable or unfair clutter. Six spatial spawn behaviors (D-109) are retained, primarily for advanced Arcane Trials, not automatically inserted into Academy. Preserve deterministic 60 Hz/seeded replay and the established Combo/Arcane Rush flow protections. Numeric difficulty tuning remains experimental.

**Implementation mandate from owner:** update canonical context **before code**. Audit the actual active dev/preview source and tests, reconcile old paths, update player-facing descriptions and tests, then validate a playable browser preview before production. Conflicting legacy behavior must not remain active; do not remove unrelated functionality. No claim of tested or deployed until verified. Do not overwrite the public build without explicit deployment approval.


### D-116 — Controlled chaos is the playable core loop; prototype skill-responsive pressure (2026-11-23)
_2026-11-23 · Owner-approved design requirement, clarified after D-115 · Implementation: **not yet verified or implemented by this decision** · Exact algorithms, thresholds and balance: **Experimental** · Refines D-097, D-101, D-102, D-107, D-114 and D-115; supersedes any interpretation that an apprenticeship or trial can consist of long passive waits punctuated by isolated waves._

**Core requirement:** TypeL must feel like **controlling chaos already in progress**, not waiting for chaos to start. The same sustained typing-plus-spell decision loop must live **inside** the Opening Trial, Academy lessons and examinations, optional Hardcore, and any playable Arcane Trial prototype. A cosmetically refactored apprenticeship with long idle intervals fails this requirement. Short, earned breathing room after efficient captures or a powerful spell is desirable; sustained idle stretches are not. Never punish an efficient screen clear with unavoidable loss of Combo/Arcane Rush (D-067), fabricate impossible threats, or use unreadable clutter to create intensity.

**Required playable prototype:** Reconcile and implement the existing Difficulty Director as an actual deterministic, skill-responsive pressure controller **within authored stage bounds**. Observe rolling effective WPM, accuracy, successful captures, active threats, proximity/urgency, Ward state and spell use; damp noisy short-term reactions and avoid oscillation. Respond through sensible bounded combinations of spawn timing, concurrent workload, word difficulty and spatial placement, rather than relying only on faster falling words. Maintain enough incoming opportunities for strong typists without erasing the payoff of good play or scaling every player to the same failure outcome. Respect seeded RNG, fixed ticks, replay, legibility, word-selection fairness and existing stage themes. Advanced six-pattern spatial spawn repertoire remains primarily Arcane Trials per D-109; this requirement does **not** automatically authorize importing all six into Academy.

**Mode-specific constraints:**
- **Opening Trial and Academy Normal:** continuous meaningful engagement and pressure, with learning-friendly stage-specific bounds; meaningful adaptation to different typing abilities. Each Normal examination remains genuinely challenging with its then-available repertoire and achievable without mandatory spell casts.
- **Hardcore:** authored, fixed/reproducible high-pressure profile that rewards later return with a larger unlocked repertoire. Do **not** dynamically neutralize that advantage. Exceptional players may attempt it immediately; it never gates unlocks.
- **Arcane Trials:** survival-oriented authored encounters, advanced spatial/temporal pressures and tactical spell decisions. Preserve Yellow experimental scope; if a representative prototype is built, it must use the same controlled-chaos loop, not an unrelated waiting/wave system.
- **Endless:** escalating combined workload ultimately overwhelms even expert players, without illegibility or arbitrary speed spikes. Skill responsiveness cannot cancel the inevitable escalation.

**Tuning and validation:** Make pressure settings inspectable/configurable. Test seeded synthetic typists at multiple effective WPM and accuracy bands, including spell usage and deliberate screen clears. Report time with zero actionable targets, low-pressure durations, concurrent threats, pressure-control response, spell relief/rebuild and failure/clear rates. Simulations are diagnostic, not proof of human fun. Include actual browser preview verification and human playtest instructions; don't claim implementation or deployment from documentation alone.

**Supersession clarity:** Existing D-097/D-101/D-102 Director implementation details remain useful where compatible, but are **not sufficient merely by existing**; revise any logic producing long idle gameplay or unintentionally flattening mastery. D-114's three mode identities remain intact; D-116 adds a required functioning, testable controller and experiential acceptance criteria. D-115's spell identities, progression, replay and economy remain intact. Do not create a new independent difficulty system if the existing Director can be corrected.


### D-117 — Spell identities approved (2026-11-23; renumbered from D-113)
_Renumbered from PR #18's "D-113" (recorded 18:30 UTC), which collided with the battlefield-pressure D-113 recorded earlier on `dev/battlefield-pressure-20261123` (PR #17); the newer one is renumbered per D-101. **Superseded by D-115 wherever they differ** (D-115 is the canonical spell specification). Its open items are tracked as Q-25._
_2026-11-23 · Owner-approved conceptual direction · Approved design, not yet implemented · Refines GAME-007 and Production Bible §3 · Numerical tuning and scoring remain open_

**Shared rule:** Every spell must offer a recognizable, physically intuitive decision, not an interchangeable stress-relief button. Typing remains primary. Do not add complexity for its own sake.

- **SHOCK — tactical chain lightning:** dependable lowest-threat strike and guaranteed conduction through an eligible nearby cluster; occasional jump to another cluster, with each successive extra jump increasingly improbable but never ruled out by an arbitrary jump count. Typical: one cluster; occasional second; exceptionally rare third/fourth or more. Organic electricity rather than scripted rails. Use seeded deterministic randomness. No special jackpot scoring multiplier approved. Existing code instead initially strikes three lowest words and caps at ten; reconcile before implementing.
- **WIND — second-chance physical repulsion:** a visible gust moves danger away from the Ward without deleting words, preserving typing opportunities. Prefer a predictable single push, with stronger effect near the Ward as a candidate, not a settled formula. Prototype pure repulsion first against the existing healing/acceleration-cleansing/All-In version. Ward healing, stability and All-In are not approved for removal from the game; examine survival economy separately.
- **SLOW — manageable momentum:** “I can still handle this.” Reduce descent briefly while threats keep moving. Initial candidate: shorter meaningful window, recasts refresh duration rather than stack indefinitely. Existing 60%-speed eight-second stacking remains until an implementation change is approved. Arcane Rush remains a typing-performance system, not SLOW-exclusive.
- **ICE — emergency total control:** “I need everything to stop right now.” Suspend danger to prioritize and type, preserving threats. Existing Frostbound Focus, spawn suspension and recast rules are not repealed. Test whether the stop genuinely enables recovery.
- **FIRE — catastrophic destructive cleansing:** “Stopping them isn't enough; these threats need to go.” Remove danger outright, unlike ICE. Reliable decisive clearing is the preferred identity; full-screen reach is not yet a locked specification. Current code ignites the lower half, propagates through proximity and spares the top fifth. Resolve reach and scoring explicitly rather than silently replacing implementation.

**Academy distinction:** SLOW = keep pace; ICE = stop and regain control; FIRE = destroy the danger. WIND = push danger away while preserving the typing task. SHOCK = precise clustered destruction with rare spectacular cascades.

**Other spells (not newly redesigned):** BARRIER currently blocks breaches and protects typing momentum from corrected slips; ALTER transforms words and near-term word difficulty; HARVEST cashes in the battlefield using accumulated Combo/Arcane Rush. Their identities need a separate critical review. Preserve existing behaviour until approved changes.

**Open:** SHOCK eligibility/probabilities and no-cap implementation; WIND displacement and Ward/All-In survival economy; SLOW refresh and ICE interactions; FIRE reach; all spells' scoring, Combo, Rush, checkpoint progress, fairness and HARVEST boundaries. Audit code/tests and stage an implementation plan before changing player-facing rules.

### D-118 — Implementing D-115 and D-116 in the playable preview (2026-11-23)
_2026-11-23 · Implementation decision under the owner's "Full Gameplay Implementation and Playable Prototype" assignment · Design authority: D-115, D-116 · Every number below: **Experimental** · Branch `dev/canonical-playable-20261123`_

Where D-115/D-116 left a choice to the implementation, the preview does this (each is reversible and lives in one tuning object):

- **Order:** apprenticeships follow D-115: Slow, Barrier, Wind, Fire, Ice, Shock, Alter, Harvest, then the Final Examination. Saved progress and records written under the old order are migrated by spell, not by position.
- **SLOW** (unchanged, already canonical): 60% fall speed for 8 s per cast, stacking; spawning continues.
- **BARRIER:** a cast sets the shield to 2 layers for 7 s (`BARRIER_TUNING`); recasting refreshes, never stacks above 2. Layers stop Ward breaches only. **Removed:** the corrected-slip Combo/Rush protection and "lasts until the next checkpoint".
- **WIND:** a gust pushes every scroll up, harder near the Ward (`WIND_TUNING`). Scrolls keep their text, speed and value. **Removed:** Ward healing, cleansing of mistake speed, All-In wagers, Ward scars and the All-In score multiplier.
- **FIRE:** the combustion reach is kept (low half ignites, spreads through crowds, top fifth spared). **Changed:** it pays zero points and no checkpoint progress.
- **ICE:** unchanged, already canonical (freeze movement and spawns, Frostbound Focus, diminishing recasts, melt on a cleared board).
- **SHOCK:** one guaranteed strike on the most urgent scroll, guaranteed conduction through its nearby cluster, then seeded jumps to other clusters with diminishing probability and no fixed cap (`SHOCK_TUNING`). Pays base × Combo; no Rush, no Combo gain. **Removed:** "the 3 lowest words always" and the 10-word cap.
- **ALTER:** words of 5+ letters on the field become short words in place, keeping their original base value. **Removed:** the 8 s window of easy future spawns.
- **HARVEST:** unchanged, already canonical.
- **Bank:** the shared bank with accuracy growth (D-057) stays the baseline. Per-spell caps (D-115 candidates) are implemented behind an Options toggle, off by default.
- **Academy unlocks:** the Opening Trial (cleared or not, D-112) opens the first apprenticeship. Clearing an apprenticeship's Normal examination opens the next apprenticeship and that apprenticeship's Hardcore. An Options toggle unlocks everything for playtesting.
- **Replay:** a Normal replay keeps the stage's difficulty, but every spell the player has unlocked can drop, and the starting bank is drawn from the whole repertoire.
- **Hardcore:** fixed and reproducible: a fixed seed per apprenticeship, no skill adaptation, and the player's whole unlocked repertoire. The existing Hardcore Ward rules stay. It never gates anything.
- **D-116 controller:** a deterministic pressure controller inside the existing Director (`src/difficulty/PressureController.ts`). It reads rolling typing speed, accuracy, captures, field workload and urgency, Ward breaches and spell relief, and moves a damped, dead-banded "pressure offset" within per-mode bounds. The offset changes spawn timing, the number of concurrent scrolls and word difficulty, not fall speed alone. It is on in the Opening Trial and Academy Normal (both directions), upward-only in Endless, and off in Hardcore and the Sandbox. An empty field brings the next scroll quickly, after a short earned pause.
- **Supersedes:** D-113's "no skill adaptation" constraint, for the modes above only (D-116). Hardcore and seeded replays stay fixed; every run remains replayable from its commands.
- **Controller values (Experimental):**
  - Sampled every 0.5 s.
  - Rolling rate over 8 s and accuracy over 10 s.
  - Target: the field demands 60% of the player's shown letter rate.
  - Dead band 0.12. The offset rises at 0.08/s and eases at 0.12/s.
  - No rise in the first 12 s, with 10+ scrolls on the field, during ICE, or for 3 s after a powerful spell. It eases for 6 s after a breach.
  - Bounds: Academy −0.6 to 1.1 → 1.4; Opening −0.5 to 1.0; Endless 0 to 1.2.
  - Effect: spawn interval × e^(−L), up to +3 scrolls per unit, and the Director's pressure + 0.15·L. The spawn floor still holds.
  - After the field empties, the next scroll comes within 0.65 s.
- **Also removed or changed:**
  - TypeL's elemental-reaction damage multiplier (an extra multiplier that contradicted D-115 scoring).
  - Runes that depended on All-In or slip insurance, reworked as Unbroken (2 blocks in one Barrier), Second Wind, Gale Force and Reap What You Sow (Rush ×3).
  - The Ward-heal and scar text.
  - The run ruleset is now `run-3` (old checkpoint saves can't resume; records start a new table, and old ones are kept). The progress schema is v2.
- **Not done:** Arcane Trials (Yellow scope, Q-28); graduation; tuning against human play (Q-26, Q-27).

### D-119 — Typing mastery is the paramount player skill (2026-11-23)
_Recorded in PR #21 (21:23 UTC), before PR #22's Arcane Trials entry, so it keeps D-119; PR #22's entry is renumbered D-120 (D-101 rule)._
_2026-11-23 · Explicit owner approval in TypeL design discussion · Design status: **Approved** · Implementation: design principle, not a new gameplay mechanic · Amends Production Bible §12 (GAME-001, GAME-005, GAME-006, SCOPE-002)_

**Player promise:** TypeL is first and foremost an enjoyable typing game that gives players repeated opportunities to improve real typing accuracy, speed, consistency, reading, and target selection. The core gameplay must promote development of typing skill; spell-system knowledge must not routinely let players bypass the act of typing. Expert players may naturally rely more on tactical mastery after their typing has developed, but that is not the baseline design target.

**Design hierarchy:**
1. **Typing is paramount:** accurate, consistent, timely word capture and target selection are the principal player actions and principal expressions of mastery.
2. **Spells are tactical:** they manage chaos, enable recovery and create expressive decisions; they do not routinely replace typing as the primary source of success or score.
3. **Encounters vary the typing challenge:** spawn geometry, density, timing, scroll properties and trial conditions create different readable, learnable typing problems. Variety is controlled, not arbitrary; keep deterministic fairness and meaningful agency.
4. **Scoring rewards earned execution:** spell interactions may reward knowledge and timing, but automatic clears, passive effects or degenerate combinations must not routinely outscore skilled, sustained typing. Do not silently change existing scoring formulas to enforce this principle; audit and propose any required adjustment separately.

**Arcane Trials application:** a flexible shared encounter system can selectively spotlight a featured spell or shift emphasis back to raw typing and battlefield management. Do not require every encounter to showcase the featured spell. Trials retain recognizable identities with authored difficulty envelopes and controlled seeded variation; they are not a collection of rigid spell-casting scripts. The Academy teaches, Arcane Trials explore application and mastery, Endless ultimately overwhelms. Trial-specific conditions precede any need for a collectible relic system; relics remain optional/deferred.

**Design guardrails:** avoid (a) spells clearing most threats with little typing, (b) unreadable or unfair randomness, (c) excessive tactical interruptions that break typing flow, and (d) trial modifiers that repeatedly invalidate learned typing controls or muscle memory. Do not require every individual spell to directly train typing or every challenge to be beatable without spells; judge the overall game experience.

**Validation requirement (future playtests, not a claim of current verification):** assess whether repeated play rewards improvements in typing accuracy, WPM, consistency and target prioritization, including when spell use is held constant; compare earned typing contribution against automatic spell scoring; inspect whether players can succeed or score highly primarily by bypassing typing. No numerical pass/fail thresholds or mechanics are authorized by this decision. Preserve current spell implementation work; any code changes require the normal AGENTS.md audit and approval workflow.

### D-120 — Arcane Trials: compact continuous controlled chaos, no mandatory three-phase structure (2026-11-23; renumbered from D-119)
_Renumbered from PR #22's "D-119", which collided with PR #21's typing-mastery D-119 recorded two hours earlier (D-101 rule: the newer is renumbered)._
_2026-11-23 · Owner-approved design refinement · Initial run duration: **Experimental** · Implementation: **Not verified** · Refines D-114, SCOPE-002 and any earlier 15–20 minute / three-phase trial proposal_

**Decision:** Arcane Trials should initially be prototyped as **compact, approximately 8–12 minute encounters**, subject to human playtesting. The previous **15–20 minute default target is superseded**. A **mandatory three-phase encounter structure is rejected** for the initial mode: do not force establish/complicate/prove or other fixed phase boundaries, artificial lulls, intermissions, or waiting for a wave to end. Keep the core typing-and-spellcasting loop continuously active. Pressure should evolve organically via concurrent urgency, scroll arrival timing, speed, positioning, and meaningful spell decisions, with peaks and recovery earned through play or naturally varying pressure. Readability, fairness, seeded determinism, and existing gameplay/scoring rules remain authoritative.

**Distinctive authored trial identities remain approved:** a trial can emphasize a spell, tactical condition, or spawn composition and use controlled randomness without imposing a shared three-act structure. Do not confuse a trial's *identity* or optional authored events with mandatory global phases. Advanced spawn patterns remain primarily Arcane Trials territory (D-107/D-109). Academy mastery, Arcane Trials survival, and Endless eventual defeat (D-114) remain unchanged.

**Scope and caution:** Arcane Trials remain Yellow/experimental; do not treat ~8–12 minutes as a fixed timer or a guarantee, and do not cut off an otherwise meaningful encounter solely to hit a duration. Future longer runs and optional phase-based variants can be explored separately, but are not the baseline or required prototype. Do not erase historical decision entries: mark their old duration/phase prescriptions as superseded by D-120 in current authority documents. Audit actual code before claiming this is implemented.

**Prototype acceptance:** test uninterrupted engagement, naturally fluctuating pressure, spell usefulness, average and outlier duration, readability, fairness, and replayability across representative player abilities. Prefer a minimal reversible tuning experiment using the existing Director; report differences and request owner feedback before expanding scope.

### D-121 — Crosswind Trial prototype: fixed baseline, 90 WPM reference, 560-scroll quota (2026-11-23)
_2026-11-23 · Owner decision after reviewing PR #23 and its simulations · Design status: **Approved** for the prototype · Values: **Experimental** · Answers Q-29, Q-30 (in part) and Q-31_

- **Q-29, adaptation:** the fixed, seeded, authored difficulty is the Arcane Trials baseline. Adaptation ('both', 'up') stays **Experimental**: selectable for comparison, not the default.
- **Q-30, calibration:** 90 WPM is the **initial calibration reference**, not a universal skill requirement. **Challenge tiers** are to be explored later, because the 160 WPM simulations show too little pressure (Deferred).
- **Q-31, ending:** keep the 560-scroll resolved quota for this prototype. Revisit time-based endings after human playtesting.
- **To check in playtesting (not yet verified):**
  - that the starting bank (one of each spell) doesn't hide an unsustainable spell economy;
  - that staggered arrivals are readable and fair in real play;
  - that the ending feels like surviving a trial, not finishing a word quota.
- **Scope:** no further Arcane Trials feature expansion until the owner has played the trial and given feedback.

### D-122 — Arcade-first menu prototype and mode separation
_2026-11-23 · Approved direction; implementation Experimental, not verified_

Owner approved a simplified player-facing menu: Academy, Arcade, Practice, and experimental Arcane Trials. Arcade is endless only, with adaptive Casual using Academy-earned spells and fixed Ranked unlocked after graduation. Arcade prioritizes baseline scrolls (plus spell scrolls), full scoring, and seed-fair competition. Casual has no difficulty selector. Practice is Free Type, Read & Type, and Battlefield Lab. Keep developer controls accessible without making them primary game modes.

The menu prototype in `dev/arcade-menu-alignment-20261123` is deliberately partial: Arcade uses existing apprenticeship Endless configurations, Ranked has one fixed local-record test profile rather than finalized presets or verified online leaderboards, Read & Type reuses Typing Trials, Battlefield Lab reuses Sandbox, and Free Type is visibly not implemented. No production deployment is claimed. Run `npm run check` and `npm run docs:check` before merge; audit balance and menu flow in browser.


### D-123 — Immediate gratification, progressive mastery (GAME-009)
_2026-11-23 · Owner-approved foundational principle · Implementation pending · Numerical tuning Experimental · Refines D-113, D-119 and GAME-002/GAME-005._

**Immediate gratification, progressive mastery (GAME-009, D-123).** Easy to type, hard to keep up, satisfying to master. Short words are legitimate gameplay at every difficulty. Opening Trial and early Academy should predominantly use familiar two- and three-letter words, with occasional four-letter words; establish frequent captures, Combo and Arcane Rush early through ordinary successful typing, not artificial reward grants. Build intensity primarily through spawn frequency, descent-speed variation, density and overlapping urgency, within readable and fair bounds. Gradually introduce longer words and jointly retune spawn rate and speed (including easing either when length increases); do not require all three levers to rise together. Retain short words for rhythm and recovery even in advanced play. Exact distributions, pressure envelopes and compensation are Experimental. Preserve scoring, spell identities, typing-only input, reserved spell-name prefix exclusions, deterministic replay, and mode-specific adaptation rules. Do not bias word choice toward reward triggers.

**Acceptance:** audit actual word bank, reserved prefixes, duplicate active words and generator fallback; ensure early vocabulary is predominantly 2–3 letters with occasional 4, measure time to first Combo/Rush, capture cadence, effective keystroke workload including Enter, urgency, idle time, spell opportunities and survival across skill levels. Compare seeded simulations and human play against current preview. Tune existing Director rather than adding mechanics; preserve Academy easing, fixed competitive/trial baselines and Endless escalation. Check save/replay compatibility and regression tests. Deploy only to dev preview after checks pass; main remains untouched.


### D-124 — Implementing D-123 in the Director and vocabulary (2026-11-23)
_2026-11-23 · Implementation record under the owner's D-123 assignment · Design authority: D-123 (GAME-009) · Every number: **Experimental** · Branch `dev/immediate-gratification-20261123` · Report: `immediate-gratification-report-2026-11-23.md`_

- **Supersedes:** D-098/D-101's Slow window ("about 3–6 letters"), and the Harvest "at most 3% of words at 4 letters or fewer" test, wherever D-123 differs. Harvest stays dominated by 6+ letters. The recognizable progression of D-101 is kept, just shorter early.
- **Length model (`DIRECTOR_TUNING.lengths`):**
  - Early window 2.2–3.7 letters (was 3–6), rising to 5.5–8 by Harvest and 6–9 at the end (were 6–9 and 6–10). `earlyCurve` 1.3.
  - New `availability` 0.35: library size counts as count^0.35 instead of √count, so the big 4–5-letter buckets no longer crowd out 2–3-letter words.
  - Pressure no longer tilts early words longer (`tiltShare` 0 → 1).
  - Short "rhythm" words stay in late play: the below-window tail is 3% → 20% of words, with its own `belowDecay` 0.85.
- **Coupled levers:** `letterRateMatch` 0.6 → 0.9. Spawn timing follows expected word length more closely: short words spawn more often, and spawning eases as words lengthen. Fall speeds and the D-116 controller are unchanged.
- **Opening Trial:** its last checkpoints hold more scrolls (14, 14, 16, 20, 26 instead of 12, 12, 12, 13, 15), so the climax still lasts about as long now that short words resolve faster. Its path and vocabulary are unchanged.
- **Fairness (D-123 audit):** the generator now skips any word equal to, or in a prefix relation with, a scroll on the field. Before, 0.04–0.5% of spawns duplicated an on-field word; now 0%. Reserved spell names were already excluded from the bank (verified by test).
- **Crosswind Trial (D-121 calibration kept):** vocabulary 0.35 → 0.52, so its word lengths (mean about 4.7) and its 90 WPM calibration stay as approved.
- **Unchanged:** scoring, Combo, Arcane Rush, spells, typing-only input, mode adaptation rules, and Endless escalation. Replays stay deterministic, but generation changed, so runs saved before this change replay differently.
- **Save compatibility:** the run ruleset is now `run-4`, so older checkpoint saves are discarded rather than replayed wrongly. Records start a new table; old ones are kept.


### D-125 — Practice suite and Play menu
_2026-11-23 · Owner-approved · Implementation pending · Tuning Experimental · Refines D-122; preserves GAME-001 and GAME-009._

Main menu: Play (Academy and Arcane Trials), Arcade (unchanged Casual/Ranked), Practice (Free Type, Read & Type, Sandbox), Codex, Options & Dev Tools. All Practice modes available immediately; no Academy prerequisites or progression/Arcade record effects. Back navigation returns to parent.

Free Type: unrestricted editable parchment, normal editing, punctuation, paragraphs and shortcuts; reuse satisfying typing sounds and restrained word completion feedback. No spells, score, Combo or Rush. Show current rolling, active-time average, peak and lowest valid WPM (five characters per standard word); experimental 10-second rolling window and 5-second inactivity threshold; exclude thinking pauses and paste from speed, avoid invalid startup extrema. No accuracy metric without reference. Word/character counts, elapsed/active time, hide stats, copy text, separate reset statistics and clear text, retain text during current game session. Keep writing private/local, no telemetry. No document management or cloud sync.

Read & Type: preserve existing transcription, passages, durations, accuracy and records; align presentation/feedback and WPM conventions where appropriate, add peak/lowest if straightforward; no rebuild.

Sandbox: replace Battlefield Lab label. Enter actual frozen empty battlefield; explicit Start, Pause, Resume, Reset (clears field, counters, effects, time and score; retains settings), exit to Practice. No defeat or Ward depletion; unblocked breaches increment session lost-scroll count with normal feedback. Independent controls for spawn frequency, descent speed, word-length profile (short/mixed/long), max active scrolls, progressive escalation (default off). Adjust before start or paused; generally affect future spawns. All eight spells available with independently toggleable unlimited charges by default; disabled spells cannot cast; preserve typed commands, effect durations and stacking rules. Spell-scroll drops independently toggleable. Scoring toggle suppresses score/Combo/Rush incentives and feedback when off; preserve ordinary gameplay and spell mechanics. Basic capture/loss, accuracy, WPM, spells cast and elapsed stats independent of scoring. Optional reproducible seed if straightforward. Isolate practice-only engine options; no changes to Academy/Arcade/Trials behaviour or records. Validate pause freezes simulation/effect timers, reset, repeated casts, disabled spells, no defeat, score-off behaviour, navigation, privacy and WPM edge cases. Run npm run check and npm run docs:check, update shared context and deploy/verify dev preview only; main untouched.

Deferred cosmetic identity: eventually allow player-selected spell-themed reset animations (e.g. FIRE burns parchment), potentially reusable cosmetic presets across interface actions. Purely cosmetic, no gameplay effects; do not implement or flesh out now.


### D-126 — Implementing D-125: Play menu and Practice suite (2026-11-23)
_2026-11-23 · Implementation record under the owner's D-125 assignment · Design authority: D-125 · Values: **Experimental** · Branch `dev/practice-suite-20261123`_

- **Menu:** the title offers Play, Arcade, Practice, Codex, and Options & Dev Tools.
  - Play holds the Academy and Arcane Trials (experimental). Arcade is unchanged.
  - Practice holds Free Type, Read & Type and Sandbox. All three are open from the start and never write progression, Arcade or Academy records.
  - Back and Esc return to the parent menu.
- **Free Type** (`src/typel/app.ts` `showFreeType`, `src/typel/practice.ts` `WpmTracker`, `countWords`):
  - **Parchment:** an editable native text area (normal editing, punctuation, paragraphs and shortcuts), with the existing key and backspace sounds and a restrained pulse on the word counter at each completed word.
  - **What counts toward speed:** only typed insertions (`beforeinput` insertText, insertLineBreak, insertParagraph), never pastes or drops. Five characters = one word.
  - **Measures:** rolling WPM over the last 10 s of active time, valid only after 10 s of typing. Active-time average, peak and lowest come from the valid rolling value. Gaps over 5 s add no active time, and the live value shows "paused".
  - **Also shown:** word and character counts, elapsed and active time.
  - **Controls:** hide statistics, copy text, reset statistics (keeps the text), clear text (keeps the statistics).
  - **Privacy:** the text is kept in memory for the game session only, never stored or sent. There is no accuracy metric.
- **Read & Type** (the former Typing Trials): the same passages, durations, accuracy and records. It is renamed, now returns to Practice, and adds peak and lowest WPM (5-second rolling window on correct characters).
- **Sandbox** (replaces the old endless "Battlefield Lab"):
  - **Battlefield:** it opens on the real battlefield, frozen and empty, with a settings panel. Start, Esc to pause, Resume, Reset (a fresh scene with the same settings) and Exit to Practice.
  - **Pace:** the classic fixed pace, with no Director and no adaptation (`sandboxPracticeConfig`). Controls cover spawn interval (0.3–4 s), fall time (3–20 s), word lengths (short 2–4, mixed 2–8, long 5–10), the maximum on the field (1–16) and progressive escalation (off by default).
  - **Spells:** each spell can be enabled and made unlimited (all eight unlimited by default; limited spells start with 3). Spell-scroll drops can be toggled (off by default).
  - **Scoring toggle:** off hides the score drums, plates, Combo and Rush tubes and their callouts, sounds and Runes. Mechanics are unchanged.
  - **Statistics** shown while paused, whatever the scoring setting: captured, lost, blocked, accuracy, WPM, spells cast and time. An optional seed replays the same sky.
  - **Live changes:** settings changed while paused apply to future spawns; existing scrolls keep their words.
- **Engine isolation:** a new `practice` engine option sets no defeat (an unblocked breach counts as lost, breaks Combo and plays its feedback, but never damages the Ward or ends the session) and unlimited spells (the charge is restored after each cast; effects, durations and stacking are unchanged). Two Sandbox-only methods, `updatePracticeConfig` and `setPracticeSpells`, throw outside Practice. No other mode passes these.
- **Not done:** the deferred spell-themed reset cosmetics (D-125). There is no in-run HUD control panel: settings are changed while paused, through the menu-style panel, since clicking is allowed only in menus (D-108).


### D-127 — One Academy campaign; a universal Casual Arcade curve (2026-12-04)
_2026-12-04 · Owner-approved (owner assignment, 2026-12-04, recorded verbatim in substance by the implementing session) · Exact tuning Experimental for owner playtesting · Supersedes the parts of D-115, D-116 and D-118 named below · Preserves GAME-001, GAME-009, D-121_

**Academy**
- Remove the Hardcore variant from the player-facing Academy experience. Provide one unified Academy campaign.
- Use approximately the current Hardcore spawn rate and descent speed, while retaining Normal's word-length distribution.
- Preserve standard scoring, spell mechanics and progression. Retain bounded adaptation where appropriate.

**Casual Arcade**
- Replace adaptive difficulty with one universal difficulty curve. Use Typing Maniac as the reference for level progression and difficulty scaling.
- Introduce cumulative score thresholds for advancing levels, and increase battlefield pressure progressively.
- Scale word-length weighting linearly toward longer words while always retaining meaningful representation of shorter words.
- Display the current level and the next score threshold.
- Treat exact tuning values as experimental for owner playtesting.

**Preserve:** Arcane Trials exactly as currently implemented (the owner is pleased with their difficulty); Ranked Arcade; Practice; existing spell identities, scoring mechanics, audiovisual presentation and developer controls.

**Supersedes:** D-115's "unlock the next apprenticeship plus optional stage-themed Hardcore" and "Hardcore … for returning players" (clearing an apprenticeship now unlocks only the next one); D-116's "Hardcore retains a fixed, reproducible profile" for the Academy; D-118's Academy Hardcore implementation (fixed seed, no adaptation, carried Ward). Casual Arcade's adaptive Endless (D-122) is replaced. Ranked Arcade, which reuses the Hardcore Endless profile, is unchanged.


### D-128 — Implementing D-127 (2026-12-04)
_2026-12-04 · Implementation record under the owner's D-127 assignment · Every number: **Experimental** · Branch `dev/unified-difficulty-20261204` · Report: `unified-difficulty-report-2026-12-04.md`_

- **Unified Academy** (`src/typel/apprenticeship.ts`):
  - New rules value `'academy'` (`ACADEMY_RULES`), used by the app for the Opening Trial, every apprenticeship and its Endless. The `'normal'` and `'hardcore'` profiles remain as classic references for simulation and tests; the player no longer chooses.
  - **From Hardcore:** each checkpoint's arrival and descent levers: spawn interval, fall speed, maximum on field, quota, opening scrolls, boss ramp (`withHardcorePace`).
  - **From Normal:** everything else. The Director runs in Normal mode, so word lengths and the length × speed mix are Normal's. Ward damage per miss and per-checkpoint restoration, standard scoring (the engine's Hardcore scoring flag is off), spells, progression, and bounded two-way adaptation (D-116 `both`; Endless `up`) are all Normal's.
  - **Calibration:** a new optional `DirectorSpec.pace` multiplies spawn intervals and fall times. `ACADEMY_PACE` = spawn 0.82, fall 0.87, calibrated by seeded simulation so that scrolls per minute and mean fall time track the former Hardcore within about 2% (160 WPM) and 5% (70 WPM). Mean word length stays within 0.05 letters of Normal at 160 WPM, and within about 0.2 at 70 WPM, where runs are short.
  - **UI:** the Normal/Hardcore switch, Hardcore seeds, the "Hardened" triumph and Hardcore wording in the Academy, Codex and Options are removed. Saved Hardcore progress stays in the save, unused.
  - **Saves:** the run ruleset is now `run-5` (old checkpoints are discarded, not replayed wrongly). Academy records and the Opening Trial best start a new table; old ones are kept.
- **Casual Arcade** (`src/difficulty/ArcadeCurve.ts`; engine option `arcade`; `src/typel/app.ts` `startArcade`):
  - **Engine:** the classic pace with no Director and no adaptation. The engine moves up a level inside its fixed tick when the score reaches the next cumulative threshold (`arcadeLevelChanged` event, `arcadeLevel` getter), so runs stay deterministic. Levels never go down.
  - **Thresholds:** the first step is 1,200 points, and each step is 10% larger than the last.
  - **Per level** (linear over 30 levels, then +2% per level, never below a 260 ms spawn floor or a 3 s fall time):
    - typing demand rises from 28 to 120 gameplay WPM;
    - fall time drops from 14 to 6 seconds;
    - the maximum on the field rises from 5 to 14;
    - length weights move linearly from mostly 2–3 letters to 2–10 letters. Words of three letters or fewer are 78% of words at level 1 and never fall below 21%.
  - **HUD:** the banner shows "Arcade · Level N" and "Level N · next level at X", with a level-up flourish. The results show the level reached.
  - **Records:** Casual records use a new key, `arcade:casual:curve-1`; the adaptive-era record is kept.
- **Unchanged:** Arcane Trials (no `pace`; same profile), Ranked Arcade (`apprenticeshipEndless('hardcore', 9)`), Practice, spells, scoring, audiovisuals and developer controls. The battlefield progress line drops the word "Normal"; "Hardcore" still shows wherever the Hardcore flag is set.
- **Verification:** `tests/unified-difficulty.test.ts` (11 tests), the full suite, and seeded simulations (`tools/unified-difficulty-report.ts`). Not human-playtested.


### D-129 — Academy rebalance: immediate enjoyment, frequent spellcasting, progressive mastery (2026-12-05)
_2026-12-05 · Owner-approved (owner assignment, 2026-12-05, recorded in substance by the implementing session) · Exact tuning Experimental for owner playtesting · Builds on D-127 · Supersedes, for the Academy only, the shared charge pool (D-048, D-057) · Preserves GAME-001, GAME-002, GAME-009, D-112, D-123_

- Rebalance the Academy around immediate enjoyment, frequent spellcasting and progressive mastery.
- Preserve the current word-length progression and distribution. Increase battlefield difficulty only through spawn frequency, descent speed and pressure patterns.
- Create more pronounced pressure peaks and meaningful recovery periods. Spells should feel necessary, rewarding and tactically useful.
- Substantially increase spell-scroll collection opportunities, including before major pressure peaks.
- In the Academy, each learned spell has an independent maximum of eight charges, replacing the shared capacity restriction.
- Explore shorter, more intense Academy encounters by adjusting quotas and examination durations where appropriate.
- Preserve the spell-free Opening Trial, organic spell discovery, existing spell effects, scoring and progression.
- Retain bounded difficulty adaptation without neutralizing the benefits of spellcasting.
- Leave Arcade, Arcane Trials and Practice unchanged. Centralize the experimental tuning values.

**Scope note (implementing session):** the owner sent this brief together with the D-127 assignment. "Leave Arcade unchanged" is read as the scope of this rebalance, so the D-127/D-128 Casual Arcade curve stands and this change does not touch Arcade further. **Recommended — not approved:** the owner should confirm this reading at the next playtest.


### D-130 — Implementing D-129 (2026-12-05)
_2026-12-05 · Implementation record under the owner's D-129 assignment · Every number: **Experimental** · Branch `dev/unified-difficulty-20261204` · Report: `academy-rebalance-report-2026-12-05.md`_

- **Central tuning:** `ACADEMY_TUNING` in `src/difficulty/AcademyTuning.ts` holds every Academy value: the D-128 pace (moved here unchanged), the rhythm, drops, charge bank, encounter scales and adaptation. Arcade, Arcane Trials and Practice never read it.
- **Rhythm** (`DirectorSpec.rhythm`, Academy apprenticeships and their Endless only):
  - **Peaks:** event spawn compression ×1.8 (within the existing 75 % cap), extra scrolls together ×1.5, fall time up to 18 % shorter at full strength.
  - **Rests:** the recovery after each surge lasts 2× longer. During it the spawn interval is up to 60 % longer, fall times up to 22 % longer, up to 2 fewer scrolls together, and short bursts do not compress spawning.
  - **Word lengths:** the Director computes the pressure that picks lengths and the length × speed mix without the rhythm. Tests show the envelopes' pressure, mix, length window and planned lengths are identical with and without it.
- **Spell economy** (`DifficultyConfig.academy`, set by `withDirector` for `'academy'` rules):
  - **Drops:** the spell-scroll chance is 0.20 per spawn (was 0.144), wherever the classic level already dropped scrolls, so organic discovery is unchanged. In the 7 seconds before a major surge (or a fixed boss swell) it is 0.50. It is still one seeded draw per spawn, so replays line up. The engine asks the Director's new `surgeAhead`, which consumes no draws.
  - **Bank:** each spell holds up to 8 charges independently (`GameEngine.spellBank`), with no shared pool and no trimming on a slip. A scroll for a full spell fizzles for the usual consolation points. The developer per-spell cap toggle (D-115) still applies on top. The shelf reads "up to 8 each".
- **Adaptation:** the D-116 controller keeps its bounds and its two-way (Endless: up-only) mode. In the Academy every cast (not only the field-clearing spells) blocks any rise for 8 s (was 3 s). If a spell empties the field, the next scroll waits up to 1.6 s (was 0.65 s).
- **Encounters:** Learn + Master quotas ×0.7 (at least 8 per checkpoint); Boss Examination timers ×0.8 (60–100 s → 48–80 s).
- **Unchanged:**
  - **Opening Trial:** keeps the D-128 pace with no rhythm and no spell rules.
  - **Spells, scoring and progression:** unchanged. Spell effects, scoring, the spell order, learned spells, introduced spells and starting banks stay as they were.
  - **Other modes:** Arcade (Casual curve and Ranked), Arcane Trials and Practice are unchanged.
  - **Reference profiles:** `'normal'` and `'hardcore'` remain reference profiles. `'academy-d128'` (`ACADEMY_BASELINE_RULES`) recreates the pre-rebalance Academy for comparison only.
- **Saves:** run ruleset `run-6`. Old checkpoints are discarded rather than replayed under new rules, and Academy records start a new table.
- **Results** (seeded simulation, casting typist, controller on; see the report):
  - apprenticeships are about 25–33 % shorter;
  - surge arrivals are 7–55 % higher with fall times about 1.2 s shorter, while rest arrivals are 17–61 % lower;
  - overall scrolls per minute are within −4 % to +18 %;
  - spell scrolls are about 1.6–2.3× more frequent, and casts per minute are several times higher (up to 10×);
  - mean word length is within 0.06 letters and the share of words of 3 letters or fewer within 3 points.
  - Without casting, the same typist suffers far more breaches than before, so spells are now needed. With casting, breaches mostly fall.
- **Verification:** `tests/academy-rebalance.test.ts` (16 tests: tuning flow, spell availability, charge limits, rhythm, adaptation, checkpoint restoration, encounter duration), updated `tests/unified-difficulty.test.ts`, the full suite, and `tools/academy-rebalance-report.ts`. Not human-playtested.


### D-131 — Academy difficulty rhythm: shorter lulls and the spell loop (2026-12-07)
_2026-12-07 · Owner-approved design direction (owner brief "TypeL — Difficulty Rhythm, Spell Economy and Arcade 100", section 1, recorded in substance by the implementing session) · All numerical tuning Experimental · Refines D-129 · Preserves GAME-001, GAME-002, GAME-009, D-112, D-123_

- Human playtesting shows the overall Academy difficulty is good, but the lulls between exciting moments are too long.
- The most enjoyable play is currently in Endless, where frequent spellcasting depletes reserves and creates an incentive to actively seek new spell scrolls.
- Make this a fundamental part of TypeL's general spell-enabled gameplay loop: **Pressure → Casting → Depletion → Seeking spell scrolls.**

**Scope note (implementing session):** only section 1 of the brief reached the session; the sections its title names ("Spell Economy" and "Arcade 100") did not arrive. This entry records only what was received. D-132 applies the loop to the Academy (its apprenticeships and their Endless), the spell-enabled mode section 1 is about. Arcade, Arcane Trials and Practice are unchanged until the remaining sections arrive. **Recommended — not approved:** the owner should confirm this scope and send the missing sections.


### D-132 — Implementing D-131: the spell loop in the Academy (2026-12-07)
_2026-12-07 · Implementation record under the owner's D-131 direction · Every number: **Experimental** · Branch `dev/apprenticeship-prototype-20261119` · Report: `spell-loop-report-2026-12-07.md` · Supersedes, for the Academy, D-130's bank of 8, its rest shape and its drop rule_

- **Central tuning** (`src/difficulty/AcademyTuning.ts`): `ACADEMY_TUNING` holds the live values. `ACADEMY_D130_TUNING` freezes D-130 for comparison, used by the new `'academy-d130'` rules (`ACADEMY_D130_RULES`, simulation and tests only).
- **Pressure (shorter lulls):**
  - **Event gaps:** the new `AcademyRhythm.eventGap` (0.7) brings pressure events and surges closer together in Learn, Master and the boss's short events. Endless keeps its own shrinking gaps.
  - **Rests:** the rest after a surge is a short breath: stretch 1.25× (was 2×), spawn up to 40 % slower (was 60 %), fall up to 12 % slower (was 22 %), 1 fewer scroll together (was 2).
  - **Peaks:** slightly softer than D-130, spawn compression ×1.6 (was 1.8) and falls up to 14 % faster (was 18 %). This keeps the overall difficulty the owner liked, since peaks now come more often.
  - **Word lengths:** the Director keeps two timelines from the same seed. The denser one drives arrivals, fall speed, the event shown and `surgeAhead`. Word-length pressure, the mix and planned lengths still read the original timeline, so they are identical with or without `eventGap` (tested).
- **Casting → depletion:** each learned spell holds up to **4** charges (was 8), so a few casts empty it. Starting banks (3 of the taught spell, 1 of others) fit unchanged.
- **Seeking:** still one seeded draw per spawn, so replays line up (`GameEngine.spawn`, `bankEmptiness`, `scrollWeights`).
  - **Base chance:** 0.12 per spawn with a full bank, rising linearly to 0.24 when every learned spell is empty (`depletionDropBonus` 0.12).
  - **After a surge:** at least 0.35 during the rest that follows it (`postSurgeDropChance`), but only while some learned spell has room.
  - **Before a surge:** at least 0.35 in the 5 s before it (`preSurgeDropChance`; D-129 asked for scrolls before peaks; was 0.50 / 7 s).
  - **Which spell:** a full spell is drawn at 0.2× its usual weight (`fullSpellWeight`), so scrolls mostly refill what was spent. With everything full, plain weights apply and the scroll fizzles for points as before.
  - These rules read only charges the shelf shows; word generation is untouched (D-058).
- **Player-facing:** the shelf reads "up to 4 each" (from the engine). The Codex's "Spell charges" rule describes the loop.
- **Saves:** run ruleset `run-7`. D-130 checkpoints are discarded rather than replayed under new rules, and Academy records start a new table.
- **Simulation tooling:** `DirectorSimulation` gains a seeking typist (`Typist.seeks`, `seekTarget`), `bankFill`, per-sample `bankFill`/`emptySpells` and `RunReport.fizzles`. The new `tools/spell-loop-report.ts` measures lulls and the loop.
- **Results** (4 seeds, casting and seeking typist; see the report):
  - **Lulls:** mean 5.8 → 3.6 s, longest (p90) 9 → 6 s, time in lulls 49 % → 36 %.
  - **Difficulty:** clear rates unchanged in every row except Exam 9 at 60 WPM (25 % → 50 %).
  - **Late exams:** 5–20 % more casts and fewer fizzled scrolls.
  - **Early exams:** the synthetic typist rarely needs spells in Exams 1–3, so it barely casts there. Human playtest needed (Q-38).
- **Unchanged:** the Opening Trial (spell-free, no rhythm), spell effects, scoring, progression, adaptation bounds and spell relief, encounter lengths, Arcade (Casual and Ranked), Arcane Trials and Practice.
- **Verification:** `tests/spell-loop.test.ts` (11 tests), the updated `tests/academy-rebalance.test.ts` (D-130 claims now checked on its frozen profile), the full suite (`npm run check`), and `tools/spell-loop-report.ts`. Not human-playtested.


### D-133 — Difficulty rhythm, spell economy and Arcade — The Hundred Levels (2026-12-07)
_2026-12-07 · Owner-approved (owner brief "TypeL — Difficulty Rhythm, Spell Economy and Arcade 100", received in full; recorded in substance) · All numerical tuning Experimental · Completes D-131 (which recorded only §1's opening) · Supersedes D-127's Casual Arcade curve · Preserves GAME-001, GAME-002, GAME-009, D-107, D-108, D-115, D-123_

**Philosophy:** *Easy to type. Hard to keep up. Magic to survive. Satisfying to master.*

**1 · Academy difficulty refinement.**
- **Problem and model:** the overall Academy difficulty is good, but the lulls between exciting moments are too long. Make Endless's loop fundamental to spell-enabled play: **Pressure → Casting → Depletion → Seeking spell scrolls → Replenishment → Pressure.**
- **Initial experiments:**
  - recovery duration ×1.0 (was 2.0);
  - recovery spawn-interval increase 20–30 % (was 60 %);
  - recovery fall-time increase 5–10 % (was 22 %);
  - recovery active-scroll reduction at most 1 (was 2);
  - post-cast adaptive relief 4–6 s (was 8);
  - post-clear idle pause 0.65–0.9 s (was 1.6).
- **Pressure:** more frequent meaningful peaks without substantially higher maximum intensity. Preserve vocabulary progression, encounter lengths and overall difficulty as closely as possible. Favour recovery earned through typing and spells over prolonged artificial recovery.
- **Spell supply:** a more consistent supply instead of excessive pre-surge replenishment. Encourage frequent casting (initially about one cast every 10–15 s of engaged play) without mandatory casts. Players should regularly run low and value new scrolls. No guaranteed emergency drops or artificial depletion.
- **Bank:** retain existing capacity initially, and measure whether stockpiling undermines the loop.
- **Opening Trial:** stays spell-free.

**2 · Arcade — The Hundred Levels** (replaces the Casual Arcade curve).
- **Levels:** exactly 100. All eight spells from level 1, independent of Academy progress; charges only from scroll captures.
- **Score:** each level has a point requirement, and cumulative score advances (several levels at once where legitimate). Show the current level, the next requirement and progress toward it.
- **Continuity:** the battlefield is continuous, with no Ward restoration, clearing, spell refill, Combo or Rush reset at transitions. No adaptation.
- **Ending:** level 100 should be practically impossible even for an exceptional typist. Clearing it is an exceptional victory; losing the Ward ends the run.
- **Difficulty:** one linear baseline over all 100 levels (replacing the 30-level ramp and later escalation), with bounded, seeded variation of spawn frequency and descent within each level.
- **Words:** D-123 continues. Early levels are mostly short words, longer words grow gradually, and short words stay meaningful at level 100. Coordinate vocabulary, spawn, descent and density. Preserve readability, avoid unavoidable simultaneous breaches, and never invalidate existing trajectories at a transition.
- **Spell-scroll mix:** every spell is nonzero throughout. The distribution shifts linearly in the canonical order, from SLOW 30 / BARRIER 25 / WIND 20 / FIRE 9 / ICE 7 / SHOCK 4 / ALTER 3 / HARVEST 2 % at level 1 to 9 / 9 / 10 / 12 / 13 / 15 / 14 / 18 % at level 100. Overall frequency is tunable on its own.
- **Thresholds:** linearly increasing steps, initially 5,000 points for level 1 and +250 for each later level. Calibrate against actual scoring.

**3 · Preserve:**
- spell identities and casting; scoring, Combo and Rush formulas;
- Academy progression and bounded adaptation; typing-only play; audiovisuals;
- Ranked Arcade (separate, unchanged); Arcane Trials and Practice; developer controls; seeded determinism and replay.

Version affected records and saves.

**4 · Verify and report:**
- **Pressure:** low-pressure periods; captures per minute.
- **Spells:** casts and acquisitions; low reserves; stockpiling and wasted scrolls.
- **Survival:** breaches and survival across abilities.
- **Arcade:** level progression and time per level; actual spell distribution; escalation over 100 levels; whether exceptional simulated typists reach or clear level 100.
- **Honesty:** distinguish automated verification from human playtesting.

**5 · Shared context and deployment:** update the Production Bible, decision register, system map, open questions and docs. Deploy to the development preview only; do not modify stable production.

**Note (implementing session):** D-131/D-132 were built from §1's opening only. Two of their choices conflict with the full brief: a bank of 4, and drops driven by need. Both are superseded by D-134.


### D-134 — Implementing D-133 §1: Academy rhythm and steady spell supply (2026-12-07)
_2026-12-07 · Implementation record under D-133 · Every number: **Experimental** · Branch `dev/apprenticeship-prototype-20261119` · Report: `difficulty-rhythm-and-arcade-report-2026-12-07.md` · Supersedes D-132's bank of 4, its need-driven drops and its rest values_

- **Tuning** (`ACADEMY_TUNING`, `src/difficulty/AcademyTuning.ts`). `ACADEMY_D132_TUNING` freezes D-132 for comparison (`'academy-d132'` rules, never in play).
- **Recovery** (the owner's ranges):
  - the rest after a surge lasts as long as the shared recovery (stretch 1.0, was 2.0 in D-130);
  - spawn up to 25 % slower (was 60 %);
  - fall up to 8 % slower (was 22 %);
  - at most 1 fewer scroll (was 2).
- **Relief and idle:** post-cast relief 5 s (was 8); post-clear idle pause 800 ms (was 1,600).
- **Peaks:** more frequent, through D-132's denser timeline (`eventGap` 0.7). They are no stronger than D-130's: spawn compression ×1.6 (D-130 1.8), falls up to 14 % faster (D-130 18 %), extra scrolls ×1.5 (same). Word-length pressure still reads the original timeline (tested).
- **Supply:** a steady 0.22 per spawn (D-130 0.20); at least 0.32 in the 5 s before a surge (D-130 0.50 for 7 s). D-132's depletion bonus, post-surge boost and full-spell down-weighting stay in the engine but are off here. No emergency drops.
- **Bank:** 8 charges per spell (D-130's capacity), as D-133 asks, so stockpiling can be measured.
- **Unchanged:** encounter lengths, pace, adaptation bounds, the Opening Trial, spell effects and scoring.
- **Codex:** the "Spell charges" rule describes the loop with 8 charges.
- **Saves:** run ruleset `run-8`.
- **Results** (seeded simulation; see the report):
  - lulls are shorter in every row (mean 5.8 → 3.6 s, p90 9 → 6 s, time in lulls 49 % → 36 %);
  - clears are unchanged or better, and minutes and captures per minute are unchanged;
  - from Exam 7 the typist casts every 7–11 s;
  - **in Exams 1–5 it casts far less, and the bank stockpiles (≥ 75 % full 70–90 % of the time in Exams 1–3).** This is the measurement D-133 asked for. Not acted on, pending the owner (Q-39).
- **Verification:**
  - `tests/spell-loop.test.ts` (reworked: D-134 values, D-132 capability on its frozen profile);
  - `tests/academy-rebalance.test.ts`; the full suite; `tools/spell-loop-report.ts` (now with captures, acquisitions, lost scrolls and stockpiling).
  - Not human-playtested.


### D-135 — Implementing D-133 §2: Arcade — The Hundred Levels (2026-12-07)
_2026-12-07 · Implementation record under D-133 · Every number: **Experimental** · Branch `dev/apprenticeship-prototype-20261119` · Report: `difficulty-rhythm-and-arcade-report-2026-12-07.md` · Supersedes D-128's Casual curve (kept as `ARCADE_D128_TUNING` for comparison)_

- **Curve** (`ARCADE_TUNING`, `src/difficulty/ArcadeCurve.ts`):
  - **Levels:** `maxLevel` 100; one linear baseline over all 100 levels, with no later escalation.
  - **Demand:** 28 → 280 gameplay WPM. Fall time 14 → 3 s; 5 → 16 scrolls on the field. The 260 ms spawn floor and 3 s fall floor are unchanged.
  - **Word lengths:** D-128's start and end tables, now spread over 100 levels. Words of 3 letters or fewer: 78 % at level 1, 21 % at level 100.
  - **Thresholds:** `arcadeThreshold` takes `stepIncrement`, giving steps of 5,000 + 250 × (level − 1). Clearing level 100 takes 1,737,500 points. `arcadeLevelFor` returns 101 once the last level is cleared, and can cross several levels at once.
- **Variation:** `arcadeVariation` returns seeded, bounded multipliers on spawn interval (±18 %) and fall time (±10 %) from two slow waves (23 s and 9 s). It is a pure function of time and seed, applied in `GameEngine.pace`.
- **Spells:**
  - **Availability:** all eight from level 1 (`startArcade`). Charges come only from scrolls, in the existing shared pool.
  - **Mix:** `arcadeSpellWeights` interpolates the owner table linearly and keeps every spell above zero. It reaches the engine through the new `DifficultyConfig.spellDropWeights` (used by `scrollWeights`). Overall frequency is `ARCADE_TUNING.spells.dropChance` (0.144).
- **Continuity and fairness:**
  - **Level changes:** a level change swaps only the config for future spawns. Scrolls on the field keep their speeds, and Ward, charges, Combo and Rush carry on (tested).
  - **Fair spawning:** Arcade scrolls now get the Director's fair-landing and no-overtaking rules (`fairSpeed`, `overtakes`), so no two scrolls are made to land together.
- **Victory:** clearing the last level emits `arcadeCleared` and ends the run `'won'`. The results read "all one hundred levels cleared".
- **HUD:** `arcadeLine` (`src/typel/arcadeHud.ts`) shows the level, the next requirement and progress ("Level 12 of 100 · 61% to 90,000"). The level-up flourish shows "Level N of 100". The menu and Codex describe The Hundred Levels.
- **Records:** new key `arcade:casual:hundred-1`. The adaptive-era and D-128 tables are kept and never compared.
- **Unchanged:** Ranked Arcade (`apprenticeshipEndless('hardcore', 9)`), Arcane Trials and Practice.
- **Results** (seeded simulation; see the report):
  - no typist clears level 100 (240 WPM: level 92 on average, best 95; 200 WPM: 85; 120 WPM: 55; 60 WPM: 29);
  - runs last 27–44 minutes, with about 0.3–1.5 minutes per level;
  - the spell mix that fell matches the table.
- **Verification:** `tests/arcade-hundred.test.ts` (14 tests); updated `tests/unified-difficulty.test.ts`; the full suite; `tools/arcade-hundred-report.ts`. Not human-playtested.


### D-136 — Arcade holds up to 8 charges per spell (2026-12-07)
_2026-12-07 · Owner-approved (owner message, 2026-12-07: "Arcade mode has a 8 total spell scroll stack. it should be 8 stack per spell") · Value Experimental · Supersedes, for Casual Arcade (The Hundred Levels), D-135's shared pool · Answers Q-40's charge-pool question · Preserves GAME-001, D-058, D-115_

- **Rule:** in The Hundred Levels each spell holds up to 8 charges of its own, as in the Academy (D-130, D-134). The shared pool (8 → 12 with clean captures) no longer applies there, and a typing slip never trims charges. A scroll for a full spell fizzles for the usual consolation points.
- **Implementation:**
  - `DifficultyConfig.spellBank` (validated, whole number ≥ 1), set on every level by `arcadeLevelConfig` from `ARCADE_TUNING.spellBank` (8) in `src/difficulty/ArcadeCurve.ts`;
  - `GameEngine.spellBank` reads `config.spellBank`, falling back to `config.academy.spellBank`; `collect`, `shrinkPool` and the starting charges use it;
  - the Academy's need-driven drop rules (`bankEmptiness`, `fullSpellWeight`) stay Academy-only;
  - the shelf reads "up to 8 each" from the engine; the Codex rules on spell charges and The Hundred Levels say so.
- **Scope (implementing session):** "Arcade mode" is read as Casual Arcade, The Hundred Levels. D-133 keeps Ranked Arcade separate and unchanged, so Ranked keeps the shared pool. **Recommended — not approved:** the owner should say if Ranked should change too.
- **Unchanged:** the scroll mix and drop chance, thresholds, pace, spell effects, scoring, the frozen `ARCADE_D128_TUNING` (shared pool), Ranked Arcade, Arcane Trials, Practice and the Academy.
- **Records:** Casual records move to `arcade:casual:hundred-2`; `hundred-1` (shared pool) is kept and never compared.
- **Verification:** `tests/arcade-hundred.test.ts` (2 new tests: every level carries the bank, D-128 and Ranked do not; each spell fills to 8 on its own, the ninth fizzles, and a slip keeps all charges) and the full suite. The simulation figures in D-135 assumed the shared pool and were not re-run. Not human-playtested.


### D-137 — Core gameplay refinement: early spell dependency, Arcade engagement, spell economy (2026-12-07)
_2026-12-07 · Owner-approved (owner brief "TypeL — Core Gameplay Refinement", 2026-12-07, recorded in substance) · All numerical balancing Experimental pending human playtesting · Builds on D-123, D-133–D-136 · Preserves GAME-001, GAME-002, GAME-009, D-107, D-108, D-112, D-115_

**Philosophy:** *Easy to type. Hard to keep up. Magic to survive. Satisfying to master.* The three priorities are one balancing exercise.

**1 · Early Academy spell dependency.**
- **Problem:** the later Academy creates frequent casting, depletion and decisions; the early apprenticeships do not. Simulated banks sit mostly full, most claimed scrolls are wasted, and a 90 WPM typist rarely casts.
- **Direction:** bring the later Academy's qualities into the early apprenticeships without requiring advanced typing.
  - Use more frequent and intense battlefield pressure, chiefly spawn frequency, descent speed, scrolls together and overlapping urgency.
  - Preserve the accessible early word lengths and natural peaks and valleys; avoid long stretches without decisions.
  - The spell being taught should have clear tactical value. Players may be overwhelmed and regain control with spells.
  - Adaptation must not keep players from needing magic, and stays bounded. No mandatory casting or scripted failures.
- **Opening Trial:** stays spell-free. Spell utility is discovered through play, not text.

**2 · Arcade immediate engagement.**
- **Structure:** keep The Hundred Levels as Casual Arcade's structure, and make it engaging from its opening minutes.
- **Early play:**
  - raise the initial intensity where needed;
  - bring meaningful spawn and descent fluctuations from the earliest levels, with stronger internal fluctuations instead of relying only on level advancement;
  - offer frequent captures, attainable Combos, Arcane Rush and spell decisions;
  - keep early vocabulary mostly 2–3-letter words.
- **Curve:** recalibrate the start and the linear endpoints together, progressively demanding across all 100 levels. Each level should itself be engaging; do not make Arcade exciting merely by accelerating players through levels.
- **Thresholds:** keep the point thresholds initially, and change them only if testing shows they materially undermine pacing (with documented justification).
- **Preserve:**
  - exactly 100 levels;
  - a universal, non-adaptive, linear curve;
  - a continuous battlefield and cumulative score;
  - all eight spells from level 1, weighted progressively toward later spells;
  - short words at every level;
  - Level 100 practically impossible even for exceptional humans, with exceptional victory on clearing it.

**3 · Spell economy calibration.**
- **The loop:** Pressure → Casting → Depletion → Seeking spell scrolls → Replenishment → Pressure is fundamental to spell-enabled play.
- **What to calibrate jointly:** pressure, acquisition, consumption, distribution, inventory use, time depleted, time stockpiling and scrolls wasted on full inventories.
- **Capacity:** keep 8 charges per spell in the Academy and Casual Arcade. Do not reduce capacity to manufacture scarcity; first establish natural demand. Supply parameters may be tuned.
- **No manipulation:** no guaranteed emergency drops, artificial depletion, forced casting or hidden manipulation.
- **Cadence reference:** about one cast every 10–15 s of engaged play, more in intense encounters. A reference, not a quota.

**Verification:** compare against D-136 with several typing abilities and seeds, measuring:
- peaks and lulls; captures; first Combo and Rush; first useful cast;
- casts and acquisitions; inventory states; waste;
- breaches, survival and completion;
- Arcade progression, time per level and run length; Arcade's first 3–5 minutes; the highest level exceptional simulated typists reach.

Use casting and non-casting typists, and do not optimize solely around synthetic typists.

**Preserve:** spell identities and casting; scoring, Combo and Rush formulas; typing-only play; Academy progression and discovery; the vocabulary philosophy; determinism, readability and fairness; Ranked Arcade; Arcane Trials; Practice; developer controls; audiovisuals. No new spells, scroll variants, relics, modes or unrelated features.

**Deployment:** update the Production Bible, register, system map, open questions and player-facing text; version records and saves; deploy to the development preview only.


### D-138 — Implementing D-137 (2026-12-07)
_2026-12-07 · Implementation record under D-137 · Every number: **Experimental** · Branch `dev/apprenticeship-prototype-20261119` · Report: `core-refinement-report-2026-12-07.md` · Supersedes, for Exams 1–5, D-134's single Academy profile, and D-135's Arcade start, variation and flat drop chance_

**Comparison profiles.** The D-136 state is frozen for simulation and tests only:
- `ACADEMY_D136_TUNING`, used by the `'academy-d136'` rules (`ACADEMY_D136_RULES`);
- `ARCADE_D136_TUNING`.

**Priority 1 — early Academy** (`ACADEMY_TUNING.early`, `academyExamProfile`, `src/difficulty/AcademyTuning.ts`).
- **Shape:** each value applies in full at Exam 1 and fades linearly to the D-134 base by Exam 6. Exams 6–9, every Endless and the Opening Trial are unchanged (tested).
- **Battlefield** (spawn, descent, scrolls together and peak frequency only):
  - **Pace:** fall time ×0.92 (spawn unchanged).
  - **Peaks:** spawn compression +0.8 (1.6 → 2.4), extra scrolls together +2.5 (1.5 → 4.0), falls up to 16 % faster (14 % → 30 %).
  - **Frequency:** event gaps ×0.75, so peaks come more often.
  - **Words:** word lengths are untouched; the length plan is identical spawn by spawn (tested).
- **Supply:** spell-scroll chance 0.08 per spawn at Exam 1 (base 0.22). The pre-surge rise keeps its proportion. Supply now follows the demand the battlefield creates.
- **Adaptation:** a new optional `DirectorSpec.adaptation` (`AdaptationProfile`, validated), used only here.
  - **Easing floor** (`easeFloor`): −0.5 (shared −0.6). Adaptation still eases for strugglers, but less far.
  - **Hold through surges** (`holdSurges`): no easing during an authored surge; a breach still eases at once.
  - **Adaptive descent** (`fallGain`): 0.5. Fall time × exp(−gain × offset), so a comfortable typist meets faster scrolls and a struggling one slower ones. Speed only; the Director's length choice never sees it (tested).
  - **Utilization target** (`target`): 0.8 (shared 0.6).
  - **Wiring:** `PressureController` takes the profile; the engine passes `fallScale` to the Director and the surge flag to the controller.
- **Unchanged:** the 8-charge bank, spells, starting banks, relief and idle values, quotas and boss timers.

**Priority 2 — Arcade** (`ARCADE_TUNING`, `src/difficulty/ArcadeCurve.ts`).
- **Start:** demand 32 gameplay WPM (was 28), fall 13 s (was 14), 5 scrolls together. The top is unchanged (280 WPM, 3 s, 16). Still one straight line over 100 levels.
- **Variation:** arrivals ±25 % (was ±18 %), descent ±12 % (was ±10 %).
- **Swells** (new `swells`, `arcadeSwell`): every 14–24 s, a seeded swell of 8 s. At its height, spawn ×0.35, fall ×0.75 and 3 more scrolls together. Pure and cached per seed, so replays match (tested). The engine keeps the 260 ms spawn floor and, with swells, a 3 s fall floor (`ArcadeCurve.spawnFloorMs`, `fallFloorSeconds`); at most 16 scrolls.
- **Supply:** the spell-scroll chance falls linearly from 0.16 at level 1 to 0.04 at level 100 (`spells.dropChanceEnd`, `arcadeDropChance`). Spells come quickly at the start, and charges are worth weighing at the top. The spell mix, the bank of 8, thresholds and word lengths are unchanged.

**Priority 3 — economy.** Covered by the supply and pressure changes above. Capacity unchanged, and no emergency drops, forced casting or artificial depletion.

**Player-facing:** the Codex rules "Adaptation", "The Hundred Levels" and "Difficulty" describe the early surges, the swells and the scarcer top-level scrolls.

**Saves and records:** run ruleset `run-9`. Casual Arcade records move to `arcade:casual:hundred-3`; the older tables are kept and never compared.

**Tooling:** `tools/core-refinement-report.ts` measures every metric the brief lists, against D-136, with casting and non-casting typists.

**Results** (4 seeds; see the report):
- **Early Academy:**
  - **Spells matter:** without casting, Exams 1–4 typists suffer 5.5–20 breaches; with casting, 0–7. At D-136 casting saved at most a few.
  - **Cadence:** Exams 1–3 cast 0.4–3.1 times a minute (was 0–1.2), and Exams 4–5 2.9–5.2 (was 1.8–3.8).
  - **Waste:** claimed scrolls wasted on a full spell, 27–72 % in Exams 1–2 (was 75–94 %).
  - **Completion:** everyone still clears.
- **Arcade:**
  - **Opening five minutes:** captures 56–85 a minute (was 44–53), Combo ×2 at 17–29 s (was 22–38 s), and a first cast after 2–4.6 minutes (none before).
  - **Casting:** 3.5–5.0 casts a minute over a run.
  - **Level 100:** realistic simulated typists no longer clear it (200 WPM: level 84, best 88; 240 WPM: 93, best 96; D-136 cleared 2 of 4 and 4 of 4).
  - **Run length:** shorter (25–41 minutes for 60–120 WPM, was 47–60).

**Unresolved** (see the report and Q-41):
1. **Thresholds** (owner decision): a 99.5 %-accurate 200 WPM typist clears Level 100 in under 9 minutes; Combo and Rush outpace the thresholds. This was already true at D-136, and the thresholds are unchanged. **Recommended — not approved:** recalibrate the thresholds against high-accuracy scoring.
2. **Fast typists early:** typists from 120 WPM up still find Exams 1–3 mostly low pressure.
3. **Slow typists early:** typists around 60 WPM take 6–12 breaches in Exams 1, 2 and 5, though they clear.
4. **Arcade early pressure:** Arcade's first minutes stay low pressure from 90 WPM up.

**Verification:**
- `tests/core-refinement.test.ts` (16 tests);
- updated `tests/academy-rebalance.test.ts` (D-130 claims on the Exam profile; its test bot now clears a stale prefix), `tests/unified-difficulty.test.ts`, `tests/spell-loop.test.ts`, `tests/controlled-chaos.test.ts`, `tests/continuous-run.test.ts` and `tests/arcade-hundred.test.ts`;
- the full suite; the report tool.
- Not human-playtested.


### D-139 — The Grandmaster's remarks off the field; Arcade in fifty levels with level breaks; empty starting banks (2026-12-07)
_2026-12-07 · Owner-approved (owner message, 2026-12-07, recorded in substance) · Values Experimental · Supersedes D-133/D-135's "exactly 100 levels" (now 50) and the Academy and Arcane Trials starting banks (D-115, D-121) · Refines D-133's continuous battlefield (the field still carries over unchanged; play now pauses between levels) · Preserves GAME-001, D-107, D-108_

1. **Remarks off the field:** none of the master wizard's dialogue boxes may appear on the game field. They may appear near the top right of the screen, by the TYPEL nameplate.
2. **Fifty levels:** Arcade takes the same difficulty scaling, condensed into 50 levels.
3. **Empty starting banks:** in all game modes (mostly the Academy at present), no run starts with spells in the bank.
4. **Arcade level breaks:** at each level's end the game pauses and opens a level-complete box with the level's statistics and other performance information. When the player continues, there is a moment between Continue and the next level's start, to prepare for the level and read the words on screen.


### D-140 — Implementing D-139 (2026-12-07)
_2026-12-07 · Implementation record under D-139 · Branch `dev/apprenticeship-prototype-20261119`_

**1 · Remarks** (`src/typel/render/remark.ts`, `GrandWizard.say` in `src/typel/render/keyart.ts`).
- **Placement:** the Grand Wizard's parchment bubble now sits in the top-right corner over the TYPEL plaque. It is entirely right of the battlefield (key-art field x 548–1582), inside the 1920 × 1080 frame and above the spell shelf.
- **Shape:** the tail points left toward his cloud. Text wraps at 268 px to fit the column.
- **Unchanged:** the Masters' lesson lines are written on the desk note, which is already off the field.

**2 · Fifty levels** (`ARCADE_TUNING`, `src/difficulty/ArcadeCurve.ts`).
- **Levels:** `maxLevel` and `rampLevels` are 50.
- **Same scaling:** the battlefield starts and ends exactly as before (level 1 = old level 1, level 50 = old level 100), with the same straight line between (within 1 % of old level 2n − 1). Swells, variation, word lengths, spell mix and drop chances follow the same line.
- **Thresholds:** steps double so that reaching level n takes exactly the score old level 2n − 1 took. That means 10,250 points for level 1, then 1,000 more per level; clearing level 50 still takes 1,737,500.
- **Comparison profile:** the hundred-level curve is frozen as `ARCADE_D138_TUNING`. The D-135/D-138 tests now check their claims on it.
- **Player-facing:** the menu, Codex and results say "The Fifty Levels". Records move to `arcade:casual:fifty-1`.

**3 · Empty starting banks.**
- `startingBank` (`src/typel/progression.ts`) returns `{}` for every apprenticeship, first attempt or replay (was 3 of the taught spell + 1 of others).
- The Crosswind Arcane Trial's `startingBank` is `{}` (was one of each); its intro text says so.
- **Already empty:** Casual and Ranked Arcade and the Opening Trial.
- **Not changed:** the Practice Sandbox keeps its own settings-driven charges. It is a practice tool, and its spells are unlimited by default.
- **Saves:** run ruleset `run-10`, since starting charges feed checkpoint replay.

**4 · Arcade level breaks** (`src/typel/arcadeLevelBreak.ts`, `src/typel/render/PlayScene.ts`, `src/typel/app.ts`).
- **Pause:** when Casual Arcade clears a level, the scene stops stepping at once, so no further tick runs. The pause lives in the scene, not the engine: scores, determinism, replays and simulations are unaffected.
- **The box** (`levelCompleteBox`): titled "Level N complete", or "Levels N–M complete" when one score clears several. It shows points gained and total score, then a stats grid: time, captures, breaches, accuracy, WPM, best Combo, peak Arcane Rush, spells cast and scrolls claimed. It also names the next level and its target.
  - **Continuing:** the Continue button (a menu click, allowed by D-108) or Enter. Enter works only after 0.7 s, so a fast typist's next Enter cannot skip it by accident.
  - **Typing:** ignored while paused.
- **Get-ready:** after Continue the box closes and a 3 s countdown (`ARCADE_BREAK.readyMs`) shows "Level N of 50" over the still-frozen field, so the player can read the scrolls on screen. Then play resumes.
- **Last level:** clearing level 50 goes straight to the victory screen.
- **Not affected:** Ranked Arcade and the Academy.

**Verification:**
- `tests/arcade-fifty.test.ts` (8 tests: bubble placement, the fifty-level mapping, empty banks, the level summary and its wiring);
- updated `tests/arcade-hundred.test.ts`, `tests/core-refinement.test.ts`, `tests/academy-progression.test.ts` and `tests/unified-difficulty.test.ts`; the full suite.
- **Seeded simulation of empty banks:** every typist still clears Exams 1–5, and the first useful cast comes at 11–70 s. A 60 WPM typist takes about 7–10 breaches in Exams 1–3 (with a starting bank, D-138: 3.5–7).
- Not human-playtested.


### D-141 — Human-in-the-loop audio production system; audio audit; Batch A01 requested (2026-12-08)
_2026-11-22 owner brief, committed 2026-12-08 · **Owner decisions** (audio workflow brief in chat, 2026-11-22; "give me prompts for a sound effects generator, or a music generator where possible", 2026-11-22) · Implementation: documents only, no game code or sound changed · Deployment: not deployed (docs only; nothing audible changes)_

**Numbering:** written on 2026-11-22 as "D-099" in an unpushed session; D-099 was then used for the TypeL rename, so it is renumbered D-141 (see D-101). Its documents were reconciled with D-106 (Production Bible) and D-115 before commit.

**Owner decisions:**
- **Roles:** the owner is creative director and final approver of TypeL's audio and sources the sound (generators, recordings, libraries, his own voice). Claude specifies each asset completely, processes, integrates, tests and keeps the records (audio counterpart of D-094).
- **Requests lead with copy-ready sound-effect or music generator prompts** wherever possible.
- One asset or small batch at a time. **Established sounds are not replaced without the owner's approval**; supplying a file is not approval.
- Track provenance and licensing for every asset; nothing generated or downloaded is assumed cleared for commercial release (consistent with Bible §10).
- Audio integration never changes spells, scoring, difficulty or progression.

**Prototype choices (reversible):**
- Records in `docs/audio/`; `docs/assets/AUDIO_BIBLE.md` becomes a pointer, and the four `AUD-*` rows in `docs/assets/asset-manifest.json` keep their IDs and point to the audio manifest. Asset IDs carry a family (`AUD-TYP-001`) so they never collide with the Bible's AUD-001/002/003 decisions.
- Lifecycle PLANNED → REQUESTED → RECEIVED → UNDER REVIEW → APPROVED → INTEGRATED → VERIFIED (+ REJECTED, NEEDS REVISION). Implemented synth cues are **Implemented, retained (D-092 "effects stay")**, not approved assets.
- **Candidates are auditioned in-game against the current sound**, which stays the default until the owner chooses.
- **Batch A01 requested:** keystroke (AUD-TYP-001), backspace with ink lift (AUD-TYP-002), capture mechanical layer under the kept synthesized Combo bell ladder (AUD-CAP-001), Arcane Rush ignition (AUD-RSH-002). **AUD-TYP-001 round 1 received** (two generated files, in review): continuous typing rather than single presses, and strongly treble-weighted; v2 prompts issued.
- **Music:** direction is AUD-001, chosen through AUDIO-EXP-001 (AUD-002, Q-20). The A05 production options (sampled period instruments in the existing scheduler; composer stems; generated tracks) only concern how the winning variant is produced.

**Audit findings** (code-read on `9aaf03c`, re-checked on `dbe6c10`, not listened): no background-tab handling for the music scheduler; no voice caps; no final limiter; recorded voice lines not preloaded; no music ducking under voice; trembling-viol threshold below 60 % Ward vs D-092's 40 %; Read & Type and Free Type Backspace use an older sound than play; square-wave tally tick; dead code including `wager()`, `heal()` and `volleyBreak()` since D-115; no SFX sample player. Details: `docs/audio/AUDIO_EVENT_MAP.md` §8.

**Unchanged:** all game code, sounds, music and settings.


### D-142 — The cast words (2026-12-08)
_2026-12-08 · Owner-approved (owner message, 2026-12-08) · Refines GAME-001 (fixed dedicated spell commands) · Preserves D-107, D-112, D-115_

- **The cast words:** the words typed to cast the spells are **SLOW, BLOCK, WIND, FIRE, ICE, SHOCK, ALTER, HARVEST**. Only these are required to cast.
- **No confusion:** the word bank must have no overlaps that could cause confusion with them.


### D-143 — Implementing D-142 (2026-12-08)
_2026-12-08 · Implementation record under D-142 · Branch `dev/apprenticeship-prototype-20261119`_

- **The table:** `CAST_WORDS`, `CAST_WORD_LIST`, `spellForCastWord` and `castLabel` in `src/gameplay/SpellManager.ts` map each spell to its cast word. Only Barrier changes: it is now cast by typing **BLOCK** (was its id, "barrier"). Typing "barrier" no longer casts.
- **Internal ids unchanged:** saves, records, art, sounds and the spell itself (Arcane Shield, 2 layers for 7 s) are unaffected.
- **Matching:**
  - in the engine: the Enter handler, input validity and retargeting in `GameEngine` all match typed text against the cast words;
  - in the older game's console: `TypingConsole` uses `spellForCastWord`.
- **Word bank:**
  - **Reservation:** `clashesWithCastWord` (`src/data/wordList.ts`) reserves the cast words. No falling word may equal one, start with one, or be the start of one.
  - **Removed:** `bloc`, `block` and `blockade` were the only words in `src/data/words.json` that clashed (6,840 → 6,837 words).
  - **Kept:** words that only share opening letters (blot, blow, blood) stay, as "slot" does beside SLOW.
  - **Between cast words:** no cast word is the start of another. The word "barrier" is not in the file.
- **Player-facing:**
  - the spell's book name in `spells.json` is "Block", and its description says Block;
  - the Codex spell cards and the apprenticeship spell card read "type “block”", the Academy menu "learn BLOCK", the shelf list and the cast callout "BLOCK";
  - the Master of Wards' intro, the Codex rules and the Options cap list say Block.
- **Saves:** run ruleset `run-11`, because saved runs replay keystrokes.
- **Verification:** `tests/cast-words.test.ts` (5 tests). The spell test helpers now type each spell's cast word. Full suite passes.


### D-144 — The owner's typing clips merged into the sound: clicky keys, a capture layer, and a rare milestone ring (2026-12-08)
_2026-12-08 · **Owner decision** ("use the two 5 second sound clips above to overhaul the sound suite. You can merge concepts where applicable… perhaps we can merge the sounds with what is present in the live preview. I particularly like the high ring in one of the sound clips. That ring should [be] rare and only be played when reaching significant score milestones. Otherwise I like the clicky typing sounds from the sound clips.") · Implementation: branch `audio/clip-merge-20261208` → dev · Verification: `npm run check`; headless Chrome load/decode; not listened to by Claude · Deployment: not deployed (the preview refreshes on the next `main` Pages run)_

**Approved (owner):** AUD-TYP-001 (the clips' clicky strikes as the keystroke, merged with the existing synthesized sound) and AUD-SCR-003 (the high bell ring, rare, for significant score milestones only). Licensing stays provisional until the generator, plan and date are recorded (D-141). Consistent with AUD-001 (Bible §6): tactile, legible typing feedback; no forced rhythm.

**Implemented:**
- **Keystroke** (`TypeLAudio.key`, play, Read & Type and Free Type): the synthesized thump and wood knock stay as the body; a random one of 16 recorded clicks (never twice in a row) replaces the synthesized tick; the brass shimmer drops to 60 %. Until the clicks decode, or if they fail, the old synthesized key plays.
- **Capture** (`TypeLAudio.capture`), merging concepts: a recorded click slowed to 0.8× replaces the three synthesized ticks. The Combo bell ladder, zip and Rush sparkles are unchanged.
- **Milestone ring** (`TypeLAudio.milestone`, `src/typel/scoreMilestones.ts`, hook in `PlayScene.refreshHud`): rings when the run score shown on the drums passes 25k, 50k, 100k, 250k, 500k, 1M, 2.5M, 5M, 10M… (1–2.5–5 per decade). A jump across several rings once; milestones passed before the scene opened don't ring; silent when scoring is off (D-125). Audio only: scoring is unchanged.
- **Assets:** 16 clicks and the ring in `public/assets/typel/audio/` (304 KB), built by `tools/audio/build_clip_merge.py` from the untouched originals in `assets-src/audio/AUD-TYP-001/`. The ring is rebuilt from the bell's own partials, which removes the typebar strike under it.

**Proposed, not approved:** the ladder values and the levels in `SAMPLE_MIX` (click 0.34, capture click 0.2, ring 0.55). Both await the owner's ears (Q-44).

**Unchanged:** Backspace, typo, wrong entry, spells, Rush, music, voice, settings; scoring, spells, difficulty and input.


### D-145 — The shelf scrolls fill their shelves and carry their cast words (2026-12-08)
_2026-12-08 · Owner requests (chat, 2026-12-08) · Rendering only · Builds on D-096, D-115, D-142 (GAME-001)_

**Owner decisions:**
- Enlarge the spell-shelf scrolls so each one occupies most of its shelf.
- Show each spell's cast word on its shelf so it can be looked up easily: SLOW, BLOCK, WIND, FIRE, ICE, SHOCK, ALTER, HARVEST (D-142).
- The name is to be lettered **stylistically into the scroll art**, not shown as generic text over it. Owner-supplied Flow art: RCK-002, lettered version.

**Implementation:**
- **Fit:** each scroll is fitted to its compartment: the visible height is measured on the plate (`shelf.slotH`), the scroll rests on the shelf's front lip (`shelf.lip`), and it is at most 210 px wide.
- **Art:**
  - The scrolls are the RCK-002 sheet, keyed from magenta, split, and shipped at 124 px tall as `rack_<spell>.png`. They replace the cut-outs from the painting, which carried its painted counts.
  - This is a deliberate exception to the art bible's no-painted-text rule: the cast words are fixed (GAME-001) and owner-requested.
- **Counts:** each count sits on its scroll's rolled end. An empty shelf keeps its scroll, dimmed, so the word stays readable.
- **Flight:** the flying claimed scroll is scaled to its shelf.

**Unchanged:** spell order (`SPELL_ORDER`), cast words, charges, casting, scoring and input.

**Status:**
- Implemented on the dev branch and CI-verified.
- Preview verification pending.
- Asset approval: the owner supplied the art in response to the request; explicit approval is still to be confirmed.

### D-146 — Licence of the D-144 sounds recorded: ElevenLabs free plan, non-commercial (2026-12-08)
_2026-12-08 · Numbered D-146 because another session used D-145 for the shelf scrolls (see D-101) · Owner fact ("I used the free eleven labs sound effect generator") · Records only; no code or sound changed · Deployment: not deployed_

- The D-144 keystroke clicks, capture click layer and milestone ring are cut from clips the owner generated with ElevenLabs Sound Effects on the **free plan**.
- ElevenLabs' help centre (checked 2026-12-08): free-plan output has **no commercial licence**, can't gain one by upgrading afterwards, and must be attributed ("elevenlabs.io" or "11.ai") when published non-commercially.
- **Status:** allowed in the free prototype preview with attribution. **Release blocker** for the paid Steam release (PROD-001): replace these sounds before shipping (regenerate on a paid plan, record, or license). Recorded in `docs/audio/AUDIO_ASSET_MANIFEST.md` and `assets-src/audio/AUD-TYP-001/LICENSE/SOURCE.md`. Open: Q-45 (replacement route; in-game credit).

### D-147 — More spell scrolls; a guaranteed spell scroll early in every Academy stage (2026-12-08)
_2026-12-08 · Owner-approved (owner message, 2026-12-08) · Renumbered from D-145 (collisions with the shelf-scroll D-145 and the sound-licence D-146, per D-101) · Values Experimental · Supersedes, for this rule only, D-137's "avoid guaranteed emergency drops" · Builds on D-140 (empty starting banks)_

- **More scrolls:** increase the spell-scroll spawn rate by 10 %.
- **Guarantee:** guarantee a spell scroll within the first 7 scrolls of each Academy stage.


### D-148 — Implementing D-147 (2026-12-08)
_2026-12-08 · Implementation record under D-147 · Renumbered from D-146 (collisions with the shelf-scroll D-145 and the sound-licence D-146, per D-101) · Branch `dev/apprenticeship-prototype-20261119`_

- **+10 %, where spell scrolls are tuned for play:**
  - **Academy** (`ACADEMY_TUNING.drops` and `early`): base chance 0.22 → 0.242, pre-surge rise 0.32 → 0.352, early-apprenticeship chance at Exam 1 0.08 → 0.088. The early fade in between follows.
  - **Casual Arcade** (`ARCADE_TUNING.spells`): 0.16 → 0.176 at level 1, 0.04 → 0.044 at level 50, linear between.
  - **Unchanged:** Ranked Arcade and the Arcane Trial (the owner asked to preserve it), the Practice Sandbox's own setting, and the frozen comparison profiles.
- **The stage guarantee** (`ACADEMY_TUNING.guaranteeWithin` = 7, carried as `AcademyRules.guaranteeWithin`, validated):
  - **What counts as a stage:** each Learn, Master and Boss Examination phase of every apprenticeship, as the stage banner names it ("WINDS · LEARN").
  - **The rule:** if none of a stage's first 6 scrolls carried a spell, its 7th does. The engine (`GameEngine.spawn`) counts scrolls since the stage began, and the count restarts at each new stage (`advanceSegment`).
  - **Which spell:** the usual weighted choice among the learned spells.
  - **Determinism:** it is still one random draw per scroll (the chance becomes 1 for that scroll), so seeds, replays and saved runs stay deterministic.
  - **Excluded:** Endless (not a stage), the spell-free Opening Trial, Arcade and the Arcane Trial.
  - **Exam 1:** the first Learn checkpoint, which has no natural spell scrolls, now always brings a Slow scroll by its 7th scroll.
- **Saves and records:** run ruleset `run-12`; Casual records move to `arcade:casual:fifty-2`.
- **Verification:**
  - `tests/scroll-supply.test.ts` (6 tests: the +10 % values; the guarantee in Learn, Master and Boss for Exams 1, 2, 4, 7 and 9 over three seeds; the restart in one continuous run; scope; determinism);
  - updated `tests/arcade-fifty.test.ts`, `tests/arcade-hundred.test.ts` and `tests/core-refinement.test.ts`; full suite.
- **Simulation note:** the synthetic "seek scrolls when half empty" typist can now chase the extra early scrolls over urgent words and lose an early apprenticeship. Exam 2 at 90 WPM, seed 11, was lost in 55 s, while the same typist casting without chasing cleared it. The D-138 "spells matter" test now measures casting without chasing. This is a weakness of the heuristic, not of the game (recorded in Q-41).

### D-149 — Keep the free-plan ElevenLabs sounds in the preview, credited; replace them from a paid plan later (2026-12-08)
_2026-12-08 · Numbered D-149 because another session used D-147 and D-148 (see D-101) · **Owner decision** ("I'll get the paid version later and I can bulk generate game sound via prompts, let's just include it for now while we build out the preview") · Implementation: one line of menu text · Verification: `npm run check` · Deployment: not deployed_

- The D-144 sounds stay in the development preview while it is built out. The D-146 release blocker stands: before commercial release the owner will **bulk-generate replacements on a paid ElevenLabs plan** from prompts, and Claude will rebuild the game files from them.
- **Attribution (ElevenLabs free-plan terms):** the main menu's footer now ends "· some sound effects: elevenlabs.io" (`src/typel/app.ts`). Remove it when the free-plan sounds are gone.
- Answers Q-45's route and credit questions.

### D-150 — The music made bigger, more echoing, more mysterious and more ambient; dynamics kept (2026-12-08)
_2026-12-08 · **Owner decision** ("can you overhaul the music. I want the overall feeling to be bigger, more echoey and more mysterious. It should follow the same dynamic nature we've been going for, but let's make it even more ambient and magical.") · Implementation: `src/typel/audio.ts` (`Music`, `ambientPad`, `breath`) · Verification: `npm run check`; headless-Chrome recordings of the music engine, old vs new, measured; not listened to by Claude · Deployment: not deployed_

**Kept:** the D-092 tunes, keys and chords, and every dynamic rule: smoothed stress from the Ward's nearness, crowding and damage; tempo rising with danger; lute, drums, tambourine, crumhorn and trembling viols entering by stress; the darker scale in danger and bosses; the Arcane Rush harp. Consistent with AUD-001's restrained magical atmosphere; its performance-responsive layers remain for AUDIO-EXP-001 (AUD-002, Q-20).

**Changed (Proposed values, tunable):**
- **Space:** a 7.5 s blooming hall (was 4.2 s), more hall and echo, longer echo feedback, echoes fed into the hall, less dry sound, 1.3 make-up gain.
- **Ambience:** a breathing open-fifth pad under every bar; faint glinting bells at random places; a breath of air every fourth bar. The pad thins and the bells fade as danger rises; Rush brightens the bells.
- **Calm:** play rests at ~44 BPM (was 50) and the menu at 54 (was 62); the calm lute plucks on the beats with a longer ring; the recorder sits further back and comes forward under pressure.

### D-151 — Combo is judged on Enter; Arcane Rush breaks at once on a mistype or a slow-down (2026-12-08)
_2026-12-08 · **Owner decision** (owner message, 2026-12-08, with answers to three clarifying questions) · Refines D-115's "a typo always costs Combo and Rush" and the D-067–D-072 Rush fade · Values Experimental_

- **Combo:** kept unless an incorrect entry is made. An entry is a word submitted with Enter. A correction made before submitting keeps the Combo; a wrong submission costs it.
- **A corrected word** submitted correctly **adds +1** Combo like any correct submission (owner's choice). It is still not a perfect capture (no Ice Focus step, starts no Rush).
- **Arcane Rush breaks the moment** of a mistype or a sufficient slow-down:
  - **Mistype:** a letter that matches no scroll on the field, **or any Backspace** (owner's choice: a correction means a slip happened, even when the wrong letter matched another scroll).
  - **Slow-down:** the moment the Rush window runs out, Rush drops to ×1 (owner's choice; it used to fade a step at a time over two windows).
- **Unchanged:** a missed (breached) scroll still breaks Combo; Barrier still protects only the Ward; scoring formula, word generation and windows.

### D-152 — Implementing D-151 (2026-12-08)
_2026-12-08 · Implementation record under D-151 · Branch `dev/apprenticeship-prototype-20261119` · TypeL scoring only (`experimentalScoring`); the classic campaign engine path is unchanged_

- **`GameEngine.applyChar`:** a letter that matches no scroll no longer resets Combo. It still breaks Rush, Ice Focus, the Clean Streak and (Hardcore) All-In, and marks the entry not perfect.
- **`GameEngine.complete`:** a correct submission adds +1 Combo when corrected (perfect words add `comboStep()`, so Ice Focus still pays only perfect words). This replaces the reset to 0 for non-perfect captures.
- **`GameEngine.applySubmit`:** unchanged; a wrong submission resets Combo and Rush.
- **Backspace and clearing a non-empty entry** (`breakRushForCorrection`): Rush breaks at once and the entry is marked not perfect. Combo is untouched.
- **`arcaneVolleyMultiplier`** (`src/gameplay/ArcaneVolley.ts`): past the window the Rush is ×1 at once (the 1.5× and 2× fade steps are gone). Windows, Slow's 20 % slower Rush time and the empty-field pause are unchanged.
- **Player text:** the Codex (Precision Combo, Arcane Rush, Backspace), the Block and Ice descriptions in `src/data/spells.json`, and the Master of Frost's Exam 5 remark.
- **Saves and records:** run ruleset `run-13`; Casual records move to `arcade:casual:fifty-3`.
- **Found on the way:** the Barrier test in `tests/wind-apprenticeship.test.ts` still cast with "barrier" (not a cast word since D-143), so it was passing as a wrong submission. It now types BLOCK and checks the shield went up.
- **Verification:** `tests/combo-entry.test.ts` (8 tests: Combo through a slip, +1 for a corrected word, a wrong Enter, Rush on a bad letter, on Backspace, at the window's end, replay); updated `tests/PreviewScoring.test.ts`, `tests/wind-apprenticeship.test.ts`, `src/gameplay/ArcaneVolley.test.ts`, `tests/core-refinement.test.ts`; full suite.
- **Balance impact (seeded simulation, Casual Arcade, casting and seeking, 40 min cap):** Combo no longer resets on the synthetic typist's fixed typos, so combos run 3–5× higher and scores climb faster. Levels reached rose from 8 → 10 (50 WPM), 16 → 21 (70), 21 → 32 (90) and 30 → 42 (120). A tireless 200 WPM typist now clears all fifty levels in about 5 minutes (it was lost at level 44 after about 22). The D-138 guard "Level 100 out of reach at 200 WPM" now holds at 90 WPM instead. The level thresholds are **not retuned** (Q-46).

### D-153 — Spell scrolls 10 % more common again (2026-12-08)
_2026-12-08 · **Owner decision** ("let's increase spell scroll frequency by 10% overall") · Builds on D-147 · Values Experimental_

- Spell scrolls appear 10 % more often again, on top of D-147's 10 %.
- **Scope:** the same as D-147: the Academy and Casual Arcade. Ranked Arcade, the Arcane Trial, the Practice Sandbox's own setting and the frozen comparison profiles are unchanged. D-147's stage guarantee (a spell scroll in every stage's first 7) is unchanged.

### D-154 — Implementing D-153 (2026-12-08)
_2026-12-08 · Implementation record under D-153 · Branch `dev/apprenticeship-prototype-20261119`_

- **Academy** (`ACADEMY_TUNING`): base chance 0.242 → 0.2662, pre-surge rise 0.352 → 0.3872, early-apprenticeship chance at Exam 1 0.088 → 0.0968; the early fade in between follows.
- **Casual Arcade** (`ARCADE_TUNING.spells`): 0.176 → 0.1936 at level 1, 0.044 → 0.0484 at level 50, linear between.
- Together with D-148 this is ×1.21 the D-136/D-138 values.
- **Saves and records:** run ruleset `run-14`; Casual records move to `arcade:casual:fifty-4`.
- **Verification:** updated `tests/scroll-supply.test.ts` (×1.21 against the frozen profiles), `tests/arcade-fifty.test.ts`, `tests/arcade-hundred.test.ts`; full suite (628 pass).

### D-155 — Spell sonic signatures at every scale: cast, atmosphere, reactions, vocabulary, masters' motifs (2026-12-08)
_2026-12-08 · **Owner decision** ("Each spell should have its own recognizable sonic signature that works at multiple scales: a short, satisfying casting sound; an atmospheric layer while its effect persists; environmental sound reactions; a musical vocabulary that can be expanded into its apprenticeship and Arcane Trials; a recognizable musical motif associated with its master.") · Implementation: `src/typel/spellSounds.ts`, `src/typel/audio.ts`, `src/typel/render/PlayScene.ts`, `src/typel/app.ts` · Verification: `npm run check`, `tests/spell-sounds.test.ts`; headless-Chrome recording; not listened to by Claude · Deployment: not deployed_

**Implemented (synthesized placeholders; motifs, voices and levels Proposed):**
- **One spec:** `SPELL_SIGNATURES` gives each spell its master (as named in `TRIALS`), voice, motif, atmosphere, reactions and vocabulary. Table in `docs/audio/AUDIO_BIBLE.md` §11.
- **Cast:** the existing cast sound stays; the master's first three motif notes follow in the master's voice, then a short afterglow for the instant spells (Fire embers, Shock thunder, Wind whistle, Alter bubbles, Harvest shimmer).
- **While it lasts:** Slow, Ice and Block play in-tempo atmospheres in the music (pendulum and sinking tone with the score slowed to 85 %; glassy shimmer and creaks; a bowl hum that beats faster at one layer).
- **Reactions:** burn whumps in step with the flames, rising harvest coins, quill scratches, paper flutters, Shock arcs stepping through the motif, a bowl ring when Block stops a scroll (replaces re-playing the cast), and release sounds when Slow, Ice and Block end.
- **Vocabulary and motifs:** `PlaySetup.theme` = the apprenticeship's spell, `wind` for Crosswind, `grand` for the Final Examination (every master in turn). A fresh themed run states the master's motif; calm bars bring it back every eight bars; each theme tints the ambience (pad colour, bells, breaths, tempo).

**Unchanged:** spell mechanics, scoring, input, the D-150 music and its danger dynamics. Paid-plan generation prompts: `docs/audio/requests/PROMPTS_A03_spell-signatures.md` (D-149).

### D-156 — Armored and Double-Point scrolls (2026-12-08)
_2026-12-08 · **Owner brief** ("TypeL — Armored and Double-Point Scroll Implementation", attachment, 2026-12-08) · Numbered D-156 because another session used D-155 (see D-101) · First standard-scroll varieties, toward the Arcane Trial ladders (SCOPE-002, D-107 Q-14) · Implementation: D-157_

**Approved by the owner:**
- **Armored scroll:** two correct submissions of the same word. The first breaks the armor; the second captures. It keeps falling throughout, at the same position and speed. Missing it has the normal consequences.
- **Armored scoring:** each submission pays 75 % of the scroll's standard base value (150 % in all), with the multipliers of that moment. No completion bonus.
- **Double-Point scroll:** a standard scroll worth 200 % of its base value, multipliers as normal, the same for every skill level and adaptive state. No other difference.
- **Presentation:** Armored in metal bands with a satisfying break (animation and sound), then a plain scroll; Double-Point gilded, with restrained illumination, distinct by more than colour, with capture feedback that shows its value. Words stay readable.
- **Spells:** keep natural interactions; no combination bonuses, no spell redesign. Slow, Ice, Wind and Block keep their utility; Alter keeps the variety and original base; Fire stays zero-point destruction; Double-Point keeps its doubled base under scoring spells.
- **Architecture:** variety independent of word, spell scroll, spawn and movement, adaptation and multipliers; ready for more varieties; no compound varieties.
- **Availability:** Sandbox (or developer controls) only, with an independent spawn chance for each and the means to isolate them. **Not** in the Academy, Casual Arcade or Ranked Arcade; distribution and Arcane Trial integration to be decided by playtesting.
- **Scope:** these two varieties only.

**Recommended in the brief, adopted (owner to confirm):** both Armored submissions count for Combo and Arcane Rush.

**Open (Q-47):** whether Fire, Shock and Harvest bypass, remove or respect armor.

### D-157 — Implementing D-156 (2026-12-08)
_2026-12-08 · Implementation record under D-156 · Branch `dev/apprenticeship-prototype-20261119` · Values: approved by D-156; spell-armor behaviour **Experimental** (Q-47)_

- **Model** (`src/gameplay/ScrollVariety.ts`): `SCROLL_VARIETIES` (`armored`: 2 submissions × 0.75; `double`: 1 × 2), draw order, validation, `submissionShare`, `submissionsLeft`. A new variety is one entry plus its look.
- **Scroll state** (`WordState`): `variety?` and `armor?` (layers left; Armored starts with 1). Standard scrolls carry neither, so existing state, saves and replays are unchanged.
- **Spawning** (`GameEngine.spawn`, `DifficultyConfig.scrollVarieties`): only scrolls without a spell; one draw on a **separate seeded stream**, so turning varieties on changes no word, lane, speed or spell. Absent in every mode's config except a Sandbox that asks.
- **Submissions** (`GameEngine.complete`): a correct submission on armor breaks a layer: it scores `arcaneScore(letters × 10 × 0.75, Combo, Rush)`, adds Combo and counts for Rush like a capture (and Ice Focus, if perfect), resets the entry, and emits `armorBroken`. The scroll stays where it is; its error count resets so the next submission is judged on its own. It does not count as a capture (quota, Captured statistic) until the second submission. `state.armorBroken` counts breaks. `wordCompleted` now carries the submission's `base`.
- **Wrong submissions, misses, Block:** unchanged code paths; armor stays on a wrong Enter.
- **Spells (audit):**
  - **Slow, Ice, Wind, Block:** unchanged.
  - **Alter:** rewrites in place, so the variety, armor and original length (base) are kept.
  - **Fire:** destroys it for 0, whole (bypasses armor; unchanged code).
  - **Shock and Harvest:** claim it whole and pay what is left in it: intact Armored 150 %, broken 75 %, Double-Point 200 %, × their usual multipliers (`remainingBase`). Experimental, pending Q-47.
- **Sandbox** (`src/typel/practice.ts`, `src/typel/app.ts`): Armored % and Double-Point % sliders (0–100 in 5s, 100 together; the one being moved wins), and "Only Armored / Double-Point / None" buttons. Off by default.
- **Look and sound** (`src/typel/render/PlayScene.ts`, `src/typel/audio.ts`):
  - **Armored:** steel-grey wash, riveted straps either side of the word and steel rims. On a break the straps spring off and fall, the rims fade, the scroll jolts, sparks, "CRACK!", a metal clang (`sound.armorBreak`).
  - **Double-Point:** gilded parchment, a steady soft gold light, a gilt double border and a gold "×2" medallion. On capture: two extra chimes, a gold burst and "×2".
  - **Preview check (same day):** the break's sparks and points were moved off the word (sparks from the straps, points above "CRACK!"), because the player types the word again; the Double-Point gilding, light, border and ×2 were strengthened after they read too faintly on the live preview.
  - **Reduced motion:** quick fades.
- **Player text:** Codex rules "Scroll varieties (Sandbox only, for now)".
- **Verification:** `tests/scroll-varieties.test.ts` (19 tests: values, the draw, validation, spell-only exclusion, independent chances and isolation, unchanged sky, off by default, the break, the 150 % capture with Combo and Rush, targeting after the break, wrong Enter, misses intact and broken, Double-Point scoring, Fire, Shock, Harvest, Alter, Slow/Ice/Wind/Block, replay, Sandbox controls); full suite.

### D-158 — Cleaner keystroke with character; the soundtrack less ambient and droney (2026-12-08)
_2026-12-08 · **Owner decision** ("The audio for the spells is great, I would like to clean up the typing sound, it is all kinda clunky at the same time and lacks character. For our soundtrack, I would say it need[s] to be less ambient/droney.") · Implementation: `src/typel/audio.ts` (`key`, `capture` body, `Music`), `src/typel/app.ts` (Backspace) · Verification: `npm run check`; headless-Chrome recordings, old vs new, measured; not listened to by Claude · Deployment: not deployed_

**Spells:** the owner approved the D-155 spell audio; unchanged.

**Keystroke** (Proposed values):
- **Clunk removed:** the 150 → 62 Hz sliding thump and the noise knock that fired with every key are gone. Measured on a 120-WPM sentence: energy below 200 Hz fell from 82 % to about 25 %.
- **The recorded click leads** (D-144; `SAMPLE_MIX.click` 0.7), over a light wooden **tock pitched by the key's place** on a QWERTY keyboard (left lower, right higher, top row brighter), plus a faint **glint in D major pentatonic** mapped across the keyboard, so a typed word makes a tiny melody in the music's key. Space and punctuation have no glint. Loudness 2.6 dB below the old key (−25.0 vs −22.5 LUFS), peaks −8 dBFS.
- **Capture:** a lighter body (thump 0.5 → 0.26, knock 0.3 → 0.14), so it doesn't stack a second clunk on the last key.
- **Backspace:** Read & Type and Free Type now use the play scene's Backspace (`erase`), closing audit finding F7.

**Soundtrack** (pulls back D-150; its echoes, glinting bells and danger dynamics stay):
- Hall 7.5 → 5 s, hall send 0.55 → 0.4, echo send 0.46 → 0.36, echo feedback 0.62 → 0.55, dry 0.72 → 0.86.
- The pad loses its sub-octave and plays on alternate bars at about half the level; breaths of air half as often.
- The tune and lute lead again: melody 0.5, calm play back to eighth-note lute; calm tempo 44 → 50 BPM, menu 54 → 58.
- Measured (same script): calm movement 7.4 dB (D-150: 5.9; D-092: 7.6), melody-band share 13 % (D-150: 10.9 %), lowest low-end share of the three versions, same level (−38.0 dB).

### D-159 — Armored and Double-Point scrolls in every mode, each at 80 % of the spell-scroll rate (2026-12-08)
_2026-12-08 · **Owner decision** ("let's make each of the scroll types spawn rate slightly lower than the spell scroll spawn rate", with answers to two clarifying questions: every mode; 80 %) · Supersedes D-156's "not in the Academy, Casual Arcade or Ranked Arcade by default" · Values Experimental_

- Each variety, Armored and Double-Point, spawns at **80 % of the spell-scroll rate** of the mode it is in.
- **Every mode:** the Academy (with its Endless), Casual Arcade, Ranked Arcade and the Sandbox's starting values.
- **Not in Arcane Trials:** D-156 left their placement to playtesting. **Not in the Opening:** it has no spell scrolls, so 80 % of none.
- D-156's other rules are unchanged: non-spell scrolls only, no compound varieties, scoring, spell interactions.

### D-160 — Implementing D-159 (2026-12-08)
_2026-12-08 · Implementation record under D-159 · Branch `dev/apprenticeship-prototype-20261119`_

- **Rate:** `MODE_VARIETY_SHARE = 0.8`, measured over all scrolls. Varieties go only on scrolls without a spell, so each variety's chance on such a scroll is `0.8 p / (1 − p)` (`varietyChancesFromSpellRate`).
  - `p` is the config's spell-scroll chance. The Academy's momentary rises (pre-surge, depletion, the stage guarantee) don't feed it, so around a surge varieties are a little rarer relative to spells.
  - The two are capped at 50 % each of spell-less scrolls.
  - Examples: Academy p 0.2662 → 29 % of spell-less scrolls each, 21.3 % of all scrolls; Casual Arcade level 1 p 0.1936 → 19.2 % each (15.5 % of all); Ranked p 0.144 → 13.5 % each (11.5 % of all).
- **Where:** `DifficultyConfig.scrollVarietyRate`, set in `withDirector` (Academy, Endless, Ranked Arcade) and `arcadeLevelConfig` (Casual Arcade), and cleared (`null`) in `arcaneTrialConfig`. Explicit `scrollVarieties` (the Sandbox) win.
- **Sandbox:** sliders now move in 1 % steps. Both start at 13 %: 80 % of its 14.4 % spell rate, by the same rule (`SANDBOX_DEFAULT_VARIETIES`).
- **Saves and records:** ruleset `run-15`; Casual records `arcade:casual:fifty-5`. Ranked records move to `arcade:ranked:prototype-2`, its first new table, because Ranked's play changed.
- **Codex:** "Armored and Double-Point scrolls" now says where they appear.
- **Simulation:** `SimOptions.varieties: false` (`withoutVarieties`) switches them off. The D-127, D-134 and D-138 comparison tests use it, because their profiles predate varieties.
- **Measured impact** (seeded simulation; casting, seeking typist; without → with varieties):
  - **Academy (3 seeds each):** every run still cleared, but breaches rose and scores fell, because each breach costs the combo (D-152).
    - Exam 3 at 70 WPM: breaches 6.0 → 11.7, score 213k → 101k.
    - Exam 5 at 90 WPM: breaches 0.3 → 5.7, score 340k → 212k.
    - Exam 9 at 120 WPM: breaches 0.3 → 2.0, score 582k → 409k.
    - Runs took about 0.6–0.8 min longer.
  - **Casual Arcade (2 seeds, 40 min cap), mean level reached:** 70 WPM 22 → 15.5; 90 WPM 31 → 22.5; 120 WPM 44.5 → 36.5.
  - Armored scrolls add typing; Double-Point does not make up for the lost combos. Not retuned (Q-46, Q-47).
- **Verification:** `tests/scroll-varieties.test.ts` (21 tests): where the rate applies, the formula and its cap, and about 80 % of the spell count over 20 simulated minutes; full suite.

### D-161 — Armored and Double-Point scrolls much rarer (2026-12-09)
_2026-12-09 · **Owner decision** ("for the double point scrolls, let's reduce the spawn frequency to 10% of the current rate, and for the armored scrolls, let's reduce it to 20%") · Supersedes D-159's 80 % for each · Values Experimental_

- **Double-Point:** 10 % of D-159's rate, so 8 % of the mode's spell-scroll rate.
- **Armored:** 20 % of D-159's rate, so 16 % of the mode's spell-scroll rate.
- Everything else in D-159 stands: every mode except the Opening and Arcane Trials, measured over all scrolls.

### D-162 — Implementing D-161 (2026-12-09)
_2026-12-09 · Implementation record under D-161 · Branch `dev/apprenticeship-prototype-20261119`_

- **Per-variety shares:** `MODE_VARIETY_SHARE` is now per variety (`armored` 0.16, `double` 0.08). `scrollVarietyRate` accepts one number for every variety or one per variety, validated by `scrollVarietyShareProblems`.
- **Chances per spell-less scroll:** `varietyChancesFromSpellRate` computes `share × p / (1 − p)` for each variety.
  - Academy (p 0.2662): Armored 5.8 %, Double-Point 2.9 % of spell-less scrolls, so 4.3 % and 2.1 % of all scrolls.
  - Casual Arcade level 1 (p 0.1936): 3.8 % and 1.9 % (3.1 % and 1.5 % of all).
  - Ranked (p 0.144): 2.7 % and 1.3 % (2.3 % and 1.2 % of all).
- **Sandbox:** starts at Armored 3 % and Double-Point 1 %, by the same rule from its 14.4 % spell rate.
- **Saves and records:** ruleset `run-16`; Casual `arcade:casual:fifty-6`; Ranked `arcade:ranked:prototype-3`.
- **Codex:** varieties are described as rare: about one-sixth (Armored) and one-twelfth (Double-Point) as often as spell scrolls.
- **Measured impact** (seeded simulation, same set-up as D-160; without varieties → with):
  - **Academy (3 seeds each), every run cleared:**
    - Exam 3 at 70 WPM: breaches 6.0 → 1.3, score 213k → 216k.
    - Exam 5 at 90 WPM: breaches 0.3 → 1.0, score 340k → 259k.
    - Exam 9 at 120 WPM: breaches 0.3 → 0.7, score 582k → 471k.
  - **Casual Arcade (2 seeds), level reached:** 70 WPM 22 → 20; 90 WPM 31 → 34.5; 120 WPM 44.5 → 40.5.
  - Close to no varieties. D-160's large breach and level losses are gone, but a single breach still costs a big Combo, so some scores remain lower. The seeds are few.
- **Verification:** `tests/scroll-varieties.test.ts` (21): the shares, the formula with one number or one per variety, validation, about 16 % and 8 % of the spell count over 20 simulated minutes, and the Sandbox defaults; full suite.

### D-163 — The Academy redesign: eight concentrated apprenticeships (2026-12-09)
_2026-12-09 · **Owner brief** ("TypeL — Academy Redesign Implementation Handoff", attachment, 2026-12-09) and one owner answer during implementation · Refines D-102, D-127, D-129, D-131, D-137 and D-147 for the Academy · Supersedes D-159 and D-161 **for the Academy only**_

**Approved by the owner (overall direction):**
- **Structure kept:** the spell-free Opening Trial, eight apprenticeships in the canonical order SLOW → BARRIER (BLOCK) → WIND → FIRE → ICE → SHOCK → ALTER → HARVEST, the Grandmaster's Examination, graduation and the existing unlocks.
- **Three concentrated phases per apprenticeship:** Learn (45–60 s), Master (60–90 s), Examination (60–90 s); about 3–4 minutes of play. Capture-based progression where it helps quick hands without holding anyone back. Each phase has a recognisable start, progression and end.
- **Phase transitions (3–5 s):** the battlefield pauses, completion is recognised (sound and sight), a progression rune lights, the Master acknowledges it, and a countdown resumes play.
  - Battlefield, charges, score, Ward and scoring momentum are preserved, and gameplay timers do not run down.
  - No free points or artificial relief.
  - Rarely more than 90 s without a milestone.
- **Featured-spell economy:** spell drops are the featured spell 100 % in Learn, 85 % in Master and 65 % in the Examination; the rest are the earlier spells.
  - Kept: empty starting banks, the early drop guarantee (D-147) and 8 charges per spell.
  - Target: about one cast every 10–15 s of engaged play, never mandatory. Experiment with a 30–35 % spell-scroll chance.
- **Eight distinct encounters:**
  - I tempo, II protection, III space, IV sacrifice, V precision, VI spatial awareness, VII workload, VIII scoring.
  - Each has its master personality and authored Learn, Master and Examination situations.
  - Examinations are boss encounters without combat mechanics: opening, escalation and climax.
  - FIRE keeps its zero-point identity, BLOCK stays the cast word, and HARVEST keeps its rules.
- **Difficulty:** bounded adaptation is kept, and the word-length progression and accessible short words too. Pressure comes from density, spawn rate, descent and timing, with short earned recoveries. More concentrated, not necessarily more punishing. Typing-only solutions stay valid, and scoring rules never change.
- **Recognition:**
  - Progress is shown at three scales, with persistent phase indicators (runes).
  - Progression requirements stay separate from optional achievements.
  - The Rune and Triumph architecture is kept.
- **Checkpoints:**
  - Phase-based retries restore the phase-entry state, with no score or resource farming.
  - Uninterrupted records stay apart from checkpoint-assisted completions.
  - Completed apprenticeships can be replayed.
- **Grandmaster's Examination:** 4–6 minutes in three acts (Foundations; Elements; Grand Finale), with every spell available and the most satisfying celebration.
- **Artistic direction:** a per-discipline audiovisual identity, reused across modes. Placeholders until art production; art is never a blocker.
- **Arcane Trials:** not redesigned.

**Owner answer (2026-12-09):** no Armored or Double-Point scrolls in the Academy (the brief's §12). They stay in Endless and both Arcades at D-161's rates.

**Experimental:** every number and creative detail (the brief calls them starting points).

### D-164 — Implementing D-163 (2026-12-09)
_2026-12-09 · Implementation record under D-163 · Branch `dev/apprenticeship-prototype-20261119` · Values **Experimental**; two interpretations need the owner (Q-48)_

- **Plan** (`src/typel/academy.ts`, `academyRun`):
  - Each apprenticeship is six segments: Learn; Master ×2; and Examination movements `opening`, `escalation` and `climax`.
  - Every segment but the climax ends at a capture target or a time cap, whichever comes first: Learn 58 captures / 58 s; Master 40 / 42 s and 42 / 42 s; opening 26 / 26 s; escalation 28 / 26 s. The climax is survived (30 s).
  - The Grandmaster's Examination is nine segments in three acts: I Slow, Block, Wind (Learn shapes); II Fire, Ice, Shock (second Master shapes); III Alter, Harvest, then the Harvest climax, survived (40 s). Each segment is 28 captures / 34 s.
  - Segment configs come from the D-162 checkpoint configs (levels 1, 5, 9 and the boss level) with the Director and its bounded adaptation. Spell-scroll chance is 32 %, with 40 % just before a surge. The D-147 guarantee and the 8-charge bank are kept, there are no varieties, and banks start empty.
  - The D-162 builder `apprenticeshipRun` is kept as the comparison reference; Endless still continues from it via `apprenticeshipEndless`.
- **Engine:**
  - `DifficultyConfig.segmentMaxMs` adds the time cap, so progress is the larger of the quota share and the time share.
  - `DifficultyConfig.encounter` (`src/difficulty/EncounterShape.ts`) adds authored shapes on top of the Director and the controller: spawn, fall and density ramps; waves of streams and recoveries; staggered entries; and groups ('spread' pairs arriving together across the field, 'cluster' crowds). Shapes draw on their own seeded stream, and landing fairness still spaces arrivals (≥ 0.45 s).
  - `DirectorSpec.lengthBias` adds multipliers on the length mix.
  - `RunSegment.movement` names movements.
  - `RunPlan.wardRestore` sets when the Ward is restored ('phase' or 'never').
  - `runInfo.phaseProgress` now also covers a multi-movement Examination.
- **Featured weights** (`featuredWeights`): `spellDropWeights` per segment are 1 / 0.85 / 0.65 for the featured spell, the rest split evenly among the run's other spells. A replay offers every earned spell, so "previously learned" means all of them. The Grandmaster's drops are even.
- **Encounters** (`DISCIPLINES`):
  - **I Slow:** descent quickens; streams and recoveries; sustained rapid streams.
  - **II Block:** spread pairs and threes.
  - **III Wind:** deep staggered entries and extra density.
  - **IV Fire:** accumulating pressure and recurring surge waves.
  - **V Ice:** dense, readable fields and waves.
  - **VI Shock:** clusters (scattered, then clustered); clusters plus deep isolated scrolls.
  - **VII Alter:** a long-word bias plus a vocabulary shift of +0.08 to +0.2 in Master and the Examination (8+ letter words from about 25 % to about 50 %; short words remain).
  - **VIII Harvest:** build-and-reap waves.
- **Easing:** Learn and Master arrive more gently by apprenticeship (`ACADEMY_REDESIGN.ease`, spawn interval ×1.12–1.3; ×1.7 Learn and ×1.5 Master for VII and VIII, whose Learn drops only a non-defensive spell).
- **Ward (interpretation, Q-48):** restored when a new phase begins, carried between a phase's segments. Before, it was restored at all twelve checkpoints. Carrying it through the whole apprenticeship made 70 WPM runs fail early in simulation; restoring it at every segment gave no better clear rates than easing the pressure. The restoration happens as the transition begins, so the brief's "preserve the Ward" holds for the pause itself, not across the phase change.
- **Transitions** (`PlayScene.academyTransition`):
  - The engine pauses (no tick, so no timer runs), the phase rune flashes and lights, and the wizard cheers with a level-clear sound and confetti.
  - "<Phase> complete" appears with the Master's acknowledgment, then the next phase's name and a 3-2-1 countdown: 1.8 s + 2.4 s.
  - Nothing is awarded or cleared.
  - The Examination's movements and the Grandmaster's disciplines get a banner and the Master's line, without pausing.
  - A rune row (L, M, E; the current rune breathes) sits top-left of the field, and the stage banner names the phase or movement.
- **Checkpoints and records:**
  - A run is saved only when a phase begins. "Retry this phase" replays to that tick exactly, restoring the score and charges of that moment.
  - Records (`bestTrialScore`) count only uninterrupted runs from Learn. Resumed, retried or later-phase starts count as complete and are tallied in `prefs.assistedTrials`.
  - The list shows "record" and "with checkpoints", plus Academy progress (n of 9).
  - Ruleset `run-17` starts a new record table; older records are kept and never compared.
- **Recognition:**
  - The win panel shows the discipline mastered and Academy progress.
  - The Grandmaster's win is "Graduation — you are a wizard", with repeated confetti bursts, a Rune chime and the victory fanfare (`PlayScene.celebrate`).
  - Runes, Triumphs and Flawless Perfection are unchanged; Flawless now counts the new segments.
- **Text:**
  - Apprenticeships take the brief's names ("A Matter of Time" …) and disciplines; personalities, phase acknowledgments and movement lines are new.
  - All of it is PLACEHOLDER text in `DISCIPLINE_TEXT`; the old level hints are no longer shown.
- **Stage D:**
  - `src/typel/disciplines.ts` holds each discipline's hue, atmosphere and motif notes (brief §11). The runes use the hue; music already follows the discipline theme (D-155).
  - Options → "Academy tuning (playtesting)" sets the spell-scroll chance (20–45 %) and phase length (×0.6–1.5). A run keeps the values it started with, and saved runs store them.
- **Simulation:** `tools/academy-redesign-report.ts`; results in `docs/academy-redesign-simulation-2026-12-09.md`.
  - At 70–120 WPM, I–VI clear as often as or more than D-162, in 2.5–3.7 minutes; milestones come at most 58 s apart (D-162: up to 80 s).
  - VII and VIII remain harder at 70–90 WPM (33–67 % against 67–100 %).
  - 50 WPM mostly fails in both builds, earlier in the redesign.
  - The Grandmaster takes 3.9–4.9 min.
- **Verification:** `tests/academy-redesign.test.ts` (23 tests):
  - Structure, the Grandmaster's acts, names and no varieties.
  - Featured weights and Learn's only drop, casting, tuning overrides.
  - The time cap, the Ward rule, replay determinism, exact phase retry, app saves and records.
  - Shape validity and distinctness, ramps and waves, spread pairs and clusters, the deterministic sampler, Alter's longer words.
  - Seeded pacing for I, IV, VI and the Grandmaster at 90 WPM.
  - Four pinned tests were updated (app scan, ruleset). Full suite: 676 pass.
