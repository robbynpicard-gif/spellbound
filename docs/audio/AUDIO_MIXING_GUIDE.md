# TypeL — Audio Mixing Guide

_Version 1 · 2026-11-22. §1 is what the code does today. Everything after it is a **technical proposal to test by ear**, not a creative decision. Numbers change when listening says so; every change is logged._

## 1. Current signal flow (IMPLEMENTED, `src/typel/audio.ts`)

```
 sfx cues ──► SFX bus (slider)            ─┐
 music    ──► layer gains ─► music FX ─► Music bus (slider × 0.55) ─┤──► Master ─► Compressor (−14 dB, 3:1) ─► speakers
 voice    ──► Voice bus (slider)          ─┘        ▲
                                                    │
 every bus ──► Room send 0.28 ─► "study" convolver 2.4 s ─► low-pass 3.8 kHz ─┘
 music FX  = make-up 1.3 → dry 0.72 + ping-pong echo (dotted eighth, feedback 0.62, send 0.46, darker each repeat, also into the hall)
             + 7.5 s blooming hall (70 ms pre-delay, send 0.55, low-pass 2.8 kHz)   (D-150)
```

- Settings: `localStorage` `typel.audio.v1`; defaults music 0.6, sfx 0.8, voice 0.8; each has on/off. Changes glide over ~50 ms.
- `AudioContext({ latencyHint: 'interactive' })`, unlocked on the first key or pointer press.
- Cues are generated per event; there is **no** voice limiting, ducking, sub-grouping or final limiter (findings F2, F3, F5).

## 2. Buses and groups (proposed)

| Bus | Groups inside it | Purpose |
|---|---|---|
| **Music** | (layers stay as today) | Score; ducks under voice |
| **SFX** | The Production Bible's groups (§6): **Typing/capture** (keys, backspace, typo, wrong entry, captures, Combo, Rush, score) · **Spells** (casts, impacts, scroll flight/shelf) · **Ambience** · **UI** (menus). Danger cues (breach, warnings, plunge) sit in typing/capture's priority band | Each group gets its own gain and voice cap, so one family can be balanced without touching the others |
| **Voice** | Grand Wizard | Always intelligible |
| Master | → gentle glue compressor → **brick-wall limiter at −1 dBFS** | Safety, not loudness |

The player-facing sliders stay exactly three (Music, Sound effects, Grand Wizard voice), as D-053 decided. Groups are internal.

## 3. Volume hierarchy (proposed starting levels, relative to each group's loudest cue)

Short sounds are judged by **peak and perceived punch**, not by a loudness meter. Starting points:

| Role | Target peak at default sliders | Feel |
|---|---|---|
| Keystroke | −24 to −20 dBFS | Present, intimate, never tiring |
| Backspace | −24 to −20 dBFS | Same level as a key, different colour |
| Typo / wrong entry | −24 / −20 dBFS | Clear but not punishing |
| Capture | −18 to −15 dBFS | Clearly a step above typing |
| Combo up, Rune | −16 to −13 dBFS | Celebration |
| Rush ignition, Mastery, breach | −12 to −9 dBFS | The big moments; rare |
| Spell cast | −15 to −11 dBFS | Depends on spell |
| Spell impacts (many) | −24 to −18 dBFS each | Many at once; caps apply |
| Grand Wizard | dialogue around −20 LUFS-S (short-term) | Above the music, below a breach |
| Music (calm) | around −24 to −22 LUFS integrated at default | Comfortable for hours |
| Music (full stress) | up to ~−19 LUFS | The arrangement adds energy, not just volume |
| Ambience | −36 to −30 LUFS | Felt more than heard |

## 4. Peak management and dynamic range

- Deliver and keep files **unnormalized**; set levels in code by role. Never normalize every cue to the same loudness.
- Final limiter at −1 dBFS catches stacks; if it is working often, the mix is too hot, not the limiter too weak.
- Keep the master compressor light (proposal: threshold −10 dB, ratio 2:1, slow release) so a capture still feels bigger than a keystroke and ignition still feels bigger than a capture. **Test before changing** the current −14 dB / 3:1.
- Leave headroom for stacking: one keystroke alone should peak well below −12 dBFS.

## 5. Voice intelligibility

- Duck the music by about **4 dB** while the Grand Wizard speaks (attack ~80 ms, release ~400 ms after the line). Do not duck SFX: typing must stay immediate.
- High-pass his voice ~80 Hz; leave 1–4 kHz clear of sustained music during lines.
- One line at a time (already true).

## 6. Simultaneous-sound limits (proposed caps)

| Group | Max at once | When full |
|---|---|---|
| Keystroke | 6 | steal the oldest |
| Backspace | 3 | steal the oldest |
| Capture | 4 | steal the oldest |
| Spell impacts (per spell) | 6, with ≥ 30 ms spacing | drop new ones; the cast always plays |
| Shock arcs | 8 | drop |
| Rune | 2 | queue (as the Rune display already does) |
| Ignition / Mastery | 1 | restart cleanly |
| Voice | 1 | existing queue rules |

Cheap re-triggers (the same cue within ~15 ms) are merged.

## 7. Ducking and priority

Priority order is in `AUDIO_BIBLE.md` §13. Only two ducks are proposed:
1. Voice → music −4 dB.
2. Rush ignition / breach → music −2 dB for ~0.6 s, so the big moment lands without being louder.
Typing is never ducked by anything.

## 8. Loops, transitions and crossfades

- Recorded loops (ambience, any future music stems): **sample-accurate loop points**, no fade at the seam, matched level and tone at both ends; delivered as WAV, looped in code with `loop = true` on a decoded buffer (not an `<audio>` element, which can gap).
- Music state changes (current scheduler): layers already glide; proposed refinement is that layers **enter and leave on bar lines**, so changes feel composed.
- Crossfades between whole pieces (menu ↔ play ↔ boss): 1.5–3 s equal-power, starting on a bar line.
- Stingers that must match the music (level clear, victory) stay in D/G key families, or unpitched.

## 9. Performance

- Decode every SFX file **once** at unlock into `AudioBuffer`s; never fetch on the trigger. Fall back to the synth cue if a file hasn't decoded yet.
- Typing cues as short 16-bit WAV (≈ 15 KB each): no decoder padding, which would add start latency with MP3.
- Keep total decoded SFX under ~20 MB of memory for the web build.
- Every synthesized cue creates several nodes; caps in §6 also protect CPU during spell chains.
- Test on a modest laptop with the browser's audio rendering capacity indicator (Chrome: `chrome://media-internals`, or a quick dropout check while spamming captures).

## 10. Testing checklist (applies to every integration)

Music, SFX and voice sliders and on/off work **independently** · audio resumes after tab switch, window blur, pause/resume, restart and level change · no clicks at cue starts/ends · no clipping under the worst stack (Rush + Fire chain + fast typing + Rune) · fast typing (150+ WPM bursts) never delays input or smears · 10-minute fatigue session · muted play still fully understandable. Claude reports which checks were **listened** (by the owner) and which were **measured** (by Claude).
