# TypeL — Audio Event Map

_2026-11-22 audit of `9aaf03c`, **re-checked 2026-12-08 against `dbe6c10`** (dev branch `dev/apprenticeship-prototype-20261119`). Built by reading the code (`src/typel/render/PlayScene.ts`, `src/typel/app.ts`, `src/typel/audio.ts`, `src/typel/voice.ts`). **Claude has not listened to these sounds**; "assessment" columns are judgements from the code and the decisions, to be confirmed by the owner's ears._

**Status:** IMPLEMENTED · RETAINED (D-092: "the sound effects stay as they are") · MISSING · INADEQUATE (exists but misses a decided requirement) · PLACEHOLDER · N/A (the gameplay feature doesn't exist yet). No cue is an **APPROVED ASSET** yet: none has been individually accepted by the owner.

**Verdict:** **Keep** · **Improve** (keep the idea, add or refine layers) · **Replace** · **Missing** · **Owner review** (a creative call only the owner can make).

## 1. Typing

| Event | Engine/UI trigger | Sound today (`sound.…`) | Status | Verdict | Asset ID | Notes |
|---|---|---|---|---|---|---|
| Correct keystroke (play) | `PlayScene` keydown → `engine.typeChar` true | `key(char)`: synth thump + knock merged with a recorded click | IMPLEMENTED (D-144, owner-approved) | Keep; owner listening | AUD-TYP-001 | Synth-only fallback until the clicks decode |
| Keystroke (Typing Trial, Free Type) | `app.ts` keydown handlers | `key(char)`; space plays as `'k'` | RETAINED | Keep | AUD-TYP-001 | |
| Wrong letter | `typingError` | `typo()` | RETAINED | Keep | AUD-TYP-004 | D-092: a wrong letter no longer plunges |
| Backspace (play) | `PlayScene.erase()` | `erase(len)` reverse schwip + ratchet | INADEQUATE | **Improve** | AUD-TYP-002 | Brief asks for reverse mechanism **and ink removal**; there is no ink layer. Batch A01 |
| Backspace (Typing Trial, Free Type) | `app.ts` (two places) | `erase(1)`, the play scene's Backspace (D-158) | IMPLEMENTED | **Improve** (code: use the same cue as play) | AUD-TYP-003 | Inconsistent with D-086's backspace. One-line fix; needs owner OK since it changes a sound |
| Wrong submission (Enter) | `submitMissed` | `wrongEntry()` crumpled sheet | RETAINED | Keep | AUD-TYP-005 | |
| Carriage return / margin bell | — | none (the capture's ka-chunk stands in) | MISSING | Owner review | AUD-TYP-006 | Optional flavour; not requested |
| Word targeting / aim change | `targetChanged` | none | MISSING | Keep silent (proposed) | — | A sound on every retarget would clutter typing. Not proposed |

## 2. Capture and scoring

| Event | Trigger | Sound today | Status | Verdict | Asset ID | Notes |
|---|---|---|---|---|---|---|
| Word captured | `wordCompleted` | `capture(combo, rush, perfect)` thump + knock + recorded click at 0.8× (D-144) + zip + glock note climbing with Combo | IMPLEMENTED (D-144 merge) | **Improve** the mechanical layer (A01 candidate); **Keep** the glock ladder | AUD-CAP-001 / AUD-CAP-002 | Ladder is a game signal: keep synth or pitch a recorded bell |
| Perfect capture | same, `perfect` | same cue, glock louder (0.12 vs 0.07) | RETAINED | Owner review | AUD-CAP-002 | Subtle; may be too subtle to notice |
| Capture during Rush | same, rush > 1 | up to 5 sparkle notes | RETAINED | Keep | AUD-CAP-003 | |
| Combo multiplier up | `comboUp(mult)` | brass fanfare (D-086 horn voice) + glock + air | RETAINED | Owner review | AUD-SCR-001 | Brass horn comes from the retired D-086 orchestral palette; sackbut/cornetto would fit the Renaissance score |
| Combo broken | typo / miss | no dedicated sound | MISSING | Keep (proposed) | — | The typo already marks it; a second sound risks nagging |
| Score plates tally | plate pop tween | `tick(i)` **square-wave** beep, 880 Hz rising | INADEQUATE | **Improve** | AUD-SCR-002 | D-045 rejects square-wave clicks. Brass tumbler or wooden counter instead (A02) |
| Score milestone | run score passes 25k, 50k, 100k, 250k… (`scoreMilestones.ts`, `PlayScene.refreshHud`) | `milestone()` the bell ring from the owner's clip | IMPLEMENTED (D-144, owner-approved) | Keep; ladder values Proposed | AUD-SCR-003 | Rare by design; audio only, scoring unchanged |

## 3. Arcane Rush

| Event | Trigger | Sound today | Status | Verdict | Asset ID | Notes |
|---|---|---|---|---|---|---|
| Build-up | Rush value rises (`PlayScene` frame check) | `volleyStep(v)` soft rising note | RETAINED | Improve (A02): more anticipation as ×2 approaches | AUD-RSH-001 | |
| Ignition (×2) | crosses 2 | `ignite()` | RETAINED | **Improve** (A01) | AUD-RSH-002 | The defining moment; must be recognisable without looking |
| Mastery (×5) | crosses 5 | `ignite()` again | INADEQUATE | **Missing** distinct cue (A02) | AUD-RSH-003 | Same sound as ignition |
| Sustained Rush | while Rush > 1 | music `shimmer` layer (harp, glock, more echo) | IMPLEMENTED | Keep; maybe a very quiet SFX shimmer bed (A02) | AUD-MUS-104 / AUD-RSH-004 | |
| Rush ends | Rush spent (`PlayScene.rushFaded`) | `rushFade(peak)` soft falling wind-down, deeper after a higher Rush | IMPLEMENTED (added after the audit; replaced `volleyBreak`) | Keep; owner review | AUD-RSH-005 | |

## 4. Spells

| Event | Trigger | Sound today | Status | Verdict | Asset ID |
|---|---|---|---|---|---|
| Spell scroll claimed (flight) | `spellCollected` (typed; scrolls aren't clickable since D-111) | `swish()` | RETAINED | Keep | AUD-SPL-020 |
| Scroll lands on shelf | same, stored | `thunk()` wood knock + glock | RETAINED | Keep | AUD-SPL-021 |
| Shelf full (overflow) | same, not stored | `overflow()` | RETAINED | Keep | AUD-SPL-022 |
| Cast failed | `spellFizzled` | `fizzle()` | RETAINED | Keep | AUD-SPL-019 |
| Slow cast | `spellCast` | `spell('slow')` | RETAINED | Keep (A03 layers) | AUD-SPL-001 |
| Ice cast | `spellCast` | `spell('ice')` | RETAINED | Keep | AUD-SPL-002 |
| Barrier cast | `spellCast` | `spell('barrier')` | RETAINED | Keep | AUD-SPL-003 |
| Alter cast | `spellCast` | `spell('alter')` | RETAINED | Keep | AUD-SPL-004 |
| Fire cast | `spellCast` | `spell('fire')` | RETAINED | Keep | AUD-SPL-005 |
| Shock cast | `spellCast` | `spell('shock')` | RETAINED | Keep | AUD-SPL-006 |
| Harvest cast | `spellCast` | `spell('harvest')` | RETAINED | Keep | AUD-SPL-007 |
| Wind cast (push) | `windCast` (not `spellCast`) | `gust(0.9)` | RETAINED | Keep | AUD-SPL-008 |
| Shock chain links | `wordsShocked` | `shockArc(depth)` per link, 90 ms apart | RETAINED | Keep | AUD-SPL-011 |
| Fire burn impacts | `wordsBurned` | `burnCatch` per scroll at the flame delay (≤10) | IMPLEMENTED (D-155) | Owner listening | AUD-SPL-012 |
| Harvest collection | `wordsHarvested` | `harvestCoins` rising ripple (≤12) | IMPLEMENTED (D-155) | Owner listening | AUD-SPL-013 |
| Alter transmute | `wordsTransmuted` | `transmuteScratches` (≤10) | IMPLEMENTED (D-155) | Owner listening | AUD-SPL-014 |
| Ice Frostbound Focus | `iceFocus` | `focus(gain)` bell | RETAINED | Keep | AUD-SPL-015 |
| Ice melts early | `iceMelting` | `thaw()` drips + chime | RETAINED | Keep | AUD-SPL-016 |
| Barrier blocks a scroll | `wordBlocked` | `blockRing()` bowl ring + glance (D-155) | IMPLEMENTED | Owner listening | AUD-SPL-017 |
| Barrier score insurance | `scoreInsured` | `spell('barrier')` again | IMPLEMENTED | Owner review | AUD-SPL-023 |
| Lasting spells: atmosphere and end | `slowChanged`, `freezeChanged`, `barrierChanged` → `sound.aura()` | in-tempo atmospheres in the music; `slowRelease`, `iceRelease`, `barrierRelease`, `slowStack` (D-155) | IMPLEMENTED | Owner listening | AUD-SPL-018 |
| Every cast: master's motif + afterglow | `spellCast`, `windCast` | `castSignature(spell)` after the existing cast sound (D-155) | IMPLEMENTED | Owner listening | AUD-SPL-024 |
| Apprenticeship / Arcane Trial start; calm bars | `PlayScene` create (`setup.theme`); `Music.spellMusic` | master's motif stated at a fresh start; returns every 8 bars when calm (D-155) | IMPLEMENTED | Owner listening | AUD-MUS-108 |

## 5. Ward and danger

| Event | Trigger | Sound today | Status | Verdict | Asset ID | Notes |
|---|---|---|---|---|---|---|
| Ward damaged (breach) | `wordMissed` | `breach()` glass crack + low blow | RETAINED | Keep | AUD-WRD-001 | |
| Critical Ward | — | music only (tremolo, darker scale) | MISSING | A04 | AUD-WRD-002 | Threshold cue, once per crossing |
| ~~Ward recovery (Wind heal)~~ | — | — | SUPERSEDED (D-115 removed healing) | — | AUD-WRD-003 | `heal()` is no longer called |
| Ward recovery (danger passes) | music stress falling back below a threshold | music relaxes (τ ≈ 6 s); no SFX | MISSING | A04 (optional soft "relief" cue) | AUD-WRD-008 | No explicit recovery event exists; no new mechanic proposed |
| ~~All-In, scars, All-In expiry/break~~ | — | — | SUPERSEDED (D-115 removed All-In wagers, scars and the All-In multiplier) | — | AUD-WRD-004…007 | `wager()` is no longer called |
| Catch-loop plunge | `wordPlunged` (tiers 1–3) | `plunge(tier)` slide whistle | RETAINED | **Owner review** | AUD-WRD-009 | Cartoon slide whistle predates D-087's "mature, not childish" (D-087 kept all audio, so it stays unless you say otherwise) |
| Saving Grace / Daring Rescue | `runeAwarded` | `rune(tier)` generic + voice callout | IMPLEMENTED | Keep (optional unique sting later) | AUD-FLW-006 | |

## 6. Flow, Runes, menus

| Event | Trigger | Sound today | Status | Verdict | Asset ID |
|---|---|---|---|---|---|
| Level start | `PlayScene` start | themed runs: the master's motif (D-155); Arcade and others: none; boss: `bossStart()` | IMPLEMENTED in part | A04 for the rest | AUD-FLW-001 |
| Arcade level up | `arcadeLevelChanged` | `rune(1)` | IMPLEMENTED | Owner review (a level up sharing the Rune cue) | AUD-FLW-008 |
| Academy checkpoint / boss segment | `checkpoint` | boss mood + `bossStart()`; otherwise `rune(1)` | IMPLEMENTED | Keep | AUD-FLW-003 / 006 |
| Boss start | boss level start | `bossStart()` horns | RETAINED | Keep | AUD-FLW-003 |
| Level cleared | `gameOver` won | `levelClear()` lute run + bell | RETAINED | Keep | AUD-FLW-002 |
| Level lost | `gameOver` lost | `defeat()` | RETAINED | Keep | AUD-FLW-005 |
| Apprenticeship / trial victory | `app.ts` | `victory()` horns + bells | RETAINED | Keep | AUD-FLW-004 |
| Typing Trial finished | `app.ts` | `levelClear()` | RETAINED | Keep | AUD-FLW-002 |
| Rune awarded | `runeAwarded` | `rune(tier)` carousel clack + chord by tier | RETAINED | Keep | AUD-FLW-006 |
| Flawless Perfection | `app.ts` | `rune(3)` + voice priority 4 | IMPLEMENTED | Keep | AUD-FLW-006 |
| Triumph tier reached | none in play: Triumphs are Codex milestones (`src/typel/triumphs.ts`); rewards not designed | none | N/A | — | AUD-FLW-007 |
| Menu button | `btn()` | `click()` | RETAINED | Keep | AUD-UI-001 |
| Menu hover / focus | — | none | MISSING | Low priority | AUD-UI-002 |
| Volume slider preview | Options | none | MISSING | Small UX gain (A06) | AUD-UI-003 |
| Pause | `PlayScene.pause()` | none; music keeps playing | IMPLEMENTED | Owner review | — |

## 7. Music and voice

| Event | Trigger | Behaviour today | Status | Verdict | Asset ID |
|---|---|---|---|---|---|
| Menu | `app.ts` `setMood('menu')` | G Mixolydian 3/4 air | IMPLEMENTED (D-092 direction DECIDED) | Keep as baseline | AUD-MUS-102 |
| Between levels | level-cleared panel | switches to the menu air | IMPLEMENTED | Owner review | AUD-MUS-102 |
| Gameplay | `setMood('play')` + `setPressure` | D Dorian 6/8 dance in a vast echoing hall over a breathing pad (D-150); stress layers unchanged | IMPLEMENTED | Owner listening pending | AUD-MUS-101 / 105 / 107 |
| Boss / Endless | `setMood('boss')` | darker dance, stress floor 0.3 | IMPLEMENTED | Keep | AUD-MUS-103 |
| Victory / defeat music | — | SFX stingers only | IMPLEMENTED | Keep | — |
| Grandmaster line (Grand Wizard in code) | `voice.say` on Rune; Flawless in `app.ts` | synthesized babble | PLACEHOLDER | **Replace** with owner recordings + the AUD-003 fixed preset | AUD-VO-001 |
| Ambience | — | none | MISSING | A06 | AUD-AMB-001 |

## 8. Technical findings from the audit (code reading; not yet confirmed in a browser)

| # | Finding | Effect a player could notice | Proposed fix (code task) |
|---|---|---|---|
| F1 | No `visibilitychange` handling. The music scheduler runs on `setInterval(25 ms)` with 150 ms look-ahead; browsers throttle background-tab timers to ≈1 s | When the tab is in the background (audio still audible) or on return, notes due during the gap are scheduled late and may play in clumps | Pause the scheduler (or skip missed steps) when hidden; resume on the next bar | 
| F2 | No limit on simultaneous sounds. The v1 bible said "the engine limits overlapping instances"; it does not | Heavy spell + Rush + fast typing moments stack freely; risk of mush and clipping | Per-group voice caps (`AUDIO_MIXING_GUIDE` §6) |
| F3 | Master is a −14 dB / 3:1 compressor with no true limiter after it | Loud stacks can still exceed full scale; the compressor also flattens the contrast between small and big moments | Gentler bus compression + a final brick-wall limiter; test |
| F4 | A recorded Grand Wizard line is fetched the **first** time it is needed; the queue assumes 1.5 s for it | First play of each line is late; cooldown timing is wrong on first play | Preload and decode all listed lines at audio unlock |
| F5 | No music ducking under the Grand Wizard | Lines compete with the recorder melody | Duck music ≈ 4 dB while he speaks |
| F6 | D-092 says the trembling viols enter "below 40 % Ward"; the code starts them at danger > 0.4, i.e. **below 60 %** (the B♭ darkening is at 40 %) | Tension texture arrives earlier than documented | Owner decides which is intended; then align code or docs |
| F7 | Typing Trial and Free Type Backspace use `backspace()`, play uses `erase()` | Two different backspace sounds | Use one cue (AUD-TYP-002) |
| F8 | `tick()` uses a square wave | Possibly the "cheap beep" D-045 rejects | A02 replacement |
| F9 | Dead code: D-086 orchestral voices (`pizz`, `tuba`, `bassoon`, `clarinet`, `flute`, `snare`, `triangle`, `timpani`, `drone`), the unused `collect()`, and since D-115 `wager()`, `heal()` and `volleyBreak()` | None audible | Remove in a cleanup commit (SUPERSEDED) |
| F10 | There is no sample-playback path for SFX; only voice lines can load files | Recorded SFX can't be heard yet | Build a preload + round-robin + fallback-to-synth player when the first files arrive (code task C1) |
| F11 | Pause does not change audio | Music continues under the pause menu | Owner review: keep, or lower music while paused |
