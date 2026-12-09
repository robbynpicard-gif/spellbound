# TypeL — Production Bible and Decision Register

**Studio:** Eighteen Ninjas  
**Version:** 1.0 — working canonical handoff  
**Date:** 2026-11-22  
**Status:** **Adopted by the owner as the design source of truth on 2026-11-23 (D-106).** Previously: proposed for repository adoption after Claude's context-protocol audit. This document records decisions from ChatGPT discussions; it does not assert that the current code implements them.

> **Repository note (2026-11-23):** Text below is the owner-approved v1.0 as supplied, unchanged except this status line. The context-protocol audit referred to in §8 and §11 is complete (D-104). How each item maps to decisions, code and conflicts: [`production-bible-reconciliation-2026-11-23.md`](production-bible-reconciliation-2026-11-23.md). Change this document only with owner approval, and record each change in `docs/decisions.md`.

## 0. Governance and synchronization

- The GitHub repository should be the authoritative, version-controlled source of truth for both Claude Code and ChatGPT, not either model's memory.
- Distinguish **Approved**, **Experimental**, **Deferred**, **Recommended—not approved**, and **Needs audit verification**.
- For every decision, track rationale, dependencies, implementation status, acceptance criteria, and superseded behavior.
- Do not delete or broadly refactor existing code before preserving a recoverable baseline, auditing dependencies, and approving a staged plan.
- When this document conflicts with actual code, report the conflict. Code is evidence of implementation, not authority over newer approved design.
- AI tools should propose and document changes, but material game-design changes require human approval.

## 1. Product identity and commercial scope

**Approved:** TypeL is a typing-first fantasy wizard arcade game. Skillful typing, spells, scoring, environmental behavior, and audiovisual feedback should feel like one coherent world.

**Approved:** Eighteen Ninjas is the public-facing indie studio brand. Development is primarily by one human, using AI assistance for implementation and assets.

**Approved:** Target a **paid, complete Steam release**, not a feature-incomplete launch dependent on DLC. Planned post-release themed DLC may add relics, stages, and gameplay variety; avoid firm public promises of features or dates before scoping them.

**Approved:** Development capacity is variable, approximately **20–35 hours/week**.

**Planning estimate, not commitment:** approximately 9–15 months for a polished first release, highly uncertain until repository audit, vertical slice, and production velocity are measured.

## 2. Release architecture and scope boundaries

### Green — intended first-release scope (approved)

1. **The Academy:** pure typing trial → spell lessons → examinations → Grandmaster; culminates in graduation.
2. **Graduation:** completes the teaching arc and unlocks the learned spell toolkit and advanced play.
3. **Arcade & Practice:** pure typing, spell-enabled survival, targeted practice, personal records, and consistent core scoring.

**Important distinction:** Green is the intended complete first-release scope, not the first playable milestone.

### Yellow — explore, do not assume full launch commitment

**Arcane Trials:** initially target compact ~8–12 minute runs (experimental, validate with human playtesting) featuring continuous controlled chaos, distinctive authored tactical identities, curated randomness, challenge tiers, and exploratory relic discovery. No required three-phase template or mandatory phase transitions; pressure can swell, peak, and recover organically within uninterrupted play. Prototype one representative run to validate its value and architecture before committing to the full mode.

### Red — future consideration

The expanding playground: additional relics, replay variations, Grimoires, higher Stakes, expanded medals/secrets and other future content. Keep architectural extensibility without implementing all of it now.

**Approved nuance:** include a **small curated initial set of relics** in the base game to prove the expansion system. **3–5** is a recommendation for playtesting, **not a finalized count**. Relics should add meaningful variety and never be required to make the base game feel complete.

## 3. Approved gameplay philosophy and mechanics

- **Typing is primary.** Default normal play should not use number-key instant spell casting; typing and learned command words are central.
- **Spell commands are fixed and memorable**, independent of the word printed on a captured spell scroll (e.g. `SLOW`, `ICE`). Players should learn the commands as a skill.
- **Deferred modifier idea:** a future campaign stage may require casting with the specific captured scroll word; this is not the default rule and is not approved for immediate implementation.
- **Spell cadence hypothesis:** spells should feel frequent, initially around 10–15 seconds between opportunities, potentially 5–10 seconds if testing supports it. This is an experiment, not locked balance.
- **Combo and Volley:** preserve their existing intended roles in rewarding accuracy, consistency, and flow. Volley should require meaningful buildup rather than granting a multiplier on the first successful word. Earlier direction called for at least a two-word trigger. Exact implementation and thresholds must be recovered from the current Game Bible and repository.
- **Screen-clear fairness:** players who clear all available scrolls should not be punished by unavoidable inactivity while waiting for new targets. The capture/flow rules need to respect this; preserve precise existing decisions during audit.
- **Academy opening:** a legitimate spell-free typing trial teaches word capture and scoring. Pressure escalates naturally; highly skilled players can succeed. It must not rely on a scripted unavoidable failure.
- **Chronomancer:** teaches fixed-command `SLOW`; the subsequent Temporal Trial tests the spell without requiring mandatory casts to pass.
- **Teaching structure:** challenge → lesson → examination. Apprenticeship bosses may be the teachers themselves, testing both newly learned and previously learned tools. Graduation culminates in a Grandmaster trial.
- **Spawning as difficulty:** use more than spawn rate—location, pattern, movement, timing, and suspended scrolls can shape challenges. Six previously discussed spawning behaviors should be recovered exactly from prior design records, rather than guessed here. Randomly scattered suspended scrolls with variable hold durations before dropping are approved for exploration/adoption.
- **World grounding:** where intuitive, fire, water, ice, time, void, and other forces should interact in physically legible ways (e.g., water douses fire), without forcing a large physics simulation.
- **Word-bank personality:** include carefully selected typing-culture words and references; secret achievements and recognition of accuracy, consistency, and flow are favored. Preserve the detailed approved word additions from the source documents.
- **No arbitrary redesign:** do not invent new scoring formulas, spell lists, or difficulty curves where exact approved specifications exist elsewhere. Reconcile those first.

**Immediate gratification, progressive mastery (GAME-009, D-123).** Easy to type, hard to keep up, satisfying to master. Short words are legitimate gameplay at every difficulty. Opening Trial and early Academy should predominantly use familiar two- and three-letter words, with occasional four-letter words; establish frequent captures, Combo and Arcane Rush early through ordinary successful typing, not artificial reward grants. Build intensity primarily through spawn frequency, descent-speed variation, density and overlapping urgency, within readable and fair bounds. Gradually introduce longer words and jointly retune spawn rate and speed (including easing either when length increases); do not require all three levers to rise together. Retain short words for rhythm and recovery even in advanced play. Exact distributions, pressure envelopes and compensation are Experimental. Preserve scoring, spell identities, typing-only input, reserved spell-name prefix exclusions, deterministic replay, and mode-specific adaptation rules. Do not bias word choice toward reward triggers.

## 4. Production model

**Approved philosophy:** game design, visual art, audio, world logic, and engineering must be planned synchronously around playable stage experiences. Avoid making complete asset libraries before testing a representative slice.

Every stage brief should specify:
- Player experience and learning objective
- Mechanics, scoring, spawn behaviors, difficulty and win/loss criteria
- World setting, magical logic, teacher and environmental reactions
- Visual composition, safe gameplay zones, layers, VFX and animation
- Audio ambience, musical states, SFX, voice lines and mix priorities
- Required code/data systems, performance limits and platform compatibility
- Asset inventory, provenance, commercial-use rights and acceptance tests

**Proposed phase sequence:** 00 audit/design reconciliation; 01 desktop-ready technical foundations; 02 integrated vertical slice; 03 Academy production; 04 Arcade/Practice; 05 Arcane Trials experiment; 06 desktop/Steam integration; 07 polish/QA; 08 store/launch/support. Workstreams can overlap, and exact schedule is not fixed.

**Vertical slice proposal:** the Academy's first spell-free trial and first Chronomancer lesson. This tests pure typing, spell acquisition, world reaction, audio, visuals, teaching, and browser/desktop behavior together.

## 5. Visual direction and AI asset workflow

**Approved direction:** layered 2D as default, with expressive character/environment animation and selective 3D only where justified. Peggle 2 is a reference for polished, theatrical arcade feedback and characterful presentation—not a mandate to copy its artwork.

- Preserve gameplay readability during active typing; reserve bigger spectacle for meaningful rewards, examinations, and victory moments.
- Use current prototype screenshots and footage as **primary style authority** before finalizing prompt language. Do not invent a replacement style from generic fantasy references.
- Google Flow is a planned tool for concept and source-asset generation; outputs need editing, isolation, optimization, animation preparation, and validation before game use.
- Stage art workflow: prototype reference pack → style bible → stage concept → approved composition → individual layered assets → animation/VFX source → cleanup/export → in-game validation.
- Each stage needs an initial concept prompt and separate refinement prompts for its individual assets, always inheriting the approved visual language.
- Record generation tool, model/settings where available, date, original files, edits, usage rights, commercial license review, and any Steam disclosure relevance.

**Prompt backbone (to refine using screenshots):**
> Use the attached approved TypeL prototype screenshots as the primary visual authority. Match their palette, rendering treatment, materials, lighting, proportions and visual density. Design [STAGE/ASSET] for [GAMEPLAY PURPOSE], with [WORLD LOGIC], [CAMERA/PERSPECTIVE], and [SAFE GAMEPLAY AREA]. Avoid text, HUD, extraneous objects, and stylistic drift. Produce a clean source suitable for further game-asset processing.

## 6. Audio identity and synchronized sound design

**Approved direction:** restrained magical atmosphere emphasizing typing, spellcasting, and world sounds, with original adaptive musical responses that grow during sustained skillful performance. Compare this against a minimal atmospheric baseline before committing to full soundtrack production.

- Keep sound effects legible and tactile; do not make typing a forced rhythm game.
- A small, consistent sound palette should support word captures, Combo/Volley, spells, environmental behavior, misses, victory, and teacher/announcer performances.
- Potential music states: quiet focus → momentum → mastery, with a stronger celebratory payoff. These are audio states, **not** new gameplay tiers.
- Game logic should publish authoritative events; music, VFX and voice respond to the same events rather than maintaining divergent state.
- Audio architecture should provide separate controls/mix priorities for typing/capture, spells, ambience, music, voice and UI.
- User will record announcer lines and wants a repeatable, fixed voice-modification preset (e.g. EQ, compression, restrained pitch/formant effects, character processing, limiter), preserving a consistent vocal identity. Prepare approved scripts, trigger/priority rules, alternate takes, subtitles and production metadata.
- Audio tools and Google Flow may provide original source material, subject to rights and technical suitability. Keep editable DAW projects, stems, dry recordings, presets and licenses.

### AUDIO-EXP-001 — Approved controlled prototype

**Purpose:** Compare (A) restrained atmospheric baseline with (B) hybrid word-capture audio that adds melodic responses during sustained performance.

**A — baseline:** ambience, essential gameplay cues, crisp non-melodic word capture, no performance-driven musical layers.

**B — hybrid:** identical ambience and essential feedback, plus subtle harmonic notes/textures tied to completed words and sustained Combo/Volley signals. Richness increases with demonstrated flow; fades naturally as it subsides.

**Non-negotiable invariants:** no changes to word capture, typing, scoring, Combo, Volley, spells, spawning, stage progression or input responsiveness. No audio-dependent gameplay outcomes.

**Special case:** when a skilled player clears the screen, musical texture may decay gracefully without falsely prolonging gameplay Combo/Volley state.

**Implementation:** read-only gameplay event adapter → switchable audio profile controller → shared mixer; configurable response thresholds, voice limits, volume, mute, graceful audio suspension/recovery. Use small synthesized/sample placeholders first, not a full score.

**Testing:** matched short sessions, preferably seeded, with reversed A/B order; measure satisfaction, flow, clarity, distraction, fatigue, typing accuracy, performance and technical overhead. Hybrid succeeds only if benefits do not meaningfully harm precision or concentration.

**Scope exclusion:** do not use this experiment to redesign the whole audio engine, create final teacher/announcer assets, or modify mechanics.

## 7. Engineering and desktop/Steam path

**Approved objective:** the current browser prototype must become a desktop game suitable for Steam, ideally without maintaining two separate game implementations.

**Provisional recommendation, subject to audit:** Tauri 2 wrapper around the existing web technology, with a platform-independent game core and platform adapters for input, saves, fullscreen, Steamworks and other desktop services. Preserve the current renderer unless evidence supports changing it.

- Test keyboard focus, key handling, latency, input-method behavior, refresh rates, scaling, fullscreen, audio timing, offline operation and sleep/resume early.
- Use versioned local saves with migration; Steam Cloud and achievements are optional release decisions, not assumed requirements.
- Prefer data-driven stage, spell, word-bank, spawn and relic definitions.
- Start with Windows as the primary supported desktop platform; evaluate others later.
- Preserve a browser build for fast iteration and packaged desktop builds for platform tests.
- Steam release work includes partner onboarding, tax/banking, store assets, packaging, licensing, AI-content disclosures as applicable, QA, release/rollback procedures.
- Do not assume generated media automatically carries exclusive or commercial distribution rights; verify current tool terms and Steam requirements.

## 8. Audit and migration protocol

Claude's context-protocol audit is in progress. **Do not interrupt it or launch major changes until complete.**

After completion:
1. Preserve working baseline with a Git tag/branch.
2. Inventory code, features, tests, assets and dependencies.
3. Reconcile the approved direction with the current implementation.
4. Classify each conflict: retain, refactor, replace, remove, defer.
5. Record dependencies and regression risk.
6. Propose ordered milestones and acceptance criteria for human approval.
7. Implement incrementally and verify browser/desktop gameplay parity.
8. Run AUDIO-EXP-001 only after relevant event/audio architecture is understood.

## 9. Decision register (condensed)

| ID | Decision | Status |
|---|---|---|
| PROD-001 | Paid, complete Steam release under Eighteen Ninjas | Approved |
| PROD-002 | 20–35 hours/week variable solo capacity | Approved planning input |
| SCOPE-001 | Academy + Arcade/Practice green | Approved |
| SCOPE-002 | Arcane Trials yellow exploration | Approved |
| SCOPE-003 | Expanding playground red/future | Approved |
| RELIC-001 | Small initial relic set; themed DLC extensibility | Approved principle; exact count/design open |
| GAME-001 | Typing primary; fixed dedicated spell commands | Approved |
| GAME-002 | Spell-free, fairly escalating first trial | Approved |
| GAME-003 | Chronomancer `SLOW` lesson + nonmandatory-cast Temporal Trial | Approved |
| GAME-004 | Challenge → lesson → examination → Grandmaster | Approved |
| GAME-005 | Combo/Volley flow fairness, meaningful buildup | Approved; exact formula audit required |
| GAME-006 | Diverse spawn behaviors and suspended scrolls | Approved direction; full taxonomy audit required |
| GAME-007 | Intuitive world/elemental interactions | Approved principle |
| GAME-009 | Immediate gratification, progressive mastery | Approved principle; tuning Experimental |
| GAME-008 | Captured-word-dependent spellcasting stage modifier | Deferred idea |
| VIS-001 | Layered 2D with expressive animation; selective 3D | Approved |
| VIS-002 | Prototype references anchor Flow prompt style | Approved |
| AUD-001 | Atmospheric soundscape + restrained adaptive musical response | Approved direction |
| AUD-002 | A/B hybrid word-capture experiment AUDIO-EXP-001 | Approved experiment |
| AUD-003 | User-recorded announcer with fixed repeatable processing | Approved approach |
| TECH-001 | Browser-to-desktop Steam architecture | Approved objective |
| TECH-002 | Tauri 2 as desktop wrapper | Recommended; audit-dependent |
| GOV-001 | Repository as shared source of truth; decisions versioned | Recommended for adoption |

## 10. Unresolved items and explicit non-assumptions

- Exact current spell inventory and balance; current word-bank contents; six spawn behaviors; Combo/Volley equations and capture windows; current asset style and sound files: **recover from the repository and prior approved Game Bible**.
- Exact Academy stage count, teachers, level progression and stage durations: **not finalized here**.
- Exact relic count, effects, discovery/unlock behavior and DLC format: **requires design review and testing**.
- Audio musical palette, harmonic system, thresholds and final production tools: **to be established by controlled experiment**.
- Desktop framework, current rendering/audio stack and feasibility: **await audit**.
- Final Steam launch date, price, achievements, cloud saves and supported OSes: **not approved**.
- AI-generated content commercial terms and Steam policies: **verify at production/release time**.

## 11. Immediate next actions

1. Complete Claude's current context-protocol audit.
2. Supply this document to Claude as **proposed canonical production context** and request a reconciliation report, not immediate implementation.
3. Cross-check missing exact mechanics against repository and historical approved design artifacts.
4. Approve the reconciled Production Bible and commit it to GitHub.
5. Establish a repeatable ChatGPT ↔ GitHub ↔ Claude workflow: changes proposed in chat, approved by human, committed in repository, then read by both assistants.
6. Build desktop baseline and vertical slice; run AUDIO-EXP-001 as a controlled, reversible experiment.

---

**Integrity note:** This document consolidates known conversation decisions and recommendations. It is not a verified audit of the current source code, and should not replace the existing Game Bible until reconciled. Any unlisted mechanic should remain unchanged pending review.

## 12. Amendments (owner-approved, recorded in `docs/decisions.md`)

- **2026-11-23 · D-107:**
  - **Number-key casting is removed completely**, in every mode. Typing is always the input; relics are also expected to use typed names (refines GAME-001, §3).
  - **The Academy opens with the spell-free challenge.** Its chaos escalates until spells are needed. Apprenticeships provide the tools and lessons, and are not each preceded by a challenge (refines GAME-002 and GAME-004).
  - **Advanced spawn behaviours belong to Arcane Trials**, subject to change if testing shows apprenticeships benefit (refines GAME-006, SCOPE-002).
  - **"Volley" is renamed Rush** (player-facing "Arcane Rush"). Read "Volley" in §3, §6 and GAME-005 as Rush (refines GAME-005, AUD-002).
- **2026-11-23 · D-108:**
  - **No clicking during gameplay;** clicking is allowed only in menus. Typed menu navigation with an always-active typewriter is an idea to explore (refines GAME-001).
  - **The flow multiplier stays "Arcane Rush"** (refines D-107's rename).
- **2026-11-23 · D-109:** the six spatial spawn behaviours and Suspended Scattered Spawning are recovered and recorded. They belong to Arcane Trials per D-107 (completes GAME-006's recovery; numbers stay Experimental).
- **2026-11-23 · D-113:** **battlefield pressure is the primary difficulty** ("controlled chaos, mastered through typing and magic"). Difficulty comes first from simultaneous scrolls, then from descent speed and response time, then from spawn timing and overlap, and only then from word length, which matters more later. Early play mostly uses short and medium words. Density must stay readable and fair, with no unavoidable simultaneous impacts. Refines §3 "Spawning as difficulty", GAME-002 (the Opening Trial's escalation) and the Difficulty Director (D-097, D-101, D-102).
- **2026-11-23 · D-114:** **distinct mode objectives (Option C).**
  - **Academy — master the chaos:** finite, fair, learnable, and conquered through skill, prioritization and spells.
  - **Arcane Trials — survive the chaos:** compact ~8–12 min initial target (experimental), continuous encounters without mandatory three-phase segmentation, with advanced spawn behaviours, winnable with the full spell bank.
  - **Endless — defy the inevitable:** no victory; its rising workload eventually overwhelms everyone, while each scroll stays readable and fair, with no uncapped speed.
  - No new systems only to differentiate modes. Numbers are experimental. Refines SCOPE-001 and SCOPE-002.
- **2026-11-23 · D-115:** Owner-approved canonical eight-spell identities and provisional Academy order: **SLOW → BARRIER → WIND → FIRE → ICE → SHOCK → ALTER → HARVEST**. SLOW slows descent; BARRIER blocks Ward breaches only for a limited duration; WIND physically repels scrolls (no healing or All-In); FIRE destroys for **zero points**; ICE freezes scrolls and spawns while typing continues; SHOCK uses seeded spatial chain capture for ordinary Combo-influenced points without building Rush/Combo; ALTER shortens only existing difficult words while retaining original base points; HARVEST captures the field using existing Combo and Rush, consumes Rush, and creates no new Combo/Rush. Existing contradictory prototype effects are **superseded**; unrelated approved mechanics remain. Apprenticeship Normal exams are challenging with currently unlocked spells, unlock the next apprenticeship plus optional stage-themed Hardcore, and remain fixed-difficulty on replay; Hardcore is tuned primarily for returning players with more spells but never gates progress. Shared bank remains baseline; per-spell caps, rarity and exact difficulty are experimental. Full detail, verification and migration requirements: D-115.
- **2026-11-23 · D-116:** **Continuous controlled chaos is a mandatory playable acceptance criterion, not a slogan.** Academy Normal must use a working, deterministic, bounded skill-responsive Difficulty Director so typists of different abilities face sustained meaningful decisions rather than long waits for scrolls. Evaluate rolling performance and battlefield urgency, regulate concurrent workload and spawn timing without erasing mastery, and preserve earned recovery and screen-clear Rush fairness. Hardcore retains a fixed, reproducible profile that rewards returning with more spells; Endless escalates toward eventual defeat; a representative Arcane Trials prototype, if built within Yellow scope, uses the same controlled-chaos loop with advanced tactical pressure. Test across skill levels and verify in the browser. Full specification and supersession: D-116.
- **2026-11-23 · D-117:** PR #18's spell-identity note, renumbered from D-113 (collision); superseded by D-115 where they differ.
- **2026-11-23 · D-118:** how the preview implements D-115 and D-116 (all values Experimental).

- **2026-11-23 · D-119:** **Typing mastery is paramount** (refines GAME-001, GAME-005, GAME-006 and SCOPE-002). TypeL should be a fun way to improve accuracy, speed, consistency, reading and target selection. Spells are tactical pressure-management tools; encounter variety creates different typing challenges; scoring should principally reward earned typing execution, not automated bypasses. Arcane Trials may spotlight a spell or return focus to raw typing through controlled, readable variability. Test this principle before changing formulas or mechanics; no new tuning numbers or code changes are implied.
- **2026-11-23 · D-120 (renumbered from PR #22's D-119):** **Arcane Trials run-length and structure refinement.** The prior 15–20 minute default and mandatory three-phase encounter template are superseded as current design targets. Prototype compact ~8–12 minute runs (experimental target, not a guaranteed duration), with continuous action and dynamic pressure/release rather than fixed phases, breaks or artificial waiting. Handcrafted trial identity and controlled randomness remain; future longer or multi-phase variants are not ruled out. See D-120 for acceptance criteria.
- **2026-11-23 · D-121:** Crosswind Trial prototype: fixed seeded authored difficulty is the Arcane Trials baseline (adaptation Experimental); 90 WPM is an initial calibration reference, not a requirement; challenge tiers deferred; keep the 560-scroll quota for now. Playtest checks: spell economy without the starting bank, staggered readability, and whether the ending feels like survival.
- **2026-11-23 · D-124:** first implementation of D-123 (Experimental values). Early vocabulary is predominantly 2–3 letters with occasional 4s; longer words arrive gradually; short rhythm words are kept late. Spawn timing is coupled to word length. On-field duplicate and prefix words are excluded. The Crosswind calibration is unchanged.
- **2026-12-04 · D-127:** **One Academy campaign; a universal Casual Arcade curve.**
  - **Academy:** the Hardcore variant is removed from the player-facing Academy. The single campaign runs at about the former Hardcore spawn rate and descent speed, with Normal's word-length distribution, standard scoring, spells, progression and bounded adaptation.
  - **Casual Arcade:** replaces adaptation with one universal curve (Typing Maniac reference). Cumulative score thresholds advance levels, pressure rises progressively, and length weighting moves linearly toward longer words while short words stay meaningful. The level and next threshold are displayed.
  - **Unchanged:** Arcane Trials, Ranked Arcade and Practice.
  - **Supersedes:** D-115's optional Hardcore and D-116's Academy Hardcore profile.
  - Tuning is Experimental. Implementation: D-128.
- **2026-12-05 · D-129:** **Academy rebalance.**
  - **Aim:** immediate enjoyment, frequent spellcasting, progressive mastery.
  - **Pressure:** the word-length progression and distribution are preserved; difficulty rises only through spawn frequency, descent speed and pressure patterns. Peaks are more pronounced and recoveries meaningful.
  - **Spells:** many more spell-scroll opportunities, including before major peaks. Each learned spell has an independent 8-charge maximum in the Academy, replacing the shared capacity there.
  - **Encounters:** shorter and more intense.
  - **Adaptation:** bounded, and it never neutralizes spells.
  - **Unchanged:** the spell-free Opening Trial, organic discovery, spell effects, scoring and progression. Arcade, Arcane Trials and Practice are unchanged.
  - Tuning is Experimental. Implementation: D-130.
- **2026-12-07 · D-133:** **Difficulty rhythm, the spell loop and Arcade — The Hundred Levels.** Philosophy: *Easy to type. Hard to keep up. Magic to survive. Satisfying to master.*
  - **Spell loop (all spell-enabled play):** **Pressure → Casting → Depletion → Seeking spell scrolls → Replenishment → Pressure.** The Academy's overall difficulty is right, but its lulls were too long; Endless's frequent casting, depleted reserves and scroll-seeking is the model.
  - **Academy:** meaningful pressure peaks come more often without much higher maximum intensity; recovery is short and earned through typing and spells, not prolonged artificial rests; spell scrolls arrive steadily rather than in large pre-surge bursts; frequent casting is encouraged (initial target about one cast every 10–15 s of engaged play) but never mandatory; no guaranteed emergency drops or artificial depletion; the 8-charge bank stays while stockpiling is measured. Vocabulary progression, encounter lengths, overall difficulty and the spell-free Opening Trial are preserved.
  - **Casual Arcade — The Hundred Levels:** replaces D-127's Casual curve. Exactly 100 levels on one linear baseline, advanced by cumulative score (initial steps 5,000 points, +250 per level; several levels may be crossed at once). The current level, next requirement and progress are shown. All eight spells from level 1, independent of Academy progress, charges only from scroll captures, with the scroll mix shifting linearly from foundational to advanced spells (every spell nonzero). Spawn rate and descent vary organically within each level (bounded, seeded). The battlefield is continuous: no Ward restoration, clearing, spell refill, Combo or Rush reset between levels. No adaptation. Level 100 should be practically impossible even for an exceptional typist; clearing it is an exceptional victory, and losing the Ward ends the run. D-123's accessible words continue: short words dominate early and stay meaningful at level 100.
  - **Unchanged:** spell identities and casting, scoring/Combo/Rush formulas, Academy progression and bounded adaptation, typing-only play, audiovisuals, Ranked Arcade, Arcane Trials, Practice, developer controls and seeded determinism. Affected records and saved runs are versioned.
  - All numbers are Experimental. Implementation: D-134 (Academy) and D-135 (Arcade). Supersedes D-127's Casual Arcade curve and refines D-129/D-131.
- **2026-12-07 · D-137:** **Core gameplay refinement.** *Easy to type. Hard to keep up. Magic to survive. Satisfying to master.* Three linked priorities:
  - **Early Academy:** spells must matter from the first apprenticeships. Use more frequent and intense battlefield pressure (spawn, descent, scrolls together, overlapping urgency), with the early word lengths preserved. Players can be overwhelmed and regain control with the spell being taught, and bounded adaptation never removes the need for magic. No forced casts or scripted failures. The Opening Trial stays spell-free.
  - **Arcade:** The Hundred Levels engages from its opening minutes through stronger in-level fluctuations and a recalibrated start and end. It keeps exactly 100 levels, a universal linear non-adaptive curve, all eight spells from level 1, short words at every level, and Level 100 practically impossible. The thresholds are kept unless testing shows a material pacing problem.
  - **Spell economy:** the loop Pressure → Casting → Depletion → Seeking → Replenishment → Pressure is fundamental. Supply and pressure are calibrated jointly, capacity stays 8 per spell, and there is no manipulation. The cadence reference is about one cast every 10–15 s.
  - All numbers are Experimental. Implementation: D-138.
- **2026-12-07 · D-139:**
  - **The Grandmaster's remarks:** his dialogue never appears on the game field; it appears by the TYPEL nameplate, top right.
  - **Casual Arcade:** the same difficulty scaling, condensed into **50 levels** (supersedes D-133's 100). Play pauses at each level's end for a level-complete box with the level's statistics, then a short get-ready moment before the next level.
  - **Starting banks:** no run in any mode starts with spell charges; charges come only from claimed spell scrolls.
  - Implementation: D-140.
- **2026-12-08 · D-142:** **The cast words are SLOW, BLOCK, WIND, FIRE, ICE, SHOCK, ALTER, HARVEST** (refines GAME-001). Barrier is cast by typing BLOCK. The word bank keeps no word that equals, starts with or begins a cast word. Implementation: D-143.
- **2026-12-08 · D-147:** **Spell scrolls are 10 % more common** (Academy and Casual Arcade), and **every Academy stage brings a spell scroll within its first 7 scrolls**: Learn, Master and the Boss Examination of each apprenticeship. This owner-requested guarantee overrides D-137's guidance against guaranteed drops for this rule only. Implementation: D-148.
- **2026-12-08 · D-151:** **Combo is judged on Enter:** only a wrong submission (or a missed scroll) breaks it; a slip fixed before Enter keeps it and the word adds +1. **Arcane Rush breaks at once** on a letter that matches no scroll, on any Backspace, and when its window runs out. Implementation: D-152.
- **2026-12-08 · D-153:** **Spell scrolls are 10 % more common again** (Academy and Casual Arcade; ×1.21 the values before D-147). Implementation: D-154.
- **2026-12-08 · D-156:** **Armored and Double-Point scrolls** (first standard-scroll varieties, toward the Arcane Trial ladders). Armored: two correct submissions, 75 % of the base value each; Double-Point: one, 200 %. Multipliers apply per submission; spells keep their natural interactions. Sandbox only until playtesting decides their distribution. Fire/Shock/Harvest versus armor is open (Q-47). Implementation: D-157.
- **2026-12-08 · D-159:** **Armored and Double-Point scrolls in every mode**, each at 80 % of that mode's spell-scroll rate (Academy, Endless, Casual and Ranked Arcade, Sandbox starting values; not the Opening or Arcane Trials). Supersedes D-156's Sandbox-only availability. Implementation: D-160.
- **2026-12-09 · D-161:** **Armored and Double-Point scrolls much rarer:** Armored at 16 % and Double-Point at 8 % of the spell-scroll rate (20 % and 10 % of D-159's 80 %). Implementation: D-162.
- **2026-12-09 · D-163:** **The Academy redesign.** Eight concentrated apprenticeships of three phases, about 3–4 minutes each: Learn, Master, and an Examination in opening, escalation and climax. Paused transitions bring a rune, the Master's acknowledgment and a countdown. Drops lean to the featured spell (100 / 85 / 65 %), and each discipline has its own encounter. There are phase retries; records come only from uninterrupted runs. The Grandmaster's Examination has three acts and a graduation celebration. No Armored or Double-Point scrolls in the Academy (supersedes D-159/D-161 there). Numbers and creative details are Experimental. Implementation: D-164.

