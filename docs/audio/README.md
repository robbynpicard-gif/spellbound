# TypeL — Audio Production System

_Established 2026-11-22, reconciled 2026-12-08 (D-141). Design authority for audio is the Production Bible §6 (AUD-001, AUD-002 / AUDIO-EXP-001, AUD-003; D-106); these documents implement it for asset production. **Claude specifies, processes, integrates and keeps the records. The owner sources the sound (records, generates, licenses) and is the only one who approves it.**_

This folder is the single home for audio. It replaces `docs/assets/AUDIO_BIBLE.md` (v1, now a pointer) and the four `AUD-*` placeholder rows in `docs/assets/asset-manifest.json` (now pointers). Visual assets stay in `docs/assets/`.

| Document | What it holds |
|---|---|
| [AUDIO_BIBLE.md](AUDIO_BIBLE.md) | The sound identity of TypeL: what is decided, what is exploratory, what is rejected |
| [AUDIO_EVENT_MAP.md](AUDIO_EVENT_MAP.md) | Every gameplay event → the sound it plays today, its status and the audit verdict |
| [AUDIO_ASSET_MANIFEST.md](AUDIO_ASSET_MANIFEST.md) | Every sound with a permanent ID, its status, provenance and licence |
| [AUDIO_PRODUCTION_QUEUE.md](AUDIO_PRODUCTION_QUEUE.md) | Batches, order, code tasks, open owner questions |
| [AUDIO_MIXING_GUIDE.md](AUDIO_MIXING_GUIDE.md) | Buses, levels, ducking, limits, loops (proposals to test) |
| [AUDIO_INTEGRATION_LOG.md](AUDIO_INTEGRATION_LOG.md) | Append-only record of what went into the game and what was actually tested |
| [AUDIO_REFERENCE_LIBRARY.md](AUDIO_REFERENCE_LIBRARY.md) | Sonic anchors: sounds the owner has explicitly approved as references |
| `requests/` | Complete production requests, one file per batch. **Every request leads with copy-ready sound-effects / music generator prompts** (owner instruction 2026-11-22) |

## Where files live

| What | Where |
|---|---|
| Owner's originals, untouched | `assets-src/audio/<ASSET-ID>/` (never edited; every processed file is made from a copy) |
| Licence evidence (receipts, terms screenshots, licence text) | `assets-src/audio/<ASSET-ID>/LICENSE/` |
| Game-ready files | `public/assets/typel/audio/<family>/` (SFX) · `public/assets/voice/<line-id>.mp3` (Grand Wizard lines, existing loader) |
| Audio code | `src/typel/audio.ts` (engine, SFX, music) · `src/typel/voice.ts` (Grand Wizard) · `src/typel/voiceLines.ts` (script source) |
| Legacy (not used by TypeL) | `src/audio/*` — the production/main game's audio. Reference only; do not edit |

## Status words (never interchangeable)

- **DECIDED** — the owner explicitly approved this direction or behaviour.
- **EXPLORATORY** — open; a prototype choice or idea.
- **SUPERSEDED** — replaced by a later decision.
- **IMPLEMENTED** — exists in the code today (evidence, not approval).
- **RETAINED (D-092)** — an implemented sound effect covered by the owner's D-092 instruction "the sound effects stay as they are". Kept by default; not an individually approved asset.
- **APPROVED ASSET** — a file the owner explicitly accepted.
- **VERIFIED** — an integrated asset that passed the tests listed for it, with the kind of test stated (listening by the owner, metadata/waveform analysis by Claude, automated test).

Asset lifecycle: **PLANNED → REQUESTED → RECEIVED → UNDER REVIEW → APPROVED → INTEGRATED → VERIFIED**, plus **REJECTED** and **NEEDS REVISION**. Supplying a file is not approving it.
