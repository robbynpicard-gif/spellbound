# TypeL documentation — start here

This is the single entry point for anyone working on TypeL, human or AI.
It says which documents are current, which are historical, and how
conflicts are settled. The working rules are in [`AGENTS.md`](../AGENTS.md).

Decision log current through: D-164

## Current state (2026-12-07)

- **Design source of truth:** [`production-bible.md`](production-bible.md),
  adopted by the owner on 2026-11-23 (D-106). How it maps to the code, plus
  the staged plan awaiting approval:
  [`production-bible-reconciliation-2026-11-23.md`](production-bible-reconciliation-2026-11-23.md).
- **Preserved baselines:** branches `baseline/main-2026-11-23` and
  `baseline/dev-2026-11-23`.

- **Repository:** `robbynpicard-gif/spellbound`. Pages:
  `https://robbynpicard-gif.github.io/spellbound/`, with the preview at
  `/spellbound/preview/`. D-099 records a rename to `TypeL`, but GitHub
  still reports the old name (open question Q-1). Links in older documents
  to `/TypeL/` or `robbynpicard-gif/typel` are wrong until that rename happens.
- **`main`** is the stable game: the older Normal/Hardcore campaign of
  5 stages × 20 levels (D-047–D-057), plus Practice. Its decision log ends
  at D-099 and lacks D-084–D-098 and D-100–D-103.
- **`dev/apprenticeship-prototype-20261119`** holds TypeL as it is being
  designed now: nine continuous apprenticeships (Slow, Fire, Ice, Barrier,
  Shock, Alter, Wind, Harvest, then a Final Examination), each a
  Learn → Master → Boss run with optional Endless (D-085, D-102), a living
  Difficulty Director (D-097, D-101, D-102), Arcane Rush, Runes, key-art
  presentation (D-093), Sandbox and Typing Trials.
- **Arcane Trial prototype (2026-11-23):** one representative trial, The
  Crosswind Trial, is built on branch `dev/arcane-trial-prototype-20261123` (D-120; Yellow
  scope, Experimental, not human-playtested; baseline choices approved in D-121):
  [`arcane-trial-prototype-report-2026-11-23.md`](arcane-trial-prototype-report-2026-11-23.md).
- **Playable D-115/D-116 build (2026-11-23):** branch `dev/canonical-playable-20261123`
  implements the eight canonical spells in the D-115 order, Academy unlocks
  (Normal opens the next apprenticeship and that stage's Hardcore), repertoire
  replays, fixed Hardcore, and the D-116 skill-responsive pressure controller
  (D-118). Simulations: [`controlled-chaos-report-2026-11-23.md`](controlled-chaos-report-2026-11-23.md).
  Not human-playtested yet.
- **One Academy campaign, Casual Arcade levels (D-127, D-128; 2026-12-04):**
  the Academy's Hardcore variant is removed. The single campaign runs at
  about the old Hardcore pace with Normal's words and rules. Casual Arcade
  follows a universal score-threshold level curve instead of adapting.
  Superseded: the Hardcore parts of the bullet above.
- **Academy rebalance (D-129, D-130; 2026-12-05):** sharper surges and
  real rests (spawn, fall and count only; word lengths unchanged), about
  twice the spell scrolls with more before each surge, up to 8 charges per
  spell in the Academy, about 30 % shorter encounters, and adaptation that
  never takes back what a spell gave. The Opening Trial, Arcade, Arcane
  Trials and Practice are unchanged.
- **Spell loop (D-131, D-132; 2026-12-07):** shorter lulls (events and
  surges closer together, rests a short breath) and the loop Pressure →
  Casting → Depletion → Seeking: 4 charges per spell, scrolls more common
  as the shelves empty and in the breath after a surge, mostly for spent
  spells. Word lengths and overall difficulty unchanged in simulation.
  Supersedes the "up to 8 charges" in the bullet above. Arcade, Arcane
  Trials and Practice are unchanged.
- **Difficulty rhythm and The Hundred Levels (D-133–D-135; 2026-12-07):**
  the owner's full brief. **Academy:** shorter, shallower recoveries and
  more frequent peaks (lulls about 40 % shorter, difficulty unchanged in
  simulation), a steady scroll supply, and the 8-charge bank kept while
  stockpiling is measured. This supersedes the bank of 4 and the need-driven
  drops in the bullet above. **Casual Arcade** is now The Hundred Levels:
  100 levels on one linear curve, all eight spells from level 1, a shifting
  scroll mix, steps of 5,000 points + 250 per level, and victory at level
  100. Ranked Arcade, Arcane Trials and Practice are unchanged.
- **Combo on Enter, Rush on every slip (D-151, D-152; 2026-12-08):** Combo
  is lost only by a wrong Enter or a missed scroll; a slip fixed before
  Enter keeps it, and the fixed word adds +1. Arcane Rush breaks at once on
  a letter that matches no scroll, on any Backspace, and when its window
  runs out. Combos run much higher; Arcade thresholds are not retuned (Q-46).
- **Lettered shelf scrolls (D-145; 2026-12-08):** each shelf scroll fills
  its shelf and carries its cast word, lettered into the owner's Flow art
  (SLOW, BLOCK, WIND, FIRE, ICE, SHOCK, ALTER, HARVEST). Counts sit on the
  rolled ends. Rendering only.
- **The Academy redesign (D-163, D-164; 2026-12-09):**
  - **Structure:** each apprenticeship is now three short phases, about 3–4 minutes in all: Learn, Master, and an Examination in three movements (opening, escalation, climax). Each phase ends at a capture target or a time cap.
  - **Transitions:** paused, with a rune, the Master's word and a countdown.
  - **Spells:** drops lean to the featured spell (100 / 85 / 65 %); spell-scroll chance 32 %.
  - **Encounters:** each discipline has its own, built with encounter shapes on top of the Director.
  - **Ward:** restored at each new phase, carried within a phase (Q-48).
  - **Saves and records:** saved at phase entry, with phase retries; records only from uninterrupted runs.
  - **Grandmaster:** three acts, ending in a graduation celebration.
  - **Not in the Academy:** Armored and Double-Point scrolls.
  - **Unchanged:** the Opening Trial, Endless, Arcade and Arcane Trials.
  - **Simulation:** [`academy-redesign-simulation-2026-12-09.md`](academy-redesign-simulation-2026-12-09.md).
- **Armored and Double-Point scrolls (D-156, D-157, D-159–D-162; 2026-12-09):**
  two non-spell scroll varieties. Armored takes two correct submissions
  (75 % of the base each); Double-Point pays 200 %. Since D-161 they are rare:
  Armored at 16 % and Double-Point at 8 % of the spell-scroll rate, in
  Endless and both Arcades (not the Academy since D-163, the Opening or Arcane Trials); the
  Sandbox has a slider for each. How Fire, Shock and Harvest should treat
  armor is open (Q-47).
- **Cleaner typing, livelier music (D-158; 2026-12-08):** the keystroke is
  the recorded click over a light, keyboard-pitched tock with a faint
  in-key glint (no more clunk); the music is less droney, with the tune and
  lute leading again. Spell audio (D-155) approved and unchanged.
- **Spell signatures (D-155; 2026-12-08):** each spell has its master's
  motif and voice, a cast signature, an atmosphere while it lasts, world
  reactions, and a themed musical vocabulary for its apprenticeship and the
  Crosswind Trial; the Final Examination walks through every master.
- **Music overhaul (D-150; 2026-12-08):** the same tunes and danger-driven
  dynamics in a far bigger, echoing hall, over a breathing pad with faint
  glinting bells and breaths of air; calm play is slower and sparser.
- **Owner's clips in the sound (D-144; 2026-12-08):** keystrokes merge the
  synthesized body with 16 recorded clicky strikes from the owner's clips;
  captures add the same click; the bell from one clip rings rarely when the
  run score passes 25k, 50k, 100k, 250k, 500k, 1M… Scoring is unchanged.
- **Audio production system (D-141; 2026-12-08):** documents only, nothing
  audible changed. `docs/audio/` holds the audio bible (reconciled with
  AUD-001/002/003), event map, manifest, queue, mixing guide and requests.
  Batch A01 is requested and the keystroke's first generated takes are in
  review. Requests lead with copy-ready generator prompts.
- **Spell-scroll supply (D-147, D-148, D-153, D-154; 2026-12-08):** spell
  scrolls are 10 % more common, twice (×1.21), in the Academy and Casual Arcade, and every Academy stage
  (Learn, Master, Boss Examination) brings a spell scroll within its first 7
  scrolls.
- **Cast words (D-142, D-143; 2026-12-08):** spells are cast by typing
  SLOW, BLOCK, WIND, FIRE, ICE, SHOCK, ALTER or HARVEST; Barrier's cast word
  is now BLOCK. No falling word clashes with a cast word.
- **Remarks, fifty levels, level breaks, empty banks (D-139, D-140;
  2026-12-07):** the Grandmaster's remarks appear by the TYPEL plaque, never
  on the field. Casual Arcade is now The Fifty Levels: the same climb
  condensed, with a level-complete box and a get-ready countdown after every
  level. No run starts with spell charges.
- **Core gameplay refinement (D-137, D-138; 2026-12-07):** the early
  apprenticeships get sharper, more frequent surges, a lower early spell
  supply and adaptation that holds through surges, so the spell being
  taught matters. Word lengths, spells and the Opening Trial are unchanged.
  The Hundred Levels gets a livelier start, seeded swells within every
  level and spell scrolls that grow scarcer toward the top; it keeps 100
  levels, the thresholds and a linear, non-adaptive curve. Open for the
  owner: highly accurate typists still clear Level 100 quickly (Q-41).
- **Arcade charges (D-136; 2026-12-07):** The Hundred Levels holds up to 8
  charges per spell, as the Academy does, instead of a shared pool of 8.
  Ranked Arcade keeps the shared pool. Casual records start a new table.
- **Difficulty identity (D-113, D-114, Approved; tuning Experimental):**
  battlefield pressure first (simultaneous scrolls, descent speed, timing),
  word length later. Academy masters the chaos, Arcane Trials survive it,
  Endless defies the inevitable. The first tuning pass is on
  `dev/battlefield-pressure-20261123` (PR into the dev branch, not yet merged):
  [`battlefield-pressure-report-2026-11-23.md`](battlefield-pressure-report-2026-11-23.md).
  `dev/continuous-apprenticeship-20261122` currently points at the same commit.
- **Approved but not built:** see the reconciliation plan. Highlights:
  graduation, Arcane Trials (D-114, Yellow scope), Arcade & Practice, the
  audio split, and the desktop (Tauri) path. Typing-only input (D-111), the
  Opening Trial (D-112) and the Academy unlocks (D-118) are built.
- **Where each mechanic lives:** [`system-map.md`](system-map.md).
- **Waiting on the owner:** [`open-questions.md`](open-questions.md).

## How conflicts are resolved

1. **What is implemented:** the code on the branch in question, then its
   tests, then observed play. Documents never prove implementation.
2. **What is intended:** the latest explicit owner decision, then the
   Production Bible (D-106), then [`decisions.md`](decisions.md) entries the
   Bible doesn't contradict (a newer entry beats an older one). Where the
   Bible is silent, existing decisions and mechanics stay as they are.
3. **The current documents below** expand on decisions. If one disagrees
   with a newer decision, the decision wins; fix the document.
4. **Historical documents** are context only. Each one carries a
   "Document status: HISTORICAL" banner.

## How decisions are made and tracked

- Only the owner approves design. Assistants propose; a proposal is
  recorded as **Proposed** and stays that way until the owner accepts it.
- Every accepted or proposed decision is appended to `decisions.md` with
  its design, implementation and deployment status (convention from D-060).
  Old entries are never rewritten; supersede them with a new entry.
- Unanswered questions live in `open-questions.md` until a decision answers them.
- After implementation, the same change updates `system-map.md`, any
  shipped rule text (`src/data/spells.json`, Codex) and this index
  (`AGENTS.md` §6). `npm run docs:check` and CI enforce the mechanical parts.

## Document classification

Every Markdown file in the repository root and `docs/` is listed here;
`tools/check-docs.mjs` fails if one isn't.

### Current — the shared context

| Document | What it governs |
|---|---|
| `AGENTS.md` | Working rules for every assistant |
| `CLAUDE.md` | Points Claude to `AGENTS.md` |
| `docs/README.md` | This index |
| `docs/system-map.md` | Gameplay systems → source files, status, tests |
| `docs/open-questions.md` | Questions waiting for the owner |
| `docs/production-bible.md` | **Design source of truth** (D-106): scope, gameplay philosophy, production, visuals, audio, desktop/Steam |
| `docs/production-bible-reconciliation-2026-11-23.md` | Each Bible item vs the code: conflicts, classification, proposed milestones |
| `docs/decisions.md` | Append-only decision log; entries the Bible contradicts are superseded |

### Current — design and implementation references

| Document | What it governs |
|---|---|
| `docs/academy-campaign-canonical-gameplay-2026-11-22.md` | D-103 Academy and teacher-examination detail. Its Arcade Campaign and "Headmaster" are superseded by the Bible (D-106) |
| `docs/continuous-apprenticeship-2026-11-22.md` | The implemented continuous run, Director and Endless (D-102) |
| `docs/immediate-gratification-report-2026-11-23.md` | Dated report: D-123 vocabulary and pressure tuning, the word-bank audit and before/after simulations (D-124) |
| `docs/academy-rebalance-report-2026-12-05.md` | Dated report: the D-130 Academy rebalance against the D-128 baseline (seeded simulations) |
| `docs/spell-loop-report-2026-12-07.md` | Dated report: the D-132 spell loop and shorter lulls against D-130 (seeded simulations); its tuning is superseded by D-134 |
| `docs/core-refinement-report-2026-12-07.md` | Dated report: the D-138 core refinement (early Academy, Arcade engagement, spell economy) against D-136 (seeded simulations) |
| `docs/difficulty-rhythm-and-arcade-report-2026-12-07.md` | Dated report: the D-134 Academy rhythm and spell supply against D-130, and D-135 Arcade — The Hundred Levels (seeded simulations) |
| `docs/unified-difficulty-report-2026-12-04.md` | Dated report: unified Academy pace vs former Normal/Hardcore, and the Casual Arcade level curve (D-127, D-128) |
| `docs/arcane-trial-prototype-report-2026-11-23.md` | Dated report: Arcane Trials audit, the Crosswind Trial prototype, the adaptation comparison and simulations (D-119, D-120) |
| `docs/controlled-chaos-report-2026-11-23.md` | Dated report: D-115/D-116 implementation audit, removed legacy mechanics and controlled-chaos simulations (D-118) |
| `docs/battlefield-pressure-report-2026-11-23.md` | Dated report: battlefield-pressure audit, first tuning pass and before/after simulations (D-113, D-114) |
| `docs/apprenticeship-difficulty-director-2026-11-21.md` | Difficulty specification (D-097, D-101) |
| `docs/arcane-volley-design-goal.md` | Arcane Rush (formerly Volley) emotional arc (D-059) |
| `docs/precision-combo-scoring-proposal.md` | Precision Combo rule (approved direction) |
| `docs/scroll-elemental-design-gate.md` | D-058 gate for scroll banks and elemental interactions |
| `docs/typel-keyart-reconstruction-2026-11-21.md` | Visual source of truth (D-093) |
| `docs/assets/README.md` | Asset production system (D-094) |
| `docs/assets/ART_BIBLE.md` | Art rules (status: Proposed) |
| `docs/assets/AUDIO_BIBLE.md` | Pointer to `docs/audio/` (D-141) |
| `docs/audio/README.md` | Audio production system (D-141): index, file locations, status words |
| `docs/audio/AUDIO_BIBLE.md` | Sound identity v2.1, reconciled with Bible §6 (AUD-001/002/003); statuses per line |
| `docs/audio/AUDIO_EVENT_MAP.md` | Every gameplay event → its sound, status and audit verdict; technical findings F1–F11 |
| `docs/audio/AUDIO_ASSET_MANIFEST.md` | Every audio asset's ID, lifecycle status, provenance and licence |
| `docs/audio/AUDIO_PRODUCTION_QUEUE.md` | Audio batches, code tasks, open owner questions |
| `docs/audio/AUDIO_MIXING_GUIDE.md` | Buses, levels, ducking, voice caps (proposals to test) |
| `docs/audio/AUDIO_INTEGRATION_LOG.md` | Append-only audio integration log |
| `docs/audio/AUDIO_REFERENCE_LIBRARY.md` | Owner-approved sonic anchors (none yet) |
| `docs/audio/requests/BATCH-A01_typing-feel-and-rush-ignition.md` | Audio request batch A01 (full specs) |
| `docs/audio/requests/PROMPTS_A01_and_music.md` | Copy-ready sound-effect and music generator prompts (A01 v2, M1–M4) |
| `docs/audio/requests/PROMPTS_A03_spell-signatures.md` | Paid-plan generator prompts for the D-155 spell signatures |
| `docs/assets/ASSET_MANIFEST.md` | Generated asset status table (do not edit by hand) |
| `docs/assets/PRODUCTION_QUEUE.md` | Asset order and dependencies |
| `docs/assets/REFERENCE_GUIDE.md` | Where references and sources live |
| `docs/assets/INTEGRATION_LOG.md` | Append-only asset integration log |
| `docs/assets/requests/BATCH-01_clean-plate-and-scroll.md` | Asset request batch 01 |
| `docs/assets/requests/BATCH-01b_hud-revision.md` | Asset request batch 01b |
| `docs/assets/requests/BATCH-02a_shelf-scrolls.md` | Asset request batch 02a: clean shelf scrolls (RCK-002) |
| `docs/grand-wizard-voice-script.md` | Recording script, generated from `src/typel/voiceLines.ts` |
| `docs/lore.md` | World bible, never shown as text (D-034). Its Chronomancer (Rewind) entry is superseded: the Chronomancer now teaches `SLOW` (GAME-003) |

### Reference — dated reports, accurate for their scope

Newer decisions win where these disagree.

| Document | Scope |
|---|---|
| `docs/academy-redesign-simulation-2026-12-09.md` | D-164 seeded comparison of the redesigned Academy with the D-162 apprenticeship |
| `docs/spell-order-proposal-2026-11-22.md` | Proposed spell order change (not adopted; D-103 keeps the order) |
| `docs/wind-apprenticeship-prototype-2026-11-20.md` | D-084 Wind/Harvest/Ice/Barrier/Alter prototype rules and tuning (values still in code) |
| `docs/typel-prototype-2026-11-20.md` | D-085 prototype status and playtest script |
| `docs/typel-direction-2026-11-21.md` | D-086 playtest direction (its visuals are superseded by D-087 and D-093) |
| `docs/sandbox-interactions.md` | D-069 spell interaction contracts (partly superseded; see its note) |
| `docs/foundation-roadmap.md` | D-066 roadmap (Proposed) |
| `docs/reward-integrity-audit.md` | D-058 audit of Runes and Triumphs, 2026-11-20 |
| `docs/scoring-comparison.md` | Offline scoring experiment |
| `docs/arcane-gambit-feasibility.md` | Offline prototype, not live |
| `docs/wordcraft-selection-experiment.md` | Retired offline research (D-058) |

### Historical — context only (bannered)

| Document | Why it is historical |
|---|---|
| `README.md` | Repo front page; its gameplay section and URLs describe the 2026-11-16 build |
| `docs/GDD.md` | Original pre-development design document (v1.0) |
| `docs/design.md` | v0.27 design reference for the legacy campaign |
| `docs/current-game-model.md` | 2026-11-19 snapshot of the legacy campaign; its no-preview rule is contradicted by D-060 and the deploy workflow |
| `docs/TYPEL-CURRENT-DESIGN-AND-CLAUDE-BRIDGE.md` | 2026-11-20 bridge; replaced by this index and `AGENTS.md` |
| `docs/typel-four-pillar-decision-register-2026-11-20.md` | Register through D-084; later decisions supersede parts |
| `docs/definitive-creative-direction-2026-11-20.md` | Visual direction superseded by D-093 |
| `docs/claude-prototype-handoff-2026-11-20.md` | One-time handoff |
| `docs/typel-handoff.md` | v0.13 handoff |
| `docs/gpt-handoff-v0.22.md` | v0.22 ChatGPT handoff |
| `docs/gpt-handoff-v0.25.md` | v0.25 ChatGPT handoff |
| `docs/gpt-brief-2026-11-17.md` | v0.17 brief |
| `docs/mechanics.md` | v0.27 Codex export for the legacy game |
| `docs/architecture.md` | Milestone 4 architecture; `system-map.md` is current |
| `docs/art-direction.md` | Gothic pixel direction, superseded |
| `docs/calibration-2026-11-17.md` | Calibration of the legacy stage campaign |
| `docs/clean-streak-report.md` | Clean Streak report (v0.18) |
| `docs/development-log.md` | Log, last entry 2026-11-17; later history is in `decisions.md` and git |
| `docs/original-game-research.md` | Research plan, never started |
| `docs/difficulty-director-implementation-2026-11-22.md` | Per-level Director, superseded on the preview by D-102 |
| `docs/playtests/endless-waves-clutter-2026-11-19.md` | Playtest notes for the legacy Endless |
| `docs/plans/apprentice-world.md` | 2026-11-16 character-world concept |
| `docs/plans/campaign-v2.md` | Superseded by D-047 |
| `docs/plans/options-2026-11-17.md` | Options research report |
| `docs/plans/spells-v2.md` | Spell v2 plan (implemented, later revised) |
| `docs/plans/wizards-v1.md` | Superseded by D-047 |
| `PROTOTYPE.md` | Standalone `prototype.html` slice, superseded by D-085 |
| `RENAISSANCE_OVERHAUL_PLAN.md` | Pre-D-085 overhaul plan |
| `SENSORY_DIRECTION.md` | Pre-D-085 sensory contract |

## Adding a document

Prefer updating an existing current document. If a new one is justified (a
dated audit, simulation or playtest), add it to the right table above in the
same change. To retire one, move its row to Historical and add the banner
(copy it from any historical file). Never delete a historical record without
the owner's approval.

## Arcane Trials current design override (D-120, 2026-11-23)

The initial Arcane Trials prototype targets **~8–12 minutes experimentally**, with **continuous controlled chaos and no mandatory three-phase template**. Any 15–20 minute default or prescribed three-phase encounter in older docs is historical/superseded for this mode. Longer or phase-based variants are potential future experiments, not the baseline. See `docs/production-bible.md` and D-120 in `docs/decisions.md`. Arcane Trials remain Yellow scope; implementation is not verified.

## Experimental menu integration (2026-11-23)

Branch `dev/arcade-menu-alignment-20261123` is an **unverified experimental** Arcade-first menu integration (D-122). Primary destinations are Academy, Arcade, Practice, and Arcane Trials. Arcade is an early playable integration using existing Endless configurations; Ranked online infrastructure and presets, Free Type, and detailed Battlefield Lab controls are not implemented. Merged into the development preview for owner playtesting; production `main` remains unchanged. Interactive verification is pending.


## Foundational difficulty refinement (D-123)

**Immediate gratification, progressive mastery (GAME-009, D-123).** Easy to type, hard to keep up, satisfying to master. Short words are legitimate gameplay at every difficulty. Opening Trial and early Academy should predominantly use familiar two- and three-letter words, with occasional four-letter words; establish frequent captures, Combo and Arcane Rush early through ordinary successful typing, not artificial reward grants. Build intensity primarily through spawn frequency, descent-speed variation, density and overlapping urgency, within readable and fair bounds. Gradually introduce longer words and jointly retune spawn rate and speed (including easing either when length increases); do not require all three levers to rise together. Retain short words for rhythm and recovery even in advanced play. Exact distributions, pressure envelopes and compensation are Experimental. Preserve scoring, spell identities, typing-only input, reserved spell-name prefix exclusions, deterministic replay, and mode-specific adaptation rules. Do not bias word choice toward reward triggers.
First implementation: D-124 (Experimental; simulation-verified, not human-playtested). Results: [`immediate-gratification-report-2026-11-23.md`](immediate-gratification-report-2026-11-23.md).


## Practice suite (D-125)
Owner-approved (D-125) and implemented (D-126): Play houses Academy and Arcane Trials; Arcade unchanged; Practice houses Free Type, Read & Type and the no-defeat configurable Sandbox. Values Experimental; not human-playtested. Spell-themed reset cosmetics deferred.


## One Academy campaign and the Casual Arcade curve (D-127)
Owner-approved (D-127) and implemented (D-128). The Academy is one campaign with no Hardcore variant. It runs at about the former Hardcore spawn rate and fall speed, with Normal's word lengths, Ward rules, scoring and bounded adaptation. Casual Arcade drops adaptation for one universal level curve (Typing Maniac reference): cumulative score thresholds, rising pressure, linearly longer words with short words kept, and the level and next threshold on screen. Arcane Trials, Ranked Arcade and Practice are unchanged. Values Experimental; simulation-verified, not human-playtested. Report: [`unified-difficulty-report-2026-12-04.md`](unified-difficulty-report-2026-12-04.md).


## Academy rebalance (D-129)
Owner-approved (D-129) and implemented (D-130). Every Academy tuning value lives in `src/difficulty/AcademyTuning.ts`.
- **Pressure:** surges are sharper and followed by real rests. This changes only spawn rate, fall speed and how many scrolls share the field; word lengths are unchanged.
- **Spells:** scrolls drop about twice as often, and most often just before a surge. Each spell holds up to 8 charges of its own. Adaptation pauses after every cast.
- **Length:** apprenticeships are about 30 % shorter.
- **Unchanged:** the Opening Trial, spell effects, scoring and progression, Arcade, Arcane Trials and Practice.

Values Experimental; simulation-verified, not human-playtested. Report: [`academy-rebalance-report-2026-12-05.md`](academy-rebalance-report-2026-12-05.md).


## The spell loop (D-131)
Owner-approved direction (D-131), implemented in D-132. **Superseded in part by D-133/D-134:** the bank is back to 8 and drops are steady, not need-driven (see the D-133 section below). The Academy keeps its difficulty but loses its long lulls, and its spells follow one loop: **Pressure → Casting → Depletion → Seeking spell scrolls.**
- **Pressure:** events and surges come closer together. The rest after a surge is a short breath, and peaks are slightly softer to compensate. Word lengths are unchanged.
- **Casting → depletion:** each spell holds up to 4 charges.
- **Seeking:** scrolls are rarer while the shelves are full and more common as they empty, especially in the breath after a surge. They mostly carry spells you have spent.
- **Unchanged:** the Opening Trial, Arcade, Arcane Trials and Practice.

Values Experimental; simulation-verified, not human-playtested. Report: [`spell-loop-report-2026-12-07.md`](spell-loop-report-2026-12-07.md).


## Difficulty rhythm and The Hundred Levels (D-133)
Owner-approved (D-133). Implemented for the Academy in D-134 and for Arcade in D-135.
- **Loop:** Pressure → Casting → Depletion → Seeking spell scrolls → Replenishment → Pressure.
- **Academy:** recoveries are short and shallow and peaks come more often (no stronger than D-130). Scrolls arrive steadily. The bank keeps 8 per spell while stockpiling is measured.
- **Casual Arcade — The Hundred Levels:** exactly 100 levels on one linear baseline, with all eight spells from level 1 and a scroll mix that moves from foundational to advanced spells. Cumulative score steps start at 5,000 and add 250 per level. Arrivals breathe within each level, and the field is continuous. There is no adaptation, and clearing level 100 wins.
- **Unchanged:** Ranked Arcade, Arcane Trials and Practice.
- **D-136:** The Hundred Levels holds up to 8 charges per spell instead of a shared pool.

Values Experimental; simulation-verified, not human-playtested. Report: [`difficulty-rhythm-and-arcade-report-2026-12-07.md`](difficulty-rhythm-and-arcade-report-2026-12-07.md).

## Core gameplay refinement (D-137)
Owner-approved (D-137). Implemented in D-138.
- **Early Academy (Exams 1–5, fading out by Exam 6):** surges come sooner and harder, with faster falls and more scrolls together. The spell-scroll supply starts lower. Adaptation eases less far, never during a surge, and quickens or slows descent. The aim is that the spell being taught matters. Word lengths, spells, starting banks and the Opening Trial are unchanged.
- **Casual Arcade (The Hundred Levels):** a livelier start, wider in-level variation and seeded swells every 14–24 s. Spell scrolls are plentiful early and scarcer toward the top. Still exactly 100 levels, with the same thresholds and a linear, non-adaptive curve.
- **Unchanged:** Ranked Arcade, Arcane Trials and Practice.

Values Experimental; simulation-verified, not human-playtested. Report: [`core-refinement-report-2026-12-07.md`](core-refinement-report-2026-12-07.md).

## Remarks, fifty levels, level breaks and empty banks (D-139)
Owner-approved (D-139). Implemented in D-140.
- **Remarks:** the Grand Wizard's remark bubble sits in the top-right corner by the TYPEL plaque, never on the battlefield.
- **Casual Arcade — The Fifty Levels:**
  - **The climb:** the same start, the same top and the same straight line, over 50 levels. The steps double (10,250 + 1,000), so the score at each point of the climb is unchanged.
  - **Level breaks:** after each level the game pauses on a level-complete box (time, points, captures, breaches, accuracy, WPM, best Combo, peak Rush, spells cast, scrolls claimed). After Continue, a 3 s get-ready countdown runs over the frozen field.
- **Empty banks:** Academy apprenticeships and Arcane Trials now start with no spell charges, like Arcade.
- **Unchanged:** Ranked Arcade, the Practice Sandbox's own settings, the Academy's difficulty and spells.

Values Experimental; tested, not human-playtested.

