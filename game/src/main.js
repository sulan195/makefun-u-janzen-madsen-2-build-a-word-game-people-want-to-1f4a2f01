// WORDNEST — boot + screen state machine + the typed word + sound.
//
// Owns the session: one run state (nest.js), one typed word, which screen
// is showing. Rendering is render.js's job, input is input.js's job, the
// rules are nest.js's job. Sound is a tiny WebAudio synth — no audio files,
// no network — and stays silent until the first click (browsers demand a
// gesture) and in screenshot mode.

import {
  createRun, submitWord, useHint, useWild, passTurn, rackCoverage,
  previewNest, dailySeed, dailyNumber,
} from './nest.js';
import {
  showScreen, renderHud, renderNestWord, renderChain, renderRack,
  renderTyped, showFeedback, showPopup, spawnParticles, renderEnd, setStatus,
} from './render.js';
import { bindInput } from './input.js';
import { applyShot, SHOTS } from './shots.js';

/** The run waiting behind the how-to screen is today's daily puzzle: the
 *  same starter and rack for everyone, so the day itself is the reason to
 *  come back. "Nest again" after a run starts a fresh random seed. */
let state = createRun(dailySeed());
let screen = 'howto';
/** The word being typed: [{ ch, tile }] — tile is a rack index, or null for
 *  a letter typed from the keyboard (the nest word's letters are free). */
let typed = [];
/** The nest word before the latest success, for the bloom animation. */
let prevNest = null;
/** True while a ?shot= scene is showing; skips sound and end delays. */
const shotMode = new URLSearchParams(window.location.search).has('shot');

// ---- sound (WebAudio synth, local only) ----

let audioCtx = null;

function ensureAudio() {
  if (audioCtx) return;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioCtx = new Ctor();
  } catch {
    audioCtx = null;
  }
}

function tone(freq, delay, dur, type = 'sine', vol = 0.1) {
  if (!audioCtx || shotMode) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audioCtx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + delay);
    osc.stop(audioCtx.currentTime + delay + dur);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

const playClick = () => tone(880, 0, 0.06, 'triangle', 0.06);
const playSuccess = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.18, 'sine', 0.1));
const playFail = () => tone(160, 0, 0.25, 'sawtooth', 0.08);

// ---- typed word ----

function typedWord() {
  return typed.map((entry) => entry.ch).join('');
}

function usedTiles() {
  return new Set(typed.map((entry) => entry.tile).filter((tile) => tile !== null));
}

/**
 * Live hint under the typed word: what the typed letters still need — and,
 * for a word that looks finished, whether nesting it would cost a life.
 * The consequence is visible BEFORE the player presses Enter: a doomed
 * word shows its ✗ reason here, never as a surprise after the life is gone.
 */
function typedHint() {
  const word = typedWord();
  if (word.length === 0) return 'A wrong word costs 1 ♥ — check the hint before you nest.';
  if (word.length <= state.nest.length) return `Longer than ${state.nest.toUpperCase()} — keep going.`;
  if (!word.includes(state.nest)) return `Must swallow ${state.nest.toUpperCase()} whole.`;
  const check = previewNest(state, word);
  if (check.ok) return `✓ Swallows ${state.nest.toUpperCase()} — press Enter to nest it.`;
  if (check.reason === 'rack') {
    const cover = rackCoverage(word, state.nest, state.rack);
    const missing = cover.missing ? cover.missing.toUpperCase() : '?';
    return `Needs a ${missing} tile — not on the rack. Nesting it would cost 1 ♥.`;
  }
  return `✗ ${check.message} Nesting it would cost 1 ♥.`;
}

function refreshPlay() {
  renderHud(state);
  renderNestWord(state.nest, prevNest);
  renderChain(state);
  renderRack(state, usedTiles());
  renderTyped(typedWord(), typedHint());
}

/**
 * Fill the typed word from a full word (used by hints): letters inside the
 * swallowed occurrence are free; the rest take the rack tiles the rules
 * say they need, in order, so the rack greys out correctly.
 */
function fillTyped(word) {
  const cover = rackCoverage(word, state.nest, state.rack);
  typed = [];
  if (!cover.ok) {
    typed = [...word].map((ch) => ({ ch, tile: null }));
    return;
  }
  const at = word.indexOf(state.nest);
  const used = [...cover.used];
  for (let i = 0; i < word.length; i += 1) {
    const inNest = i >= at && i < at + state.nest.length;
    typed.push({ ch: word[i], tile: inNest ? null : used.shift() ?? null });
  }
}

// ---- actions ----

function showPlay() {
  typed = [];
  prevNest = null;
  screen = 'play';
  showScreen('play');
  showFeedback(`Type a word that swallows <strong>${state.nest.toUpperCase()}</strong> — or tap the tiles.`);
  refreshPlay();
  setStatus(`New run. The nest word is ${state.nest}.`);
  playClick();
}

/** Start from the how-to screen: play today's daily puzzle (the run
 *  already waiting behind it, seeded by the day). */
function startRun() {
  ensureAudio();
  showPlay();
}

/** "Nest again" after a run: a fresh random seed — a new starter, a new
 *  rack, a new reason to play one more. */
function startFreshRun() {
  ensureAudio();
  state = createRun();
  showPlay();
}

function onLetter(ch, tileIndex) {
  if (typedWord().length >= 10) return;
  typed.push({ ch, tile: tileIndex });
  renderRack(state, usedTiles());
  renderTyped(typedWord(), typedHint());
  playClick();
}

function onBackspace() {
  typed.pop();
  renderRack(state, usedTiles());
  renderTyped(typedWord(), typedHint());
}

function onSubmit() {
  const word = typedWord();
  if (word.length === 0) {
    showFeedback('Type a word first.');
    return;
  }
  const oldNest = state.nest;
  const result = submitWord(state, word);
  if (result.ok) {
    prevNest = oldNest;
    typed = [];
    refreshPlay();
    showPopup(`+${result.gained}`, 350, 140);
    spawnParticles(14);
    showFeedback(
      `<strong>${word.toUpperCase()}</strong> swallowed ${oldNest.toUpperCase()}! +${result.gained} points (×${result.multiplier}).`,
      'good',
    );
    setStatus(`${word} nested for ${result.gained} points. Score ${state.score}.`);
    playSuccess();
    if (result.over) {
      const finish = () => {
        screen = 'end';
        renderEnd(state);
        showScreen('end');
        renderHud(state);
      };
      if (shotMode) finish();
      else window.setTimeout(finish, 800);
    }
    return;
  }
  typed = [];
  refreshPlay();
  showFeedback(result.message, 'bad');
  setStatus(result.message);
  playFail();
  if (result.over) {
    const finish = () => {
      screen = 'end';
      renderEnd(state);
      showScreen('end');
      renderHud(state);
    };
    if (shotMode) finish();
    else window.setTimeout(finish, 800);
  }
}

function onHint() {
  const result = useHint(state);
  if (!result.ok) {
    showFeedback(result.message, 'bad');
    return;
  }
  fillTyped(result.word);
  refreshPlay();
  showFeedback(`Hint: <strong>${result.word.toUpperCase()}</strong> swallows ${state.nest.toUpperCase()} (−15 points). Press Enter to nest it.`, 'good');
  playClick();
}

function onWild() {
  const result = useWild(state);
  if (!result.ok) {
    showFeedback(result.message, 'bad');
    return;
  }
  refreshPlay();
  showFeedback('Wild tile ★ joins the rack — it counts as any letter.', 'good');
  playClick();
}

function onPass() {
  const result = passTurn(state);
  if (!result.ok) {
    showFeedback(result.message, 'bad');
    return;
  }
  typed = [];
  refreshPlay();
  showFeedback('Passed — a life lost, and a fresh rack of tiles.', 'bad');
  playFail();
  if (result.over) {
    const finish = () => {
      screen = 'end';
      renderEnd(state);
      showScreen('end');
      renderHud(state);
    };
    if (shotMode) finish();
    else window.setTimeout(finish, 800);
  }
}

// ---- boot ----

function boot() {
  bindInput({
    active: () => screen === 'play' && !state.over,
    rackLetter: (index) => state.rack[index] ?? null,
    onLetter, onBackspace, onSubmit, onHint, onWild, onPass,
    onStart: startRun,
    onAgain: startFreshRun,
  });

  // The daily lines are static for the day; set them before any screen
  // (including ?shot= scenes) so the screenshots carry the replay reason.
  const day = dailyNumber();
  const howtoLine = document.getElementById('daily-line-howto');
  if (howtoLine) howtoLine.textContent = `Daily #${day} — the same starter and rack for everyone today. A fresh one arrives tomorrow.`;
  const endLine = document.getElementById('daily-line-end');
  if (endLine) endLine.textContent = `Daily #${day} — tomorrow brings a new starter and a new rack. Or play again now for a fresh random seed.`;

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot && SHOTS[shot]) {
    const seed = Number(params.get('seed') ?? '1') || 1;
    screen = applyShot(shot, seed, {
      setState(next, prev) {
        state = next;
        prevNest = prev;
      },
      setScreen(next) { screen = next; },
    });
    return;
  }

  // Normal play: the how-to screen first, a fresh run waiting behind it.
  showScreen('howto');
  renderHud(state);
  renderNestWord(state.nest, null);
  renderChain(state);
  renderRack(state);
  renderTyped('', '');
}

boot();
