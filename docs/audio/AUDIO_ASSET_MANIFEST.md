# TypeL — Audio Asset Manifest

_Updated 2026-12-08 (D-141; re-checked against dev `dbe6c10`). This is the source of truth for audio status. Edit by hand, and log every status change in `AUDIO_INTEGRATION_LOG.md`._

**Lifecycle:** PLANNED → REQUESTED → RECEIVED → UNDER REVIEW → APPROVED → INTEGRATED → VERIFIED · also REJECTED, NEEDS REVISION.
**Rules:** a file the owner supplies is RECEIVED, not APPROVED. APPROVED needs the owner's explicit words, quoted in the record. VERIFIED states *how* (owner listening, Claude's waveform/loudness analysis, automated test). IDs are permanent: a rejected asset keeps its ID; a new take is a new version (`_v02`), not a new ID.

**ID scheme:** `AUD-<family>-<nnn>`. Families: TYP typing · CAP capture · SCR scoring · RSH Arcane Rush · SPL spells · WRD Ward and danger · FLW game flow and Runes · UI menus · MUS music (001 is the production programme; 1xx are the musical states) · AMB ambience · VO voice (001 is the Grand Wizard programme; individual lines keep their script IDs such as `rune.quill-10`).
The four IDs created on 2026-11-21 in `docs/assets/asset-manifest.json` (AUD-VO-001, AUD-MUS-001, AUD-SFX-001, AUD-AMB-001) keep their meanings here.

**Provenance of every IMPLEMENTED cue:** original Web Audio synthesis code written for this project (D-085/D-092) in `src/typel/audio.ts` and `src/typel/voice.ts`. No samples, no third-party audio, no generated audio. Licence: original project work. There are **no audio files** in the TypeL build today (`public/assets/audio/` holds only `.gitkeep`; `public/assets/voice/` does not exist).

## 1. Defaults by family (apply unless a record says otherwise)

| Family | Delivery from owner | Game file | Channels | Loop | Variations |
|---|---|---|---|---|---|
| TYP, CAP | WAV, 48 kHz, 24-bit (16-bit or 44.1 kHz acceptable) | WAV 48 kHz 16-bit (tiny; no codec start-padding, which would add latency) | mono | one-shot | 6–8 |
| SCR, RSH, SPL, WRD, FLW, UI | WAV 48 kHz 24-bit | OGG Vorbis q6, AAC fallback if a target browser needs it | mono for small cues; stereo for big moments | one-shot (sustains loop seamlessly) | 1–4 |
| MUS | to be decided (A05) | OGG or sample banks | stereo | sample-accurate loops | — |
| AMB | WAV 48 kHz 24-bit | OGG q5 | stereo | seamless loop, 60–120 s | — |
| VO | WAV 48 kHz 24-bit mono (MP3 ≥ 192 kbps acceptable) | MP3 (existing loader: `public/assets/voice/<line-id>.mp3`) | mono | one-shot | 2–3 takes for important lines |

Loudness for all one-shots: deliver **unnormalized**, peaks below −1 dBFS (no clipping), all variations of one asset at the **same** recording level. Claude sets each cue's in-game level by role (see `AUDIO_MIXING_GUIDE.md`); nothing is normalized to one loudness.

## 2. Register — every audio asset

`Status` is the asset's lifecycle status; `Implementation` is what plays today. Verdicts: Keep · Improve · Replace · Missing · Owner review.

### Programmes (umbrella records)

| ID | Name | Status | Notes |
|---|---|---|---|
| AUD-SFX-001 | Recorded foley programme (typewriter and machine) | PLANNED → children REQUESTED in A01 | Umbrella for recorded mechanical layers. "Only if the owner wants recorded sound" (2026-11-21); the owner's 2026-11-22 brief asks for production, so A01 is the first trial, A/B against the synth |
| AUD-MUS-001 | Final music production | PLANNED | Path needs an owner decision (A05) |
| AUD-VO-001 | Grand Wizard recorded lines (65 scripted) | PLANNED (owner may record any time) | Script `docs/grand-wizard-voice-script.md` |
| AUD-AMB-001 | Workshop ambience bed | PLANNED | A06 |

### Typing

| ID | Name | Event | Implementation | Status | Verdict |
|---|---|---|---|---|---|
| AUD-TYP-001 | Keystroke | correct letter | `key()` synth | **UNDER REVIEW** (round 1: 2 generated files received 2026-11-22; v2 prompts issued); synth RETAINED as default | Keep / A-B |
| AUD-TYP-002 | Backspace (reverse mechanism + ink lift) | Backspace in play | `erase()` synth | **REQUESTED** (A01) | Improve |
| AUD-TYP-003 | Backspace in Typing Trial | Backspace in trial | `backspace()` older synth | PLANNED (code: reuse TYP-002) | Improve |
| AUD-TYP-004 | Wrong letter | `typingError` | `typo()` | RETAINED | Keep |
| AUD-TYP-005 | Wrong submission | `submitMissed` | `wrongEntry()` | RETAINED | Keep |
| AUD-TYP-006 | Carriage bell / return | — | none | PLANNED (optional) | Owner review |

### Capture and scoring

| ID | Name | Event | Implementation | Status | Verdict |
|---|---|---|---|---|---|
| AUD-CAP-001 | Capture — mechanical layer (carriage/platen ka-chunk) | `wordCompleted` | part of `capture()` | **REQUESTED** (A01) | Improve |
| AUD-CAP-002 | Capture — Combo bell ladder (+ perfect accent) | `wordCompleted` | part of `capture()` (glock up the D major scale) | RETAINED (stays synthesized) | Keep |
| AUD-CAP-003 | Capture — Rush sparkles | `wordCompleted` in Rush | part of `capture()` | RETAINED | Keep |
| AUD-SCR-001 | Combo multiplier up | Combo step | `comboUp()` brass fanfare | RETAINED | Owner review |
| AUD-SCR-002 | Score plate tally | plates pop | `tick()` square wave | PLANNED (A02) | Improve |
| AUD-SCR-003 | Exceptional score | — | none | PLANNED (needs a trigger defined on existing score) | Owner review |

### Arcane Rush

| ID | Name | Event | Implementation | Status | Verdict |
|---|---|---|---|---|---|
| AUD-RSH-001 | Rush build-up step | Rush rises | `volleyStep()` | PLANNED (A02) | Improve |
| AUD-RSH-002 | Rush ignition (×2) | crosses 2 | `ignite()` | **REQUESTED** (A01) | Improve |
| AUD-RSH-003 | Rush Mastery (×5) | crosses 5 | `ignite()` (shared) | PLANNED (A02) | Missing |
| AUD-RSH-004 | Rush sustain shimmer (SFX side) | while Rush | none (music only) | PLANNED (A02, optional) | Owner review |
| AUD-RSH-005 | Rush ends | Rush spent | `rushFade(peak)` (replaced `volleyBreak`) | IMPLEMENTED | Owner review |

### Spells

| ID | Name | Implementation | Status | Verdict |
|---|---|---|---|---|
| AUD-SPL-001 | Slow cast | `spell('slow')` | RETAINED | Keep (A03 layers) |
| AUD-SPL-002 | Ice cast | `spell('ice')` | RETAINED | Keep |
| AUD-SPL-003 | Barrier cast | `spell('barrier')` | RETAINED | Keep |
| AUD-SPL-004 | Alter cast | `spell('alter')` | RETAINED | Keep |
| AUD-SPL-005 | Fire cast | `spell('fire')` | RETAINED | Keep |
| AUD-SPL-006 | Shock cast | `spell('shock')` | RETAINED | Keep |
| AUD-SPL-007 | Harvest cast | `spell('harvest')` | RETAINED | Keep |
| AUD-SPL-008 | Wind cast (gust) | `gust()` | RETAINED | Keep |
| AUD-SPL-011 | Shock chain arc | `shockArc()` | RETAINED | Keep |
| AUD-SPL-012 | Fire burn impact | none | PLANNED (A03) | Missing |
| AUD-SPL-013 | Harvest collection | none | PLANNED (A03) | Missing |
| AUD-SPL-014 | Alter transmute | none | PLANNED (A03) | Missing |
| AUD-SPL-015 | Ice Focus step | `focus()` | RETAINED | Keep |
| AUD-SPL-016 | Ice early melt | `thaw()` | RETAINED | Keep |
| AUD-SPL-017 | Barrier block ("seal holds") | `spell('barrier')` reused | PLANNED (A04) | Improve |
| AUD-SPL-018 | Spell ends (per spell) | none | PLANNED (A03) | Missing |
| AUD-SPL-019 | Fizzle | `fizzle()` | RETAINED | Keep |
| AUD-SPL-020 | Scroll flight | `swish()` | RETAINED | Keep |
| AUD-SPL-021 | Scroll lands on shelf | `thunk()` | RETAINED | Keep |
| AUD-SPL-022 | Shelf overflow | `overflow()` | RETAINED | Keep |
| AUD-SPL-023 | Barrier score insured | `spell('barrier')` reused | RETAINED | Owner review |

### Ward and danger

| ID | Name | Implementation | Status | Verdict |
|---|---|---|---|---|
| AUD-WRD-001 | Breach (Ward damaged) | `breach()` | RETAINED | Keep |
| AUD-WRD-002 | Critical Ward warning | none (music only) | PLANNED (A04) | Missing |
| AUD-WRD-003 | Ward healed (Wind) | `heal()` (no longer called) | SUPERSEDED (D-115) | — |
| AUD-WRD-004 | All-In activation | `wager()` (no longer called) | SUPERSEDED (D-115) | — |
| AUD-WRD-005 | All-In expires | — | SUPERSEDED (D-115) | — |
| AUD-WRD-006 | All-In broken | — | SUPERSEDED (D-115) | — |
| AUD-WRD-007 | Ward scar | — | SUPERSEDED (D-115) | — |
| AUD-WRD-008 | Relief (danger passes) | none | PLANNED (A04, optional) | Missing |
| AUD-WRD-009 | Catch-loop plunge (3 tiers) | `plunge()` slide whistle | RETAINED | Owner review |

### Flow, Runes, UI

| ID | Name | Implementation | Status | Verdict |
|---|---|---|---|---|
| AUD-FLW-001 | Level start | none | PLANNED (A04) | Missing |
| AUD-FLW-002 | Level cleared | `levelClear()` | RETAINED | Keep |
| AUD-FLW-003 | Boss start | `bossStart()` | RETAINED | Keep |
| AUD-FLW-004 | Victory | `victory()` | RETAINED | Keep |
| AUD-FLW-005 | Defeat | `defeat()` | RETAINED | Keep |
| AUD-FLW-006 | Rune awarded (tiers 1–3) | `rune()` | RETAINED | Keep |
| AUD-FLW-007 | Triumph | none | N/A (Triumph rewards not designed) | — |
| AUD-FLW-008 | Arcade level up | `rune(1)` | IMPLEMENTED | Owner review |
| AUD-UI-001 | Button click | `click()` | RETAINED | Keep |
| AUD-UI-002 | Hover / focus | none | PLANNED (low) | Missing |
| AUD-UI-003 | Volume slider preview | none | PLANNED (A06) | Missing |

### Music, ambience, voice

| ID | Name | Implementation | Status | Verdict |
|---|---|---|---|---|
| AUD-MUS-101 | Gameplay dance (D Dorian 6/8) | `Music` play mood | IMPLEMENTED (synth stand-in; D-092 direction SUPERSEDED by AUD-001) | Baseline for AUDIO-EXP-001 |
| AUD-MUS-102 | Menu air (G Mixolydian 3/4) | `Music` menu mood | IMPLEMENTED | Keep as baseline |
| AUD-MUS-103 | Boss / Endless variant | `Music` boss mood | IMPLEMENTED | Keep as baseline |
| AUD-MUS-104 | Arcane Rush layer (harp, glock, echo) | `shimmer` layer | IMPLEMENTED | Keep |
| AUD-MUS-105 | Stress layers (drum, tambourine, crumhorn, lute 16ths, tremolo) | stress targets | IMPLEMENTED (danger-driven; SUPERSEDED in direction by AUD-001) | To be replaced by performance layers via AUDIO-EXP-001 |
| AUD-MUS-106 | Performance layers: quiet focus → momentum → mastery | none | PLANNED (AUD-001; designed through AUDIO-EXP-001, Q-20) | Missing |
| AUD-AMB-001 | Workshop ambience | none | PLANNED | Missing |
| AUD-VO-001 | Grandmaster (Grand Wizard in code; 65 lines) | babble placeholder | PLACEHOLDER / PLANNED | Replace with owner recordings through the fixed AUD-003 preset |
| AUD-VO-200 | Teacher voices | none | not approved; not requested | Owner review |

## 3. Full records — assets in production

### AUD-TYP-001 · Keystroke (recorded candidate)
- **Gameplay purpose:** confirm every correct letter physically and instantly; the core tactile loop.
- **Triggering event:** `engine.typeChar()` returns true (play) / correct trial letter.
- **Existing implementation:** `TypeLAudio.key()` (synth; RETAINED, D-092). Stays the default until a candidate is approved.
- **Approved creative direction:** D-045 and register: weighty, warm, brassy, wooden; thunk + typebar ring + subtle magic; never shrill.
- **Proposed enhancement:** recorded mechanical body, A/B'd three ways in-game: synth only · recorded only · recorded + the synth's soft brass/magic shimmer.
- **Duration:** 60–150 ms each, attack ≤ 5 ms from file start. **Format:** WAV 48 kHz 24-bit → game WAV 48 kHz 16-bit. **Mono.** **One-shot.**
- **Variations:** 8 (round-robin, never the same twice in a row; ±2–3 % pitch, ±1 dB in code).
- **Loudness:** quietest SFX family yet always audible; plays up to ~15 times a second.
- **Round 1 (2026-11-22), RECEIVED → UNDER REVIEW:** `Magic_Mechanical_typ_3-1795326252198.wav` (SHA-256 `8e092b05…1316`) and `_typ_4-1795326252199.wav` (`9100dafe…babb`), stored untouched in `assets-src/audio/AUD-TYP-001/`. Both 48 kHz 16-bit stereo, 5.0 s, no clipping (peaks −2.1 / −0.5 dBFS). Each is a **continuous typing passage** (~18–22 strikes, 150–450 ms apart); file 3 ends in a carriage bell + return. **Very bright:** ~70–90 % of each strike's energy above 3 kHz, ~1–2 % below 250 Hz, spectral centroid ~5–6 kHz (the bible asks for weight in 80–250 Hz). A mechanism bed sits ~32–36 dB under each strike. Attacks fast (< 2 ms). Claude extracted 8 strikes per file (140 ms, faded) plus a "warm" processed variant and 120-WPM bursts in `work-round1/` for listening. **Not listened to by Claude.** Generator v2 prompts in `requests/PROMPTS_A01_and_music.md`.
- **Source/provenance:** generated (tool not yet stated). **Licensing:** _pending: tool, plan and date needed._ **Approval:** _none._
- **Integrated path:** `public/assets/typel/audio/typing/AUD-TYP-001_keystroke_v01_{a..h}.wav` (planned).
- **Tests:** latency (no audible delay at 150 WPM), no smearing at speed, no clipping, fatigue over a 10-minute session (owner), sound-off/on, SFX slider.
- **Request:** `requests/BATCH-A01_typing-feel-and-rush-ignition.md` §1.

### AUD-TYP-002 · Backspace (reverse mechanism + ink lift)
- **Purpose:** "uniquely satisfying" deletion (D-086): the machine undoing a letter, the ink lifting off the paper.
- **Trigger:** `PlayScene.erase()` (and, after a code change, the Typing Trial).
- **Existing:** `erase(len)` synth (schwip + ratchet). **Proposed:** recorded/designed replacement or layer, A/B.
- **Duration:** 120–260 ms; attack ≤ 5 ms. **Mono.** **One-shot.** **Variations:** 4. Must sound clearly different from AUD-TYP-001.
- **Source / licence / approval:** _pending._ **Path:** `public/assets/typel/audio/typing/AUD-TYP-002_backspace_v01_{a..d}.wav`.
- **Tests:** distinct from a keypress in a blind A/B; holding Backspace (auto-repeat ~30/s) stays pleasant; no latency.
- **Request:** A01 §2.

### AUD-CAP-001 · Capture — mechanical layer
- **Purpose:** the decisive mechanical "done" of a captured word, under the synthesized Combo bell ladder (AUD-CAP-002, kept).
- **Trigger:** `wordCompleted`.
- **Existing:** the first ~80 ms of `capture()` (sine thump, noise knock, three ticks, zip). **Proposed:** recorded carriage/platen ka-chunk replacing that part only.
- **Duration:** 120–300 ms. **Mono.** **One-shot.** **Variations:** 4. **Unpitched** (the bell carries the pitch).
- **Source / licence / approval:** _pending._ **Path:** `public/assets/typel/audio/capture/AUD-CAP-001_capture-mech_v01_{a..d}.wav`.
- **Tests:** the ladder still reads; 4 captures/second at Rush don't smear; louder than a keystroke, quieter than ignition.
- **Request:** A01 §3.

### AUD-RSH-002 · Arcane Rush ignition
- **Purpose:** the moment typing becomes magical flow; recognisable without looking.
- **Trigger:** Rush multiplier crosses ×2 (`PlayScene` → `ignite('ARCANE RUSH!')`).
- **Existing:** `ignite()` (also used for Mastery until AUD-RSH-003 exists).
- **Duration:** 1.2–2.5 s (impact within the first 0.5 s, so it never lags the visual). **Stereo.** **One-shot.** **Variations:** 1 chosen from 3 takes.
- **Tonal centre:** D (or unpitched), to sit with the D Dorian music.
- **Source / licence / approval:** _pending._ **Path:** `public/assets/typel/audio/rush/AUD-RSH-002_rush-ignition_v01.ogg`.
- **Tests:** typing stays audible right after ignition; works over calm and full-stress music; not fatiguing after 20 ignitions.
- **Request:** A01 §4.
