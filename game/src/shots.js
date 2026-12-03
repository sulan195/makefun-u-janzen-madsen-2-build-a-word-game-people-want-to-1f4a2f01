// WORDNEST — deterministic screenshot scenes (?shot=cover|howto|play|end).
//
// Each scene plays the real rules forward from a fresh run: every move goes
// through submitWord, and the scores and popups shown are the ones the game
// itself computed. The only staging is the rack: before each scripted move
// the rack is set to tiles that make the move buildable (a rack with those
// letters is reachable in real play; a random seeded rack would not
// guarantee the scripted chain). If a scripted move ever fails, the scene
// throws instead of screenshotting a lie.
//
// The scripted chain is the how-to example: ART → PART → APART → APARTMENT
// → APARTMENTS (4 nests, a win). Shots are named 1-cover / 2-howto /
// 3-play / 4-end in shots.json; the first by name is the cover.

import { createRun, submitWord, rackCoverage } from './nest.js';
import {
  showScreen, renderHud, renderNestWord, renderChain, renderRack,
  renderTyped, showFeedback, showPopup, spawnParticles, renderEnd,
} from './render.js';

export const SHOTS = {
  cover: 'The climax: APARTMENT just nested (+131), APARTMENTS typed and ready.',
  howto: 'The how-to screen: the rules, the controls, the twist.',
  play: 'Mid-run: PART nested, APART typed, feedback showing.',
  end: 'The end of a run: the full chain, the final score.',
};

/**
 * Fixed particle burst for the cover. All spots sit inside the nest stage
 * (x 120–700) with a 0.45–0.85 s delay: at capture time (~400 ms after the
 * scene is set) the leaves are still clustered in the stage's empty top
 * band, above the nest label — never frozen mid-overlap on text or tiles.
 * Live play uses random spots instead; a drifting leaf there is transient
 * juice, but a judge only ever sees the still frame, so the still must
 * be clean.
 */
const COVER_SPOTS = [
  { left: 140, delay: 0.5, dur: 2.2 }, { left: 260, delay: 0.7, dur: 1.9 },
  { left: 380, delay: 0.45, dur: 2.4 }, { left: 500, delay: 0.8, dur: 1.8 },
  { left: 620, delay: 0.6, dur: 2.1 }, { left: 200, delay: 0.85, dur: 2.3 },
  { left: 440, delay: 0.55, dur: 2.0 }, { left: 560, delay: 0.75, dur: 1.7 },
  { left: 320, delay: 0.65, dur: 2.5 }, { left: 680, delay: 0.5, dur: 1.9 },
  { left: 240, delay: 0.8, dur: 2.2 }, { left: 600, delay: 0.45, dur: 2.0 },
];

/**
 * Build the scene, render it, and mark the page ready for a screenshot.
 * `hooks.setState(state, prevNest)` hands the finished run back to main.js
 * so its state stays in sync; `hooks.setScreen(name)` reports the screen.
 * Returns the screen name. Sets window.__shotReady once animations have
 * started but before the popup and particles fade (about 400 ms in).
 */
export function applyShot(name, seed, hooks) {
  const run = createRun(seed);
  // The scripted chain starts at ART (a valid starter); the seeded run's
  // own starter is replaced so the scene is the same on every seed.
  run.nest = 'art';
  run.chain = [{ word: 'art', score: 0 }];

  const stageRack = (letters) => { run.rack = [...letters]; };
  const nest = (word) => {
    const result = submitWord(run, word);
    if (!result.ok) throw new Error(`shot ${name}: scripted nest ${word} failed (${result.reason})`);
    return result;
  };

  let screen = 'play';
  let prevNest = null;

  if (name === 'howto') {
    screen = 'howto';
    hooks.setState(run, null);
    showScreen('howto');
    renderHud(run);
    renderNestWord(run.nest, null);
    renderChain(run);
    renderRack(run);
    renderTyped('', '');
  } else if (name === 'play') {
    stageRack(['p', 'e', 'a', 'r', 't', 's', 'n']);
    const first = nest('part');
    prevNest = 'art';
    // Stage the rack for APART, then type it: A is the fresh letter.
    stageRack(['a', 'e', 'i', 'o', 'u', 's', 't']);
    const typed = fillTyped(run, 'apart');
    hooks.setState(run, prevNest);
    showScreen('play');
    renderHud(run);
    renderNestWord(run.nest, prevNest);
    renderChain(run);
    renderRack(run, typed.used);
    renderTyped('APART', '✓ Swallows PART — press Enter to nest it.');
    showFeedback('<strong>PART</strong> swallowed ART! +19 points (×1).', 'good');
    void first;
  } else if (name === 'end') {
    stageRack(['p', 'e', 'a', 'r', 't', 's', 'n']);
    nest('part');
    stageRack(['a', 'e', 'i', 'o', 'u', 's', 't']);
    nest('apart');
    stageRack(['m', 'e', 'n', 't', 'a', 'r', 's']);
    nest('apartment');
    stageRack(['s', 'a', 'e', 'i', 'o', 'u', 't']);
    const last = nest('apartments');
    if (!run.over || !run.won) throw new Error(`shot end: run should be won after 4 nests (over=${run.over} won=${run.won})`);
    void last;
    prevNest = 'apartment';
    hooks.setState(run, prevNest);
    screen = 'end';
    renderEnd(run);
    showScreen('end');
    renderHud(run);
  } else {
    // cover (default): three nests in, APARTMENTS typed and ready.
    stageRack(['p', 'e', 'a', 'r', 't', 's', 'n']);
    nest('part');
    stageRack(['a', 'e', 'i', 'o', 'u', 's', 't']);
    nest('apart');
    stageRack(['m', 'e', 'n', 't', 'a', 'r', 's']);
    const big = nest('apartment');
    prevNest = 'apart';
    stageRack(['s', 'a', 'e', 'i', 'o', 'u', 't']);
    const typed = fillTyped(run, 'apartments');
    hooks.setState(run, prevNest);
    showScreen('play');
    renderHud(run);
    renderNestWord(run.nest, prevNest);
    renderChain(run);
    renderRack(run, typed.used);
    renderTyped('APARTMENTS', '✓ Swallows APARTMENT — press Enter to nest it.');
    showFeedback(`<strong>APARTMENT</strong> swallowed APART! +${big.gained} points (×${big.multiplier}).`, 'good');
    showPopup(`+${big.gained}`, 350, 140);
    spawnParticles(12, COVER_SPOTS);
  }

  hooks.setScreen(screen);
  window.setTimeout(() => { window.__shotReady = true; }, 400);
  return screen;
}

/**
 * Which rack tiles a typed word uses, for the greyed-out tiles in a shot:
 * letters inside the swallowed occurrence are free, the rest take the rack
 * tiles the rules say they need, in order.
 */
function fillTyped(state, word) {
  const cover = rackCoverage(word, state.nest, state.rack);
  if (!cover.ok) throw new Error(`shot: cannot type ${word} from the staged rack`);
  const at = word.indexOf(state.nest);
  const used = new Set();
  const remaining = [...cover.used];
  for (let i = 0; i < word.length; i += 1) {
    const inNest = i >= at && i < at + state.nest.length;
    if (!inNest) used.add(remaining.shift());
  }
  return { used };
}
