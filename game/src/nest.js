// WORDNEST — run state, nest rules, scoring, lives, hints, wild tile.
//
// Pure logic: no DOM, no network, no Math.random outside the seeded RNG, so
// Node tests can import this file directly and replay a run exactly.
// The one rule that matters: a new word must contain the nest word as a
// contiguous substring and be longer — it swallows the old word whole.
// The nest word's letters are free; every other letter must come from the
// player's 7-tile rack. A wild tile (stored as '*' in the rack, drawn as ★)
// stands for any letter.

import { STARTERS, isWord, superstrings } from './words.js';

/** A run is 3 successful nests. Three is the deepest a chain can grow from
 *  a 3-letter starter in this dictionary once lazy plurals are banned (e.g.
 *  ART → PART → APART → APARTMENT), so the target is always reachable — and
 *  a word that no longer word can legally swallow ends the run as a win
 *  instead (see submitWord). */
export const MAX_NESTS = 3;
/** A wrong word or a pass costs one of these. */
export const START_LIVES = 3;
/** Hints per run; each reveals one valid nest and costs 15 points. */
export const START_HINTS = 3;
export const HINT_COST = 15;
/** Wild tiles per run; each counts as any letter. */
export const START_WILDS = 1;
/** Tiles on the rack. */
export const RACK_SIZE = 7;

/** Letter values, Scrabble-style: rare letters pay extra. */
export const LETTER_POINTS = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1,
  m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8,
  y: 4, z: 10,
};

/** Points for one letter; unknown letters are worth nothing. */
export function letterPoints(letter) {
  return LETTER_POINTS[letter] ?? 0;
}

/** Streak multiplier: 1st nest in a row x1.0, 2nd x1.25, 3rd x1.5, 4th+ x2.0. */
export function comboMultiplier(streak) {
  if (streak >= 4) return 2.0;
  if (streak === 3) return 1.5;
  if (streak === 2) return 1.25;
  return 1.0;
}

/** Tile frequencies in the bag (98 tiles, Scrabble-style counts). */
export const BAG_COUNTS = {
  a: 9, b: 2, c: 2, d: 4, e: 12, f: 2, g: 3, h: 2, i: 9, j: 1, k: 1, l: 4,
  m: 2, n: 6, o: 8, p: 2, q: 1, r: 6, s: 4, t: 6, u: 4, v: 2, w: 2, x: 1,
  y: 2, z: 1,
};

/** Small deterministic RNG (mulberry32): same seed, same bag, same rack. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh shuffled bag from the seed's RNG. */
export function makeBag(rng) {
  const tiles = [];
  for (const [letter, count] of Object.entries(BAG_COUNTS)) {
    for (let i = 0; i < count; i += 1) tiles.push(letter);
  }
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  return tiles;
}

/**
 * Start a run. `seed` drives the starter word and every tile draw, so a
 * screenshot scene with a fixed seed always shows the same rack and chain.
 * With no seed, the run starts from a random one (reported on the state).
 */
export function createRun(seed = Math.floor(Math.random() * 2 ** 31)) {
  const rng = makeRng(seed);
  const bag = makeBag(rng);
  const starter = STARTERS[Math.floor(rng() * STARTERS.length)];
  const state = {
    seed,
    nest: starter,
    // The chain opens with the starter word itself (score 0); every nest
    // after it appends a longer word that swallowed it.
    chain: [{ word: starter, score: 0 }],
    rack: [],
    bag,
    discards: [],
    lives: START_LIVES,
    hints: START_HINTS,
    wilds: START_WILDS,
    score: 0,
    streak: 0,
    nests: 0,
    over: false,
    won: false,
    wonHow: null,
    lastGain: 0,
  };
  drawToFull(state, rng);
  state.rng = rng;
  return state;
}

/** Draw tiles until the rack holds RACK_SIZE (reshuffling discards if needed). */
export function drawToFull(state, rng = state.rng) {
  while (state.rack.length < RACK_SIZE) {
    if (state.bag.length === 0) {
      if (state.discards.length === 0) break;
      state.bag = state.discards;
      state.discards = [];
      for (let i = state.bag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1));
        [state.bag[i], state.bag[j]] = [state.bag[j], state.bag[i]];
      }
    }
    state.rack.push(state.bag.pop());
  }
  return state.rack;
}

/**
 * Which rack tiles cover `word` once the nest word's letters are taken as
 * free? The nest word appears in `word` at its first occurrence; every other
 * letter must match an unused rack tile, or a wild tile ("*"). Returns the
 * indexes of the rack tiles used, or null with the first letter that cannot
 * be covered. Rack tiles are consumed only by a successful nest.
 */
export function rackCoverage(word, nest, rack) {
  const at = word.indexOf(nest);
  if (at === -1) return { ok: false, missing: null };
  const needed = word.slice(0, at) + word.slice(at + nest.length);
  const used = [];
  const free = rack.map((tile, index) => ({ tile, index }));
  for (const letter of needed) {
    let pick = free.findIndex((entry) => entry.tile === letter);
    if (pick === -1) pick = free.findIndex((entry) => entry.tile === '*');
    if (pick === -1) return { ok: false, missing: letter };
    used.push(free[pick].index);
    free.splice(pick, 1);
  }
  return { ok: true, used, needed };
}

/**
 * Score for nesting `word` over `nest` at the given streak (streak counts
 * this success): the square of the new length, plus the letter values of
 * the new letters only, times the streak multiplier.
 */
export function scoreNest(word, nest, streak) {
  const at = word.indexOf(nest);
  const fresh = word.slice(0, at) + word.slice(at + nest.length);
  let rare = 0;
  for (const letter of fresh) rare += letterPoints(letter);
  const base = word.length * word.length + rare;
  return Math.round(base * comboMultiplier(streak));
}

/**
 * The lazy-plural rule (panel finding, verified 3 Dec 2026): a new word
 * that is just the nest word plus a trailing -S (ACT → ACTS, EAT → EATS,
 * BAR → BARS) is not a nest — it is a free letter, and for three of the
 * eight starters it wins the whole run in a single move. A lone -S must
 * grow the word, not just pluralize it. Prefix-S words (CAR → SCAR) are
 * genuinely different words and stay legal.
 */
export function isPluralStep(word, nest) {
  return word === `${nest}s`;
}

/**
 * The nest word's legal continuations: every superstring except a lazy
 * plural. The terminal-win check and the hint must use this, not the raw
 * superstrings — otherwise a word whose only longer word is its plural
 * (APARTMENT → APARTMENTS) would strand the player with no legal move
 * and no win.
 */
export function legalSuperstrings(word) {
  return superstrings(word).filter((cand) => !isPluralStep(cand, word));
}

/**
 * Validate a candidate nest WITHOUT touching the run: the same checks
 * submitWord enforces, minus the life cost. The UI uses it for a live
 * hint, so the player sees a doomed word before spending a life on it.
 * Returns `{ ok: true }` or `{ ok: false, reason, message }`.
 */
export function previewNest(state, word) {
  const w = String(word ?? '').toLowerCase().trim();
  if (w.length === 0) return { ok: false, reason: 'empty', message: 'Type a word first.' };
  if (!/^[a-z]+$/.test(w)) return { ok: false, reason: 'letters', message: 'Letters only — no numbers or symbols.' };
  if (w.length <= state.nest.length) {
    return { ok: false, reason: 'short', message: `Too short — your word must be longer than ${state.nest.toUpperCase()}.` };
  }
  if (!w.includes(state.nest)) {
    return { ok: false, reason: 'swallow', message: `It must swallow ${state.nest.toUpperCase()} whole — those letters, in order, inside your word.` };
  }
  if (isPluralStep(w, state.nest)) {
    return { ok: false, reason: 'plural', message: `Adding only -S doesn't count — grow the word, don't just pluralize it.` };
  }
  if (!isWord(w)) {
    return { ok: false, reason: 'unknown', message: `${w.toUpperCase()} is not in the dictionary.` };
  }
  const cover = rackCoverage(w, state.nest, state.rack);
  if (!cover.ok) {
    return { ok: false, reason: 'rack', message: `You need a ${cover.missing.toUpperCase()} tile for that — the rack does not have one.` };
  }
  return { ok: true };
}

/** The daily challenge: one shared puzzle per UTC day, counting from the
 *  competition's opening week. The same number is the run's seed, so every
 *  player who starts the day gets the same starter and the same rack. */
const DAILY_EPOCH_UTC = Date.UTC(2026, 11, 1);
export function dailyNumber(date = new Date()) {
  const dayUtc = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.floor((dayUtc - DAILY_EPOCH_UTC) / 86400000) + 1;
}
export function dailySeed(date = new Date()) {
  return dailyNumber(date);
}

/**
 * Try to nest `word`. Returns a result object the UI turns into feedback:
 * `{ ok: true, gained, ... }` on success, `{ ok: false, reason, message }`
 * on failure (a failure costs a life). `word` is case-insensitive.
 */
export function submitWord(state, word) {
  if (state.over) return { ok: false, reason: 'over', message: 'This run is over — start a new nest.' };
  const check = previewNest(state, word);
  if (!check.ok) return fail(state, check.reason, check.message);
  const w = String(word).toLowerCase().trim();
  // previewNest already proved the rack covers the word; recompute the
  // tile indexes so the success path can consume them.
  const cover = rackCoverage(w, state.nest, state.rack);

  // Success: consume the tiles, grow the nest, pay the score, refill.
  const usedSet = new Set(cover.used);
  const spent = state.rack.filter((_, i) => usedSet.has(i));
  state.rack = state.rack.filter((_, i) => !usedSet.has(i));
  state.discards.push(...spent);
  state.streak += 1;
  const gained = scoreNest(w, state.nest, state.streak);
  state.score += gained;
  state.lastGain = gained;
  state.nest = w;
  state.nests += 1;
  state.chain.push({ word: w, score: gained });
  drawToFull(state);
  if (state.nests >= MAX_NESTS) {
    state.over = true;
    state.won = true;
    state.wonHow = 'nests';
  } else if (legalSuperstrings(w).length === 0) {
    // The new nest word cannot be legally swallowed by any longer word:
    // the nest is grown as far as it goes, and the run ends as a win,
    // not a trap. (A word whose only superstring is its own plural, e.g.
    // APARTMENT → APARTMENTS, counts as terminal: the plural is banned.)
    state.over = true;
    state.won = true;
    state.wonHow = 'terminal';
  }
  return {
    ok: true, gained, word: w, streak: state.streak,
    multiplier: comboMultiplier(state.streak), nests: state.nests,
    score: state.score, won: state.won, over: state.over,
  };
}

/** Shared failure path: a wrong word costs a life and breaks the streak. */
function fail(state, reason, message) {
  state.lives -= 1;
  state.streak = 0;
  if (state.lives <= 0) {
    state.over = true;
    state.won = false;
  }
  return { ok: false, reason, message, lives: state.lives, over: state.over };
}

/**
 * Spend a hint: reveal the shortest valid nest that the current rack can
 * actually build. Costs HINT_COST points (score never drops below 0).
 * When no nest fits the rack, the hint is free and says so — passing or
 * the wild tile is the way out.
 */
export function useHint(state) {
  if (state.over) return { ok: false, message: 'This run is over.' };
  if (state.hints <= 0) return { ok: false, message: 'No hints left.' };
  for (const cand of legalSuperstrings(state.nest)) {
    if (rackCoverage(cand, state.nest, state.rack).ok) {
      state.hints -= 1;
      state.score = Math.max(0, state.score - HINT_COST);
      return { ok: true, word: cand, hints: state.hints, score: state.score };
    }
  }
  return { ok: false, message: 'No nest fits this rack — pass (Esc) to redraw, or play the wild tile (W).' };
}

/**
 * Spend the run's wild tile: a ★ tile joins the rack and stands for any
 * letter. Returns false when the wild is already spent or the run is over.
 */
export function useWild(state) {
  if (state.over) return { ok: false, message: 'This run is over.' };
  if (state.wilds <= 0) return { ok: false, message: 'The wild tile is already spent.' };
  state.wilds -= 1;
  state.rack.push('*');
  return { ok: true, wilds: state.wilds };
}

/**
 * Pass: lose a life, break the streak, and redraw a fresh rack — the escape
 * hatch when no nest fits the tiles in hand.
 */
export function passTurn(state) {
  if (state.over) return { ok: false, message: 'This run is over.' };
  state.discards.push(...state.rack);
  state.rack = [];
  state.lives -= 1;
  state.streak = 0;
  drawToFull(state);
  if (state.lives <= 0) {
    state.over = true;
    state.won = false;
  }
  return { ok: true, lives: state.lives, over: state.over };
}

/** The longest word in the chain — the run's showpiece. */
export function longestWord(state) {
  return state.chain.reduce((best, link) => (link.word.length > best.length ? link.word : best), state.chain[0].word);
}

/** One-line summary for the end screen and the logs. */
export function summarize(state) {
  return {
    score: state.score, nests: state.nests, lives: state.lives,
    longest: longestWord(state), chain: state.chain.map((link) => link.word),
    won: state.won, over: state.over,
  };
}
