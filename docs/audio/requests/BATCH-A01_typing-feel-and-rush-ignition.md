# Batch A01 — Typing feel and Arcane Rush ignition

_Requested 2026-11-22 · four assets · reference: `docs/audio/AUDIO_BIBLE.md` §4, §7, §8_

> **Generator prompts (v2, prompt-first): see [`PROMPTS_A01_and_music.md`](PROMPTS_A01_and_music.md).** They supersede the generation prompts in the tables below.

## Read this first (2 minutes)

- **Nothing you send replaces a current sound automatically.** Each file goes into a side-by-side audition in the game: *current sound* vs *your candidates*. The current sound stays until you say "use this one".
- **You don't need audio-engineering skills.** Record or generate, name the files as below, send them. Raw is fine: if you record a typewriter, **send the whole unedited recording** and I'll find, cut and trim the best moments. I'll measure every file (length, peaks, silence, clipping, consistency), but **I can't listen**, so you make the final call by ear.
- **Rights:** for each asset, tell me where it came from (template at the end). Your own recordings are the cleanest. Library or generated sounds stay *provisional* until we've confirmed commercial use is allowed.
- **One rule for recording levels:** loud enough to hear clearly, never hitting the red. Don't "normalize" or "maximize" anything; I set the in-game levels.

**Order of value:** 1 → 2 → 3 are one session at a typewriter. 4 is a designed sound you can do separately.

---

## 1 · AUD-TYP-001 — Keystroke

| Field | Specification |
|---|---|
| **Asset ID** | AUD-TYP-001 |
| **Asset name** | Keystroke (enchanted brass-and-walnut typewriter) |
| **Gameplay event** | Every correct letter typed (play and Typing Trials). Up to ~15 per second for fast typists |
| **Purpose** | "My finger struck something real and heavy, and it obeyed instantly." The physical heartbeat of the game |
| **Sound description** | A satisfying, weighty mechanical key: a soft felted **thock** of the key bottoming out on a wooden desk, the **typebar striking** the paper on the platen, and the faintest brass ring as the mechanism settles. Warm, round, slightly dark. Intimate, close, dry |
| **Sound layers** | ① body: key travel and bottom-out (low-mid wood, 80–250 Hz weight) ② strike: typebar on paper and rubber platen (a short "tak", 400 Hz–1.2 kHz) ③ ring: tiny metallic settle (very quiet). The game already adds a soft magical shimmer you can keep or drop in the A/B |
| **Reference sounds** | No approved anchors exist yet. Interim: the current in-game keystroke (`key()`), which is the character to beat. Emotional reference: a well-maintained 1930s–1950s manual typewriter in a wood-panelled study |
| **Duration** | 60–150 ms each (the click itself; trailing room noise can be cut) |
| **Technical format** | WAV, 48 kHz, 24-bit, **mono** (44.1 kHz / 16-bit or a stereo phone recording are fine; I convert) |
| **Variations** | **8 different presses** (different keys or fingers, natural differences in force). Raw path: record ~40 presses and I choose 8 |
| **Looping** | One-shot |
| **Mixing considerations** | The quietest regular sound in the game but always audible; sits under the music's melody. Must not have a sharp high "click" above ~3 kHz. Overlaps itself constantly at speed, so a short tail matters |
| **Production instructions** | **Path A (best): real typewriter.** See the recording guide in Appendix A. Type single keys firmly at a steady pace (about one per second) so presses don't overlap: 40 letter keys. Include some lighter and some firmer presses. **Path B: sound library.** Search "manual typewriter single key", "typewriter key close mic". Choose dry, close recordings without carriage bells. Prefer CC0 or a paid licence that allows commercial games (avoid "NC" licences). **Path C: generator.** Use the prompt below; generate at least 4 batches; keep the ones that sound most alike |
| **Generation prompt** | `Single key press on a heavy vintage manual typewriter, recorded close and dry in a quiet wood-panelled study. A warm, felted, weighty wooden thock as the key bottoms out, a short soft typebar strike on paper over a rubber platen, and a barely audible brass ring as the mechanism settles. Round, dark, satisfying, tactile. One isolated keystroke, no room echo, no background noise, under 0.2 seconds.` · If the tool has a duration control, set it to its minimum (0.5 s is fine; I trim). If it has a "prompt influence/strength" setting, set it high. For tools that work better with keywords: `vintage manual typewriter, single keystroke, close mic, dry, warm wooden thock, soft typebar strike, faint brass ring, isolated, no reverb, no noise` |
| **Negative constraints** | No modern plastic keyboard clatter, no "clicky" mechanical-keyboard switch sound, no electronic beep, no carriage bell, no carriage return, no multiple keys in one file, no room echo, no hum/hiss, no music |
| **Acceptance criteria** | ① starts sounding the instant the key lands (I'll check < 5 ms leading silence) ② at fast typing in the game it still sounds like distinct strikes, not a blur ③ ten minutes of typing is pleasant, not tiring (your ears) ④ matches the warm/wooden/brass direction; no shrillness ⑤ the 8 variations sound like the same machine ⑥ no clipping, noise or clicks (I measure) |
| **Filename** | Edited: `AUD-TYP-001_keystroke_v01_a.wav` … `_h.wav`. Raw recording: `AUD-SFX-001_raw_typewriter_take01.wav` (numbers for more takes) |
| **Delivery** | See "How to send" at the end |

---

## 2 · AUD-TYP-002 — Backspace (the machine undoes, the ink lifts)

| Field | Specification |
|---|---|
| **Asset ID** | AUD-TYP-002 |
| **Asset name** | Backspace: reverse mechanism and ink lift |
| **Gameplay event** | Each Backspace that deletes a letter. Can repeat ~30 times a second if the key is held |
| **Purpose** | "Uniquely satisfying" (D-086): un-making a letter should feel like a clever little machine reeling back and **lifting the ink off the page**, a pleasure in itself, never a mistake noise and never a keypress |
| **Sound description** | Two quick parts in one short sound: a **crisp mechanical reverse**, the carriage clicking back one notch (a tight ratchet or pawl "tk-tch"), immediately followed by a soft, slightly wet **lift**: ink or a blot drawn up off paper, a tiny suck-and-peel. Clean and tidy; slightly playful |
| **Sound layers** | ① ratchet: one carriage escapement notch moving backwards (metal, small, precise) ② lift: paper/ink friction with a soft wet peel (mid-highs, gentle) ③ optional: the faintest upward shimmer (the game can add this) |
| **Reference sounds** | Interim: current `erase()` in play (a reverse "schwip" plus ratchet) — keep its crispness, add the ink. AUD-TYP-001 once approved: same machine, same room |
| **Duration** | 120–260 ms total; the ratchet must be at the very start |
| **Technical format** | WAV, 48 kHz, 24-bit, mono |
| **Variations** | 4 |
| **Looping** | One-shot |
| **Mixing considerations** | Same loudness as a keystroke, different colour: brighter and lighter, less low "thock". Must stay pleasant when it repeats rapidly |
| **Production instructions** | **Path A: real typewriter.** Press the typewriter's **Backspace key** (it moves the carriage back one notch): 20 presses, one per second. Then, separately, record ink/paper "lift" textures 20 times each, close to the mic: peel a small piece of masking tape quickly off paper; drag a soft eraser one short stroke on paper; lift a damp fingertip or a small wet sponge off a sheet of paper; a single quick quill or pen-nib scratch (I can reverse it). **Send them all raw**; I'll combine ratchet + lift into 4 candidates for your A/B. **Path B: library.** Search "typewriter backspace", "typewriter escapement", "carriage ratchet", plus "tape peel short", "paper peel", "eraser on paper". **Path C: generator.** Prompt below; also try the two parts separately and I'll combine them |
| **Generation prompt** | Combined: `A vintage manual typewriter's backspace: one crisp mechanical ratchet click as the carriage steps back a single notch, instantly followed by a soft, slightly wet peeling sound of ink lifting off parchment paper. Tidy, satisfying, delicate, close and dry. Very short, under 0.3 seconds, no echo, no background noise.` · Part 1: `Single crisp metallic ratchet click of a typewriter carriage stepping back one notch, close mic, dry, isolated, very short.` · Part 2: `Very short soft wet peel of ink lifting off paper, gentle suction and paper friction, close mic, dry, isolated, under 0.2 seconds.` |
| **Negative constraints** | No full carriage return, no bell, no keypress thock as the main sound, no buzzer or error tone, no long scraping, no squeak, no echo, no music |
| **Acceptance criteria** | ① in a blind A/B you can always tell it from a keystroke ② feels satisfying, not corrective or punishing ③ holding Backspace stays pleasant ④ the reverse click is at the very start (< 5 ms) ⑤ clean: no clipping, hum or clicks |
| **Filename** | `AUD-TYP-002_backspace_v01_a.wav` … `_d.wav` · raw: `AUD-TYP-002_raw_ratchet_take01.wav`, `AUD-TYP-002_raw_inklift_tape_take01.wav` (describe the material in the name) |
| **Delivery** | See "How to send" |

---

## 3 · AUD-CAP-001 — Word capture, mechanical layer

| Field | Specification |
|---|---|
| **Asset ID** | AUD-CAP-001 |
| **Asset name** | Capture: carriage-and-platen "ka-chunk" |
| **Gameplay event** | A word is completed and captured. Up to ~4 per second in Arcane Rush |
| **Purpose** | The decisive "done!" of a word: the machine accepts the line. The game keeps playing its **bell note that climbs with your Combo** on top of this; your sound is the mechanical body underneath |
| **Sound description** | A firm, satisfying two-step mechanical **ka-chunk**: the carriage or platen advancing with a solid latch and a little spring, heavier and more final than a keystroke, but short. Wood and steel, well-oiled, decisive |
| **Sound layers** | ① "ka": a lever or carriage starting to move (short metal-on-metal) ② "chunk": it locks home (solid, low-mid wooden/steel latch) ③ tiny spring rattle or settle (optional). **No pitched bell** (the game supplies the musical note) |
| **Reference sounds** | Interim: the current capture's opening thump/knock in `capture()`. AUD-TYP-001 (same machine, but bigger) |
| **Duration** | 120–300 ms |
| **Technical format** | WAV, 48 kHz, 24-bit, mono |
| **Variations** | 4 |
| **Looping** | One-shot |
| **Mixing considerations** | Louder and heavier than a keystroke (about 6 dB), clearly below the Rush ignition. Must leave room above ~1.5 kHz for the bell ladder |
| **Production instructions** | **Path A: real typewriter.** Record 20 each of: the **line-feed/carriage-return lever** pushed only a short way, so it advances one line *without* the bell (if the bell rings, that's fine, I'll cut it); the **platen knob** turned one click; the **paper release** or **margin release** lever. Send raw. **Path B: library.** "typewriter carriage return no bell", "typewriter line feed", "typewriter lever", "latch mechanism short". **Path C: generator.** Prompt below |
| **Generation prompt** | `A short, decisive two-step mechanical ka-chunk from a heavy vintage typewriter: a quick metal lever throw followed by a solid wooden-and-steel latch locking home with a tiny spring settle. Satisfying, final, well-oiled, close and dry. No bell, no ringing tone. Isolated, under 0.3 seconds, no echo, no background noise.` |
| **Negative constraints** | No carriage bell or any sustained tone, no long carriage slide, no gunshot-like crack, no slam, no echo, no music |
| **Acceptance criteria** | ① clearly bigger than a keystroke, but short ② the Combo bell on top still reads clearly ③ 4 captures a second don't smear ④ feels rewarding over a whole level ⑤ clean (I measure) |
| **Filename** | `AUD-CAP-001_capture-mech_v01_a.wav` … `_d.wav` · raw: `AUD-CAP-001_raw_lever_take01.wav`, `AUD-CAP-001_raw_platen_take01.wav` |
| **Delivery** | See "How to send" |

---

## 4 · AUD-RSH-002 — Arcane Rush ignition

| Field | Specification |
|---|---|
| **Asset ID** | AUD-RSH-002 |
| **Asset name** | Arcane Rush ignition |
| **Gameplay event** | The Rush multiplier crosses ×2: ordinary typing becomes Arcane Rush. A few times per level for a good player. (Mastery at ×5 gets its own sound in Batch A02) |
| **Purpose** | "The machine just came alive with magic, and so did I." Instantly recognisable with eyes closed. Wondrous and empowering, **not stressful**, and it must hand straight back to the typing |
| **Sound description** | A short **spin-up** of enchanted brass machinery (gears and an airy rising shimmer, ~0.3–0.5 s), landing on a warm, deep **"whoomph" of magical ignition** with a bright, ringing **bell chord** (glass and brass bells), then a **sparkling tail**: harp-like glints and chimes drifting up and fading. Triumphant, warm, Renaissance-magical; a touch theatrical |
| **Sound layers** | ① riser: gears spinning up + rising air/shimmer ② impact: soft deep boom (felt more than heard) + bell chord on **D** (D–A–D–F♯–A works; or unpitched shimmer if your tool can't control pitch) ③ tail: harp/chime sparkle, fading by ~2 s ④ (optional) a breath of choir "ah" under the impact |
| **Reference sounds** | Interim: current `ignite()` (rising rush, sub boom, D-major bell spray, pad) — same shape, far richer. The D-092 music's harp/glockenspiel Rush layer, which will be playing under it |
| **Duration** | 1.2–2.5 s total; the impact must land within the first 0.5 s |
| **Technical format** | WAV, 48 kHz, 24-bit, **stereo** |
| **Variations** | 1 final, chosen from **3 takes** you like |
| **Looping** | One-shot |
| **Mixing considerations** | One of the loudest moments in the game, but rare. The music dips slightly under it. The tail must be quiet enough that the next keystrokes (which arrive immediately) stay crisp. Sits in D to agree with the D Dorian music |
| **Production instructions** | **Path A: generator** (most practical): use the prompt below; generate 8–12, keep your 3 favourites. **Path B: library + layering:** pick a "magic power-up riser", a "soft cinematic boom", a "bell/chime hit" and a "sparkle tail"; send the parts and I'll layer and time them, then you choose. **Path C: record** a real bell or glass chord (e.g. wine glasses tuned near D) and send it with library parts |
| **Generation prompt** | `Magical power-up ignition for a whimsical fantasy typing game set at an enchanted brass and walnut typewriter. Starts with a short rising spin-up of small brass gears and an airy shimmering whoosh for about 0.4 seconds, then lands on a warm, deep, soft magical whoomph with a bright ringing chord of glass and brass bells in D major, followed by a sparkling tail of harp glints and delicate chimes drifting upward and fading out by 2 seconds. Wondrous, triumphant, warm, Renaissance-era magic. Clean, stereo, no voice, no drums, no beat.` · Set duration to 2 seconds if the tool allows. Keyword version: `fantasy magic power-up, brass gears spin-up, rising shimmer, soft deep whoomph, glass and brass bell chord D major, harp sparkle tail, warm, wondrous, triumphant, 2 seconds, no voice, no drums` |
| **Negative constraints** | No sci-fi lasers, synth "wub", dubstep drop, electronic glitch, explosion, gunshot, thunder crack, choir words, voice, drum beat, cartoon "boing", harsh distortion. Nothing that sounds scary or aggressive |
| **Acceptance criteria** | ① eyes closed, you know Rush just started ② it feels wonderful the 20th time too ③ typing right after it still reads clearly ④ sits with the music at calm and at full stress (I test both mixes) ⑤ impact within 0.5 s; no clipping (I measure) ⑥ provenance/licence recorded |
| **Filename** | `AUD-RSH-002_rush-ignition_v01_take1.wav`, `_take2.wav`, `_take3.wav` · layered parts: `AUD-RSH-002_part_riser.wav`, `_part_impact.wav`, `_part_bells.wav`, `_part_tail.wav` |
| **Delivery** | See "How to send" |

---

## How to send

1. Put all files in one folder named `A01` (zip it if there are many).
2. Add a small text file `SOURCE.txt` with one block per asset (template below).
3. Attach the folder or zip in this chat. If you use the Claude desktop app, you can instead connect the folder and tell me its name.
4. Send one asset or all four: I'll process whatever arrives.

**What happens next (my side):** keep your originals untouched in `assets-src/audio/<ID>/` → measure every file and report problems in plain words → prepare trimmed game versions → build the audition switch (only once, with the first files) → you listen in the real game and decide → I record your decision word for word and only then make it the default.

### SOURCE.txt template
```
ASSET: AUD-TYP-001
FILES: AUD-SFX-001_raw_typewriter_take01.wav
MADE BY: me / library / generator
HOW: recorded my Olympia SM3 with my phone   (or: library name + sound title + link;  or: tool name + plan + date)
LICENCE: my own recording   (or: licence name, e.g. CC0 / store licence;  or: the tool's terms, with a screenshot saved)
NOTES: anything you liked or disliked
```
For library or generated sounds, please keep a screenshot or PDF of the licence/terms page and the purchase receipt if any; I'll store it in `assets-src/audio/<ID>/LICENSE/`. Avoid sounds marked **NC** (non-commercial) or "personal use".

---

## Appendix A — Simple recording guide (phone or microphone)

- **Room:** the quietest room you have, with soft furnishings (curtains, a sofa, a rug). Turn off fans, fridges, heaters, notifications. Close windows.
- **Distance:** phone or mic about **20–30 cm** from the keys, pointing at the typebasket (where the letters strike). Keep it in the same place for the whole session.
- **App:** use a voice-memo/recorder app set to the **highest quality** or **uncompressed/WAV** if available. Turn off any "noise reduction", "enhance" or "auto level" options if the app has them.
- **Level:** do one test press and check the meter: it should bounce well up but **never reach the red/top**. If you can't see a meter, record a test and listen: any crackle on a firm press means move back a bit.
- **Consistency:** same distance, same force range, same room for every take. Leave about one second between presses.
- **Start and end:** say the take name out loud at the start ("keys take one"), then wait two seconds of silence before pressing. I use the silence to measure the room noise.
- **Length:** one long file per kind of sound is perfect. Don't edit.

## Appendix B — Optional Grand Wizard pilot (any time, separate from A01)

Three lines to set the voice before recording all 65. Dialogue is as scripted (`docs/grand-wizard-voice-script.md`); rewrite it in your own words only if you want to, keeping the ID.

| Line ID | Dialogue | Character | Emotion / delivery | Approx. length | Context in game |
|---|---|---|---|---|---|
| `special.ha-fail` | HA! FAIL! | Grand Wizard | Explosive, delighted; the signature line | ~1 s | 40 % of Generational Fumbles (a huge streak ruined) |
| `praise.08` | Again! Do it again! ...I mean. Acceptable. | Grand Wizard | Slips into delight, catches himself; comic pause before "I mean" | ~3 s | After a good Rune, as the player's collection grows |
| `rune.flawless` | Flawless! | Grand Wizard | Big; genuinely impressed despite himself | ~1 s | A level with no typo, no wrong Enter, no scroll reaching the Ward |

- **Recording:** same quiet room; mouth **one hand's width (15–20 cm)** from the phone/mic, slightly off to the side so "p" and "b" don't pop. Record 2–3 takes of each line with different energy. Exclamations mean energy, not shouting into the mic: lean back for the big ones. Leave ~0.5 s of silence before and after.
- **Files:** `special.ha-fail_take1.wav` etc. (WAV or high-quality MP3; mono is fine). I convert to the game's MP3 format and add each ID to `src/data/voice-manifest.json` only after you choose a take.
- **Keep it dry:** no music, no effects. Any voice treatment (depth, warmth, room) comes later and only with your approval.
