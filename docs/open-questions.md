# TypeL — open questions for the owner

One register for every question that needs an owner decision. Add new ones
at the end of "Open". When one is answered, move it to "Resolved" with the
decision ID that answers it. Design questions from D-103 are kept in their
own list and not copied here:
[`academy-campaign-canonical-gameplay-2026-11-22.md`](academy-campaign-canonical-gameplay-2026-11-22.md)
→ "Explicitly unresolved decisions for owner" (Ward healing, Barrier and
Wind lifetimes, graduation rules, Campaign access, boss retry, Campaign
scope, Endless entry).

## Open

**Q-1 · Repository name and URLs** (found 2026-11-22 audit)
D-099 says the repository became `robbynpicard-gif/TypeL` with the site at
`/TypeL/`. GitHub still reports `robbynpicard-gif/spellbound` at
`/spellbound/`. Should the repository be renamed as D-099 says, or should
D-099 be amended to keep `spellbound`? Until then, every `/TypeL/` link in
the repo is wrong.

**Q-2 · Bringing `main` and dev back together**
Dev is 49 commits ahead of `main`. `main` has one gameplay-data commit that
dev lacked (`81bedb5`, 44 new words in `src/data/words.json`); they're cherry-picked into dev in D-111. Still open: when should dev's TypeL replace `main`'s legacy campaign as
the stable game?

**Q-3 · Shared docs on `main`**
The shared-context PR targets the dev branch, where the current decisions
are. `main`'s docs stay stale until dev is promoted. Should a docs-only copy
also go to `main` now?

**Q-4 · Preview workflow**
`docs/current-game-model.md` (2026-11-19) says no preview branch or
`/preview/` workflow without an owner decision. D-060 and
`.github/workflows/deploy.yml` show one in use. Please confirm the preview
workflow is approved, so it can be recorded as a decision.

**Q-7 · Missing decision entries**
Code or docs cite decisions that aren't in `docs/decisions.md`: D-024
(Wizard Duels, cited in `server/match.ts`), and D-091 (key-art patch on an
unpushed branch, per D-092 and D-093; no `keyart` branch exists on GitHub).
D-074 and D-075 exist only as sections inside `docs/sandbox-interactions.md`,
not in the log. Should the missing entries be added to the log from these
sources, or recorded as "not recoverable"?

**Q-8 · Wizard Duels**
The server and client code exist and have tests, but no menu path reaches
`src/app/MultiplayerFlow.ts` on either branch. The README says duels work
locally. Keep the code as-is, wire it back in, or retire it?

**Q-10 · Which dev branch is canonical**
`dev/apprenticeship-prototype-20261119` (deployed as the preview) and
`dev/continuous-apprenticeship-20261122` point at the same commit and
receive the same pushes. Should the second be retired so there is one dev line?

**Q-11 · Unused code on dev** (low priority)
`src/typel/render/Wizard.ts` and `Hands.ts` are no longer reached (superseded
by D-093). The legacy campaign code is compiled and tested on dev but not
reached by the preview. Keep both until dev is promoted, or plan a cleanup?

**Q-16 · The original Game Bible** (Bible §10)
The six spawn behaviours are now recorded (D-109). Still missing: the
original "Wizzy Type — Game Bible for ChatGPT (v0.20.0)", a ten-page PDF
that ChatGPT located but that isn't in the repository. Please upload it, so
it can be added as a historical document and checked against newer decisions.

**Q-19 · Green-scope acceptance criteria** (from PR #13, D-110)
What are the release acceptance criteria, external playtest targets, release
timing and Steamworks/business checklist? Which relics, if any, go in the
base game (RELIC-001)?

**Q-20 · AUDIO-EXP-001 parameters** (from PR #13, D-110)
Bible §6 fixes the experiment's structure. Still undecided: the placeholder
sounds, response thresholds, session design and success metrics.

**Q-21 · Opening Trial target typist** (D-113; note D-116 now eases slower typists, see Q-26)
The first pass makes the Opening Trial clearable without spells from about
55–60 WPM (Normal), while at 45 WPM it falls without SLOW and is cleared
with it. Is ~55–60 WPM the right "hands alone" threshold, and should 90+ WPM
typists also feel climax urgency (today their field stays nearly empty)?

**Q-22 · Academy pressure for strong typists** (D-113, D-114)
At 120–200 WPM the Academy still rarely builds competing urgency. Should the
Academy ceiling reach strong typists (raising density further at the top),
or is that Endless's and the Arcane Trials' job?

**Q-23 · Endless length for exceptional typists** (D-114)
A 200 WPM simulated typist now survives about 44–55 min on Normal and
19–22 min on Hardcore. What session length should "eventually overwhelms"
mean: is a target such as 20–30 min (Normal) wanted?

**Q-24 · Resetting run saves and records** (D-113)
The ruleset bump (`run-2`) means unfinished runs can't resume and Academy
best scores start fresh (old ones are kept, not shown). Acceptable for the
preview, or should old records be shown as "previous rules"?

**Q-25 · Remaining spell-identity details** (D-117, renumbered from PR #18's Q-21)
D-115 settles the eight identities, and D-118 records the preview's first
implementation. Still for the owner to confirm in playtest:
- SLOW stacking versus refresh;
- WIND's push strength;
- FIRE's reach (the low half plus spread);
- SHOCK's conduction radius and jump odds;
- BARRIER's 2 layers for 7 s;
- whether Ward healing or All-In return later as relics or trial modifiers.

**Q-26 · How generous should Academy Normal adaptation be?** (D-116, D-118)
With the controller, simulated 35–45 WPM typists now clear apprenticeships
1–5, and 60 WPM typists clear the Final Examination. Both failed on the fixed
curve. Is that the "genuinely challenging but achievable" bar, or should the
lower bound be tighter (less easing) for later examinations?

**Q-27 · Hardcore's fixed profile for strong typists** (D-115, D-116)
Hardcore is fixed and reproducible, so a 120–160 WPM typist meets a sparse
field there (35–52% idle in apprenticeships 3–5). Should Hardcore's authored
profile be raised substantially, per stage? And how should "returning with
more spells" be rewarded? The simulated caster shows almost no difference
between the stage repertoire and the full one.

**Q-28 · Arcane Trials prototype** (D-114, D-116)
*Partly answered:* one representative trial, The Crosswind Trial, is built on
the existing Director with D-109 behaviours 4 and 5 (2026-11-23; see
`arcane-trial-prototype-report-2026-11-23.md`). Whether to expand to more
trials or behaviours waits on playtesting (Q-29 to Q-31).

**Q-32 · Crosswind playtest checks** (D-121)
Questions for the owner's first play of the Crosswind Trial:
- Is the spell economy sustainable without the starting bank (one of each spell)?
- Are staggered arrivals readable and fair?
- Does the ending feel like surviving a trial rather than finishing a quota?
- Should challenge tiers serve 160 WPM players (D-121, Deferred)?

**Q-35 · Practice suite playtest checks** (D-125, D-126)
- Free Type: do the 10-second window and 5-second pause threshold feel right? Should the live value show "paused", or keep the last value?
- Sandbox: are the setting ranges right (spawn every 0.3–4 s, fall time 3–20 s, 1–16 scrolls), and the three length profiles?
- Sandbox: should settings be remembered between game sessions? They currently last for the session only.
- Read & Type: is a 5-second rolling window right for its peak and lowest values in 15-second trials?

**Q-36 · Unified Academy and Casual Arcade playtest checks** (D-127, D-128)
- Academy: does the former Hardcore pace feel right for a first-time player, from the Opening Trial on, now that there is no gentler option? The bounded adaptation can still ease pressure.
- Academy: old Hardcore completions stay in the save, unused. Should they count for anything (e.g. a cosmetic)?
- Casual Arcade: are levels well paced? Thresholds start at 1,200 points with each step 10% larger. Does the climb (28 → 120 gameplay WPM over 30 levels, then +2% per level) and the length shift (at least 21% of words always 3 letters or fewer) match the Typing Maniac feel?
- Casual Arcade: should the level-up flourish pause or slow the field briefly, as some arcade typing games do? It currently changes nothing but the pace.
- Should the Casual best show its level (as now) or rank by level first?

**Q-37 · Academy rebalance playtest checks** (D-129, D-130)
- Do the surges feel like peaks worth a spell, and the rests like a real breath (rests last about 2× the old recovery, with fewer, slower scrolls)?
- Is 8 charges per spell right, or does a careful player hoard too much by the late apprenticeships? Should the cap differ by spell (the D-115 candidate caps are still available as a developer toggle)?
- Are spell scrolls now too common (about 2× before, and 0.5 per spawn in the 7 s before a surge)? Does the pre-surge spike read as a fair warning?
- Are the shorter encounters (quotas ×0.7, boss timers ×0.8) the right length, or should Learn and Master differ?
- Should the Opening Trial also get the new rhythm? It currently keeps the D-128 pace with the old events, by design (preserved).
- Scope: is the D-127/D-128 Casual Arcade curve still wanted? D-129 said "leave Arcade unchanged", read here as the scope of the rebalance.

**Q-38 · Spell loop playtest checks** (D-131, D-132)
- Are the lulls now short enough, or too short? Events and surges are about 30 % closer together, and the breath after a surge lasts about 1.25× the old recovery.
- Does the loop read in play: do players notice an empty shelf and go after scrolls in the breath after a surge? Should a scroll for an empty spell look different on the field? (Not built.)
- Is 4 charges per spell right? Superseded: D-133 kept 8 (see Q-39).
- Early apprenticeships (1–3): the synthetic typist rarely needs a spell there, so it barely casts. Do human players cast enough there to reach depletion, or should early pressure peaks lean harder on spells?

**Q-39 · Academy spell loop with the 8-charge bank** (D-133, D-134)
- Do human players now cast about every 10–15 s of engaged play? The synthetic typist does from Exam 7 (every 7–11 s) but not in Exams 1–5.
- Stockpiling: in Exams 1–3 the synthetic bank sits ≥ 75 % full most of the time and most claimed scrolls fizzle. If human play shows the same, which lever should come first: a smaller early bank, sharper early peaks, or a lower drop chance while full? (D-132's tested engine options are still available.)
- Are the lulls short enough now (mean about 3.6 s), and are the shorter, shallower recoveries still a breath?
- Is a 5 s post-cast relief and an 800 ms idle pause right within the owner's ranges?

**Q-40 · The Hundred Levels playtest checks** (D-133, D-135)
- Do the thresholds (5,000 + 250 per level) pace a run well? Simulated typists spend about 0.3–1.5 minutes per level, and runs last 27–44 minutes. Is that too long for an arcade run?
- Is level 100 out of reach but the climb still motivating? Simulated typists: 120 WPM reach about level 55, and 240 WPM about level 92.
- ~~Should Arcade use per-spell banks like the Academy?~~ Answered by D-136 (8 per spell in The Hundred Levels). Still open: should Ranked Arcade follow?
- Readability at levels 80–100 (fall times 3–5 s, up to 15–16 scrolls on the field).
- Do the in-level swells (±18 % arrivals, ±10 % descent) read as organic?

**Q-41 · Core refinement playtest checks** (D-137, D-138)
- **Thresholds (owner decision):** a 99.5 %-accurate 200 WPM simulated typist clears Level 100 in under 9 minutes, because Combo and Arcane Rush outpace the linear thresholds (also true at D-136). Should the thresholds be recalibrated against high-accuracy scoring (for example geometric steps), so the battlefield, not combo streaks alone, stops the climb?
- **Early Academy, Exams 1–3:** do the sharper, more frequent surges make the spell being taught feel necessary and rewarding? Is it ever unfair?
- **Slow typists:** about 60 WPM averages 6–12 breaches in Exams 1, 2 and 5 while still clearing. Tense, or demoralising?
- **Fast typists:** from 120 WPM up, Exams 1–3 are still mostly low pressure and many claimed scrolls fizzle. Is that acceptable for an early lesson, or should adaptation reach further?
- **Arcade, first five minutes:**
  - Do the swells (every 14–24 s) read as exciting, and invite a spell?
  - For fast typists, is a quick climb through the early levels engaging enough?
- **Arcade runs** are shorter (25–41 minutes for 60–120 WPM, was 47–60). Is that a good length?
- **Simulation heuristic (D-148):** the synthetic scroll-seeking typist chases scrolls over urgent words when its bank is half empty, and since empty banks (D-140) plus more scrolls (D-148) it can lose early apprenticeships it would otherwise clear. Should the seek policy weigh urgency before the next balancing pass?
- **Arcade spell scarcity:** do scarcer spell scrolls at the top (0.16 → 0.04 per spawn) make charges feel precious, or starved?

**Q-42 · Fifty levels, level breaks and empty banks** (D-139, D-140)
- **Fifty levels:** do the fifty levels pace well? Each now covers about two of the old levels, so level-ups come about half as often.
- **The level-complete box:**
  - Is pausing after every level welcome, or does it break the flow? Should it be skippable or optional?
  - Is the 3 s get-ready moment the right length?
- **Empty banks:** in Exams 1–3, does starting with no charges make the first spell scrolls feel like discovery, or the first surges too punishing? Simulated 60 WPM typists take about 7–10 breaches there (they still clear).
- **Remarks:** does the Grandmaster's bubble in the top-right corner, over the TYPEL plaque, read well? It covers the plaque for a few seconds.
- **Ranked Arcade:** should it adopt level breaks, 50 levels or per-spell banks? It is unchanged.
- **Thresholds:** Q-41's question still applies to the new steps (10,250 + 1,000).

**Q-43 · Audio production choices (D-141)**
Open for the owner, detailed in `docs/audio/AUDIO_PRODUCTION_QUEUE.md`:
compare recorded candidates in-game against the current synth (default
unchanged until chosen)? Keep the cartoon slide whistle on the catch-loop
plunge under the mature tone (D-087)? Should music dip under the pause menu?
Make Read & Type and Free Type use the play scene's Backspace sound? Which
production path for the music variant AUDIO-EXP-001 picks (Q-20)?

**Q-44 · Milestone ring and click levels (D-144)**
How do the merged keys, the capture click and the milestone ring sound in
play? Are 25k, 50k, 100k, 250k, 500k, 1M… the right milestones (rare enough,
special enough)? Are the levels in `SAMPLE_MIX` right? (Generator answered:
ElevenLabs free plan, non-commercial only; see Q-45.)

**Q-46 · Combo on Enter: thresholds and feel (D-151, D-152)**
- **Arcade thresholds (owner decision):** with Combo kept through fixed slips, simulated Casual Arcade typists reach far more levels (90 WPM: 21 → 32; 120 WPM: 30 → 42), and a tireless 200 WPM typist clears all fifty in about 5 minutes. Retune the level steps (10,250 + 1,000), cap or slow the Combo multiplier, or keep it and see how real players fare?
- **Academy:** score doesn't drive Academy difficulty, so only scores and records grow there. Fine?
- **Rush feel:** does breaking Rush on any Backspace and at the window's end feel fair, or too harsh compared with the old step fade?

**Q-47 · Armored and Double-Point scrolls (D-156, D-157)**
- **Spells and armor (owner decision):** today Fire destroys an Armored scroll whole for 0, and Shock and Harvest claim it whole, paying what is left (150 % intact, 75 % broken). Should they bypass armor like this, only strip it (the scroll stays, now plain), or respect it (no effect on intact armor)? Recommendation: keep Fire as is (its identity is survival); have Shock and Harvest **strip one layer and pay that submission's 75 %**, so typing remains the only way to earn the second 75 % (D-119 typing first). Not implemented until approved.
- **Combo and Rush on the break:** the brief recommended that both submissions count; adopted. Confirm in play?
- **Distribution:** D-159 put each at 80 % of the spell-scroll rate, which made runs clearly harder in simulation (D-160). D-161 lowered them to Armored 16 % and Double-Point 8 %. Simulated balance is now close to having no varieties (D-162). Is that rare enough to feel special but still present? Which Arcane Trials get them?
- **Look and sound:** are the straps, the break and the gilded ×2 scroll readable at speed and satisfying?

**Q-48 · The redesigned Academy (D-163, D-164)**
- **Ward (owner decision):** today the Ward is restored when each new phase begins (twice per apprenticeship) and carries between a phase's segments. The brief says transitions preserve the Ward. Carrying it through the whole apprenticeship made 70 WPM runs fail early in simulation. Keep the per-phase restoration, carry it throughout, or something else?
- **VII Alter and VIII Harvest:** still harder than before at 70–90 WPM in simulation. Their Learn drops only a spell that does not defend the Ward, and they are eased (`ACADEMY_REDESIGN.ease`). Options: ease further; lower the featured share for these two; or accept them as the late, demanding apprenticeships.
- **Developing typists (about 50 WPM):** mostly fail in both builds, and earlier now. Is the Academy's floor right?
- **Pacing:** fast hands can finish a phase a little under its target, because capture targets end it early. Raise the targets, or keep the reward for speed?
- **Casting:** the synthetic typist casts less than one cast every 10–15 s in some apprenticeships. Human playtesting should measure it; the spell-scroll chance can be tuned in Options.
- **Encounter feel:** do the eight encounters read as distinct disciplines? Are the 4-second transitions satisfying rather than interrupting?
- **Grandmaster:** do the three acts land, and is the graduation celebration big enough?
- **Retries:** should a checkpoint-assisted completion unlock the next apprenticeship? It does today, as before.

## Resolved

- **Q-45 (ElevenLabs free-plan sounds) · Commercial replacement and attribution?** Resolved by D-149: keep them in the preview with a menu credit ("some sound effects: elevenlabs.io"); the owner bulk-regenerates replacements on a paid plan before release.

- **Q-39 (stockpiling lever) · Which lever first for early stockpiling?** Resolved by D-137/D-138: create natural demand first (sharper, more frequent early peaks; adaptation that holds through surges), with a lower early supply. Capacity stays 8 per spell. The human-cadence questions in Q-39 stay open.

- **Q-40 (charge pool) · Should Arcade use per-spell banks?** Resolved by D-136: The Hundred Levels holds up to 8 charges per spell. Ranked Arcade keeps the shared pool pending the owner.

- **Q-38 scope · Should the loop shape modes beyond the Academy?** Resolved by D-133: the loop is general to spell-enabled play. Arcade was redesigned as The Hundred Levels; Ranked, Arcane Trials and Practice stay unchanged.

- **Q-29 · Should Arcane Trials adapt?** Fixed, seeded authored difficulty is the baseline; adaptation stays experimental (D-121).
- **Q-30 · Who should the Crosswind Trial stop?** 90 WPM is the initial calibration reference, not a requirement; challenge tiers deferred (D-121).
- **Q-31 · How a trial ends.** Keep the 560-scroll quota for the prototype; revisit time endings after playtesting (D-121).

**Q-5 · Normal quick-cast:** resolved by D-106 (GAME-001). Default Normal
drops number-key casting. Whether an opt-in setting stays is Q-12.

**Q-6 · Difficulty baseline and spell cadence:** resolved by D-106. The
Bible §3 confirms the cadence hypothesis (10–15 s, maybe 5–10 s, not a
quota) and difficulty from spawning variety, not just speed. D-105 is absorbed.

**Q-12 · Number-key casting as an option:** resolved by D-107. Removed
completely; typing is always the input.

**Q-13 · Challenge before lesson:** resolved by D-107. The spell-free
opening challenge is the challenge; apprenticeships teach the tools.

**Q-14 · Where advanced spawn behaviours live:** resolved by D-107. Arcane
Trials, to be revisited if testing shows apprenticeships benefit.

**Q-15 · Volley or Arcane Rush:** resolved by D-107. Rush; "Volley" is retired.

**Q-17 · Clicking a word to target it:** resolved by D-108. No clicking
during gameplay; menus only.

**Q-16 (first half) · The six spawn behaviours:** recovered by ChatGPT and
recorded as D-109. The Game Bible PDF is still open (Q-16).

**Q-9 · Stale player-facing rule text:** resolved by D-111. The spell text
and hints now match the continuous run and the name Arcane Rush. Whether the
Barrier and Wind lifetimes are the right design remains in D-103's list.

**Q-18 · How the Academy opening fits the continuous run:** resolved for the
MVP by D-112. It is a separate, finite, spell-free stage with its own
results; falling still moves you on; score doesn't carry over.

**Q-33 · Arcade-first menu prototype validation (D-122)**
Validate the new menu in the experimental branch: actual endless run termination, adaptive Casual with no spells and with earned spells, graduation gate, Ranked fixed Director and standard spell economy, local record separation, Practice navigation, and continued access to developer tools. Decide curated Ranked presets, fair seed policy and full Free Type implementation before marking these systems complete.


**Q-34 · D-123 vocabulary and pressure calibration (Experimental)**
Which short-word distributions and coupled speed/spawn envelopes produce immediate Combo/Rush satisfaction while sustaining fair pressure across skill levels? Validate actual word availability, first reward timing, spell cadence, and human play. The principle itself is approved, not open.
*First pass (D-124, simulations only):* early play is 83–91% 2–3-letter words with 9–15% 4s. Combo ×2 arrives 2.5–4× sooner, captures per minute rise 25–40%, and the keystroke workload is unchanged. Open for playtesting:
- Are 2-letter words (≈45% in apprenticeship 1) too many or too odd (the bank includes "aw", "eh", "um")?
- Slower typists now clear more: the Opening Trial at 35 WPM (with adaptation) sometimes clears, where it never did before, and apprenticeship 8 at 60 WPM clears every time instead of half the time. Is that the intended accessibility, or should spawn and speed rise more?
