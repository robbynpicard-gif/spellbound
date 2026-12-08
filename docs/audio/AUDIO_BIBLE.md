# TypeL — Audio Bible

_Version 2.1 · 2026-12-08 (v2 2026-11-22) · reconciled with the Production Bible (D-106) and the dev branch at `dbe6c10` · supersedes `docs/assets/AUDIO_BIBLE.md` v1 (2026-11-21), whose content is carried forward here. Nothing in this document changes a sound in the game. Every line is tagged **DECIDED** (owner-approved, with the source), **EXPLORATORY** (open), **IMPLEMENTED** (what the code does today) or **REJECTED/SUPERSEDED**._

**Authority order** (`AGENTS.md` §2): the owner's latest explicit instruction → `docs/production-bible.md` (D-106; audio items AUD-001, AUD-002, AUD-003, §6) → later decisions in `docs/decisions.md` that the Bible doesn't contradict → current code (evidence of implementation, not approval) → Claude's suggestions.

**ID note:** the Production Bible's **AUD-001 / AUD-002 / AUD-003** are design decisions. This folder's asset IDs always carry a family (`AUD-TYP-001`, `AUD-MUS-101`…), so the two never collide.

**Naming:** the final figure is the **Grandmaster** (D-106, GAME-004). The code and voice script still say "Grand Wizard" (`src/typel/voiceLines.ts`); both names mean the same character here.

---

## 1. Overall sonic character

**DECIDED**
- Audio is **core gameplay, not polish** (definitive creative direction 2026-11-20; four-pillar register, Pillar 3). A build without tactile typing sound and reactive music is a mechanics-only build.
- The player sits at an **enormous enchanted brass-and-walnut typewriter** inside a living fantasy world (D-088: "one big metal arcane analog clacking typewriter… a world we're in, not an arcade screen").
- TypeL is **mature and satirical** (D-087), with **Peggle / Bejeweled Blitz / Balatro energy in the moment-to-moment feedback** (D-086, kept by D-087). Translate that as: tasteful, sophisticated textures most of the time; escalating, theatrical payoffs for skilled play.
- The final release is likely on **Steam**, so final sound design must be **full-scale** (D-086). Synthesized sound is a prototype stage, not the destination.
- The Web Audio synthesis architecture is a **usable foundation, not a creative restriction** against recorded sound (register, Pillar 3 exploratory).

**The five ingredients (owner brief, 2026-11-22)**

| Ingredient | In sound |
|---|---|
| Mechanical craftsmanship | wooden thunks, brass typebars, carriage ratchets, gears, platen, ink, parchment, enchanted machinery |
| Magical wonder | resonant bells and glass, shimmering partials, alchemical bubbles, airy halls |
| Whimsical Renaissance personality | lute, recorder, viols, crumhorn; humour and theatrical exaggeration used sparingly |
| Escalating arcade excitement | captures that climb, Combo fanfares, Arcane Rush that transforms the soundscape |
| Reactive tension | music and warnings driven by *actual* danger and recovery, never by level number |

## 2. Musical direction

**APPROVED, CURRENT (Production Bible §6, AUD-001, D-106; supersedes D-092's danger-driven music):**
- A **restrained magical atmosphere** that puts typing, spellcasting and world sounds first.
- **Original adaptive musical responses that grow during sustained skilful performance.** Candidate music states: **quiet focus → momentum → mastery**, with a stronger celebratory payoff. These are audio states, not new gameplay tiers.
- Before committing to full soundtrack production, compare against a **minimal atmospheric baseline** through **AUDIO-EXP-001** (AUD-002): (A) restrained atmosphere vs (B) hybrid word-capture audio with melodic responses during sustained performance. Constraints (D-110): mute and reduced-intensity options, no melody tied to a required typing cadence, no masking of error cues, no added latency, behind an isolated flag. Parameters are open (Q-20). Do not make typing a forced rhythm game.
- Game logic publishes authoritative events; music, effects and voice respond to the same events.
- Palette, harmony, thresholds and final tools: **to be established by the experiment** (Bible §10).

**APPROVED (owner, 2026-12-08, D-150):** "can you overhaul the music. I want the overall feeling to be bigger, more echoey and more mysterious. It should follow the same dynamic nature we've been going for, but let's make it even more ambient and magical."

**IMPLEMENTED (D-150):** the D-092 tunes and danger-driven dynamics are kept; the character is now ambient and vast:
- **Space:** a 7.5 s blooming hall (70 ms pre-delay; each tail swells in over 0.25 s), send 0.55; long ping-pong echoes (feedback 0.62, send 0.46, darker repeats) that also feed the hall; the dry signal is reduced to 0.72, so the room carries the music. Measured stereo width is about 8 dB wider than before.
- **New ambient layers:** a slowly breathing open-fifth pad (sub, fifth, root, ninth; low-pass ~760 Hz, 520 Hz when dark or in a boss, swaying at 0.09 Hz) that never stops; faint high bells glinting at random places in the stereo field; and every fourth bar a slow breath of air through the room.
- **Calm is slower and sparser:** play rests at ~44 BPM (was 50), the menu air at 54 (was 62); the lute plucks only on the beats and rings longer; the recorder sits further back.
- **Same dynamics:** danger still raises the tempo (up to ~90), and brings eighth- then sixteenth-note lute, hand drum, tambourine, crumhorn and trembling viols; the pad thins and the bells fade as danger rises; Arcane Rush brings the harp and lights the bells up again.
- **Level:** matched to the old music (calm −38.2 vs −38.0 dB in the same test), with sound in 99 % of moments (was 91 %).

**Pulled back by D-158 (owner: "less ambient/droney"):** hall 5 s, less echo and hall, pad on alternate bars without the sub-octave, tune and eighth-note lute leading again, calm tempo 50 (menu 58). The echoes, glinting bells and danger dynamics stay.

This is the implemented baseline for AUDIO-EXP-001 (AUD-002). The owner's instruction keeps the danger-driven dynamics; AUD-001's performance-responsive layers remain to be designed through the experiment.

**D-092 (SUPERSEDED by AUD-001 for direction; it superseded D-086's orchestral scherzo/galop and the D-041 D-minor score):**
- While a level starts and goes well: a **slightly relaxed fantasy Renaissance world**.
- When the situation demands it, the **tempo rises and the music turns fast and stressful**; when the player regains control, it relaxes again.
- The music must **match the magical, echoey sound of the typing**.
- **Stress comes from danger, not progress.** A later apprenticeship must not sound frantic because its number is higher.
- The **clockwork music layer is removed** (D-092 resolution; D-093 keeps it removed). The Slow spell's ticking is a sound effect and stays.
- A distinct, **slower, warmer menu theme** (D-054).
- Keep the **RuneScape-like sense of magical wonder** the owner liked (D-051). That is an emotional comparison only, never permission to imitate a composition.

**IMPLEMENTED (D-092 prototype choices, reversible):** see §9 for the full architecture. In short: a 16-bar 6/8 dance in D Dorian (lute, recorder, viols, bass viol) at ~50 → ~90 dotted-quarter BPM with stress; a 3/4 menu air in G Mixolydian at ~62; a boss variant in a darker B♭/phrygian colour; tempo-synced ping-pong echo and a 4.2 s stone hall. All original composition; all instruments are synthesized stand-ins.

**EXPLORATORY:** final instrument palette, recording method, tempo range, thresholds, how much the music crescendos, whether it reacts more to Rush or to the Ward (register, Pillar 3).

**REJECTED:** a continuously frantic orchestral score (D-092); the old score that sped up with level progress (D-092); treating any earlier score, key or tempo rule as final (register).

## 3. Instrumentation and musical texture

**Baseline (IMPLEMENTED, D-092 stand-ins):** lute (fingerpicked arpeggios), recorder (melody), viol consort (sustained chords), bass viol, crumhorn (urgency doubling), frame drum and tambourine (danger only), harp and high glockenspiel (Arcane Rush only), trembling viols (low Ward).

**Proposed texture rules for future production (EXPLORATORY until approved):**
- Period instruments first; modern orchestral colour only where it adds humour or scale (a bassoon aside, a pompous sackbut).
- Warm and slightly dry up close, with a large magical hall behind it. The echo is part of the identity: it is what makes music and typing feel like the same room.
- The melody sits in the recorder/fiddle range, **above** the typing (typing energy lives around 100 Hz–3 kHz); keep the 1–3 kHz band uncluttered during comfortable play so every keystroke reads.
- Long-session friendly: no constant percussion while calm, no piercing high sustains, no single hook repeated so often it grates.

## 4. Mechanical sound language

**DECIDED (D-045, register, definitive direction):** keys are **weighty, warm, brassy, wooden and mechanical**: a wooden thunk, a brass typebar ring and a subtle magical resonance; immediate and repeatable at high WPM; **rounder voices with gentle low-pass and low-end weight, never shrill square-wave clicks**.

Vocabulary for every mechanical sound in TypeL:

| Element | Character | Used by |
|---|---|---|
| Wood | felted, dense, short: walnut desk, key stems | keys, rack thunk, Rune tray |
| Brass | small, bright but soft ring; never a beep | typebar ring, capture, Combo fanfare |
| Iron/steel | ratchets, pawls, springs; tiny, precise | carriage, backspace, gears |
| Paper and ink | soft friction, crumple, wet blot | wrong entry, backspace ink-lift, paper feed |
| Enchantment | a faint bell partial or shimmer *after* the mechanical transient | everything mechanical, at low level |

Rule: **the mechanical transient comes first and is felt; the magic follows as a halo.** Magic never smears the attack.

## 5. Magical sound language

- **Resonant, tonal, in the music's key family** when the sound is pitched (D-based: D Dorian/D major in play). Bells, glass, singing bowls, harp, glockenspiel, choir-like pads.
- **Physical first, magical second:** each spell sounds like the physical thing it does (register: "spell sound identities should map to physical properties").
- **Graduated layers for exceptional play** (register): ordinary capture → perfect capture → Combo step → Rush → Mastery → Rune/Triumph. Each step adds a layer; nothing sits at maximum all the time.

## 6. Elemental sound identities

**DECIDED (register, Pillar 3):** Slow = time distortion · Ice = crystalline lock · Fire = combustion · Wind = air pressure/gust (a push, D-115) · Shock = lightning · Barrier = resonant protective seal · Alter = ink/material change · Harvest = sweeping extraction / cash-out. A big Wind + Harvest payoff may be spectacular, but must not be constantly deafening.

| Spell | Implemented cast sound (RETAINED, D-092) | Gameplay behaviour to respect (do not change) | Future layers to consider (EXPLORATORY) |
|---|---|---|---|
| Slow | sawtooth chord sliding down an octave + clock ticks slowing | slows falling words | sustain: a slowed tick bed while active; release when it ends |
| Ice | climbing glassy bells + cold hiss; melt drips (`thaw`); Focus step bell | freezes; melts 2 s after a cleared board; Frostbound Focus | sustain: faint creaking ice; distinct end-of-freeze crack |
| Fire | low whoosh + crackles + rumble | Combustion Chain (provisional) | per-word ignition pops along the chain |
| Shock | square zaps + crack + sub; per-link `shockArc` | starts at the 3 words nearest the Ward, then chains | heavier first strike; arcs pitched by chain depth (already partly) |
| Wind | `gust(0.9)` | A gust pushes every scroll up, hardest near the Ward (D-115). Healing, All-In, scars removed | heavier air push that scales with how much was moved |
| Barrier | beating singing bowl | blocks a scroll at the Ward; score insurance candidate | distinct "seal holds" impact (today the block reuses the cast sound) |
| Alter | bubbling ink blips + pour | turns words into 2–3 letters | quill scratch as words rewrite |
| Harvest | sweep + glockenspiel run + low tone | sweeping extraction / cash-out | coin-and-ink cash-out that scales with the harvest |

## 7. Typing and capture feedback

**DECIDED:** typing feedback is sacred (definitive direction). Capture is a **distinct, satisfying mechanical-magical completion** (register). A mistake communicates clearly **without painful or excessive sound** (register); a mistake is a subtle dry misstrike, never a punishing buzzer (SENSORY_DIRECTION). **Backspace is as prioritized as typing and uniquely satisfying** (D-086). Typing sounds must **never delay or interfere with input** (owner brief).

**IMPLEMENTED (RETAINED, D-092):**
- `key`: low thump 150→62 Hz, band-passed wood knock ~620 Hz, tiny tick, soft three-partial brass shimmer at ~1.48 kHz; pitch offset per letter ±5 % and ±1 % random; a repeat within 70 ms is 15 % quieter ("a real machine sounds thinner on a quick double strike").
- `erase` (Backspace in play): a downward band-passed noise sweep (3.6 kHz → 0.9 kHz), a falling sine and two tiny ratchet ticks, rising slightly with word length.
- `typo`: a dull jammed key and a sour brass semitone (B♭3/B3).
- `wrongEntry`: a crumpled sheet and a low thud.
- `capture`: carriage ka-chunk, a quick upward "zip", and a glockenspiel note that **climbs the D major scale with the Combo** (wraps after two octaves); louder when perfect; extra sparkles during Arcane Rush.

**IMPLEMENTED since D-158 (owner: "clean up the typing sound… clunky… lacks character"):** the recorded click leads, over a light wooden tock pitched by the key's place on the keyboard and a faint D-major-pentatonic glint mapped across it, so words make tiny melodies in the music's key. The sliding low thump and noise knock are gone; Backspace is the same in every mode.

**Previously (D-144):** the keystroke merged the synthesized thump and knock (the low body) with a recorded **clicky typebar strike** from the owner's clips (16 variations, high-passed so they only add the top), and a quieter brass shimmer. Captures add the same click slowed to 0.8×. The owner accepted the clips' bright, clicky character, so the D-045 "never shrill" rule is read as: keep the body warm and the click tasteful, not as "no click".

**Rare high ring (D-144):** the bell from the owner's clip rings only when the run score passes a significant milestone (25k, 50k, 100k, 250k, 500k, 1M…). It is reserved: never reuse it for routine feedback.

**Design rules for any replacement:**
- Attack within 5 ms of the file start. Body under ~150 ms for keys. No tail that smears at 120+ WPM.
- **Natural variation:** 6–8 recorded variations, round-robin without immediate repeats, plus ±2–3 % pitch and ±1 dB level jitter in code.
- Weight is in 80–250 Hz; character in 400–1200 Hz; the "click" above 2 kHz is small and soft.
- Backspace must sound like **the machine undoing**: a reverse mechanical motion plus **ink lifting from the paper**, never like a keypress.
- The Combo pitch ladder is a **game-coupled musical signal**; keep it synthesized or pitch-shift a recorded bell, but do not lose it.

## 8. Combo and Arcane Rush escalation

**DECIDED:** Arcane Rush is **the most powerful part of the game** (D-086) and must feel magical, **not stressful** (D-092). The player should **recognise Rush by sound without looking at the meter** (owner brief). Music and effects cooperate; Rush never buries the typing. Do not change multipliers or mechanics through audio work.

**IMPLEMENTED:**
- Combo multiplier up → `comboUp`: four-note brass fanfare rising with the multiplier + glock + air.
- Rush meter rising → `volleyStep`: a soft triangle note whose pitch rises with the multiplier.
- Rush ×2 ignition **and** ×5 Mastery → the same `ignite` (noise riser, sub boom, D-major bell spray, pad).
- Rush ends → `rushFade(peak)`: two soft sines sliding down further the higher the Rush was ("wistful, not punishing"; replaced `volleyBreak` after the audit).
- During Rush: music adds a climbing harp, a high glockenspiel on the downbeat and more echo; tempo +3 only. Captures add sparkles.

**Audit verdict:** the six stages the brief asks for (anticipation → ignition → sustained energy → reinforced captures → escalation to Mastery → satisfying end) exist only partly. Ignition and Mastery share one sound; there is no SFX-side sustain; the end now has a designed wind-down (`rushFade`). These are the Rush gaps (Batch A01 ignition, A02 the rest).

## 9. Dynamic music principles (and the architecture behind them)

**IMPLEMENTED (`src/typel/audio.ts`, class `Music`):**
- A **look-ahead scheduler** (every 25 ms, 150 ms ahead) writes notes of an original score in real time. Every instrument is a live synthesizer voice routed into named **layers** (`lute`, `bass`, `melody`, `viol`, `shimmer`, `drums`, `reed`, `tremolo`), each with its own gain that glides to a target (time constant 0.6 s).
- The play scene sends `setPressure(stress, hurt, surge)` every frame: **stress** = max(0.55·nearness of the lowest word + 0.45·crowding, 1.1·Ward damage); **danger** = Ward damage; **surge** = Rush strength.
- Smoothed stress rises with τ ≈ 1.4 s and relaxes with τ ≈ 6 s. Tempo eases toward its goal once per bar.
- Layers: hand drum from stress 0.22; tambourine, off-beat bass and crumhorn from 0.5; lute sixteenths from 0.68; trembling viols when the Ward is below ~60 % (danger > 0.4) and extra above stress 0.82; the scale darkens (B → B♭) when danger > 0.6 or in a boss.
- Because every note is generated on one clock, **all layers are always in tempo, key and bar alignment**, and the tempo can change smoothly. This is the single biggest technical asset of the current music.

**Principles (DECIDED where marked, otherwise proposed):**
1. Respond to the player's **performance** (AUD-001); never to level number. Danger response is the D-092 rule, superseded for direction; whether any danger colour remains is for AUDIO-EXP-001.
2. Rise fast, relax slowly; changes land on beats or bars, never mid-note (proposed; current code glides layer gains continuously).
3. Recovery is audible: when the danger passes, the drums leave first, then the tempo eases (proposed).
4. Rush is a colour change (magic, air, brightness), not a stress change (D-092; consistent with AUD-001's momentum → mastery).
5. Long-session comfort beats spectacle.

**Production consequence (important for Batch A05 and AUDIO-EXP-001):** the scheduler that already generates every note on one clock is also the natural engine for AUD-001's performance-driven layers. separately generated music tracks will not synchronise, and pre-recorded stems cannot follow the current **continuously changing tempo** without time-stretching artefacts. The recommended path for real instruments is to **keep this composition and scheduler and replace each synthesized voice with sampled period instruments** (single-note recordings), so adaptivity and sync are preserved for free. Alternatives (composer-made stems at 2–3 fixed tempo tiers; AI-generated tracks) are documented in `AUDIO_PRODUCTION_QUEUE.md` with their trade-offs. This needs an owner decision before any music is requested.

## 10. Ward and danger feedback

**DECIDED:** the soundscape responds to actual danger and recovery (D-092; owner brief).
**IMPLEMENTED:** `breach` (cracking glass + low blow) when a word reaches the Ward; music stress layers; `plunge` slide whistle on the catch loop (urgency by tier). All-In, Ward healing and scars were removed by D-115, with their sounds.
**Gaps:** no dedicated critical-Ward warning (music only), no recovery cue. Warnings must be informative and never nag: a critical cue plays on crossing a threshold, not continuously.

## 11. Spellcasting sounds

**APPROVED (owner, 2026-12-08, D-155):** "Each spell should have its own recognizable sonic signature that works at multiple scales: a short, satisfying casting sound; an atmospheric layer while its effect persists; environmental sound reactions; a musical vocabulary that can be expanded into its apprenticeship and Arcane Trials; a recognizable musical motif associated with its master."

**IMPLEMENTED (D-155), spec in `src/typel/spellSounds.ts` (one source for every scale):**

| Spell | Master | Voice | Motif (semitones from D) | Cast | While it lasts | World reacts | Apprenticeship / Trial colour |
|---|---|---|---|---|---|---|---|
| Slow | The Chronomancer | clock-chime bell | 7 0 5 −2 0 (a settling pendulum) | existing chord slide + ticks, then the motif's head | pendulum tick-tock in tempo, a low sinking tone; the score slows to 85 % | each stack deepens the chime; release unwinds upward | calm tempo 94 % |
| Block | Master of Wards | singing bowls | 0 7 14 12 (stacked fifths sealing) | bowl + motif head | bowl hum on the tonic, beating faster at one layer | blocked scroll rings the bowl and glances off; seal releases a falling fifth | open fifths, steadier |
| Wind | Master of Winds | breathy flute | 0 4 7 11 14 16 (Lydian lift) | gust + motif head + whistling tail | (instant) the tail | pushed scrolls flutter up, staggered | breaths of air twice as often |
| Fire | Master of Flame | low brass | 0 3 7 8 7 (flat sixth burning) | flare + motif head + ember bed | (instant) the ember bed | each scroll catches with a whump in step with the flames | darker, lower pad |
| Ice | Master of Frost | glass / celesta | 26 24 19 17 12 (crystals tumbling) | glass partials + motif head | high glassy shimmer and creaks | crack and melt when the freeze ends (thaw kept) | brighter pad, more glinting bells |
| Shock | Master of Storms | tremolo strings | 0 6 7 12 6 (the tritone) | zaps + motif head + thunder roll | (instant) the thunder | each arc steps through the motif | tremolo motif |
| Alter | Master of Ink | quill / harpsichord | 0 1 3 2 5 4 (curling chromatic) | ink blips + motif head + bubbling | (instant) the bubbling | each rewritten scroll: quill scratch + ink drop | plucked, curling lines |
| Harvest | Master of Harvest | lute | 7 4 2 0 4 7 12 (pastoral) | sweep + glock run + motif head + golden shimmer | (instant) the shimmer | every claimed scroll rings a rising coin | warm major |

**Musical vocabulary:** each run carries a theme (`PlaySetup.theme`): an apprenticeship's spell, the Crosswind Arcane Trial's `wind`, or `grand` for the Final Examination, which walks through every master in turn. A fresh themed run states the master's motif as it starts (this fills the missing level-start cue for apprenticeships). In calm bars (stress < 0.5), the motif returns in the middle of every eight bars, in the master's voice, in the music's tempo and key. All motifs are original; values Proposed; sounds synthesized placeholders (paid-plan prompts: `requests/PROMPTS_A03_spell-signatures.md`).

**Earlier structure (still the frame):** 
Structure every spell as up to four components, each optional: **cast** (the player's action; immediate), **sustain** (while active; quiet, loopable), **impact** (on each affected word; short, capped in count), **end** (expiry or release). Today only the cast exists for most spells (plus Shock arcs, Ice Focus and thaw). Claimed-scroll flight (`swish`), rack knock (`thunk`), overflow and fizzle are the rack's mechanical language.

## 12. Grandmaster voice (Grand Wizard in the code)

**APPROVED (AUD-003, D-106):** the owner records the announcer; a **fixed, repeatable voice-processing preset** (EQ, compression, restrained pitch/formant, character processing, limiter) keeps one vocal identity. Prepare approved scripts, trigger/priority rules, alternate takes, subtitles and production metadata. Keep dry recordings and presets.

**DECIDED (earlier, not contradicted):**
- No robotic text-to-speech (D-052).
- The Grand Wizard is a theatrical recorded voice with character, heard sparingly on major Runes and milestones, not nonstop chatter (register, D-090).
- During play he speaks **only when a Rune is awarded** (D-089/D-090).
- The owner may record his own personality (D-090). Synthesized babble is a placeholder, not the voice.
- Do not rewrite approved dialogue; the script lines are placeholders the owner may rewrite (script header).

**IMPLEMENTED:** `src/typel/voice.ts` babble (formant syllables following the line's punctuation) on the voice bus; queue: one utterance at a time, 2.5 s cooldown, priorities 1–4, the more important waiting line wins. Recordings plug in by line ID through `src/data/voice-manifest.json` (currently empty) and `public/assets/voice/<id>.mp3`. Script: `docs/grand-wizard-voice-script.md` (65 lines, generated from `src/typel/voiceLines.ts`).

**Personality:** mischievous mentor; playful, witty, occasionally sarcastic, never mean; teasing at first, gradually impressed. Deep, theatrical, a little gravelly, with comic timing.

**EXPLORATORY:** the exact settings of the AUD-003 preset; teacher voices; voice in teaching moments.

## 13. Audio priorities

The Bible (§6) asks for separate controls and mix priorities for **typing/capture, spells, ambience, music, voice and UI**. `AUDIO_MIXING_GUIDE.md` §2 uses those six groups.

When things collide, the more important sound must stay clear (proposed order; tested in `AUDIO_MIXING_GUIDE.md`):

1. **Typing** (keys, backspace, typo) — never masked, never delayed.
2. **Capture and wrong submission** — the result of the player's action.
3. **Ward danger** (breach, critical warning, plunge).
4. **Arcane Rush ignition / Mastery.**
5. **Spell casts**, then spell impacts.
6. **Grand Wizard line** (ducks music only).
7. Rune and score tallies.
8. Music.
9. Ambience.

## 14. Accessibility

- **Every audio event has a visual equivalent**; the game is fully playable muted (SENSORY_DIRECTION rule 6).
- Independent **on/off + 0–100** for Music, Sound effects and Grand Wizard voice, persisted (D-053). Proposed additions: a master volume, a "reduce intense effects" option that lowers ignition/breach/boss stingers, and optional mono output.
- Grand Wizard lines are always also shown as text (the Rune display ribbon).
- No essential information carried only by stereo position or only by pitch.
- Avoid harsh high frequencies and sudden very loud events; protect long sessions from fatigue.
- Danger cues must be distinguishable from each other by rhythm and timbre, not only by loudness.

## 15. Explicitly rejected directions

| Rejected | Source |
|---|---|
| Robotic browser SpeechSynthesis announcer, including pitched-down | D-051 → D-052; register |
| Constant speech, announcer over every typo or capture | register; D-090 Rune-only |
| Bright cheap beeps, brittle key clicks, shrill square-wave clicks | D-045; register |
| Flat, unreactive music; constant maximum-intensity stingers | register |
| Continuously frantic orchestral score; music that speeds up with level progress | D-092 |
| The clockwork music layer | D-092 resolution; D-093 |
| Treating the D-041 D-minor score, the F-major menu loop, the 28 % tempo rule, synth-only architecture or old hit-stop as final | register |
| Tying announcer volume to SFX; removing independent sliders | D-053; register |
| Copying any reference composition (RuneScape, Ball X Pit, Peggle, etc.) | register; definitive direction |
| Claiming audio is verified by listening when only metadata or code was checked | owner brief §12; definitive direction |

## Change log

| Version | Date | Change |
|---|---|---|
| 1 | 2026-11-21 | `docs/assets/AUDIO_BIBLE.md`: documented the D-085/D-092 synthesized audio; request spec |
| 2.4 | 2026-12-08 | D-158: cleaner keystroke with keyboard-mapped character; music less ambient and droney. |
| 2.3 | 2026-12-08 | D-155: spell signatures: casts, lasting atmospheres, world reactions, masters' motifs and themed vocabulary. |
| 2.2 | 2026-12-08 | D-150: the music made bigger, more echoing, mysterious and ambient (vast hall, long echoes, breathing pad, glinting bells, breaths of air; calmer, sparser rest), dynamics kept. |
| 2.1 | 2026-12-08 | Reconciled with the Production Bible (AUD-001/002/003) and the dev branch: music direction now AUD-001, D-092 score marked as the superseded implemented baseline; Wind/All-In per D-115; `rushFade`; Grandmaster naming; six mix groups. |
| 2 | 2026-11-22 | Moved to `docs/audio/` (D-141). Full identity per the owner's audio brief; statuses per line; audit verdicts; Rush stages; music production consequence; accessibility; rejected list. No sound changed. |
