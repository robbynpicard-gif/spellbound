# Copy-ready generator prompts — Batch A03: spell signatures (D-155)

_2026-12-08 · For bulk generation on a **paid** ElevenLabs plan (D-149), to replace the synthesized D-155 placeholders. Spec: `src/typel/spellSounds.ts` and `docs/audio/AUDIO_BIBLE.md` §6._

**How to use:** paste each prompt as written, with **prompt influence high** and the **duration** shown. Generate 4 per prompt and send them all, named by prompt ID (e.g. `S-FIRE-CAST_1.wav`). The master's **motif** stays in the game's music engine, so it stays in tempo and key; these prompts cover the sound effects around it. Every sound should share the game's world: an enchanted brass-and-walnut typewriter in a vast, echoing hall.

**Shared negative (if your tool has a box):** `voice, words, music, drum beat, modern electronic, sci-fi laser, dubstep, distortion, cartoon boing`

---

## Slow — The Chronomancer (time thickening)
- **S-SLOW-CAST** (2 s): `A magical time-slowing spell: a deep brass clock chime struck once, its tone sinking slowly downward in pitch, while the ticking of an old clock drags slower and slower. Mysterious, heavy, wondrous, in a large stone hall.`
- **S-SLOW-LOOP** (6 s, loop): `A slow, heavy pendulum clock ticking and tocking in a vast echoing hall, with a faint low hum sinking beneath it. Calm, hypnotic, time stretched thin. Seamless loop.`
- **S-SLOW-END** (1 s): `Time snapping back into motion: a short rising whoosh as ticking clockwork speeds back up to normal. Light, clean.`

## Block — Master of Wards (a resonant seal)
- **S-BLOCK-CAST** (2.5 s): `A protective magic seal forming: a large bronze singing bowl struck softly and ringing, with a second bowl a fifth above joining it, a warm shimmering hum. Calm, strong, sacred.`
- **S-BLOCK-LOOP** (6 s, loop): `A steady low singing-bowl hum with slow, gentle beating between two close tones, like a resonant shield holding. Seamless loop.`
- **S-BLOCK-HIT** (1 s): `A small object glancing off a magical shield: a bright bowl ring with a quick glassy deflection. Short, satisfying.`
- **S-BLOCK-END** (1.2 s): `A magical seal fading: two soft singing-bowl tones falling a fifth and dissolving into air.`

## Wind — Master of Winds (air pressure)
- **S-WIND-CAST** (2 s): `A powerful magical gust sweeping upward through a stone hall, breathy flute-like whistle riding the air, papers lifting. Fresh, uplifting, airy.`
- **S-WIND-FLUTTER** (0.4 s): `A single sheet of parchment fluttering upward in a draught. Short, light, crisp.`

## Fire — Master of Flame (combustion)
- **S-FIRE-CAST** (2 s): `A magical fire igniting: a deep warm whoomph of flame catching, a low brassy roar flaring up, then crackling embers. Powerful but not explosive, warm, dangerous.`
- **S-FIRE-CATCH** (0.4 s): `A small piece of parchment catching fire: a soft quick whump of flame and a crackle. Short.`
- **S-FIRE-LOOP** (4 s, loop): `A bed of crackling embers and soft burning parchment in a quiet stone hall. Seamless loop.`

## Ice — Master of Frost (crystalline stasis)
- **S-ICE-CAST** (2 s): `A magical freeze: glassy crystal chimes tumbling down from very high, frost spreading with a cold shimmering hiss, ice locking in place. Crystalline, cold, beautiful.`
- **S-ICE-LOOP** (6 s, loop): `A high, glassy, frozen shimmer held in the air of a vast cold hall, with the occasional faint creak of settling ice. Still, eerie, beautiful. Seamless loop.`
- **S-ICE-END** (1.2 s): `Thin ice cracking and starting to melt: a crisp crack followed by a few delicate water drips.`

## Shock — Master of Storms (lightning)
- **S-SHOCK-CAST** (2.5 s): `A magical lightning strike: a sharp electric crack, buzzing tremolo strings, then thunder rolling away into a vast hall. Dramatic, charged, not harsh.`
- **S-SHOCK-ARC** (0.3 s): `A short arc of electricity jumping between two points: a crisp electric zap with a tiny crackle.`

## Alter — Master of Ink (rewriting)
- **S-ALTER-CAST** (1.5 s): `Magical ink rewriting a page: bubbling liquid ink, quick quill scratches and soft harpsichord-like plucks swirling together. Playful, curious, magical.`
- **S-ALTER-SCRATCH** (0.3 s): `A single quick quill pen scratch on parchment followed by a tiny ink drop. Short, crisp.`

## Harvest — Master of Harvest (cash-out)
- **S-HARVEST-CAST** (2 s): `A warm magical harvest: a sweeping rush of wind through grain, a lute strum, and a cascade of bright gold coins and chimes rising upward. Rewarding, golden, abundant.`
- **S-HARVEST-COIN** (0.4 s): `A single small gold coin dropping into a pile with a bright little chime. Short, satisfying.`

---

**Masters' voices for the music** (later, if AUDIO-EXP-001 picks sampled instruments, Batch A05): single sustained notes on clock-chime bell, bronze singing bowl, breathy wooden flute, low sackbut, glass celesta, tremolo viol, harpsichord and lute (e.g. `A single note on a bronze singing bowl, D3, struck softly, long natural ring, dry, isolated.`).
