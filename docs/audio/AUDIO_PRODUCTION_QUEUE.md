# TypeL — Audio Production Queue

_Updated 2026-12-08 (reconciled with the Production Bible, D-106, and dev `dbe6c10`). Statuses live in `AUDIO_ASSET_MANIFEST.md`; this file holds order, dependencies, code tasks and open owner questions._

## Rule of order

1. Biggest effect on **game feel** first: typing → capture → Rush → danger → spells → music → world.
2. **One small batch at a time.** A batch is finished when each asset is APPROVED or explicitly dropped, then INTEGRATED and VERIFIED.
3. **Nothing established is replaced without the owner's approval.** Every recorded candidate is first heard **side by side with the current sound** in the game; the current sound stays the default until approved.
4. No gameplay, scoring, spell, difficulty or progression change rides along with audio work.

## Batch A01 — Typing feel and Rush ignition · **REQUESTED 2026-11-22**

Request: [`requests/BATCH-A01_typing-feel-and-rush-ignition.md`](requests/BATCH-A01_typing-feel-and-rush-ignition.md)

| Order | ID | Asset | Why first |
|---|---|---|---|
| 1 | AUD-TYP-001 | Keystroke ×8 | **Integrated 2026-12-08 (D-144):** 16 clicks from the owner's clips, merged with the synth body |
| 2 | AUD-TYP-002 | Backspace ×4 | Owner asked for "uniquely satisfying" deletion (D-086); the ink layer is missing today |
| 3 | AUD-CAP-001 | Capture mechanical layer ×4 | Interim: a slowed click layer (D-144). A dedicated ka-chunk is still wanted |
| 4 | AUD-RSH-002 | Arcane Rush ignition (3 takes) | "The most powerful part of the game" (D-086); must be recognisable by ear |

Items 1–3 are one recording session if you have access to a real typewriter (best result, cleanest rights). Item 4 is a designed sound: generator, library or layered.

**Code needed before these can be heard (C1, C2):** built when the first files arrive, so it's tested on real audio.

## Batch A02 — Rush and scoring escalation · PLANNED
AUD-RSH-003 Mastery (distinct from ignition) · AUD-RSH-005 Rush ends (now `rushFade`; review only) · AUD-RSH-001 build-up anticipation · AUD-SCR-002 plate tally (replace square wave) · optional AUD-RSH-004 sustain shimmer · AUD-SCR-001 Combo fanfare (only if you want it re-voiced for the Renaissance palette). References: the approved AUD-RSH-002.

## Batch A03 — Spell layers · PLANNED
Per spell, keep the retained cast and add only what's missing: Fire burn impact (AUD-SPL-012), Harvest collection (013), Alter transmute (014), spell ends (018), then sustain beds where useful. One spell per sub-batch; spell behaviour is unchanged.

## Batch A04 — Ward and danger · PLANNED
Critical-Ward warning (AUD-WRD-002, once per threshold crossing) · Barrier "seal holds" (AUD-SPL-017) · level start (AUD-FLW-001) · optional relief cue (AUD-WRD-008). Depends on the answer to Q3 (slide whistle).

## Batch A05 — Music production · **decision first, no request yet**

**Approved direction now (D-106, AUD-001/AUD-002):** restrained atmosphere with performance-responsive layers (quiet focus → momentum → mastery), chosen by **AUDIO-EXP-001**: (A) minimal atmospheric baseline vs (B) hybrid word-capture with melodic responses. The reconciliation plan runs it as **M4, after the M3 event adapter** (`docs/production-bible-reconciliation-2026-11-23.md`). Parameters are Q-20. The options below are about *how the winning variant is produced*. They don't pre-empt the experiment.

The D-092 score is a live composition: every note is generated on one clock, and **the tempo glides continuously from ~50 to ~90 BPM with danger**. That is why all layers stay in sync and adaptive. Any production path must keep that, or deliberately trade it away.

| Option | How it works | Keeps the continuous tempo? | Sync risk | What you'd do | Verdict |
|---|---|---|---|---|---|
| **A. Sampled period instruments (recommended)** | Keep the composition and scheduler; replace each synth voice with recorded single notes (lute, recorder, viols, bass viol, crumhorn, frame drum, harp, glockenspiel) | Yes | None | Supply note samples: record, or use a licensed/CC0 sample library (licence checked) | Biggest quality jump with zero adaptivity loss |
| B. Composer stems at fixed tempo tiers | A composer delivers each layer as a separate stem, same length, key and bar grid, at 2–3 tempos (calm / pressing / danger); the game crossfades on bar lines | No (steps between tiers) | Low if made in one DAW session | Commission a composer | Release-grade; a real budget item |
| C. AI music generator | Generate tracks or split one track into stems | No | **High**: separate generations never line up; split stems bleed and can't be re-arranged; tempo can't follow danger without artefacts | Prompting | Good for menu, victory/defeat or reference sketches; **not** for the adaptive gameplay score |

Hybrids are fine: A for gameplay, C or B for the menu theme. **Owner decision needed (Q5).**

## Batch A06 — Character and world · PLANNED
Grand Wizard recordings (AUD-VO-001; any time, at your pace) · workshop ambience (AUD-AMB-001) · Rune/Triumph polish · UI hover and volume preview (AUD-UI-002/003) · Master Wizard voices only once approved.

**Optional any time — Grand Wizard pilot:** record just three lines (`special.ha-fail` "HA! FAIL!", `praise.08` "Again! Do it again! ...I mean. Acceptable.", `rune.flawless` "Flawless!") to set the voice anchor before recording all 65. Guidance is in the A01 request appendix.

## Code tasks (no assets needed; each needs a go-ahead where it changes what you hear)

| # | Task | Changes a sound? | When |
|---|---|---|---|
| C1 | Sample player: preload + decode at audio unlock, round-robin variations, pitch/level jitter, per-group voice caps, **fallback to the synth** if a file is missing | No (until a file is approved) | With A01 files |
| C2 | Dev-only **Sound audition panel** in Options: for each slot, switch Current / Candidate A / B / C and trigger it, so you compare in the real mix without code | No | With A01 files |
| C3 | Typing Trial Backspace uses the play cue (F7) | **Yes** — needs your OK | Any time |
| C4 | Grand Wizard: preload listed recordings; duck music ~4 dB under lines (F4, F5) | Slightly (ducking) | With the first voice files |
| C5 | Background-tab / focus handling for the music scheduler (F1) | No (fixes a glitch) | Any time |
| C6 | Mix safety: voice caps + final limiter (F2, F3) | Subtly | After a before/after listening check |
| C7 | Remove dead D-086 orchestral voices and `collect()` (F9) | No | Any time |
| C8 | `tools/audio/inspect.py`: report length, peak, loudness, leading silence, DC offset, clipping and loop seam for each delivered file (ffmpeg + numpy are available) | No | With A01 files |

## Open owner questions

| # | Question | Blocks |
|---|---|---|
| Q1 | For A01, are you happy for recorded candidates to be compared in-game against the current synth sounds, with the synth staying default until you pick? | A01 integration |
| Q2 | Do you have access to a real manual typewriter (or another mechanical keyboard/typewriter you like the sound of)? | Which A01 production path you follow |
| Q3 | The catch-loop plunge is a cartoon slide whistle. Still right for the mature, satirical tone (D-087)? | A04 |
| Q4 | D-092 says trembling viols enter below 40 % Ward; the code starts them below 60 %. Which is intended? (Lower priority now that AUD-001 replaces danger-driven music.) | none (doc or code alignment) |
| Q5 | Music production path: A, B, C or a hybrid, for whichever AUDIO-EXP-001 variant wins? | A05 |
| Q6 | Should music dip or pause under the pause menu? | C-task |
| Q7 | Do you want the C3 Typing Trial backspace fix now? | C3 |
