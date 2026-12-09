/**
 * TypeL prototype app (D-085): menus and mode flow. Production `main` is not
 * affected; this is the dev preview's entry point.
 */
import { SCROLL_VARIETY_ORDER, type ScrollVarietyId } from '../gameplay/ScrollVariety';
import type Phaser from 'phaser';
import type { GameResult } from '../core/GameEvents';
import type { GameStats } from '../gameplay/ScoringSystem';
import { SPELLS } from '../spells/SpellRegistry';
import type { SpellCharges, SpellId } from '../gameplay/SpellManager';
import { RUNES, RUNE_BY_ID } from '../gameplay/runes/RuneCatalogue';
import {
  ACADEMY_RULES, apprenticeshipEndless, OPENING, openingRun, SPELL_ORDER, TRIALS,
  type Mode, type StartPhase, type Trial,
} from './apprenticeship';
import { arcaneTrialConfig, CROSSWIND, type TrialAdaptation } from './arcaneTrials';
import { ACADEMY_REDESIGN, ACADEMY_TUNING_LIMITS, academyPhases, academyRun, academyText, cleanTuning, DISCIPLINE_TEXT, type AcademyPhase, type AcademyTuningOverride } from './academy';
import { disciplineIdentity } from './disciplines';
import { lockReason, openingUnlocked, repertoire, startingBank, trialUnlocked } from './progression';
import { levelCompleteTitle, type ArcadeLevelSummary } from './arcadeLevelBreak';
import { CAST_WORDS, castLabel, SPELL_CAP_CANDIDATES } from '../gameplay/SpellManager';
import { arcadeCurve } from '../difficulty/ArcadeCurve';
import { clearRun, loadRun, RUN_RULESET, runRecordKey, saveRun, type SavedRun } from './runSave';
import { sound, type AudioSettings } from './audio';
import { prefs } from './prefs';
import { TypeLPlayScene, type PlaySetup } from './render/PlayScene';
import { SPELL_GLYPH, SPELL_HUE } from './render/paint';
import { TypeLMenuScene } from './render/study';
import { medalDataUrl } from './render/medal';
import { voice } from './voice';
import { RUNE_CALLOUTS, SPECIAL } from './voiceLines';
import { TIER_NAMES, tierOf, TRIUMPHS } from './triumphs';
import { trialText, typingStats } from './typingTrial';
import {
  cleanSandboxSettings, cleanVarieties, countWords, defaultSandboxSettings, SANDBOX_LIMITS, sandboxPracticeConfig, sandboxStartingBank, unlimitedSpells, WpmTracker,
  type LengthProfile, type SandboxSettings,
} from './practice';

type Child = Node | string | null | undefined | false;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, unknown> | null = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
    else if (k === 'class') e.className = String(v);
    else if (k === 'style') e.setAttribute('style', String(v));
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}
const btn = (label: string, onClick: () => void, cls = '') => el('button', { class: `t-btn ${cls}`, onClick: () => (sound.click(), onClick()) }, label);

/** D-102: one continuous apprenticeship run (Learn → Master → Boss → optional Endless). */
interface Run {
  mode: Mode;
  trial: number;
  start: StartPhase;
  seed: number;
  /** D-115: the spells this run offers (fixed at the start, so a resume replays identically). */
  spells: SpellId[];
  /** D-115 experiment: per-spell caps on for this run. */
  caps: boolean;
  endless: boolean;
  /** Resumed after the Ward fell: Flawless Perfection is no longer possible. */
  fell: boolean;
  /** D-164: resumed or retried from a checkpoint (the completion is checkpoint-assisted, not a record). */
  assisted: boolean;
  /** D-164: the playtesting overrides this run started with. */
  tuning?: AcademyTuningOverride;
}

const recordKey = runRecordKey;
/**
 * D-135: Casual Arcade records for The Hundred Levels. Earlier tables (the adaptive-era
 * 'arcade:casual' and D-128's 'arcade:casual:curve-1') are kept, never compared.
 */
const CASUAL_RECORD = 'arcade:casual:fifty-6'; // D-162: rarer Armored and Double-Point scrolls (fifty-1…-5, hundred-1/-2/-3 kept, never compared)
/** D-160: Ranked Arcade gained Armored and Double-Point scrolls (prototype-2); D-162 made them rarer (prototype-3). */
const RANKED_RECORD = 'arcade:ranked:prototype-3';
/** D-128: Opening Trial best under the unified Academy pace (older 'normal'/'hardcore' bests are kept, not compared). */
const OPENING_RECORD = 'academy';


export class TypeLApp {
  private run: Run | null = null;
  /**
   * D-127/D-128: one Academy campaign. Progress and records stay keyed 'normal'
   * (the campaign's progression line); the pace comes from ACADEMY_RULES.
   */
  private readonly mode: Mode = 'normal';
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor(private readonly game: Phaser.Game, private readonly root: HTMLElement) {}

  // ───────────────────────── plumbing ─────────────────────────

  private show(panel: HTMLElement, opts: { overlay?: boolean; onKey?: (e: KeyboardEvent) => void } = {}): void {
    this.root.replaceChildren(panel);
    this.root.className = opts.overlay ? 'is-overlay' : 'is-menu';
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    this.keyHandler = opts.onKey ?? null;
    if (this.keyHandler) window.addEventListener('keydown', this.keyHandler);
    (panel.querySelector('.t-btn.primary') as HTMLElement | null)?.focus();
  }

  private clearUi(): void {
    this.root.replaceChildren();
    this.root.className = '';
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler);
    this.keyHandler = null;
  }

  private backdrop(): void {
    this.game.scene.stop(TypeLPlayScene.KEY);
    if (!this.game.scene.isActive(TypeLMenuScene.KEY)) this.game.scene.start(TypeLMenuScene.KEY);
    sound.setMood('menu');
  }

  private get play(): TypeLPlayScene {
    return this.game.scene.getScene(TypeLPlayScene.KEY) as TypeLPlayScene;
  }

  private startPlay(setup: PlaySetup): void {
    this.clearUi();
    this.game.scene.stop(TypeLMenuScene.KEY);
    this.game.scene.start(TypeLPlayScene.KEY, setup);
  }

  private panel(title: string, ...kids: Child[]): HTMLElement {
    return el('section', { class: 't-panel' }, el('h2', { class: 't-title' }, title), ...kids);
  }

  // ───────────────────────── title ─────────────────────────

  showTitle(): void {
    this.run = null;
    this.backdrop();
    const menu = el(
      'section', { class: 't-titlecard' },
      el('h1', { class: 't-logo' }, el('span', { class: 't-initial' }, 'T'), 'YPEL'),
      el('p', { class: 't-phonetic' }, '/ˈtaɪ.pəl/  ·  “tie-pull”'),
      el('p', { class: 't-tagline' }, 'Type. Cast. Survive.'),
      el('nav', { class: 't-menu' },
        btn('Play', () => this.showPlay(), 'primary'),
        btn('Arcade', () => this.showArcade()),
        btn('Practice', () => this.showPractice()),
        btn('Codex', () => this.showCodex('rules')),
        btn('Options & Dev Tools', () => this.showOptions()),
      ),
      el('p', { class: 't-foot' }, 'Development preview · Arcade and Arcane Trials are experimental · art and audio are placeholders · some sound effects: elevenlabs.io'),
    );
    this.show(menu);
  }

  /** D-125: Play houses the Academy and the Arcane Trials. */
  private showPlay(): void {
    this.run = null;
    this.backdrop();
    this.show(this.panel('Play',
      el('p', null, 'The Academy teaches every spell through its examinations. The Arcane Trials test what you have mastered.'),
      el('div', { class: 't-menu' },
        btn('Academy', () => this.showApprenticeship(), 'primary'),
        btn('Arcane Trials · experimental', () => this.showArcaneTrial()),
      ),
      el('div', { class: 't-row' }, btn('Back', () => this.showTitle())),
    ), { onKey: (e) => e.key === 'Escape' && this.showTitle() });
  }

  /** Arcade: Casual follows one universal level curve (D-127/D-128); Ranked is the unchanged graduate-only prototype. */
  private showArcade(): void {
    this.run = null;
    this.backdrop();
    const graduated = prefs.data.completed.normal.includes(9) || prefs.data.unlockAll;
    this.show(this.panel('Arcade',
      el('p', null, 'TypeL without examinations: endless scrolls, spells, Combo and Arcane Rush. Survive and beat your score.'),
      el('div', { class: 't-menu' },
        btn('Casual · The Fifty Levels', () => this.startArcade(false), 'primary'),
        graduated ? btn('Ranked · fixed prototype', () => this.startArcade(true)) : el('p', { class: 't-small' }, 'Ranked unlocks after Academy graduation.'),
      ),
      el('p', { class: 't-small' }, 'Casual: fifty levels, the same climb for everyone. All eight spells can fall from the first level; your score raises the level, and each level brings scrolls faster and longer words more often (short ones never disappear). After each level the game pauses to show how you did, then gives you a moment to get ready. Clear the fiftieth level to win.'),
      el('p', { class: 't-small' }, 'Ranked currently uses one fixed prototype profile; curated presets and verified online rankings are not yet implemented.'),
      el('p', { class: 't-small' }, `Casual best: ${(prefs.data.bestEndless[CASUAL_RECORD] ?? 0).toLocaleString()}${prefs.data.bestEndlessLevel?.[CASUAL_RECORD] ? ` (level ${prefs.data.bestEndlessLevel[CASUAL_RECORD]})` : ''} · Ranked prototype best: ${(prefs.data.bestEndless[RANKED_RECORD] ?? 0).toLocaleString()}`),
      el('div', { class: 't-row' }, btn('Back', () => this.showTitle())),
    ), { onKey: (e) => e.key === 'Escape' && this.showTitle() });
  }

  private startArcade(ranked: boolean): void {
    const graduated = prefs.data.completed.normal.includes(9) || prefs.data.unlockAll;
    if (ranked && !graduated) return this.showArcade();
    // D-135: Casual offers all eight spells from Level 1, whatever the Academy progress; charges come only from scrolls.
    const spells = [...SPELL_ORDER];
    // Ranked (unchanged): the existing endless Director prototype. Casual (D-135):
    // The Fifty Levels (D-140; was The Hundred Levels) on the classic pace, standard charge economy.
    const curve = ranked ? undefined : arcadeCurve(spells);
    const config = curve ? curve.config(1) : apprenticeshipEndless('hardcore', 9, spells);
    const key = ranked ? RANKED_RECORD : CASUAL_RECORD;
    this.startPlay({
      config,
      arcade: curve,
      seed: Math.floor(Math.random() * 2 ** 31),
      hardcore: false,
      initialSpells: {},
      spells,
      title: 'Arcade',
      subtitle: ranked ? 'Ranked · fixed prototype · local record only' : `The Fifty Levels · Level 1 · next level at ${curve!.threshold(2).toLocaleString()}`,
      trialName: 'Arcade',
      onPause: () => this.pauseMenu(() => this.startArcade(ranked), () => this.showArcade()),
      // D-140: Casual pauses at every level's end for a level-complete box.
      ...(curve ? { onLevelComplete: (summary: ArcadeLevelSummary, cont: () => void) => this.levelCompleteBox(summary, cont) } : {}),
      onEnd: (result, stats) => {
        const best = prefs.data.bestEndless[key] ?? 0;
        const max = curve?.maxLevel ?? null;
        const level = curve ? Math.min(curve.levelFor(stats.score), max ?? Infinity) : null;
        const cleared = !!curve && result === 'won';
        if (stats.score > best) {
          prefs.data.bestEndless[key] = stats.score;
          if (level !== null) (prefs.data.bestEndlessLevel ??= {})[key] = level;
        }
        this.record(stats, 0);
        prefs.save();
        this.show(this.panel(cleared ? 'Arcade · all fifty levels cleared' : 'Arcade · the Ward has fallen',
          el('div', { class: 't-bigscore' }, stats.score.toLocaleString()),
          stats.score > best ? el('p', { class: 't-small' }, 'New personal best') : null,
          cleared ? el('p', null, 'An exceptional victory: you held the Ward through the fiftieth level.')
            : level !== null ? el('p', null, `Reached level ${level}${max !== null ? ` of ${max}` : ''}`) : null,
          el('div', { class: 't-stats' },
            stat('Scrolls', String(stats.completed)),
            stat('Accuracy', `${Math.round(stats.accuracy * 100)}%`),
            stat('WPM', String(Math.round(stats.wpm))),
            stat('Best Combo', String(stats.maxCombo))),
          el('p', { class: 't-small' }, 'Prototype records are local only, not ranked community results.'),
          el('div', { class: 't-row' }, btn('Again', () => this.startArcade(ranked), 'primary'), btn('Arcade', () => this.showArcade()), btn('Title', () => this.showTitle())),
        ), { overlay: true });
      },
    });
  }

  /**
   * D-140: the level-complete box. Play is paused behind it; Continue (click, or
   * Enter) closes it, and the scene shows a short get-ready moment before the next level.
   */
  private levelCompleteBox(s: ArcadeLevelSummary, cont: () => void): void {
    let done = false;
    // A fast typist's next Enter should not skip the box by accident: Enter works after a short beat.
    const openedAt = performance.now();
    const go = () => {
      if (done) return;
      done = true;
      this.clearUi();
      cont();
    };
    const mins = Math.floor(s.seconds / 60);
    const secs = Math.round(s.seconds % 60);
    const next = s.maxLevel !== null ? `Level ${s.nextLevel} of ${s.maxLevel}` : `Level ${s.nextLevel}`;
    this.show(this.panel(levelCompleteTitle(s),
      el('div', { class: 't-bigscore' }, `+${s.points.toLocaleString()}`),
      el('p', { class: 't-small' }, `Total score ${s.totalScore.toLocaleString()}`),
      el('div', { class: 't-stats' },
        stat('Time', mins > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${secs} s`),
        stat('Captured', String(s.captured)),
        stat('Breaches', String(s.breaches)),
        stat('Accuracy', `${Math.round(s.accuracy * 100)}%`),
        stat('WPM', String(Math.round(s.wpm))),
        stat('Best Combo', String(s.bestCombo)),
        stat('Peak Rush', `×${s.peakRush.toFixed(1)}`),
        stat('Spells cast', String(s.spellsCast)),
        stat('Scrolls claimed', String(s.scrollsClaimed))),
      el('p', null, `Next: ${next} · clear it at ${s.nextAt.toLocaleString()} points`),
      el('div', { class: 't-row' }, btn('Continue', go, 'primary')),
      el('p', { class: 't-small' }, 'Press Enter or Continue. You will have a moment to read the field before play resumes.'),
    ), { overlay: true, onKey: (e) => e.key === 'Enter' && performance.now() - openedAt > 700 && go() });
  }

  /** D-125: Practice is open from the start; nothing here affects progression or Arcade records. */
  private showPractice(): void {
    this.run = null;
    this.backdrop();
    this.show(this.panel('Practice',
      el('p', null, 'Write freely, train on passages, or experiment on the battlefield. Practice never affects your Academy progress or Arcade records.'),
      el('div', { class: 't-menu' },
        btn('Free Type', () => this.showFreeType(), 'primary'),
        btn('Read & Type', () => this.showTypingSetup()),
        btn('Sandbox', () => this.showSandbox()),
      ),
      el('div', { class: 't-row' }, btn('Back', () => this.showTitle())),
    ), { onKey: (e) => e.key === 'Escape' && this.showTitle() });
  }

  // ───────────────────────── Free Type (D-125) ─────────────────────────

  /** Kept for this game session only (never stored, never sent anywhere). */
  private freeText = '';
  private freeTracker = new WpmTracker();
  private freeStarted: number | null = null;
  private freeStatsHidden = false;

  private showFreeType(): void {
    this.run = null;
    this.backdrop();
    const area = el('textarea', { class: 't-parchment', spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Free Type parchment' }) as HTMLTextAreaElement;
    area.value = this.freeText;
    const cell = (label: string) => {
      const v = el('b', null, '—');
      return { node: el('div', { class: 't-stat' }, el('span', null, label), v), v };
    };
    const rolling = cell('WPM now'), average = cell('Average'), peak = cell('Peak'), lowest = cell('Lowest');
    const words = cell('Words'), chars = cell('Characters'), elapsed = cell('Elapsed'), active = cell('Active');
    const stats = el('div', { class: 't-stats t-freestats' }, rolling.node, average.node, peak.node, lowest.node, words.node, chars.node, elapsed.node, active.node);
    stats.style.display = this.freeStatsHidden ? 'none' : '';
    const note = el('p', { class: 't-small' }, '');
    const fmt = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`;
    const wpm = (x: number | null) => (x === null ? '—' : String(Math.round(x)));
    const paint = () => {
      const now = performance.now();
      const st = this.freeTracker.stats(now);
      rolling.v.textContent = st.paused && st.typedChars > 0 ? 'paused' : wpm(st.rolling);
      average.v.textContent = wpm(st.average);
      peak.v.textContent = wpm(st.peak);
      lowest.v.textContent = wpm(st.lowest);
      words.v.textContent = String(countWords(area.value));
      chars.v.textContent = String(area.value.length);
      elapsed.v.textContent = this.freeStarted === null ? '0:00' : fmt(now - this.freeStarted);
      active.v.textContent = fmt(st.activeMs);
    };
    let lastWasWordChar = false;
    area.addEventListener('beforeinput', (ev) => {
      const e = ev as InputEvent;
      // Only typed insertions count toward speed; pasted, dropped or autocompleted text does not.
      if (e.inputType === 'insertText' || e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') {
        const now = performance.now();
        this.freeStarted ??= now;
        const text = e.inputType === 'insertText' ? e.data ?? '' : '\n';
        this.freeTracker.key(now, Math.max(1, [...text].length));
        const ch = text.slice(-1);
        sound.key(/\s/.test(ch) ? 'k' : ch);
        const wordChar = /[\p{L}\p{N}]/u.test(ch);
        if (!wordChar && lastWasWordChar) {
          // restrained word-completion feedback: the word counter glows briefly
          words.node.classList.remove('t-pulse');
          void words.node.offsetWidth;
          words.node.classList.add('t-pulse');
        }
        lastWasWordChar = wordChar;
      } else if (e.inputType.startsWith('delete')) {
        sound.erase(1); // D-158: the same Backspace as in play
      }
    });
    area.addEventListener('input', () => ((this.freeText = area.value), paint()));
    const timer = window.setInterval(paint, 250);
    const leave = () => {
      window.clearInterval(timer);
      this.freeText = area.value;
      this.showPractice();
    };
    const toggle = btn(this.freeStatsHidden ? 'Show statistics' : 'Hide statistics', () => {
      this.freeStatsHidden = !this.freeStatsHidden;
      stats.style.display = this.freeStatsHidden ? 'none' : '';
      toggle.textContent = this.freeStatsHidden ? 'Show statistics' : 'Hide statistics';
      area.focus();
    }, 'small');
    this.show(el('section', { class: 't-panel t-freetype' },
      el('div', { class: 't-row spread' }, el('h2', { class: 't-title' }, 'Free Type'), el('span', { class: 't-small' }, 'Private: your text stays on this device for this session only.')),
      stats,
      area,
      note,
      el('div', { class: 't-row' },
        toggle,
        btn('Copy text', () => {
          void navigator.clipboard?.writeText(area.value).then(() => (note.textContent = 'Copied.'), () => (note.textContent = 'Copy is not available here: select the text and copy it yourself.'));
          area.focus();
        }, 'small'),
        btn('Reset statistics', () => {
          this.freeTracker.reset();
          this.freeStarted = null;
          note.textContent = 'Statistics reset; your text is unchanged.';
          paint();
          area.focus();
        }, 'small'),
        btn('Clear text', () => {
          area.value = '';
          this.freeText = '';
          note.textContent = 'Text cleared; statistics are unchanged.';
          paint();
          area.focus();
        }, 'small'),
        btn('Back', leave)),
      el('p', { class: 't-small' }, 'Speed: 5 characters = 1 word. Pauses longer than 5 seconds and pasted text do not count. WPM now uses the last 10 seconds of typing, and Peak and Lowest start after the first 10 seconds. No accuracy is shown, because there is no reference text.'),
    ), { onKey: (e) => e.key === 'Escape' && leave() });
    area.focus();
    area.setSelectionRange(area.value.length, area.value.length);
    paint();
  }

  // ───────────────────────── apprenticeship ─────────────────────────

  showApprenticeship(): void {
    this.backdrop();
    const done = new Set(prefs.data.completed[this.mode]);
    const saved = loadRun();
    const list = el('div', { class: 't-trials' });
    // D-112: the spell-free Opening Trial comes first and is suggested on a new save, but never gates anything.
    const opened = prefs.data.opening;
    const fresh = opened.runs === 0 && done.size === 0;
    const openingBest = opened.best[OPENING_RECORD];
    const openingOpen = openingUnlocked(prefs.data, this.mode);
    list.append(
      el('article', { class: `t-trial${opened.cleared[this.mode] ? ' done' : ''}`, style: '--hue:#d9a441' },
        el('div', { class: 't-trial-glyph' }, '✎'),
        el('div', { class: 't-trial-body' },
          el('h3', null, `${fresh ? 'Start here · ' : ''}${OPENING.title}`),
          el('p', null, `${OPENING.examiner} · no spells · type to claim the scrolls`),
          el('p', { class: 't-small' }, opened.cleared[this.mode] ? `Cleared ✓ · best ${openingBest?.toLocaleString() ?? '—'}` : openingBest ? `Best ${openingBest.toLocaleString()}` : 'Not yet attempted'),
        ),
        el('div', { class: 't-trial-go' }, openingOpen
          ? btn(opened.runs > 0 ? 'Replay' : 'Begin', () => this.beginOpening(), 'primary small')
          : el('span', { class: 't-small' }, '🔒 Locked')),
      ),
    );
    for (const t of TRIALS) {
      const tx = academyText(t.index);
      const grand = !t.spell;
      const pick = el('select', { class: 't-levelpick', 'aria-label': `Start ${tx.name} at phase` },
        el('option', { value: 'learn' }, grand ? 'From Act I' : 'From Learn'), el('option', { value: 'master' }, grand ? 'From Act II' : 'From Master'), el('option', { value: 'boss' }, grand ? 'Act III only' : 'Examination only'));
      const best = prefs.data.bestTrialScore[recordKey(this.mode, t.index)];
      const assisted = prefs.data.assistedTrials?.[recordKey(this.mode, t.index)] ?? 0;
      const open = trialUnlocked(prefs.data, this.mode, t.index);
      list.append(
        el('article', { class: `t-trial${done.has(t.index) ? ' done' : ''}${open ? '' : ' locked'}`, style: t.spell ? `--hue:${SPELL_HUE[t.spell]}` : '--hue:#d9a441' },
          el('div', { class: 't-trial-glyph' }, t.spell ? SPELL_GLYPH[t.spell] : '✶'),
          el('div', { class: 't-trial-body' },
            el('h3', null, `${tx.numeral} · ${tx.name}`),
            el('p', null, `${tx.discipline} · ${t.master}${t.spell ? ` · learn ${castLabel(t.spell)}` : ' · every spell'}`),
            el('p', { class: 't-small' }, !open ? `🔒 ${lockReason(this.mode, t.index)}` : done.has(t.index)
              ? `Completed ✓ · ${best ? `record ${best.toLocaleString()}` : 'no uninterrupted record yet'}${assisted ? ` · ${assisted} with checkpoints` : ''}`
              : best ? `Record ${best.toLocaleString()}` : 'Not yet completed'),
          ),
          el('div', { class: 't-trial-go' }, open ? btn(done.has(t.index) ? 'Replay' : 'Begin', () => this.beginTrial(t.index, pick.value as StartPhase), 'primary small') : null, open ? pick : null),
        ),
      );
    }
    const resume = saved
      ? el('div', { class: 't-row' },
          btn(`Resume ${academyText(saved.trial).name} · ${academyText(saved.trial).phaseTitle(saved.phase as AcademyPhase)} · ${saved.score.toLocaleString()}`, () => this.resumeRun(saved), 'primary small'),
          btn('Discard saved run', () => (clearRun(), this.showApprenticeship()), 'small'),
          el('span', { class: 't-small' }, 'Saved at its last checkpoint'))
      : null;
    this.show(this.panel('The Apprenticeship',
      resume,
      el('p', { class: 't-small' }, 'One campaign: type a spell’s name and press Enter to cast it. The sky is busy from the start; the pressure responds to how you play, within each examination’s limits, and the Ward is restored at every checkpoint. Replays keep their difficulty but give you every spell you have earned.'),
      list,
      el('p', { class: 't-small' }, `Academy: ${[...done].filter((i) => i <= TRIALS.length).length} of ${TRIALS.length} complete. Each apprenticeship is three short phases, about three to four minutes in all: Learn the spell, Master it, then pass its Examination. Each phase ends with a short pause, a rune and a word from your Master. Score, Combo, Arcane Rush and your spells carry all the way through. Your run is saved when each phase begins; if the Ward falls, you can retry that phase. Only uninterrupted runs from Learn set records. The phase picker is a testing tool. ` + (prefs.data.unlockAll ? 'Everything is unlocked (Options).' : 'To open everything for testing, see Options.')),
      el('div', { class: 't-row' }, btn('Back', () => this.showPlay())),
    ), { onKey: (e) => e.key === 'Escape' && this.showPlay() });
  }

  // ───────────────────────── D-112: the Opening Trial ─────────────────────────

  private beginOpening(): void {
    this.run = null;
    this.backdrop();
    this.show(this.panel(OPENING.title, this.mentor(OPENING.intro),
      el('p', null, 'Type each falling word and press Enter to claim its scroll before it reaches the Ward. Perfect words build Combo; quick perfect words build Arcane Rush. There are no spells here. The sky fills faster and faster: clear the trial if your hands can, but if the Ward falls you still move on.'),
      el('div', { class: 't-row' }, btn('Begin', () => this.launchOpening(), 'primary'), btn('Back', () => this.showApprenticeship()))),
    { onKey: (e) => e.key === 'Enter' && this.launchOpening() });
  }

  private launchOpening(): void {
    const mode = this.mode;
    const plan = openingRun(ACADEMY_RULES);
    this.clearUi();
    this.startPlay({
      config: plan.segments[0]!.config,
      run: plan,
      seed: Math.floor(Math.random() * 2 ** 31),
      hardcore: false,
      initialSpells: {},
      spells: [],
      title: OPENING.title,
      subtitle: 'No spells',
      trialName: OPENING.short,
      checkpointLines: (segment) => {
        const hint = OPENING.hints[segment];
        return hint ? [hint] : undefined;
      },
      onPause: () => this.pauseMenu(() => this.launchOpening(), () => this.showApprenticeship()),
      onEnd: (result, stats) => this.openingEnded(mode, result === 'won', stats),
    });
  }

  private openingEnded(mode: Mode, cleared: boolean, stats: GameStats): void {
    const o = prefs.data.opening;
    o.runs++;
    if (cleared) o.cleared[mode] = true;
    const isBest = stats.score > (o.best[OPENING_RECORD] ?? 0);
    if (isBest) o.best[OPENING_RECORD] = stats.score;
    this.record(stats, 0);
    if (cleared) sound.victory();
    const line = cleared ? OPENING.passed : OPENING.fell;
    this.show(this.panel(cleared ? 'Trial cleared' : 'The Ward has fallen',
      this.mentor([line]),
      el('div', { class: 't-bigscore' }, stats.score.toLocaleString()),
      isBest ? el('p', { class: 't-small' }, 'New best') : null,
      el('div', { class: 't-stats' }, stat('Scrolls', String(stats.completed)), stat('Accuracy', `${Math.round(stats.accuracy * 100)}%`), stat('WPM', String(Math.round(stats.wpm))), stat('Best Combo', String(stats.maxCombo)), stat('Peak Rush', `×${(stats.peakArcaneVolleyMultiplier ?? 1).toFixed(1)}`)),
      el('div', { class: 't-row' },
        btn(`Continue: ${academyText(1).name}`, () => this.beginTrial(1, 'learn'), 'primary'),
        btn('Try again', () => this.launchOpening()),
        btn('Leave', () => this.showApprenticeship())),
    ), { overlay: true, onKey: (e) => e.key === 'Enter' && this.beginTrial(1, 'learn') });
  }

  private beginTrial(index: number, start: StartPhase = 'learn'): void {
    const trial = TRIALS[index - 1]!;
    if (!trialUnlocked(prefs.data, this.mode, index)) return this.showApprenticeship();
    clearRun();
    const seed = Math.floor(Math.random() * 2 ** 31);
    this.run = { mode: this.mode, trial: index, start, seed, spells: repertoire(prefs.data, index), caps: prefs.data.spellCaps, endless: false, fell: false, assisted: false, tuning: prefs.data.academyTuning };
    if (start === 'learn') {
      this.backdrop();
      const tx = academyText(index);
      const persona = trial.spell ? DISCIPLINE_TEXT[trial.spell].personality : null;
      this.show(this.panel(`${tx.numeral} · ${tx.name}`, el('p', { class: 't-small' }, `${tx.discipline} · ${trial.master}${persona ? `: ${persona.charAt(0).toLowerCase()}${persona.slice(1)}` : ''}`),
        this.mentor(trial.intro),
        el('p', { class: 't-small' }, trial.spell ? 'Three short phases: Learn, Master, then the Examination (opening, escalation, climax).' : 'Three acts: The Foundations, The Elements, The Grand Finale. Every spell you know is yours to use.'),
        this.spellCard(trial.spell),
        el('div', { class: 't-row' }, btn('Begin', () => this.launchRun(), 'primary'), btn('Back', () => this.showApprenticeship()))),
      { onKey: (e) => e.key === 'Enter' && this.launchRun() });
    } else this.launchRun();
  }

  private resumeRun(saved: SavedRun, fell = saved.fell): void {
    this.run = { mode: saved.mode, trial: saved.trial, start: saved.start, seed: saved.seed, spells: saved.spells ?? repertoire(prefs.data, saved.trial), caps: saved.caps ?? false, endless: false, fell, assisted: true, tuning: saved.tuning };
    this.launchRun(saved);
  }

  private mentor(lines: readonly { who: string; text: string }[]): HTMLElement {
    return el('div', { class: 't-letter' }, ...lines.map((l) => el('p', null, el('strong', null, l.who), el('br'), l.text)),
      el('p', { class: 't-small' }, 'Placeholder mentor text: names, voices and dialogue are not final.'));
  }

  private spellCard(spell: SpellId | null): HTMLElement | null {
    if (!spell) return null;
    const s = SPELLS[spell];
    return el('div', { class: 't-spellcard', style: `--hue:${SPELL_HUE[spell]}` },
      el('span', { class: 't-spellglyph' }, SPELL_GLYPH[spell]),
      el('div', null, el('h3', null, `${s.book.toUpperCase()} · type “${CAST_WORDS[spell]}”`), el('p', null, s.description)));
  }

  /** One engine for the whole apprenticeship. Checkpoints happen inside the game; only the end of the run leaves it. */
  private launchRun(resume?: SavedRun): void {
    const run = this.run!;
    const trial = TRIALS[run.trial - 1]!;
    // D-164: the redesigned Academy (Learn, Master, an Examination in three movements; the Grandmaster in three acts).
    const plan = academyRun(run.trial, run.start, { spells: run.spells, tuning: run.tuning });
    const text = academyText(run.trial);
    const short = text.name;
    const phases = academyPhases(run.trial);
    const startPhase = resume ? resume.phase : plan.segments[0]!.phase;
    let savedPhase = startPhase;
    this.clearUi();
    this.startPlay({
      config: plan.segments[0]!.config,
      run: plan,
      seed: run.seed,
      resume: resume ? { commands: resume.commands, tick: resume.tick } : undefined,
      hardcore: false,
      initialSpells: startingBank(trial, run.spells),
      spells: run.spells,
      spellCaps: run.caps ? SPELL_CAP_CANDIDATES : null,
      title: `${text.numeral} · ${text.name}`,
      subtitle: resume ? `Resuming · ${text.phaseTitle(resume.phase as AcademyPhase)}` : text.phaseTitle(startPhase as AcademyPhase),
      trialName: short,
      theme: trial.spell ?? 'grand',
      bossName: text.phaseTitle('boss'),
      lines: run.start === 'learn' && !resume ? trial.intro.slice(-1) : undefined,
      boss: run.start === 'boss',
      academy: {
        phases,
        completedBefore: Math.max(0, phases.indexOf(startPhase as AcademyPhase)),
        phaseTitle: text.phaseTitle,
        ack: text.ack,
        movementTitle: text.movementTitle,
        movementLine: text.movementLine,
        hue: disciplineIdentity(trial.spell).hue,
        transition: { ...ACADEMY_REDESIGN.transition },
      },
      // D-164: a run is saved when a phase begins (phase-entry state); retries replay to exactly that moment.
      onCheckpoint: (cp) => {
        if (cp.phase === savedPhase) return;
        savedPhase = cp.phase;
        saveRun({
          ruleset: RUN_RULESET, mode: run.mode, trial: run.trial, start: run.start, seed: run.seed, spells: run.spells, caps: run.caps, tuning: run.tuning,
          tick: cp.tick, commands: cp.commands, phase: cp.phase, score: cp.score, savedAt: Date.now(), fell: run.fell,
        });
      },
      onPause: () => this.pauseMenu(() => this.beginTrial(run.trial, run.start)),
      onEnd: (result, stats, carry) => this.runEnded(result, stats, carry.checkpoints),
    });
  }

  private record(stats: GameStats, levels: number): void {
    const l = prefs.data.lifetime;
    l.words += stats.completed;
    l.perfect += stats.maxCombo > 0 ? Math.round(stats.completed * stats.accuracy) : 0;
    l.peakVolley = Math.max(l.peakVolley, stats.peakArcaneVolleyMultiplier ?? 1);
    l.wagers += stats.allInWagers ?? 0;
    l.levels += levels;
    prefs.save();
  }

  private runEnded(result: GameResult, stats: GameStats, checkpoints: number): void {
    const run = this.run!;
    const trial = TRIALS[run.trial - 1]!;
    // Lifetime "levels" counts checkpoints reached in this run (each was a level before D-102).
    this.record(stats, run.endless ? 0 : checkpoints + (result === 'won' ? 1 : 0));
    if (run.endless) return this.endlessOver(stats);
    if (result !== 'won') return this.runLost(stats);
    clearRun();
    this.trialWon(trial, stats);
  }

  private runLost(stats: GameStats): void {
    const run = this.run!;
    const trial = TRIALS[run.trial - 1]!;
    const saved = loadRun();
    const phase = saved ? academyText(saved.trial).phaseTitle(saved.phase as AcademyPhase) : null;
    this.show(this.panel('The Ward has fallen',
      el('p', null, `${trial.master}: “Again. Every Master has fallen here.”`),
      el('div', { class: 't-bigscore' }, stats.score.toLocaleString()),
      el('div', { class: 't-stats' }, stat('Scrolls', String(stats.completed)), stat('Accuracy', `${Math.round(stats.accuracy * 100)}%`), stat('WPM', String(Math.round(stats.wpm))), stat('Best Combo', String(stats.maxCombo))),
      el('div', { class: 't-row' },
        saved && saved.trial === run.trial ? btn(`Retry this phase (${phase} · ${saved.score.toLocaleString()})`, () => this.resumeRun(saved, true), 'primary') : null,
        btn('Restart apprenticeship', () => this.beginTrial(run.trial, run.start), saved ? '' : 'primary'),
        btn('Leave', () => this.showApprenticeship())),
      el('p', { class: 't-small' }, 'Retrying restores the run exactly as it was when this phase began, with the score and charges it had then. A completion with a retry counts as complete, but only an uninterrupted run from Learn sets a record.'),
    ), { overlay: true });
  }

  private trialWon(trial: Trial, stats: GameStats): void {
    const run = this.run!;
    const key = recordKey(run.mode, run.trial);
    const list = prefs.data.completed[run.mode];
    if (!list.includes(run.trial)) list.push(run.trial);
    prefs.data.lifetime.bosses++;
    const best = prefs.data.bestTrialScore[key] ?? 0;
    // D-164: records come only from uninterrupted runs from Learn; checkpoint-assisted completions are kept apart.
    const uninterrupted = run.start === 'learn' && !run.assisted;
    const isBest = uninterrupted && stats.score > best;
    if (isBest) prefs.data.bestTrialScore[key] = stats.score;
    if (!uninterrupted) (prefs.data.assistedTrials ??= {})[key] = (prefs.data.assistedTrials[key] ?? 0) + 1;
    prefs.save();
    sound.victory();
    // Flawless Perfection: the whole apprenticeship from the start, never fallen, every checkpoint and the boss Flawless.
    const checkpoints = academyRun(run.trial, run.start, { spells: run.spells, tuning: run.tuning }).segments.length;
    const perfection = run.start === 'learn' && !run.fell && (stats.runeCounts?.['flawless'] ?? 0) >= checkpoints;
    const perfectRune = RUNE_BY_ID.get('flawless-perfection')!;
    const runes: Record<string, number> = { ...(stats.runeCounts ?? {}) };
    if (perfection) {
      prefs.noteRune(perfectRune.id);
      runes[perfectRune.id] = (runes[perfectRune.id] ?? 0) + 1;
      window.setTimeout(() => {
        sound.rune(3);
        voice.say([RUNE_CALLOUTS[perfectRune.id]!, SPECIAL.flawlessPerfection], 4, 2);
      }, 900);
    }
    const runeText = Object.entries(runes).map(([id, n]) => `${RUNE_BY_ID.get(id)?.name ?? id}${n > 1 ? ` ×${n}` : ''}`);
    const nextTrial = TRIALS[run.trial];
    const text = academyText(run.trial);
    // D-164: overall Academy progress, and the graduation celebration after the Grandmaster's Examination.
    const doneCount = prefs.data.completed[run.mode].filter((i) => i >= 1 && i <= TRIALS.length).length;
    const graduation = run.trial === TRIALS.length;
    if (graduation) {
      window.setTimeout(() => sound.rune(3), 500);
      window.setTimeout(() => sound.victory(), 1400);
      this.play.celebrate();
    }
    this.show(this.panel(graduation ? 'Graduation — you are a wizard' : `${text.numeral} · ${text.name} — complete`,
      this.mentor(trial.victory),
      el('p', { class: 't-academy-progress' }, graduation
        ? 'All eight disciplines and the Grandmaster’s Examination: the Academy is complete. Arcade and the Arcane Trials await.'
        : `${text.discipline} mastered · Academy ${doneCount} of ${TRIALS.length} complete`),
      !uninterrupted ? el('p', { class: 't-small' }, run.start !== 'learn' ? 'Started from a later phase: complete, but not a record.' : 'Completed with a checkpoint retry: complete, but only an uninterrupted run sets a record.') : null,
      perfection
        ? el('div', { class: 't-perfection' }, el('img', { class: 't-medal-big', src: medalDataUrl(perfectRune, 128), alt: '' }),
            el('div', null, el('h3', null, 'Flawless Perfection'), el('p', null, `The Grandmaster: “${SPECIAL.flawlessPerfection.text}”`)))
        : null,
      el('div', { class: 't-bigscore' }, stats.score.toLocaleString(), isBest ? el('span', { class: 't-best' }, ' new best') : null),
      el('div', { class: 't-stats' }, stat('Scrolls', String(stats.completed)), stat('Peak Rush', `×${(stats.peakArcaneVolleyMultiplier ?? 1).toFixed(1)}`), stat('Best Combo', String(stats.maxCombo)), stat('Accuracy', `${Math.round(stats.accuracy * 100)}%`)),
      runeText.length ? el('p', { class: 't-runes' }, `Runes this apprenticeship: ${runeText.join(' · ')}`) : null,
      el('div', { class: 't-row' },
        btn('Enter Endless', () => this.enterEndless(), 'primary'),
        nextTrial && trialUnlocked(prefs.data, run.mode, nextTrial.index) ? btn(`Next: ${academyText(nextTrial.index).name}`, () => this.beginTrial(nextTrial.index)) : null,
        btn('Apprenticeship', () => this.showApprenticeship())),
      el('p', { class: 't-small' }, 'Endless continues this exact field, score and Combo, and it never stops getting harder.'),
    ), { overlay: true });
  }

  private enterEndless(): void {
    const run = this.run!;
    run.endless = true;
    this.clearUi();
    this.play.continueEndless(apprenticeshipEndless(ACADEMY_RULES, run.trial, run.spells), `Endless · ${academyText(run.trial).name}`);
  }

  private endlessOver(stats: GameStats): void {
    const run = this.run!;
    const key = recordKey(run.mode, run.trial);
    const best = prefs.data.bestEndless[key] ?? 0;
    const total = stats.score;
    if (total > best) prefs.data.bestEndless[key] = total;
    prefs.save();
    this.show(this.panel('Endless — the Ward falls at last',
      el('div', { class: 't-bigscore' }, total.toLocaleString(), total > best ? el('span', { class: 't-best' }, ' new best') : null),
      el('div', { class: 't-stats' }, stat('Scrolls', String(stats.completed)), stat('Accuracy', `${Math.round(stats.accuracy * 100)}%`), stat('Peak Rush', `×${(stats.peakArcaneVolleyMultiplier ?? 1).toFixed(1)}`), stat('Best Combo', String(stats.maxCombo))),
      el('div', { class: 't-row' }, btn('Apprenticeship', () => this.showApprenticeship(), 'primary'), btn('Title', () => this.showTitle())),
    ), { overlay: true });
  }

  private pauseMenu(restart: () => void, leave?: () => void): void {
    const resume = () => {
      this.clearUi();
      this.play.resume();
    };
    this.show(this.panel('Paused',
      el('div', { class: 't-menu' },
        btn('Resume', resume, 'primary'),
        btn('Restart', () => restart()),
        btn('Codex (rules)', () => this.showCodex('rules', () => this.pauseMenu(restart, leave))),
        btn('Leave', () => (leave ? leave() : this.run ? this.showApprenticeship() : this.showTitle()))),
      this.audioControls(),
    ), { overlay: true, onKey: (e) => e.key === 'Escape' && resume() });
  }

  // ───────────────────────── Arcane Trials ─────────────────────────

  /** D-120 prototype: one representative Arcane Trial, playable from Play for evaluation. */
  private arcane: { seed: number; adaptation: TrialAdaptation } = { seed: Math.floor(Math.random() * 2 ** 31), adaptation: 'off' };

  private showArcaneTrial(): void {
    const t = CROSSWIND;
    const a = this.arcane;
    const best = prefs.data.bestTrialScore[`arcane:${t.id}:${a.adaptation}`];
    const label: Record<TrialAdaptation, string> = { off: 'Authored (fixed)', both: 'Academy-style adaptive', up: 'Rising only' };
    this.backdrop();
    this.show(this.panel(t.title,
      el('p', null, t.identity),
      el('p', { class: 't-small' }, `Survive ${t.quota} scrolls in one continuous trial (about 8 to 12 minutes; no checkpoints, no breaks). All eight spells can drop; you start with no charges, so claim their scrolls. The Ward is not restored. Prototype: every number is experimental.`),
      el('div', { class: 't-row' }, ...(['off', 'both', 'up'] as TrialAdaptation[]).map((m) =>
        btn(label[m], () => ((a.adaptation = m), this.showArcaneTrial()), a.adaptation === m ? 'primary small' : 'small'))),
      el('p', { class: 't-small' }, a.adaptation === 'off'
        ? 'Authored: the same pressure profile for everyone. It does not ease when you struggle (the prototype default).'
        : a.adaptation === 'both'
          ? 'For comparison only: the Academy’s controller, easing when you struggle and pressing when you cruise.'
          : 'For comparison only: adds pressure when you cruise, never eases.'),
      el('p', { class: 't-small' }, `Seed ${a.seed}${best ? ` · best ${best.toLocaleString()}` : ''}`),
      el('div', { class: 't-row' },
        btn('Begin', () => this.launchArcaneTrial(), 'primary'),
        btn('New seed', () => ((a.seed = Math.floor(Math.random() * 2 ** 31)), this.showArcaneTrial()), 'small'),
        btn('Back', () => this.showPlay()))),
    { onKey: (e) => e.key === 'Enter' && this.launchArcaneTrial() });
  }

  private launchArcaneTrial(): void {
    const t = CROSSWIND;
    const a = { ...this.arcane };
    this.run = null;
    this.clearUi();
    this.startPlay({
      config: arcaneTrialConfig(t, a.adaptation),
      seed: a.seed,
      hardcore: false,
      initialSpells: { ...t.startingBank },
      spells: [...SPELL_ORDER],
      title: t.title,
      subtitle: `Arcane Trial · prototype · seed ${a.seed}`,
      trialName: 'Crosswind',
      theme: 'wind',
      onPause: () => this.pauseMenu(() => this.launchArcaneTrial(), () => this.showArcaneTrial()),
      onEnd: (result, stats) => this.arcaneTrialEnded(a, result === 'won', stats),
    });
  }

  private arcaneTrialEnded(a: { seed: number; adaptation: TrialAdaptation }, survived: boolean, stats: GameStats): void {
    const key = `arcane:${CROSSWIND.id}:${a.adaptation}`;
    const isBest = stats.score > (prefs.data.bestTrialScore[key] ?? 0);
    if (isBest) prefs.data.bestTrialScore[key] = stats.score;
    this.record(stats, 0);
    if (survived) sound.victory();
    const minutes = Math.floor(stats.elapsedMs / 60000);
    const seconds = Math.floor((stats.elapsedMs % 60000) / 1000);
    this.show(this.panel(survived ? 'Trial survived' : 'The Ward has fallen',
      el('div', { class: 't-bigscore' }, stats.score.toLocaleString()),
      isBest ? el('p', { class: 't-small' }, 'New best') : null,
      el('div', { class: 't-stats' },
        stat('Time', `${minutes}:${String(seconds).padStart(2, '0')}`), stat('Scrolls', `${stats.completed} / ${CROSSWIND.quota}`),
        stat('Accuracy', `${Math.round(stats.accuracy * 100)}%`), stat('WPM', String(Math.round(stats.wpm))),
        stat('Best Combo', String(stats.maxCombo)), stat('Peak Rush', `×${(stats.peakArcaneVolleyMultiplier ?? 1).toFixed(1)}`)),
      el('p', { class: 't-small' }, `Seed ${a.seed}. "Same seed" replays the same sky.`),
      el('div', { class: 't-row' },
        btn('Same seed', () => ((this.arcane = { ...a }), this.launchArcaneTrial()), 'primary'),
        btn('New seed', () => ((this.arcane = { ...a, seed: Math.floor(Math.random() * 2 ** 31) }), this.launchArcaneTrial())),
        btn('Title', () => this.showTitle()))),
    { overlay: true });
  }

  // ───────────────────────── Sandbox (D-125) ─────────────────────────

  /** Settings stay for the game session (Reset keeps them). */
  private sandboxSettings: SandboxSettings = defaultSandboxSettings();
  private sandboxStarted = false;

  /** Kept for old links and tests: the Sandbox now opens on the battlefield. */
  showSandboxSetup(): void {
    this.showSandbox();
  }

  /** Enter the real battlefield, frozen and empty, with the settings panel over it. */
  showSandbox(): void {
    this.run = null;
    const st = cleanSandboxSettings(this.sandboxSettings);
    this.sandboxSettings = st;
    this.sandboxStarted = false;
    this.startPlay({
      config: sandboxPracticeConfig(st),
      seed: st.seed ?? Math.floor(Math.random() * 2 ** 31),
      hardcore: false,
      initialSpells: sandboxStartingBank(st),
      poolLimitOverride: 60,
      spells: SPELL_ORDER,
      title: 'Sandbox',
      subtitle: 'Practice · nothing is recorded · the Ward cannot fall',
      stage: 'Sandbox',
      showSequenceScore: true,
      practice: { scoring: st.scoring, unlimited: unlimitedSpells(st) },
      onPause: () => this.sandboxPanel(),
      // No defeat in the Sandbox: the session only ends when you leave it.
      onEnd: () => this.sandboxPanel(),
    });
    this.sandboxPanel();
  }

  private sandboxPanel(): void {
    const st = this.sandboxSettings;
    const started = this.sandboxStarted;
    const play = this.play;
    const apply = () => {
      this.sandboxSettings = cleanSandboxSettings(this.sandboxSettings);
      const s2 = this.sandboxSettings;
      try {
        play.updatePractice(sandboxPracticeConfig(s2));
        const charges: Partial<SpellCharges> = {};
        const bank = sandboxStartingBank(s2);
        const now = play.engineState?.spells;
        for (const id of SPELL_ORDER) {
          const o = s2.spells[id];
          if (!o.enabled) charges[id] = 0;
          else if (o.unlimited) charges[id] = Math.max(1, now?.[id] ?? 0);
          else charges[id] = (now?.[id] ?? 0) > 0 ? now![id] : bank[id] ?? 0;
        }
        play.setPracticeOptions({ scoring: s2.scoring, unlimited: unlimitedSpells(s2), charges });
      } catch {
        // the scene may still be starting; the settings are kept and apply on the next Start or Reset
      }
    };
    const range = (label: string, key: 'spawnMs' | 'fallSeconds' | 'maxActive', fmt: (v: number) => string) => {
      const lim = SANDBOX_LIMITS[key];
      const out = el('b', null, fmt(st[key]));
      const input = el('input', { type: 'range', min: lim.min, max: lim.max, step: lim.step, value: st[key] }) as HTMLInputElement;
      input.addEventListener('input', () => {
        st[key] = Number(input.value);
        out.textContent = fmt(st[key]);
        apply();
      });
      return el('label', { class: 't-setting' }, el('span', null, label), input, out);
    };
    const check = (label: string, get: () => boolean, set: (v: boolean) => void) => {
      const c = el('input', { type: 'checkbox', checked: get() }) as HTMLInputElement;
      c.addEventListener('change', () => (set(c.checked), apply(), this.sandboxPanel()));
      return el('label', { class: 't-audio' }, c, el('span', null, label));
    };
    // D-157: Armored and Double-Point scrolls, each with its own chance; 0 isolates the other.
    const varietyRange = (label: string, id: ScrollVarietyId) => {
      const lim = SANDBOX_LIMITS.variety;
      const out = el('b', null, `${st.varieties[id]}%`);
      const input = el('input', { type: 'range', min: lim.min, max: lim.max, step: lim.step, value: st.varieties[id], 'aria-label': `${label} chance` }) as HTMLInputElement;
      input.addEventListener('input', () => {
        st.varieties = cleanVarieties({ ...st.varieties, [id]: Number(input.value) }, id);
        out.textContent = `${st.varieties[id]}%`;
        apply();
      });
      input.addEventListener('change', () => this.sandboxPanel());
      return el('label', { class: 't-setting' }, el('span', null, label), input, out);
    };
    const isolate = (id: ScrollVarietyId | null) => {
      st.varieties = Object.fromEntries(SCROLL_VARIETY_ORDER.map((v) => [v, v === id ? Math.max(st.varieties[v], 50) : 0])) as Record<ScrollVarietyId, number>;
      apply();
      this.sandboxPanel();
    };
    const lengthBtns = (['short', 'mixed', 'long'] as LengthProfile[]).map((l) =>
      btn(l === 'short' ? 'Short (2–4)' : l === 'mixed' ? 'Mixed (2–8)' : 'Long (5–10)', () => ((st.lengths = l), apply(), this.sandboxPanel()), st.lengths === l ? 'primary small' : 'small'));
    const spellRows = SPELL_ORDER.map((id) => el('div', { class: 't-spellrow' },
      el('span', { class: 't-spellname', style: `color:${SPELL_HUE[id]}` }, `${SPELL_GLYPH[id] ?? ''} ${castLabel(id)}`),
      check('enabled', () => st.spells[id].enabled, (v) => (st.spells[id].enabled = v)),
      st.spells[id].enabled ? check('unlimited', () => st.spells[id].unlimited, (v) => (st.spells[id].unlimited = v)) : null));
    const seedInput = el('input', { type: 'text', inputmode: 'numeric', value: st.seed ?? '', placeholder: 'random', class: 't-seed', 'aria-label': 'Seed' }) as HTMLInputElement;
    seedInput.addEventListener('change', () => {
      const n = Number.parseInt(seedInput.value, 10);
      st.seed = Number.isFinite(n) && n >= 0 ? n >>> 0 : null;
      seedInput.value = st.seed === null ? '' : String(st.seed);
    });
    const e = play.engineState;
    const stats = play.engineStats;
    const fmt = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`;
    const statsBlock = started && e && stats ? el('div', { class: 't-stats' },
      stat('Captured', String(e.completed)), stat('Lost', String(e.missed)), stat('Blocked', String(e.blocked)),
      stat('Accuracy', `${Math.round(stats.accuracy * 100)}%`), stat('WPM', String(Math.round(stats.wpm))),
      stat('Spells cast', String(Object.values(e.spellsCast).reduce((a, b) => a + b, 0))), stat('Time', fmt(stats.elapsedMs)),
      st.scoring ? stat('Score', stats.score.toLocaleString()) : null) : null;
    const go = () => {
      this.sandboxStarted = true;
      this.clearUi();
      this.play.startPractice();
    };
    const reset = () => this.showSandbox();
    const exit = () => this.showPractice();
    this.show(this.panel(started ? 'Sandbox · paused' : 'Sandbox',
      el('p', { class: 't-small' }, started
        ? 'The battlefield is frozen. Change anything, then resume. New settings shape the scrolls that come next.'
        : 'An empty battlefield, frozen until you start. Nothing here is recorded, and the Ward cannot fall: a scroll that gets through just counts as lost.'),
      statsBlock,
      el('div', { class: 't-sandbox' },
        el('div', null,
          el('h3', null, 'Battlefield'),
          range('New scroll every', 'spawnMs', (v) => `${(v / 1000).toFixed(1)} s`),
          range('Fall time', 'fallSeconds', (v) => `${v} s`),
          range('Most scrolls at once', 'maxActive', (v) => String(v)),
          el('div', { class: 't-row' }, el('span', { class: 't-small' }, 'Word lengths'), ...lengthBtns),
          check('Progressive escalation (pace rises as you capture)', () => st.escalation, (v) => (st.escalation = v)),
          check('Spell scrolls can drop', () => st.drops, (v) => (st.drops = v)),
          check('Scoring (score, Combo and Arcane Rush)', () => st.scoring, (v) => (st.scoring = v)),
          el('h3', null, 'Scroll varieties · on scrolls without a spell'),
          varietyRange('Armored (type it twice)', 'armored'),
          varietyRange('Double-Point (×2 base)', 'double'),
          el('div', { class: 't-row' }, el('span', { class: 't-small' }, 'Only'),
            btn('Armored', () => isolate('armored'), 'small'), btn('Double-Point', () => isolate('double'), 'small'), btn('None', () => isolate(null), 'small')),
          el('label', { class: 't-setting' }, el('span', null, 'Seed (used on Start or Reset)'), seedInput)),
        el('div', null,
          el('h3', null, 'Spells · type the name and Enter'),
          ...spellRows,
          el('p', { class: 't-small' }, 'Disabled spells cannot be cast. Effects, durations and stacking follow the normal rules.'))),
      el('div', { class: 't-row' },
        btn(started ? 'Resume' : 'Start', go, 'primary'),
        started ? btn('Reset', reset) : null,
        btn('Exit to Practice', exit)),
      el('p', { class: 't-small' }, 'Esc pauses while playing. Reset clears the field, counters, effects, time and score, and keeps these settings.'),
    ), { overlay: true, onKey: (k) => k.key === 'Escape' && (started ? go() : exit()) });
  }

  // ───────────────────────── typing trials ─────────────────────────

  showTypingSetup(): void {
    this.run = null;
    this.backdrop();
    const best = prefs.data.typing.bestWpm;
    const modes: [string, number][] = [['15 seconds', 15], ['30 seconds', 30], ['60 seconds', 60]];
    this.show(this.panel('Read & Type',
      el('p', null, 'Raw speed on the typewriter: clear the passage as quickly and accurately as you can. No scrolls, no spells, just your hands.'),
      el('div', { class: 't-menu' }, ...modes.map(([label, s], i) => btn(`${label}${best[s] ? `  ·  best ${Math.round(best[s]!)} WPM` : ''}`, () => this.typingTrial(s), i === 1 ? 'primary' : ''))),
      el('div', { class: 't-row' }, btn('Back', () => this.showPractice())),
      el('p', { class: 't-small' }, 'Net WPM counts correct characters only (5 characters = 1 word). Mistakes stay red until fixed.'),
    ), { onKey: (e) => e.key === 'Escape' && this.showPractice() });
  }

  private typingTrial(seconds: number): void {
    const text = trialText(Math.floor(Math.random() * 1e9), seconds * 12);
    const spans = [...text].map((ch) => el('span', { class: 't-ch' }, ch));
    const passage = el('div', { class: 't-passage' }, ...spans);
    const clock = el('div', { class: 't-clock' }, `${seconds}`);
    const live = el('div', { class: 't-live' }, '— WPM');
    let typed = '';
    let errors = 0;
    let start = 0;
    let timer = 0;
    // D-125: peak and lowest rolling speed (correct characters, 5 per word), as in Free Type; 5-second window for short trials.
    const rollingTracker = new WpmTracker({ windowMs: 5000, pauseMs: 5000, minWindowChars: 5 });
    const paint = () => {
      spans.forEach((s, i) => {
        const t = typed[i];
        s.className = `t-ch${t === undefined ? '' : t === text[i] ? ' ok' : ' bad'}${i === typed.length ? ' caret' : ''}`;
      });
      spans[typed.length]?.scrollIntoView({ block: 'nearest' });
    };
    const correct = () => [...typed].filter((c, i) => c === text[i]).length;
    const finish = () => {
      window.clearInterval(timer);
      const s = typingStats(correct(), typed.length, errors, seconds * 1000);
      const r = rollingTracker.stats(performance.now());
      const b = prefs.data.typing.bestWpm;
      const isBest = s.wpm > (b[seconds] ?? 0);
      if (isBest) b[seconds] = s.wpm;
      prefs.data.typing.runs++;
      prefs.save();
      sound.levelClear();
      this.show(this.panel('Read & Type',
        el('div', { class: 't-bigscore' }, `${Math.round(s.wpm)} WPM`, isBest ? el('span', { class: 't-best' }, ' new best') : null),
        el('div', { class: 't-stats' }, stat('Accuracy', `${Math.round(s.accuracy * 100)}%`), stat('Raw', `${Math.round(s.raw)} WPM`), stat('Correct', String(s.correct)), stat('Mistakes', String(s.errors)),
          stat('Peak', r.peak === null ? '—' : `${Math.round(r.peak)} WPM`), stat('Lowest', r.lowest === null ? '—' : `${Math.round(r.lowest)} WPM`)),
        el('div', { class: 't-row' }, btn('Again', () => this.typingTrial(seconds), 'primary'), btn('Other lengths', () => this.showTypingSetup()), btn('Practice', () => this.showPractice())),
      ), { onKey: (e) => e.key === 'Enter' && this.typingTrial(seconds) });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        window.clearInterval(timer);
        return this.showTypingSetup();
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        if (typed.length) (typed = typed.slice(0, -1)), sound.erase(1);
        return paint();
      }
      if (e.key.length !== 1) return;
      e.preventDefault();
      if (!start) {
        start = performance.now();
        timer = window.setInterval(() => {
          const ms = performance.now() - start;
          const left = Math.max(0, seconds - ms / 1000);
          clock.textContent = left.toFixed(0);
          live.textContent = `${Math.round(typingStats(correct(), typed.length, errors, ms).wpm)} WPM`;
          if (left <= 0) finish();
        }, 100);
      }
      if (typed.length >= text.length) return;
      if (e.key === text[typed.length]) (sound.key(e.key === ' ' ? 'k' : e.key), rollingTracker.key(performance.now()));
      else (errors++, sound.typo());
      typed += e.key;
      paint();
      if (typed.length >= text.length) finish();
    };
    this.show(el('section', { class: 't-panel t-typing' },
      el('div', { class: 't-row spread' }, el('h2', { class: 't-title' }, `Read & Type · ${seconds}s`), clock, live),
      el('div', { class: 't-sheet' }, passage),
      el('p', { class: 't-small' }, 'Start typing to begin · Backspace fixes mistakes · Esc to leave'),
    ), { onKey });
    paint();
  }

  // ───────────────────────── codex ─────────────────────────

  showCodex(tab: 'rules' | 'spells' | 'runes' | 'triumphs', back?: () => void): void {
    if (!back) this.backdrop();
    const goBack = back ?? (() => this.showTitle());
    const tabs = el('div', { class: 't-row' }, ...(['rules', 'spells', 'runes', 'triumphs'] as const).map((t) =>
      btn(t[0]!.toUpperCase() + t.slice(1), () => this.showCodex(t, back), t === tab ? 'primary small' : 'small')));
    let body: HTMLElement;
    if (tab === 'rules') {
      body = el('div', { class: 't-codex' },
        h3('Score'), p('Each captured word pays letters × 10 × Combo × Arcane Rush, rounded once. Shock pays base × Combo; Harvest pays base × Combo × Rush and spends the Rush; Fire pays nothing. Runes pay small fixed points on top. Nothing else multiplies your score.'),
        p('In the Apprenticeship the machine shows your total and each word’s base, Combo and Rush, but never the exact points a single capture earned: that stays a mystery. The Sandbox shows them for practice.'),
        h3('Precision Combo'), p('Every word you submit correctly with Enter adds 1, even one you fixed with Backspace on the way (Ice Focus adds more for perfectly typed words). Every 10 Combo raises the multiplier by ×1. Only a wrong Enter or a missed word breaks it: a slip you fix before pressing Enter costs no Combo. Block guards the Ward, not your Combo.'),
        h3('Arcane Rush'), p('Your flow state. Your first perfect capture opens a timing window (the gold bar on the Rush column); a second inside it starts the Rush at ×1.2. Keep capturing in time and it climbs +0.2 per capture to ×5 (Mastery), then +0.1 per ever-harder step. Longer words get longer windows. Let the window run out and the Rush breaks at once. A mistype breaks it the moment it happens: a letter that matches no scroll, or any Backspace. An empty field pauses the window. Slow gives it 25% more time. Harvest spends it.'),
        h3('Armored and Double-Point scrolls'), p('Armored scrolls are bound in riveted steel: type the word and press Enter once to break the armor (75% of its base value), then again to capture it (another 75%). It keeps falling the whole time. Double-Point scrolls are gilded and stamped ×2: one capture pays twice the base value. Combo and Arcane Rush apply to every successful submission as usual. Both are rare: wherever spell scrolls fall (not in the spell-free Opening or the Arcane Trials), an Armored scroll turns up about one-sixth as often as a spell scroll, and a Double-Point scroll about one-twelfth as often. The Sandbox has a slider for each.'),
        h3('Catch it!'), p('Submitting a wrong word sends the word you meant into a plunge. Most plunges are brisk, some urgent, and now and then one is desperate. Catch it before it reaches the Ward to earn Saving Grace (Daring Rescue for the fastest). Another wrong submission on a plunging word makes it fall faster still. A wrong letter you fix with Backspace never causes a plunge.'),
        h3('Backspace'), p('Backspace un-inks letters from the paper and the scroll. Fixing a slip before you press Enter keeps your Combo, but the word is no longer perfect and any Backspace breaks your Arcane Rush.'),
        h3('The Ward'), p('Scrolls that reach the bottom crack the Ward. At 0% you fall. Block layers stop breaches for a few seconds. Nothing heals the Ward during a run; the Academy restores it at every checkpoint.'),
        h3('The Academy'), p('The Opening Trial comes first, with no spells. Then each apprenticeship teaches one spell, in this order: Slow, Block, Wind, Fire, Ice, Shock, Alter, Harvest, then the Final Examination with all eight. Clearing an apprenticeship opens the next one. There is one campaign for everyone: the sky is busy from the first scroll. Replaying an earlier apprenticeship keeps its difficulty, but every spell you have earned can drop there.'),
        h3('Spell charges'), p('Claim a spell scroll by typing its word. In the Academy and in The Fifty Levels each spell holds up to 8 charges of its own. Every run starts with an empty shelf: charges come only from the spell scrolls you claim. Pressure comes often, spells answer it, shelves run low, and spell scrolls fall steadily for you to chase and refill them: that is the rhythm of TypeL. They are a little more common just before a big surge. A scroll for a full spell fizzles for a few points. Elsewhere (Ranked Arcade, Arcane Trials) all spells share one pool of charges.'),
        h3('Adaptation'), p('In every mode, spells are cast by typing their names and pressing Enter. The Academy adapts within limits: it watches your pace, accuracy and how close scrolls get, and adds or eases pressure inside each examination’s bounds, so the field stays busy without becoming unfair. After you cast a spell it adds no pressure for several seconds, so the room a spell makes is yours to enjoy. In the first apprenticeships it never smooths a surge away: it can ease, but only so far, and a big surge is meant to be answered with the spell you are learning. Casual Arcade never adapts: everyone climbs the same levels, and only your score moves you up them.'),
        h3('The Fifty Levels'), p('Casual Arcade is one climb of exactly fifty levels. All eight spells can fall from the first level, and their scrolls are your only source of charges, up to 8 for each spell; early on they are mostly Slow, Block and Wind, and later ones lean toward Shock, Alter and Harvest without ever losing the others. Your total score raises the level: the first level asks 10,250 points and each one after asks 1,000 more, and a big score can carry you through several at once. When a level is cleared the game pauses and shows how you did; after Continue you get a few seconds to read the field before the next level begins. The current level, the next requirement and your progress toward it are always shown. The sky never resets between levels; it just keeps getting quicker, busier and wordier, and two- and three-letter words never disappear. Every level breathes: arrivals rise and fall, and every quarter-minute or so a swell brings a rush of quicker scrolls, the moment for a spell. Spell scrolls are plentiful in the first levels and grow scarcer as you climb, so charges at the top are worth weighing. Losing the Ward ends the run. Clearing the fiftieth level is an exceptional victory.'),
        h3('One continuous examination'), p('Each apprenticeship is a single run in three phases: Learn (meet the spell and build momentum), Master (more frequent and overlapping pressure), and the Boss Examination, which builds to its climax in the final seconds. Nothing resets between them: your score, Combo and Arcane Rush carry through, and so does the field. Endless follows the boss if you wish; it never stops getting harder.'),
        h3('Difficulty'), p('The challenge is the battlefield: how many scrolls fall at once, how fast, and how close together they arrive. Easy to type, hard to keep up: the Opening Trial and the first apprenticeships use mostly two- and three-letter words, with the odd four-letter one, so captures, Combo and Arcane Rush come quickly. Longer words arrive gradually (6 and up by Harvest), and short words never disappear. Two scrolls on the field never share the same word. Pressure changes often: brief bursts every few seconds and bigger surges every half-minute or so. In the Academy the surges hit harder (more scrolls, sooner and faster) and each is followed by a real breather: fewer, slower scrolls for several seconds. Scrolls are spaced so two rarely reach the Ward at the same instant. The first apprenticeships keep their short words but bring surges sooner and harder, so the spell you are learning earns its place. Later apprenticeships start higher and fill the sky faster. In the Academy and its Endless the pressure also responds to how you are playing; the same seed and the same play still give exactly the same game. Every number behind this is an experimental prototype value.'),
        h3('Rune sequences'), p('Some Runes belong to spells. Casting opens that spell’s opportunity window; only what you type inside it counts. Casting alone never earns a Rune.'),
        p('Every number on this page is a prototype value.'),
      );
    } else if (tab === 'spells') {
      body = el('div', { class: 't-codex' }, ...SPELL_ORDER.map((id) => el('div', { class: 't-spellcard', style: `--hue:${SPELL_HUE[id]}` },
        el('span', { class: 't-spellglyph' }, SPELL_GLYPH[id]),
        el('div', null, el('h3', null, `${SPELLS[id].book.toUpperCase()} · type “${CAST_WORDS[id]}”`), el('p', null, SPELLS[id].description)))));
    } else if (tab === 'runes') {
      const have = prefs.data.runes;
      const groups = ['typing', 'wordplay', 'spellcraft', 'participation'] as const;
      const title = { typing: 'Typing mastery', wordplay: 'Wordplay', spellcraft: 'Spellcraft (rune sequences)', participation: 'Participation (comedic mishaps · always 0 points)' } as const;
      body = el('div', { class: 't-codex' }, ...groups.flatMap((g) => [
        h3(title[g]),
        el('div', { class: 't-runegrid' }, ...RUNES.filter((r) => r.category === g).map((r) => el('div', { class: `t-rune tier${r.tier}${have[r.id] ? ' got' : ''}` },
          el('img', { class: 't-medal', src: medalDataUrl(r), alt: '' }),
          el('strong', null, r.name), el('span', { class: 't-small' }, `${r.how}${r.points ? ` · +${r.points}` : ''}`),
          el('span', { class: 't-small' }, have[r.id] ? `Earned ×${have[r.id]}` : 'Not yet earned')))),
      ]), p('Runes observe real play; word generation is never bent to make them happen. Names, thresholds and points are provisional.'));
    } else {
      const pr = prefs.data;
      body = el('div', { class: 't-codex' }, el('div', { class: 't-runegrid' }, ...TRIUMPHS.map((t) => {
        const tier = tierOf(t, pr);
        const v = t.value(pr);
        const next = t.tiers[tier];
        const fmt = t.format ?? ((x: number) => Math.round(x).toLocaleString());
        return el('div', { class: `t-rune tier${Math.max(1, tier)}${tier ? ' got' : ''}` },
          el('strong', null, `${t.name}${tier ? ` · ${TIER_NAMES[tier - 1]}` : ''}`),
          el('span', { class: 't-small' }, t.what),
          el('span', { class: 't-small' }, next !== undefined ? `${fmt(v)} / ${fmt(next)}` : `${fmt(v)} · complete`));
      })), p('Triumphs are long-term milestones. Rewards for them are not designed yet.'));
    }
    this.show(this.panel('Codex', tabs, body, el('div', { class: 't-row' }, btn('Back', goBack))), { overlay: !!back, onKey: (e) => e.key === 'Escape' && goBack() });
  }

  // ───────────────────────── options ─────────────────────────

  private audioControls(): HTMLElement {
    const s = sound.settings;
    const row = (label: string, ch: keyof AudioSettings) => {
      const box = el('input', { type: 'checkbox', checked: s[ch].on }) as HTMLInputElement;
      const slider = el('input', { type: 'range', min: '0', max: '100', value: String(Math.round(s[ch].volume * 100)) }) as HTMLInputElement;
      box.addEventListener('change', () => sound.apply({ ...sound.settings, [ch]: { ...sound.settings[ch], on: box.checked } }));
      slider.addEventListener('input', () => sound.apply({ ...sound.settings, [ch]: { ...sound.settings[ch], volume: Number(slider.value) / 100 } }));
      return el('label', { class: 't-audio' }, box, el('span', null, label), slider);
    };
    return el('div', { class: 't-audiobox' }, row('Music', 'music'), row('Sound effects', 'sfx'), row('Grandmaster voice (placeholder babble)', 'voice'));
  }

  showOptions(): void {
    this.backdrop();
    const rm = el('input', { type: 'checkbox', checked: prefs.reducedMotion() }) as HTMLInputElement;
    rm.addEventListener('change', () => ((prefs.data.reducedMotion = rm.checked), prefs.save()));
    const ua = el('input', { type: 'checkbox', checked: prefs.data.unlockAll }) as HTMLInputElement;
    ua.addEventListener('change', () => ((prefs.data.unlockAll = ua.checked), prefs.save()));
    const caps = el('input', { type: 'checkbox', checked: prefs.data.spellCaps }) as HTMLInputElement;
    caps.addEventListener('change', () => ((prefs.data.spellCaps = caps.checked), prefs.save()));
    // D-164: Academy playtesting overrides (a run keeps the values it started with).
    const tuned = cleanTuning(prefs.data.academyTuning);
    const tuningRange = (label: string, key: 'dropChance' | 'lengthScale', fmt: (v: number) => string, step: number) => {
      const [lo, hi] = ACADEMY_TUNING_LIMITS[key];
      const out = el('b', null, fmt(tuned[key]));
      const input = el('input', { type: 'range', min: lo, max: hi, step, value: tuned[key], 'aria-label': label }) as HTMLInputElement;
      input.addEventListener('input', () => {
        prefs.data.academyTuning = { ...(prefs.data.academyTuning ?? {}), [key]: Number(input.value) };
        out.textContent = fmt(Number(input.value));
        prefs.save();
      });
      return el('label', { class: 't-setting' }, el('span', null, label), input, out);
    };
    this.show(this.panel('Options',
      this.audioControls(),
      el('label', { class: 't-audio' }, rm, el('span', null, 'Reduced motion (no shakes, tilts or large bursts)')),
      el('label', { class: 't-audio' }, ua, el('span', null, 'Playtesting: unlock every apprenticeship and every spell')),
      el('label', { class: 't-audio' }, caps, el('span', null, 'Experiment: per-spell bank caps (Slow 4, Block 2, Wind 2, Fire 3, Ice 2, Shock 2, Alter 2, Harvest 1)')),
      el('h3', null, 'Academy tuning (playtesting)'),
      tuningRange('Spell-scroll chance', 'dropChance', (v) => `${Math.round(v * 100)}%`, 0.01),
      tuningRange('Phase length', 'lengthScale', (v) => `×${v.toFixed(2)}`, 0.05),
      el('div', { class: 't-row' }, btn('Reset Academy tuning', () => ((prefs.data.academyTuning = undefined), prefs.save(), this.showOptions()), 'small')),
      el('div', { class: 't-row' },
        btn('Back', () => this.showTitle(), 'primary'),
        btn('Reset prototype progress', () => {
          if (window.confirm('Reset all TypeL prototype progress, records and Runes?')) (prefs.reset(), this.showOptions());
        })),
      el('p', { class: 't-small' }, 'The Grandmaster speaks only when you earn a Rune. His voice is a placeholder babble until real recorded lines replace it; his words always appear as text in his speech bubble.'),
    ), { onKey: (e) => e.key === 'Escape' && this.showTitle() });
  }
}

const stat = (label: string, value: string) => el('div', { class: 't-stat' }, el('span', null, label), el('strong', null, value));
const h3 = (s: string) => el('h3', null, s);
const p = (s: string) => el('p', null, s);
