# Copy-ready generator prompts — Batch A01 (v2) and first music prompts

_2026-11-22 · Owner instruction: requests lead with prompts for a sound-effects generator or a music generator wherever possible. Full specs stay in `BATCH-A01_typing-feel-and-rush-ignition.md`._

## How to use these

- Paste a prompt as written. If the tool has a **duration** setting, use the one listed. If it has a **prompt influence / adherence** slider, set it **high**.
- Generate **4–8 results per prompt**, keep everything you like, and send them all. I cut, trim and compare; you choose by ear.
- Most generators ignore "no …" phrasing, so these prompts describe what we *want*. Where a tool has a separate **negative prompt** box, paste the line marked *Negative*.
- Name files however the tool names them. Just tell me which prompt (e.g. "P1b") each came from.
- Note the **tool name, plan and date** for each, for licensing.

**What round 1 taught us** (your two "Magic Mechanical typ" files): the generator made **continuous typing** (about 20 strikes in 5 s) and the strikes are **very bright**. About 80 % of their energy is above 3 kHz, and almost nothing is in the low "thock" range the bible asks for. So the v2 prompts (a) ask for strikes **separated by silence**, which also suits tools that like making sequences, and (b) push hard toward a **low, deep, felt-dampened** sound.

---

## P1 · Keystroke — AUD-TYP-001 (duration: 5 s)

**P1a, separated strikes (start here):**
```
Six separate single key presses on a heavy antique manual typewriter, one press every 0.8 seconds with silence between them. Each press is a deep, low, muffled wooden thock, felt-dampened, with a soft dull typebar tap on a rubber platen and only a faint warm brass settle. Bassy, round, dark and weighty, like pressing a key on a large walnut and brass machine. Close microphone, dry, quiet room.
```
**P1b, darker variant:**
```
Slow, deliberate individual keystrokes on a massive old wooden typewriter, each one isolated by a full second of silence. Low-pitched, thick, cushioned thump with a short soft knock and a tiny muted metallic ring. Warm and heavy rather than clicky. Close and dry.
```
**P1c, single strike (if the tool does very short sounds well; duration 0.5 s or the minimum):**
```
One single isolated keystroke on a heavy antique typewriter: a deep, soft, felted wooden thock with a muted typebar tap and a faint warm brass ring. Low, round, dark, weighty. Close and dry.
```
*Negative:* `high-pitched click, plastic keyboard, mechanical keyboard switch, continuous typing, carriage bell, reverb, hiss`

## P2 · Backspace — AUD-TYP-002 (duration: 5 s)

**P2a, the full sound, separated:**
```
Five separate typewriter backspace actions with silence between them. Each one is a crisp small metal ratchet click as the carriage steps back one notch, immediately followed by a soft, slightly wet peeling sound of ink lifting off parchment. Tidy, satisfying, delicate. Close and dry.
```
**P2b, ratchet only:**
```
Five separate single metallic ratchet clicks of an old typewriter carriage stepping backwards one notch, each isolated by silence. Small, precise, crisp, oiled steel. Close and dry.
```
**P2c, ink lift only:**
```
Five very short soft wet peels of ink and paper lifting apart, gentle suction and parchment friction, each isolated by silence. Delicate, quiet, satisfying. Close and dry.
```
*Negative:* `bell, carriage return, keyboard typing, buzzer, long scrape, squeak, reverb`

## P3 · Capture "ka-chunk" — AUD-CAP-001 (duration: 5 s)

```
Four separate heavy typewriter lever throws, each isolated by silence: a quick metal lever movement followed by a solid wooden-and-steel latch locking home with a tiny spring settle, a decisive two-step ka-chunk. Satisfying, final, well-oiled, low and weighty. No ringing tone. Close and dry.
```
*Negative:* `bell, ding, chime, long carriage slide, slam, gunshot, reverb`

## P4 · Arcane Rush ignition — AUD-RSH-002 (duration: 2 s, or 3 s)

**P4a:**
```
Magical power-up ignition for a whimsical fantasy game set at an enchanted brass and walnut typewriter. A short rising spin-up of small brass gears and an airy shimmering whoosh, then a warm, deep, soft magical whoomph with a bright ringing chord of glass and brass bells in D major, followed by sparkling harp glints and delicate chimes drifting upward and fading out. Wondrous, triumphant, warm, Renaissance-era magic. No voice, no drums.
```
**P4b, more mechanical:**
```
An enchanted clockwork machine roars to life with magic: brass gears whir up quickly, a hush of rising wind and sparkles, then a deep soft boom and a radiant bell chord in D, leaving a glittering tail of chimes and harp. Joyful, majestic, magical, warm.
```
*Negative:* `laser, sci-fi, dubstep, electronic glitch, explosion, thunder, scary, distorted, voice, drum beat`

---

## Music generator prompts (instrumental mode on; no lyrics)

Gameplay music must stay in the game's own adaptive engine. Generated tracks can't follow its danger-driven tempo or stay in sync (AUDIO_PRODUCTION_QUEUE, A05). The prompts below are for the parts a music generator *can* do well. All are **candidates**: nothing replaces the current music without your choice, and the A05 path decision (Q5) still stands.

**M1 · Menu theme candidate — AUD-MUS-102** (aim 1:30–2:30, should loop or fade cleanly)
```
Instrumental. A slow, warm, gently whimsical Renaissance air in 3/4 time, around 62 BPM, in G Mixolydian. Solo lute plays fingerpicked arpeggios, a soft wooden recorder carries a wistful lyrical melody, a quiet consort of viols holds sustained chords underneath, with a bass viol. Recorded in a large stone hall with a soft, magical echo. Peaceful, wondrous, slightly mischievous, inviting, like sitting down at an enchanted desk in a candlelit wizard's study at dusk. No drums, no vocals, no modern instruments.
```
*Exclude/negative style box:* `drums, electronic, synth, pop, vocals, choir lyrics, epic trailer`

**M2 · Level-cleared sting — AUD-FLW-002 candidate** (aim 3–6 s)
```
Instrumental. A short, bright, satisfied Renaissance flourish, 4 seconds: a quick rising lute strum, a cheerful recorder trill and a final ringing harp chord in D major, with a soft magical shimmer and stone-hall echo. Warm, proud, playful. Ends cleanly.
```

**M3 · Apprenticeship victory — AUD-FLW-004 candidate** (aim 8–15 s)
```
Instrumental. A triumphant, slightly pompous Renaissance fanfare, about 10 seconds: sackbuts and cornetts announce a bold theme over a festive frame drum, lute and viols join, ending on a grand sustained D major chord with ringing bells and a magical shimmer. Celebratory, theatrical, a touch tongue-in-cheek. Ends cleanly.
```

**M4 · Defeat — AUD-FLW-005 candidate** (aim 4–8 s)
```
Instrumental. A short, gently comic Renaissance lament, about 5 seconds: a lone recorder plays a drooping descending phrase over a soft lute and a low bass viol, ending on an unresolved minor chord that fades with a sigh. Melancholy but wry, not tragic.
```

**Optional: instrument samples for the adaptive score (A05 option A), from a sound-effects generator.** Duration 3 s each, one per file:
```
A single plucked note on a Renaissance lute, middle C, clean and isolated, natural decay, close and dry, no other sounds.
```
Change the instrument and note for: `soft wooden alto recorder, sustained note`, `viol, gently bowed sustained note`, `bass viol, bowed low note`. Only worth doing once you choose option A.
