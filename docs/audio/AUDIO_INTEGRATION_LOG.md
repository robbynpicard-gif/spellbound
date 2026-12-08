# TypeL — Audio Integration Log

_Append-only. Each entry records the assets added, the code changed, the systems affected, and exactly what was tested and how (owner listening, Claude analysis, automated test). Nothing is called integrated, verified or deployed without that evidence._

## 2026-11-22 · Entry 0 — Audio production system established; full audit (no sound changed)

- **Assets added to the game:** none.
- **Code changed:** none in `src/`.
- **Docs added:** `docs/audio/` — README, AUDIO_BIBLE (v2), AUDIO_EVENT_MAP, AUDIO_ASSET_MANIFEST, AUDIO_PRODUCTION_QUEUE, AUDIO_MIXING_GUIDE, AUDIO_INTEGRATION_LOG, AUDIO_REFERENCE_LIBRARY, `requests/BATCH-A01_typing-feel-and-rush-ignition.md`. Decision **D-141**.
- **Docs changed:** `docs/assets/AUDIO_BIBLE.md` is now a pointer to `docs/audio/`; the four `AUD-*` rows in `docs/assets/asset-manifest.json` point to the audio manifest (re-rendered with `tools/assets/manifest.py`); `docs/assets/README.md` and `PRODUCTION_QUEUE.md` audio lines updated.
- **Audit basis:** code reading of `src/typel/audio.ts`, `voice.ts`, `voiceLines.ts`, `app.ts`, `render/PlayScene.ts`, `src/main.ts`, `src/data/voice-manifest.json`, the legacy `src/audio/*`, and decisions D-045, D-051–D-054, D-085–D-098, the four-pillar register, the 2026-11-21 direction doc and the definitive creative direction. Findings F1–F11 in `AUDIO_EVENT_MAP.md` §8.
- **Requested:** Batch A01 (AUD-TYP-001, AUD-TYP-002, AUD-CAP-001, AUD-RSH-002).
- **Tested:** nothing audible. **Claude did not listen to any sound**; all sound descriptions come from the code. The browser checks in the four-pillar register (main vs preview typing feel) were not run in this session.
- **Deployed:** no.

## 2026-11-22 · Entry 1 — AUD-TYP-001 round 1 received and analysed (not approved, not integrated)

- **Received:** two generated WAVs from the owner (no approval stated → UNDER REVIEW). Originals byte-identical in `assets-src/audio/AUD-TYP-001/` (SHA-256 recorded in the manifest).
- **Analysis (Claude, by measurement only, no listening):** format, peaks, loudness, onset detection, per-strike spectra, waveform and spectrogram images. Findings in the manifest record: continuous typing rather than single presses; strongly treble-weighted against the warm/low direction (D-045); clean levels.
- **Prepared for the owner's ears:** 8 extracted strikes per file (raw and a warmer EQ variant) and four 120-WPM simulated bursts, in `assets-src/audio/AUD-TYP-001/work-round1/` and sent as `A01_TYP-001_audition_round1.zip`. The warm variant is a processing suggestion, not a fix: it can't add low-end body that isn't in the recording.
- **Owner instruction recorded:** requests now lead with copy-ready sound-effects or music generator prompts. Added `requests/PROMPTS_A01_and_music.md` (A01 v2 prompts plus music prompts M1–M4).
- **Code changed:** none. **Deployed:** no.

## 2026-12-08 · Entry 2 — Reconciled with the dev branch and committed (no sound changed)

- **Why:** the 2026-11-22 work had not been pushed. Since then the dev branch reached `dbe6c10`: the Production Bible became the source of truth (D-106; AUD-001/002/003 for audio), D-099 was used for the TypeL rename, and D-115 removed Ward healing, All-In and scars.
- **Changes to these documents:** decision renumbered **D-141**; music direction is now AUD-001, with the D-092 score marked as the superseded implemented baseline; voice per AUD-003 and the Grandmaster name; Wind as a push; All-In/heal/scar cues SUPERSEDED; `rushFade` recorded as the Rush-end sound; Arcade level-up and checkpoint cues added; Read & Type / Free Type Backspace noted; six mix groups per Bible §6; Triumphs confirmed silent (Codex milestones).
- **Shared files updated:** `docs/decisions.md` (D-141), `docs/open-questions.md` (Q-43), `docs/README.md`, `docs/system-map.md` audio row, `docs/assets/*` pointers, `asset-manifest.json` + rendered `ASSET_MANIFEST.md`.
- **Tested:** `npm run docs:check` and `tools/assets/manifest.py check` (see the commit). No code changed, so `npm run check` is not required by AGENTS.md §5; nothing was listened to.
- **Deployed:** no. Docs and source files don't change the preview build.

## 2026-12-08 · Entry 3 — Owner's clips merged into the game: keystroke clicks, capture layer, milestone ring (D-144)

- **Owner direction:** use the two 5-second clips to overhaul the sound suite, merging with what's in the preview; keep the clicky typing; the high ring is rare, for significant score milestones only.
- **Assets added:** `public/assets/typel/audio/typing/AUD-TYP-001_click_v01_{a..p}.wav` (16) and `score/AUD-SCR-003_milestone-ring_v01.wav`, built reproducibly from the untouched originals by `tools/audio/build_clip_merge.py` (304 KB total).
- **Code:** `src/typel/audio.ts`: sample loader (decode once at unlock, synth fallback), `key()` merge, `capture()` click layer, `milestone()`, `SAMPLE_MIX` levels. `src/typel/scoreMilestones.ts` (ladder). `src/typel/render/PlayScene.ts` `refreshHud` hook. Test `tests/score-milestones.test.ts`.
- **Unchanged:** scoring, spells, difficulty, input; Backspace, typo, wrong entry, spells, music and voice.
- **Tested:** `npm run check` passed (typecheck, 55 test files / 614 tests, build); headless Chrome on the built game: 17/17 files fetched (HTTP 200) after the audio unlock and decoded (0.120 s clicks, 1.026 s ring); no new console errors (the only 404 is the existing missing favicon). **Not listened to by Claude.** Levels (`SAMPLE_MIX`) and the ladder are Proposed, for the owner's ears.

## 2026-12-08 · Entry 4 — Licence recorded for the D-144 sounds

- **Owner:** the clips came from the free ElevenLabs Sound Effects generator.
- **Finding (ElevenLabs help centre, checked 2026-12-08):** free-plan output has no commercial licence, can't gain one later, and must be attributed ("elevenlabs.io") when shared non-commercially. Evidence: `assets-src/audio/AUD-TYP-001/LICENSE/SOURCE.md`.
- **Status:** fine for the free preview with attribution. **Release blocker** listed in the manifest. No code or sound changed.

## 2026-12-08 · Entry 5 — Music overhaul: bigger, more echoing, mysterious, ambient (D-150)

- **Owner direction:** bigger, more echoey, more mysterious; same dynamic nature; even more ambient and magical.
- **Code:** `src/typel/audio.ts` `Music` only (new space in `fx()`; `pad` and `air` layers; calmer tempos; sparser calm lute) plus two voices, `ambientPad()` and `breath()`. No sound effects, gameplay or settings changed.
- **Tested:** `npm run check` passed (620 tests). The real `Music` engine was recorded in headless Chrome for 80 s, old and new, through the same script (calm → rising danger → Rush → recovery). Measured: level matched (calm −38.2 vs −38.0 dB RMS), ~8 dB wider stereo, sound in 99 % of moments (was 91 %), peaks −22 to −24 dBFS (no clipping), danger and Rush still lift the level and brightness. Renders sent to the owner (MP3, both raised 18 dB for listening). **Not listened to by Claude.**

## 2026-12-08 · Entry 6 — Spell signatures at every scale (D-155)

- **Owner direction:** each spell gets a recognisable signature: cast, atmosphere while it lasts, world reactions, a musical vocabulary for its apprenticeship and Arcane Trials, and its master's motif.
- **Code:** `src/typel/spellSounds.ts` (spec); `src/typel/audio.ts` (`motifNote`, `castSignature`, reactions, `aura`, `setTheme`, `Music.spellMusic`/`playMotif`/`stateMotif`, theme tints, Slow tempo); `src/typel/render/PlayScene.ts` (event hooks; Barrier blocks now `blockRing()` instead of re-playing the cast); `src/typel/app.ts` (themes for apprenticeships, Crosswind, the Final Examination). Test `tests/spell-sounds.test.ts`.
- **Unchanged:** every spell's existing cast sound (kept as the gesture), spell mechanics, scoring, input.
- **Tested:** `npm run check` passed (632 tests). Headless Chrome recording of the real engine: all eight casts with their reactions and atmospheres, then themed music with each aura: no runtime errors, peaks ≤ −10 dBFS, each signature spectrally distinct (centroids 300 Hz Block/Shock lows to 3.6 kHz Ice). Sent to the owner. **Not listened to by Claude.**
- **Paid-plan prompts:** `requests/PROMPTS_A03_spell-signatures.md`.

## 2026-12-08 · Entry 7 — Cleaner keystroke; soundtrack less droney (D-158)

- **Owner:** spells approved; typing "clunky… lacks character"; soundtrack "less ambient/droney".
- **Code:** `src/typel/audio.ts` (`key`, `capture` body, `SAMPLE_MIX.click` 0.7, `Music` space, pad, tempo, lute, melody), `src/typel/app.ts` (Backspace in Read & Type / Free Type → `erase`).
- **Tested:** `npm run check`. Headless-Chrome recordings of the real engine, old vs new: a 120-WPM sentence with captures and four Backspaces (below-200 Hz energy 82 % → 25 %; −25.0 vs −22.5 LUFS; peaks −8 dBFS); the 80 s music script (calm movement 5.9 → 7.4 dB, melody share 10.9 → 13 %, level unchanged). Renders sent to the owner. **Not listened to by Claude.**
