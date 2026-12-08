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
