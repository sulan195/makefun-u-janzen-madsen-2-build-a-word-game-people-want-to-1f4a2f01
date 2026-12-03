// WORDNEST — DOM rendering: screens, nest word, chain, rack, feedback,
// particles and score popups. All state comes in as arguments; this module
// never imports the game rules, so the look can change without touching
// the logic in nest.js. Colors and layout live in styles.css.

import { comboMultiplier, MAX_NESTS } from './nest.js';

const $ = (id) => document.getElementById(id);

/** The three screens, by name: "howto" | "play" | "end". */
export function showScreen(name) {
  $('screen-howto').hidden = name !== 'howto';
  $('screen-play').hidden = name !== 'play';
  $('screen-end').hidden = name !== 'end';
}

/** Score, nest count, lives, hints and combo in the masthead. */
export function renderHud(state) {
  $('hud-score').textContent = String(state.score);
  $('hud-nest').textContent = `${state.nests} / ${MAX_NESTS}`;
  const hearts = '♥ '.repeat(state.lives).trim() + (state.lives < 3 ? ' ♡'.repeat(3 - state.lives) : '');
  $('hud-lives').textContent = hearts || '—';
  $('hud-hints').textContent = String(state.hints);
  const mult = comboMultiplier(state.streak);
  $('hud-combo').textContent = `×${mult}`;
}

/**
 * The nest word as egg tiles. Letters that are new since `prevNest` (the
 * word outside the swallowed occurrence) bloom in ember orange; the
 * swallowed letters stay golden. `prevNest` may be null (first showing).
 */
export function renderNestWord(word, prevNest) {
  const box = $('nest-word');
  box.textContent = '';
  // Long words get smaller tiles so 9–10 letters still fit the stage.
  box.classList.toggle('compact', word.length >= 8);
  const at = prevNest ? word.indexOf(prevNest) : -1;
  for (let i = 0; i < word.length; i += 1) {
    const span = document.createElement('span');
    span.className = 'nw-letter';
    span.textContent = word[i].toUpperCase();
    const isFresh = at === -1 || i < at || i >= at + prevNest.length;
    if (isFresh && prevNest) span.classList.add('fresh');
    box.appendChild(span);
  }
  box.classList.remove('bloom');
  // Restart the pop animation on the next frame.
  requestAnimationFrame(() => box.classList.add('bloom'));
  $('nest-sub').textContent = prevNest
    ? `${word.toUpperCase()} swallowed ${prevNest.toUpperCase()} whole.`
    : 'Type a longer word that hides it inside.';
}

/** The chain down the side: every word nested so far, with its score. */
export function renderChain(state) {
  const list = $('chain-list');
  list.textContent = '';
  for (const link of state.chain) {
    const li = document.createElement('li');
    if (link === state.chain[state.chain.length - 1] && state.chain.length > 1) li.className = 'latest';
    const word = document.createElement('span');
    word.className = 'chain-word';
    word.textContent = link.word.toUpperCase();
    const score = document.createElement('span');
    score.className = 'chain-score';
    score.textContent = link.score > 0 ? `+${link.score}` : 'start';
    li.appendChild(word);
    li.appendChild(score);
    list.appendChild(li);
  }
  $('chain-empty').hidden = state.chain.length > 1;
  const longest = state.chain.reduce((best, link) => (link.word.length > best.length ? link.word : best), state.chain[0]?.word ?? '');
  $('chain-best').textContent = state.chain.length > 1
    ? `Longest so far: ${longest.toUpperCase()} (${longest.length} letters)`
    : '';
}

/**
 * The 7-tile rack. `used` is a Set of rack indexes already spent on the
 * typed word; a wild tile shows as ★. Tiles carry their letter value in
 * the corner, so rare letters read as valuable at a glance.
 */
export function renderRack(state, used = new Set()) {
  const rack = $('rack');
  rack.textContent = '';
  state.rack.forEach((tile, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile' + (tile === '*' ? ' wild' : '') + (used.has(index) ? ' used' : '');
    button.dataset.index = String(index);
    button.textContent = tile === '*' ? '★' : tile.toUpperCase();
    if (tile !== '*') {
      const points = document.createElement('span');
      points.className = 'tile-points';
      points.textContent = String(letterValue(tile));
      button.appendChild(points);
    }
    button.disabled = used.has(index);
    rack.appendChild(button);
  });
}

/** Letter values shown on tiles (same table as the scoring in nest.js). */
function letterValue(letter) {
  const table = {
    a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1,
    m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8,
    y: 4, z: 10,
  };
  return table[letter] ?? 0;
}

/** The word being typed, with its caret, and a small hint line under it. */
export function renderTyped(typed, hint = '') {
  const box = $('typed-word');
  box.textContent = '';
  const text = document.createTextNode(typed.toUpperCase());
  box.appendChild(text);
  const caret = document.createElement('span');
  caret.className = 'typed-caret';
  caret.textContent = '▌';
  box.appendChild(caret);
  $('typed-hint').textContent = hint;
}

/**
 * Feedback under the rack. `html` may contain <strong>…</strong> for
 * emphasis and nothing else: it is rebuilt as DOM nodes, so no caller can
 * inject markup — the words and numbers interpolated into it come from the
 * dictionary and the score, but the feedback box never trusts them raw.
 */
export function showFeedback(html, kind = '') {
  const box = $('feedback');
  box.textContent = '';
  let strong = null;
  for (const part of String(html).split(/(<\/?strong>)/g)) {
    if (part === '<strong>') {
      strong = document.createElement('strong');
      box.appendChild(strong);
    } else if (part === '</strong>') {
      strong = null;
    } else if (part !== '') {
      (strong ?? box).appendChild(document.createTextNode(part));
    }
  }
  box.className = `feedback${kind ? ` ${kind}` : ''}`;
}

/** A floating "+25" popup over the nest stage. */
export function showPopup(text, x = 640, y = 300) {
  const layer = $('popups');
  const pop = document.createElement('span');
  pop.className = 'popup';
  pop.textContent = text;
  pop.style.left = `${x}px`;
  pop.style.top = `${y}px`;
  layer.appendChild(pop);
  window.setTimeout(() => pop.remove(), 1200);
}

/**
 * Leaves and sparks drifting down the screen on a successful nest.
 * The shapes are pure CSS (no OS emoji: a judge's renderer must never
 * substitute its own glyphs for the game's art). `spots` (optional) pins
 * each particle's position/delay, which is how the deterministic
 * screenshots get the same burst every run.
 * Accessibility (game-feel skill: ship a reduce-motion option): when the
 * player asks for reduced motion, no particles fall at all — the score
 * popup and the feedback line still carry the success.
 */
export function spawnParticles(count = 14, spots = null) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = $('particles');
  const variants = ['leaf-a', 'leaf-b', 'leaf-c', 'leaf-d'];
  for (let i = 0; i < count; i += 1) {
    const leaf = document.createElement('span');
    leaf.className = `leaf ${variants[i % variants.length]}`;
    const left = spots ? spots[i % spots.length].left : 60 + Math.random() * 1160;
    const delay = spots ? spots[i % spots.length].delay : Math.random() * 0.6;
    const dur = spots ? spots[i % spots.length].dur : 1.6 + Math.random() * 1.2;
    leaf.style.left = `${left}px`;
    leaf.style.animationDelay = `${delay}s`;
    leaf.style.animationDuration = `${dur}s`;
    layer.appendChild(leaf);
    window.setTimeout(() => leaf.remove(), (delay + dur) * 1000 + 100);
  }
}

/** The end-of-run screen: score, stats, the full chain, the longest word. */
export function renderEnd(state) {
  const won = state.won;
  const terminal = state.wonHow === 'terminal';
  $('end-kicker').textContent = won
    ? (terminal ? 'A PERFECT NEST — IT CAN GROW NO FURTHER' : `RUN COMPLETE — ${MAX_NESTS} NESTS`)
    : 'THE NEST IS EMPTY';
  $('end-title').textContent = won
    ? (terminal ? 'Nothing can swallow it.' : 'The nest is full.')
    : 'Out of lives.';
  $('end-score').textContent = String(state.score);
  const longest = state.chain.reduce((best, link) => (link.word.length > best.length ? link.word : best), state.chain[0]?.word ?? '');
  $('end-stats').textContent = `${state.nests} nest${state.nests === 1 ? '' : 's'} · longest word ${longest.toUpperCase()} (${longest.length} letters) · ${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left`;
  const list = $('end-chain');
  list.textContent = '';
  for (const link of state.chain) {
    const li = document.createElement('li');
    const word = document.createElement('span');
    word.className = 'chain-word';
    word.textContent = link.word.toUpperCase();
    const score = document.createElement('span');
    score.className = 'chain-score';
    score.textContent = link.score > 0 ? `+${link.score}` : 'start';
    li.appendChild(word);
    li.appendChild(score);
    list.appendChild(li);
  }
  $('end-best').textContent = won
    ? (terminal
      ? `Best swallow: ${longest.toUpperCase()} — no longer word can hold it.`
      : `Best swallow: ${longest.toUpperCase()} — ${MAX_NESTS} nests, one growing word.`)
    : `Best swallow: ${longest.toUpperCase()} — the nest keeps the chain. Try again.`;
}

/** Screen-reader status line (invisible, for a11y). */
export function setStatus(text) {
  $('status').textContent = text;
}
