# TypeL — system map (where each mechanic lives)

_Design intent for each row: `production-bible.md` (D-106). Verified against `dev/apprenticeship-prototype-20261119` at `cb41e71` and `main`
at `81bedb5` on 2026-11-22, by reading source and tests and tracing imports
from `src/main.ts`. CI (`npm run check`) was green on both commits. Not
play-tested for this audit. Update the row you touch in the same change
(AGENTS.md §6)._

**Reach** says whether the dev preview's entry point (`src/main.ts` →
`src/typel/app.ts`) actually uses the code:
**Live** = reached by the preview · **Legacy** = used only by `main`'s game
(compiled and tested on dev, not reached by the preview) · **Offline** =
research/simulation, never reached by any game · **Orphan** = not reached
by anything.

## Two games, one engine

| | `main` (Pages root) | dev branch (Pages `/preview/`) |
|---|---|---|
| Entry | `src/main.ts` → `src/app/App.ts`, `src/scenes/GameScene.ts`, `src/ui/*` | `src/main.ts` → `src/typel/app.ts`, `src/typel/render/PlayScene.ts` |
| Structure | 2 modes × 5 stages × 20 levels (D-047), Practice | 9 continuous apprenticeships (D-085, D-102), Sandbox, Typing Trials |
| Shared core | `src/core/GameEngine.ts`, `src/gameplay/*`, `src/spells/*`, `src/data/*` (the dev copy has diverged; see below) | same files, extended |

`main` has a word-bank change that dev lacks (`81bedb5`, +44 words in
`src/data/words.json`). Dev is 49 commits ahead of `main` (merge base `f7af69c`).

## Systems on the dev branch

| System | Files | Reach | Status | Tests | Decisions / docs |
|---|---|---|---|---|---|
| Simulation core: fixed 60 Hz tick, command log, replay | `src/core/GameEngine.ts`, `GameState.ts`, `GameEvents.ts`, `EventBus.ts`, `Random.ts` | Live | Implemented, Verified | `tests/GameEngine.test.ts`, `tests/Random.test.ts`, `tests/EventBus.test.ts` | D-003–D-005, D-013 |
| Typing console and targeting (Enter submits; typing is the only input, no clicking, D-108/D-111; old `select` commands still replay) | `GameEngine.ts` (`typeChar`, `submit`, `selectTarget`), `src/gameplay/TargetManager.ts`; keys in `src/typel/render/PlayScene.ts` `bindInput` | Live | Implemented, Verified | `tests/GameEngine.test.ts`, `tests/gameplay.test.ts`, `tests/typel-typing-only.test.ts` | D-020, D-022 |
| Spell casting: typed name + Enter, the only way to cast (D-111); engine `quickCast` remains only as a test/legacy hook | `GameEngine.ts` `applySubmit`, `quickCast`, `castSpell`; `PlayScene.ts` `bindInput` | Live | Implemented, Verified | `tests/spells.test.ts` (Hardcore `quickCast` returns false) | D-049, D-072. GAME-001, D-107, **D-111 (number keys removed from TypeL input)** |
| Hardcore typed-spell precision points | `GameEngine.ts` `castSpell` (`hardcore && cleanTyped`) | Live | Implemented; **no dedicated test found** | — | D-072 |
| Spell names reserved in the word bank | `src/data/wordList.ts` `clashesWithCastWord` | Live | Implemented, Verified | `tests/spells.test.ts` | D-049 |
| Word generation (seeded, never reacts to play) | `src/gameplay/WordGenerator.ts`, `src/data/words.json` | Live | Implemented, Verified | `tests/gameplay.test.ts` | D-036, D-058 |
| Difficulty Director (pressure-first: count, urgency, timing, then length; events, Endless levers) | `src/difficulty/DifficultyDirector.ts`; per-checkpoint levers from `src/difficulty/Stages.ts`; arrival fairness in `src/core/GameEngine.ts` (`SPAWN_FAIRNESS`, `fairSpeed`) | Live | Implemented, Experimental values | `tests/continuous-run.test.ts`, `tests/battlefield-pressure.test.ts` | D-097, D-101, D-102, D-113, D-114, D-116 · `continuous-apprenticeship-2026-11-22.md`, `battlefield-pressure-report-2026-11-23.md` |
| D-116 skill-responsive pressure controller (Opening + Academy both ways, Endless up only; Sandbox, Casual Arcade (no Director) and the reference Hardcore profile off); idle prevention | `src/difficulty/PressureController.ts` (`PRESSURE_CONTROL`); wired in `GameEngine.ts` (`syncController`, `pace`, `step`); spec flag `DirectorSpec.adaptive` set in `src/typel/apprenticeship.ts` `withDirector` | Live | Implemented, Verified by tests and simulation; values Experimental; **not human-playtested** | `tests/controlled-chaos.test.ts`; `tools/controlled-chaos-report.ts` | D-116, D-118 · `controlled-chaos-report-2026-11-23.md` |
| Battlefield-pressure metric (simulation only) | `src/difficulty/BattlefieldPressure.ts`; used by `src/difficulty/DirectorSimulation.ts` (incl. `castDecision` typing-only caster) and `tools/battlefield-report.ts` | Tools | Implemented, Verified | `tests/battlefield-pressure.test.ts` | D-113 |
| Continuous apprenticeship run (Learn → Master → Boss, 12 hidden checkpoints, Endless) | `src/typel/apprenticeship.ts`, `GameEngine.ts` `RunPlan` | Live | Implemented, Experimental | `tests/continuous-run.test.ts` | D-085, D-102, D-103 |
| Checkpoint save and resume (seed + command-log replay; ruleset `run-3`, stores the run's spells and caps) | `src/typel/runSave.ts` (`typel.activeRun.v1`) | Live | Implemented, Verified | `tests/continuous-run.test.ts`, `tests/controlled-chaos.test.ts` (adaptive replay) | D-102, D-118 |
| Progress, records, Runes, settings storage (schema v2: D-115 apprenticeship order, migrated by spell; `unlockAll`, `spellCaps` options) | `src/typel/prefs.ts` (`typel.progress.v1`), `src/typel/progression.ts`, `src/storage/legacyKeys.ts` | Live | Implemented, Verified (migration functions) | `tests/legacyKeys.test.ts`, `tests/academy-progression.test.ts` | D-099, D-118 |
| Scoring: letters × 10 × Combo × Rush (All-In removed from play by D-115; multiplier plumbing stays at 1). Combo is judged on Enter only (D-152) | `src/gameplay/ScoringSystem.ts` (`arcaneScore`), `GameEngine.ts` (`experimentalScoring`, `complete`, `applySubmit`) | Live | Implemented, Verified | `tests/PreviewScoring.test.ts`, `tests/canonical-spells.test.ts`, `tests/combo-entry.test.ts` | D-059, D-061, D-084, D-115 |
| Arcane Rush (player text renamed in D-111; code identifiers still say Volley until M1b). Breaks at once on a bad letter, any Backspace, or the window running out (D-152) | `src/gameplay/ArcaneVolley.ts`, `src/gameplay/TemporalFlow.ts` | Live | Implemented, Experimental thresholds | `src/gameplay/ArcaneVolley.test.ts`, `src/gameplay/TemporalFlow.test.ts`, `tests/combo-entry.test.ts` | D-059, D-060, D-067–D-072, D-086, D-152 |
| Shared charge pool (8 → 12 with clean captures) everywhere except the Academy and Casual Arcade; **Academy (D-130) and The Hundred Levels (D-136, `DifficultyConfig.spellBank`): each spell holds up to 8 independently (D-130, kept by D-134; D-132 briefly had 4; `DifficultyConfig.academy.spellBank`)**; optional D-115 per-spell caps (`SPELL_CAP_CANDIDATES`, Options toggle, off by default) | `src/gameplay/SpellManager.ts`, `GameEngine.ts` `shrinkPool`, `collect`, `spellBank` | Live | Implemented, Verified; caps and bank Experimental | `tests/spells.test.ts`, `tests/canonical-spells.test.ts`, `tests/academy-rebalance.test.ts`, `tests/spell-loop.test.ts` | D-048, D-057, D-115, D-129, D-130, D-132, D-134 |
| Spell effects: the eight D-115 identities, order Slow, Barrier, Wind, Fire, Ice, Shock, Alter, Harvest | `src/spells/SpellRegistry.ts`, `GameEngine.ts` (`BARRIER_TUNING`, `WIND_TUNING`, `windGust`, `burnAllWords`, `chainLightning`, `transmute`, `harvestAll`), rule text in `src/data/spells.json` | Live | Implemented, Verified; values Experimental | `tests/canonical-spells.test.ts`, `tests/spells.test.ts`, `tests/typel-prototype.test.ts` | D-077, D-079, D-080, D-085, D-115, D-118 |
| Fire Combustion Chain (zero points), Shock chain (guaranteed cluster, diminishing uncapped jumps) | `src/gameplay/SpellChains.ts` (`FIRE_TUNING`, `SHOCK_TUNING`) | Live | Implemented, Verified; values Experimental | `tests/typel-prototype.test.ts`, `tests/canonical-spells.test.ts` | D-079, D-080, D-115, D-118 |
| Ward; Wind scars and All-In wager **removed from play** (D-115); `WardScar.ts` kept for the legacy campaign and old saves | `src/gameplay/WardScar.ts`, `src/gameplay/InstabilityManager.ts` | Live (Ward only) | Ward Implemented; All-In Superseded (D-115) | `tests/wind-apprenticeship.test.ts` | D-083, D-084, D-115 |
| Catch loop (wrong submission plunges one word) | `GameEngine.ts` `applySubmit` / `penalize` | Live | Implemented, Verified | `tests/typel-prototype.test.ts` | D-086, D-092 |
| Runes, Flawless, Participation Runes (All-In and slip-insurance Runes reworked for D-115: Unbroken, Second Wind, Gale Force, Reap What You Sow) | `src/gameplay/runes/RuneCatalogue.ts`, `RuneTracker.ts`, `src/typel/render/medal.ts` | Live | Implemented, Experimental | `tests/typel-prototype.test.ts` | D-085, D-089, D-090, D-098, D-118 |
| Triumphs (TypeL) | `src/typel/triumphs.ts` | Live | Implemented | — | D-085 |
| Elemental status and reactions | `src/gameplay/ElementalStatus.ts`, `ElementalReactions.ts` | Legacy only (off in TypeL since D-118: its damage multiplier conflicted with D-115 scoring) | Implemented in part | `tests/typel-elemental-*.test.ts`, `tests/elementalReactions.test.ts` | D-058, D-118 |
| Read & Type (formerly Typing Trials): passages, durations, accuracy, records; peak/lowest WPM (D-126) | `src/typel/typingTrial.ts`, `src/typel/app.ts` (`showTypingSetup`, `typingTrial`) | Practice → Read & Type | Implemented | — | D-085, D-125, D-126 |
| Rendering (key-art scene, typewriter Ward, HUD) | `src/typel/render/PlayScene.ts`, `keyart.ts`, `paint.ts`, `study.ts` | Live | Implemented, art placeholder | — | D-093–D-096, D-098 · `typel-keyart-reconstruction-2026-11-21.md` |
| Audio (synthesized score and effects; volume groups music/sfx/voice) | `src/typel/audio.ts` | Live | Implemented, placeholder. Music since D-150: vast echoing hall, breathing pad, glinting bells; D-092 dynamics kept. Spell signatures since D-155 (`src/typel/spellSounds.ts`): masters' motifs, cast signatures, lasting-spell atmospheres, reactions, themed runs. AUD-001 (Approved) replaces danger-driven music with performance-responsive layers and six mix groups; AUDIO-EXP-001 approved experiment. Recorded layers since D-144: keystroke clicks merged with the synth, a capture click, and the rare score-milestone ring (`src/typel/scoreMilestones.ts`; files in `public/assets/typel/audio/`, built by `tools/audio/build_clip_merge.py`); statuses in `audio/AUDIO_ASSET_MANIFEST.md` | `tests/score-milestones.test.ts`, `tests/spell-sounds.test.ts` | D-085, D-092, D-106, D-141, D-144 · `audio/AUDIO_BIBLE.md`, `audio/AUDIO_EVENT_MAP.md` |
| Grand Wizard voice (babble placeholder, recording hooks) | `src/typel/voice.ts`, `voiceLines.ts`, `src/data/voice-manifest.json` | Live | Implemented, placeholder | — | D-090 · `grand-wizard-voice-script.md` |
| Spell-free Opening Trial (Academy start) | `src/typel/apprenticeship.ts` (`OPENING`, `OPENING_TUNING`, `openingRun`), `src/typel/app.ts` (`beginOpening`, `launchOpening`, `openingEnded`), `src/typel/prefs.ts` (`opening`) | Live | Implemented, Verified; tuning Experimental | `tests/opening-trial.test.ts` | GAME-002, D-107, D-112, D-113 (short/medium vocabulary via `OPENING_TUNING.vocabulary`) |
| Academy: Opening Trial → eight apprenticeships (D-115 order) → Final Examination; one campaign (D-127/D-128: no Hardcore variant; clearing unlocks the next); replays use the whole earned repertoire | `src/typel/apprenticeship.ts` (`TRIALS`, `SPELL_ORDER`), `src/typel/progression.ts`, `src/typel/app.ts` (`showApprenticeship`, `beginTrial`) | Live | Implemented, Verified (rules); teacher dialogue placeholder; graduation ceremony **not implemented** | `tests/academy-progression.test.ts`, `tests/unified-difficulty.test.ts` | D-103, D-106, D-111, D-115, D-118, D-127, D-128 |
| Spatial spawn behaviours (six) and Suspended Scattered Spawning | Default placement (≈ 1 Even Distribution): `src/core/GameEngine.ts` spawn placement. **4 Alternating Edges and 5 Staggered Vertical Pressure** as the Crosswind formation: `src/difficulty/SpawnFormation.ts` (own seeded stream; trials only). 2, 3, 6 and Suspended Scattered: not implemented | Live (default); formation in the Arcane Trial prototype only | 1, 4, 5 Implemented, Verified by tests; values Experimental; others not implemented | `tests/arcane-trial.test.ts` | D-107, D-109, D-120 |
| Arcane Trial prototype: The Crosswind Trial (one continuous encounter, quota 560, authored fixed profile, all eight spells) | `src/typel/arcaneTrials.ts` (`CROSSWIND`, `arcaneTrialConfig`); Director kind `'trial'` + `TrialProfile`/`trialBaseline` in `src/difficulty/DifficultyDirector.ts`; menu in `src/typel/app.ts` (`showArcaneTrial`); entry telegraph in `PlayScene.ts` | Title menu → "Arcane Trial · prototype" | Implemented, Verified by tests and simulation; Experimental; **not human-playtested**; Yellow scope | `tests/arcane-trial.test.ts`; `tools/arcane-trial-report.ts` | D-114, D-119, D-120 · `arcane-trial-prototype-report-2026-11-23.md` |
| Arcade & Practice; full Arcane Trials mode; relics | Partial precursors: Sandbox/Endless, `src/typel/typingTrial.ts` | — | Approved scope (SCOPE-001, SCOPE-002); relics Deferred (RELIC-001); **not implemented** beyond the one prototype trial | — | D-106, D-120 |
| Desktop build (Tauri 2) | — (`index.html` loads fonts from Google's servers, which blocks offline desktop use) | — | Approved objective (TECH-001); Tauri Recommended — not approved (TECH-002) | — | D-106 |
| Old wizard figure and hands | `src/typel/render/Wizard.ts`, `Hands.ts` | Orphan | Superseded by D-093 | — | D-087, D-089 |
| Legacy campaign, Practice, menus, HUD, Codex, Spellbook | `src/app/App.ts`, `src/modes/*`, `src/scenes/*`, `src/ui/*`, `src/render/*`, `src/audio/*`, `src/storage/SaveManager.ts`, `LifetimeStats.ts` | Legacy | Implemented on `main` | `tests/campaign.test.ts`, `practice.test.ts`, `lifetime.test.ts`, `cleanStreak.test.ts`, `balance-audit.test.ts` | D-047–D-057 |
| Wind Master lesson slice (pre-D-085) | `src/app/Apprenticeship.ts`, `src/ui/apprenticeshipScreens.ts` | Legacy | Superseded by D-085 | `tests/wind-apprenticeship.test.ts` | D-084 |
| Clean Streak | `ScoringSystem.ts`, `src/render/StreakFeedback.ts` | Legacy | Retire as a player-facing multiplier (approved direction) | `tests/cleanStreak.test.ts` | D-046; `TYPEL-CURRENT-DESIGN-AND-CLAUDE-BRIDGE.md` |
| Grammar phrase tracking | `src/gameplay/PhraseTracker.ts` | Legacy | Implemented; not reached by the preview | `src/gameplay/PhraseTracker.test.ts` | D-058 |
| Wizard Duels (multiplayer) | `server/*`, `src/multiplayer/*`, `src/app/MultiplayerFlow.ts`, `src/ui/multiplayerScreens.ts` | Orphan on both branches (no menu path reaches `MultiplayerFlow`) | Implemented, not hosted, not reachable from the menus | `tests/server.test.ts` | D-024 (entry missing from the log) |
| Offline research (Wordcraft, Arcane Gambit, scoring comparison) | `src/gameplay/Wordcraft*.ts`, `ExperimentalWordcraftGenerator.ts`, `ArcaneGambitPrototype.ts`, `ScoringComparison.ts`, `PrecisionComboPrototype.ts`, `SustainedVolley.ts` | Offline (the last two are imported by the engine for helper functions) | Experimental; not live-approved | matching `*.test.ts` in `src/gameplay/` | D-058 |
| Standalone `prototype.html` slice | `prototype.html` | Separate page | Superseded by D-085 | — | `PROTOTYPE.md` |

## Build, test, deploy

| What | Where | Verified |
|---|---|---|
| Checks | `npm run check` (typecheck, Vitest, Vite build) | CI green on `cb41e71` (dev) and `81bedb5` (main), 2026-11-23 UTC |
| Doc consistency | `npm run docs:check` → `tools/check-docs.mjs`; CI `.github/workflows/docs-check.yml` | Added with this map |
| Deploy | `.github/workflows/deploy.yml` (runs on `main`): builds `main` at the root and the dev branch into `/preview/`, stamps the preview with the dev commit | Last run succeeded 2026-11-23 00:38 UTC; live content not inspected for this audit |
| Validate branches | `.github/workflows/dev-check.yml`, `dev-validate.yml` | Green |
| Repository | `robbynpicard-gif/spellbound`, Pages `https://robbynpicard-gif.github.io/spellbound/` (the GitHub API reports this name as of 2026-11-22; D-099's rename to `TypeL` has not happened on GitHub) | Verified via API |

## Arcade-first menu experiment (D-122; 2026-11-23)

**Experimental, unverified:** branch `dev/arcade-menu-alignment-20261123` modifies `src/typel/app.ts` to expose Academy, Arcade, Practice and experimental Arcane Trials as primary destinations. Arcade currently reuses `apprenticeshipEndless` with adaptive Casual or fixed Ranked and stores separate local bests; this is not final competitive implementation. Practice routes Read & Type to `typingTrial.ts` and Battlefield Lab to Sandbox; Free Type remains a clearly labeled design preview. Developer unlocks and spell-cap controls remain in Options. Tests and browser verification pending; no `main` changes.


## D-123 — immediate gratification, progressive mastery

**Implemented (D-124), Verified by tests and simulation; values Experimental; not human-playtested.**
- Length model: `src/difficulty/DifficultyDirector.ts` (`DIRECTOR_TUNING.lengths`: start/harvest/end windows, `availability`, `belowDecay`, `tiltShare`; `letterRateMatch`).
- Opening climax quotas: `src/typel/apprenticeship.ts` (`OPENING_TUNING.path`).
- On-field duplicate and prefix exclusion: `src/gameplay/WordGenerator.ts` `nextOfLength(length, active)`, called from `GameEngine.spawn()`.
- Crosswind vocabulary 0.52: `src/typel/arcaneTrials.ts`.
- Tests: `tests/immediate-gratification.test.ts`, the vocabulary tests in `tests/continuous-run.test.ts`.
- Simulation tool: `tools/gratification-report.ts`. Report: `immediate-gratification-report-2026-11-23.md`.


## Practice suite (D-125)
**Implemented (D-126); Verified by unit and engine tests and on the dev preview; values Experimental; not human-playtested.**
- **Menus:** `src/typel/app.ts` (`showTitle`, `showPlay`, `showPractice`).
- **Free Type:** `showFreeType`; speed rules in `src/typel/practice.ts` (`WpmTracker`, `FREE_TYPE_TUNING`, `countWords`).
- **Sandbox:**
  - `showSandbox` and `sandboxPanel` in `src/typel/app.ts`;
  - settings and config in `src/typel/practice.ts` (`SandboxSettings`, `sandboxPracticeConfig`, `sandboxStartingBank`, `LENGTH_PROFILES`, `SANDBOX_LIMITS`);
  - the engine `practice` option, `updatePracticeConfig` and `setPracticeSpells` in `src/core/GameEngine.ts`;
  - scene support in `src/typel/render/PlayScene.ts` (`PlaySetup.practice`, `startPractice`, `updatePractice`, `setPracticeOptions`, quiet scoring);
  - styles in `src/typel/typel.css`.
- **Tests:** `tests/practice-suite.test.ts`.


**Spell shelf rendering correction (D-115):** menu dressing and gameplay shelf use canonical `SPELL_ORDER`; charge counters derive their coordinates from shelf board positions, not legacy spell-ID artwork coordinates. Rendering only; no gameplay changes. Preview verification pending.

**Shelf scrolls fill their shelves and carry their cast words (D-145):** Implemented on the dev branch; CI-verified (typecheck, tests, build); preview verification pending.
- **Layout:** `rackScale()`, `shelfSpot()` and `placeRack()` in `src/typel/render/keyart.ts` fit each scroll to its compartment (`keyart.json` `shelf.slotH`, `shelf.lip`, `shelf.maxW`).
- **Art:** the scrolls are the lettered RCK-002 art in `public/assets/typel/keyart/rack_<spell>.png`, each showing its D-142 cast word.
- **Counts:** `PlayScene.buildRack` puts each count on the scroll's rolled end. An empty shelf keeps its scroll, dimmed.
- **Scope:** rendering only.

## Unified Academy and Casual Arcade curve (D-127)
**Implemented (D-128); Verified by tests and seeded simulation; values Experimental; not human-playtested.**
- **Unified Academy:**
  - `ACADEMY_RULES`, `ACADEMY_PACE`, `withHardcorePace`, `classicFor` and `endlessFor` in `src/typel/apprenticeship.ts`;
  - the optional `DirectorSpec.pace` (spawn and fall multipliers) in `src/difficulty/DifficultyDirector.ts`;
  - in `src/typel/app.ts`, `showApprenticeship`, `launchOpening`, `launchRun` and `enterEndless` always use `ACADEMY_RULES`, with no Hardcore switch;
  - the run ruleset was `run-5`; it became `run-6` (D-130), `run-7` (D-132) and is now `run-8` (D-134) (`src/typel/runSave.ts`).
- **Casual Arcade curve** (superseded by The Hundred Levels, D-135; kept as `ARCADE_D128_TUNING`):
  - `ARCADE_TUNING`, `arcadeThreshold`, `arcadeLevelFor`, `arcadePace`, `arcadeLengthWeights`, `arcadeLevelConfig` and `arcadeCurve` in `src/difficulty/ArcadeCurve.ts`;
  - the engine's `arcade` option, `arcadeLevel` getter and `arcadeLevelChanged` event (`src/core/GameEngine.ts`, `src/core/GameEvents.ts`);
  - the HUD level line and level-up flourish in `src/typel/render/PlayScene.ts` (`PlaySetup.arcade`);
  - `startArcade` and `showArcade` in `src/typel/app.ts`.
- **Unchanged:** Ranked Arcade (`apprenticeshipEndless('hardcore', 9)`), Arcane Trials (`src/typel/arcaneTrials.ts`) and Practice.
- **Tests:** `tests/unified-difficulty.test.ts`.
- **Simulation:** `tools/unified-difficulty-report.ts`.
- **Report:** `unified-difficulty-report-2026-12-04.md`.

## Academy rebalance (D-129)
**Implemented (D-130); Verified by tests and seeded simulation; values Experimental; not human-playtested.**
- **Central tuning:** `ACADEMY_TUNING`, `academyRules` and `AcademyRhythm`/`AcademyRules` in `src/difficulty/AcademyTuning.ts` (the D-128 pace now lives here; `ACADEMY_PACE` re-exports it).
- **Rhythm:**
  - `DirectorSpec.rhythm`, applied in `DifficultyDirector.effects` (peaks and rests act on spawn, fall and count only);
  - `Envelope.fallScale` and `rest`;
  - `surgeAhead` (`src/difficulty/DifficultyDirector.ts`).
- **Spell rules:**
  - `DifficultyConfig.academy` (validated by `validateAcademyRules`);
  - in `src/core/GameEngine.ts`: the pre-surge drop chance in `spawn`, the independent bank in `collect`, `shrinkPool`, `bankCharges` and `spellBank`, the cast relief in `castSpell` with `PressureController.noteRelief(tick, seconds)`, and the post-cast idle pause in `step`.
- **Configs:** `withDirector` in `src/typel/apprenticeship.ts` sets the rhythm, the rules, drops, quotas and boss timers for `'academy'`. `openingRun` strips them (the Opening Trial is unchanged). `ACADEMY_BASELINE_RULES` (`'academy-d128'`) is the comparison reference.
- **Player-facing:**
  - the shelf label "up to N each" from the engine's bank (`PlayScene.refreshRack`);
  - the Codex rules on spell charges, rests and spell relief (`src/typel/app.ts`).
- **Saves:** run ruleset `run-6` (now `run-7`, D-132).
- **Unchanged:** Arcade, Arcane Trials, Practice, the Opening Trial, spell effects and scoring.
- **Tests:** `tests/academy-rebalance.test.ts`; `tests/unified-difficulty.test.ts` (D-128 parity now measured on the baseline).
- **Simulation:** `tools/academy-rebalance-report.ts`.
- **Report:** `academy-rebalance-report-2026-12-05.md`.

## Spell loop (D-131, D-133)
**Implemented (D-132, re-tuned by D-134); Verified by tests and seeded simulation; values Experimental; not human-playtested. D-132 was preview verified at `7f6defd`; D-134 is deployed with D-135.**
- **D-134 live values:** the bank holds 8 per spell; supply is a steady 0.22 per spawn with 0.32 in the 5 s before a surge; recovery stretch is 1.0, spawn +25 %, fall +8 %, −1 scroll; relief 5 s; idle 800 ms; peaks ×1.6 / 14 % / ×1.5; `eventGap` 0.7. D-132's need-driven rules are engine capabilities, off in play. `ACADEMY_D132_TUNING` and `'academy-d132'` are frozen for comparison. Saves use `run-8`.
- **Tuning:** `ACADEMY_TUNING` (live) and `ACADEMY_D130_TUNING` (frozen comparison) in `src/difficulty/AcademyTuning.ts`. `ACADEMY_D130_RULES` (`'academy-d130'`) in `src/typel/apprenticeship.ts` builds the comparison profile.
- **Pressure:** `AcademyRhythm.eventGap`. In `src/difficulty/DifficultyDirector.ts`, `rhythmEvents` and `arrivalSchedule` give a denser timeline that drives arrivals, fall, the event label and `surgeAhead`. `strengths` and `effects` keep word-length pressure on `runEvents`.
- **Economy** (`src/core/GameEngine.ts`):
  - `spawn`: depletion bonus, post-surge chance (only while a spell has room), pre-surge chance;
  - `bankEmptiness`;
  - `scrollWeights`, where full spells are drawn at `fullSpellWeight`.
  - The rules live on `DifficultyConfig.academy` (`depletionDropBonus`, `postSurgeDropChance`, `fullSpellWeight`, validated by `validateAcademyRules`).
- **Player-facing:** the Codex rule "Spell charges" (`src/typel/app.ts`) and the shelf's "up to 8 each" (from the engine's bank).
- **Saves:** run ruleset `run-8` (D-134).
- **Unchanged:** the Opening Trial, Arcane Trials, Practice, spell effects, scoring and adaptation bounds.
- **Tests:** `tests/spell-loop.test.ts`; `tests/academy-rebalance.test.ts` (D-130 claims on the frozen profile).
- **Simulation:** `tools/spell-loop-report.ts` (seeking typist: `Typist.seeks`, `seekTarget`, `bankFill` in `src/difficulty/DirectorSimulation.ts`).
- **Reports:** `spell-loop-report-2026-12-07.md` (D-132), `difficulty-rhythm-and-arcade-report-2026-12-07.md` (D-134).

## Casual Arcade — The Hundred Levels (D-133)
**Implemented (D-135); Verified by tests and seeded simulation; values Experimental; not human-playtested.**
- **Curve:** `ARCADE_TUNING` (`maxLevel`, `stepIncrement`, `variation` and `spells` fields), `arcadeThreshold`, `arcadeLevelFor`, `arcadeSpellWeights`, `arcadeVariation`, `arcadePace`, `arcadeLevelConfig` and `arcadeCurve` in `src/difficulty/ArcadeCurve.ts`. `ARCADE_D128_TUNING` is the frozen comparison.
- **Engine** (`src/core/GameEngine.ts`):
  - `pace` applies the in-level variation;
  - `scrollWeights` reads `DifficultyConfig.spellDropWeights`;
  - `spawn` gives Arcade scrolls fair landing and no overtaking;
  - `syncArcadeLevel` and `syncArcadeTo` handle level changes and victory;
  - getters `arcadeLevel` (with `maxLevel`) and `arcadeMaxLevel`; event `arcadeCleared` (`src/core/GameEvents.ts`).
- **Config:** `spellDropWeights` and (D-136) `spellBank` in `src/difficulty/DifficultyConfig.ts` (validated). `ARCADE_TUNING.spellBank` is 8: each spell holds up to 8 charges on its own (`GameEngine.spellBank`, `collect`, `shrinkPool`).
- **Player-facing:**
  - the HUD line `arcadeLine` (`src/typel/arcadeHud.ts`) and the level-up flourish (`src/typel/render/PlayScene.ts`);
  - `showArcade` and `startArcade` in `src/typel/app.ts`: all eight spells, the record key `arcade:casual:hundred-3` (D-138; was `hundred-2`, D-136; `hundred-1`) and the victory screen;
  - the Codex rule "The Hundred Levels".
- **Unchanged:** Ranked Arcade (`apprenticeshipEndless('hardcore', 9)`), Arcane Trials and Practice.
- **Tests:** `tests/arcade-hundred.test.ts`; `tests/unified-difficulty.test.ts`.
- **Simulation:** `tools/arcade-hundred-report.ts`. The simulation harness gains an `onEngine` hook and `RunReport.spellScrollsLost`.
- **Report:** `difficulty-rhythm-and-arcade-report-2026-12-07.md`.

## Core gameplay refinement (D-137)
**Implemented (D-138); Verified by tests and seeded simulation; values Experimental; not human-playtested.**
- **Early Academy:**
  - **Tuning:** `EarlyAcademy`, `ACADEMY_TUNING.early`, `academyExamProfile` and the frozen `ACADEMY_D136_TUNING` in `src/difficulty/AcademyTuning.ts`.
  - **Configs:** `withDirector` applies the Exam's profile to apprenticeships (not Endless) in `src/typel/apprenticeship.ts`, through `ACADEMY_D136_RULES` (`'academy-d136'`). `openingRun` keeps `ACADEMY_PACE` and strips the profile.
- **Adaptation profile:**
  - **Director:** `AdaptationProfile` and `DirectorSpec.adaptation` (validated), `DirectorContext.fallScale` and `holdsSurges` in `src/difficulty/DifficultyDirector.ts`.
  - **Controller:** `PressureController(…, profile)` with `setBounds`, `ControllerEffect.fallScale` and `ControllerInput.surge` in `src/difficulty/PressureController.ts`.
  - **Engine:** `GameEngine.directorContext` passes `fallScale`, and the controller sample passes `surge`.
- **Arcade:**
  - **Tuning:** `ArcadeTuning.swells`, `spells.dropChanceEnd`, `arcadeSwell`, `arcadeDropChance` and the frozen `ARCADE_D136_TUNING` in `src/difficulty/ArcadeCurve.ts`.
  - **Curve:** `ArcadeCurve.variation` returns `extra`, and the curve carries `spawnFloorMs` and `fallFloorSeconds`. `GameEngine.pace` applies swells within the floors and the 16-scroll cap.
- **Player-facing:** the Codex rules in `src/typel/app.ts`. Casual record key `arcade:casual:hundred-3`. Run ruleset `run-9` (`src/typel/runSave.ts`).
- **Tests:** `tests/core-refinement.test.ts`.
- **Simulation:** `tools/core-refinement-report.ts`.
- **Report:** `core-refinement-report-2026-12-07.md`.

## Remarks, fifty levels, level breaks, empty banks (D-139)
**Implemented (D-140); Verified by tests; values Experimental; not human-playtested.**
- **Remarks off the field:** `remarkAnchor`, `REMARK_WRAP` in `src/typel/render/remark.ts`; `GrandWizard.say` in `src/typel/render/keyart.ts`.
- **Fifty levels:** `ARCADE_TUNING` (`maxLevel` 50, `rampLevels` 50, steps 10,250 + 1,000) and the frozen `ARCADE_D138_TUNING` in `src/difficulty/ArcadeCurve.ts`. Record key `arcade:casual:fifty-1`.
- **Level breaks:**
  - `ArcadeLevelTracker`, `ARCADE_BREAK` and `levelCompleteTitle` in `src/typel/arcadeLevelBreak.ts`;
  - in `src/typel/render/PlayScene.ts`: `PlaySetup.onLevelComplete`, `levelComplete`, `getReady` and the per-step pause check in `update`;
  - in `src/typel/app.ts`: `levelCompleteBox`, wired in `startArcade` for Casual only.
- **Empty banks:** `startingBank` returns `{}` (`src/typel/progression.ts`); `CROSSWIND.startingBank` is `{}` (`src/typel/arcaneTrials.ts`). Run ruleset `run-10`.
- **Tests:** `tests/arcade-fifty.test.ts`.

## Cast words (D-142)
**Implemented (D-143); Verified by tests.**
- **Table:** `CAST_WORDS`, `CAST_WORD_LIST`, `spellForCastWord` and `castLabel` in `src/gameplay/SpellManager.ts`. Barrier → "block"; the others equal their ids.
- **Matching:** `GameEngine.applySubmit`, `isValid` and `retarget`, plus `TypingConsole` (older game).
- **Word bank:** `clashesWithCastWord` (`src/data/wordList.ts`) and `src/data/words.json` (bloc, block and blockade removed).
- **Labels:** `src/typel/app.ts` (Codex, spell card, Academy menu, shelf list), `PlayScene` cast callout, `spells.json` book "Block".
- **Saves:** run ruleset `run-11`.
- **Tests:** `tests/cast-words.test.ts`.

## Spell-scroll supply and the stage guarantee (D-147, D-153)
**Implemented (D-148, D-154); Verified by tests; values Experimental.**
- **+10 %, twice (×1.21 the D-136/D-138 values; D-148, D-154):** `ACADEMY_TUNING.drops` and `ACADEMY_TUNING.early.dropChance` in `src/difficulty/AcademyTuning.ts`; `ARCADE_TUNING.spells` in `src/difficulty/ArcadeCurve.ts`.
- **Guarantee:** `ACADEMY_TUNING.guaranteeWithin` and `AcademyRules.guaranteeWithin` (set on apprenticeship stages by `withDirector`, `src/typel/apprenticeship.ts`, not on Endless). It works through `GameEngine.spawn` and the stage-count reset in `advanceSegment`.
- **Saves and records:** run ruleset `run-14`; record key `arcade:casual:fifty-4` (D-154).
- **Tests:** `tests/scroll-supply.test.ts`.

## Combo on Enter, Rush on every slip (D-151)
**Implemented (D-152); Verified by tests; values Experimental.**

| Rule | Code | Tests |
|---|---|---|
| A bad letter keeps Combo, breaks Rush | `GameEngine.applyChar` | `tests/combo-entry.test.ts` |
| A correct submission adds Combo (+1 if corrected; `comboStep()` if perfect) | `GameEngine.complete` | `tests/combo-entry.test.ts`, `tests/wind-apprenticeship.test.ts` |
| A wrong submission resets Combo and Rush | `GameEngine.applySubmit` | `tests/combo-entry.test.ts`, `tests/PreviewScoring.test.ts` |
| Backspace / clearing a non-empty entry breaks Rush | `GameEngine.breakRushForCorrection` | `tests/combo-entry.test.ts` |
| Rush ×1 the moment its window runs out | `arcaneVolleyMultiplier` in `src/gameplay/ArcaneVolley.ts` | `src/gameplay/ArcaneVolley.test.ts`, `tests/combo-entry.test.ts` |

Ruleset `run-13`; Casual records `arcade:casual:fifty-3` (since moved on by D-154: `run-14`, `fifty-4`).

## Scroll varieties: Armored and Double-Point (D-156, D-159)
**Implemented (D-157, D-160); Verified by tests; values Approved (D-156); rate Armored 16 % / Double-Point 8 % of the spell rate (D-161, Experimental; was 80 % each, D-159); spell-versus-armor Experimental (Q-47). In Endless, both Arcades and the Sandbox; not the Academy (D-163), the Opening or Arcane Trials.**

| Part | Code | Tests |
|---|---|---|
| Variety table, draw, validation | `src/gameplay/ScrollVariety.ts`; `DifficultyConfig.scrollVarieties` | `tests/scroll-varieties.test.ts` |
| Spawn (non-spell scrolls, own random stream) | `GameEngine.spawn`, `drawVariety`, `varietyRng` | same |
| Rate from the spell rate (D-160, per variety D-162) | `varietyChancesFromSpellRate`, `MODE_VARIETY_SHARE`, `scrollVarietyShareProblems`; `scrollVarietyRate` in `withDirector`, `arcadeLevelConfig`; `null` in `arcaneTrialConfig`; `SANDBOX_DEFAULT_VARIETIES` | same |
| Armor break and per-submission base | `GameEngine.complete`, `basePoints`; event `armorBroken`; `state.armorBroken` | same |
| Shock / Harvest pay what is left | `GameEngine.remainingBase` | same |
| Sandbox chances and isolation | `src/typel/practice.ts` (`varieties`, `cleanVarieties`), `src/typel/app.ts` (`sandboxPanel`) | same |
| Look and sound | `ScrollView.armor`, `gild`, `breakArmor` in `src/typel/render/PlayScene.ts`; `sound.armorBreak`, `doublePoints` | preview observation |

## The redesigned Academy (D-163)
**Implemented (D-164); Verified by tests and seeded simulation; direction Approved (D-163); values Experimental; Ward rule and VII/VIII difficulty open (Q-48). Not human-playtested.**

| Part | Code | Tests |
|---|---|---|
| Plan: Learn, Master ×2, Examination (opening, escalation, climax); Grandmaster in three acts | `src/typel/academy.ts` (`academyRun`, `academySegmentPlans`, `ACADEMY_REDESIGN`) | `tests/academy-redesign.test.ts` |
| Quota-or-time segments | `DifficultyConfig.segmentMaxMs`; `GameEngine.step`, `progress` | same |
| Encounter shapes (ramps, waves, stagger, groups) | `src/difficulty/EncounterShape.ts`; `DifficultyConfig.encounter`; `GameEngine.pace`, `spawn`, `shapeSampler` | same |
| Discipline profiles and text | `DISCIPLINES`, `DISCIPLINE_TEXT`, `GRAND_ACTS` in `src/typel/academy.ts` | same |
| Length lean (Alter) | `DirectorSpec.lengthBias`, segment `vocabulary` shift | same |
| Featured-spell drops | `featuredWeights` → `spellDropWeights` | same |
| Ward restored per phase | `RunPlan.wardRestore`, `GameEngine.advanceSegment` | same |
| Phase runes, transitions, movement banners, graduation | `PlayScene` (`buildPhaseRunes`, `academyTransition`, `academyMovement`, `celebrate`); `PlaySetup.academy` | preview observation |
| Phase-entry saves, phase retries, uninterrupted records | `src/typel/app.ts` (`launchRun`, `runLost`, `trialWon`); `prefs.assistedTrials`; `RUN_RULESET` run-17 | `tests/academy-redesign.test.ts` |
| Discipline identity hooks | `src/typel/disciplines.ts` | same |
| Playtesting overrides | Options → Academy tuning; `cleanTuning`, `SavedRun.tuning` | same |
| Comparison tool | `tools/academy-redesign-report.ts` → `docs/academy-redesign-simulation-2026-12-09.md` | — |

The D-162 continuous apprenticeship (`apprenticeshipRun`) remains as the comparison reference and the source of the segment configs; Endless after an apprenticeship is unchanged (`apprenticeshipEndless`).

