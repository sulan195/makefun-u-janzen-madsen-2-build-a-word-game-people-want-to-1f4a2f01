// WORDNEST rules: nesting, rack, scoring, lives, hints, wild, pass, wins.
// Runs with: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRun, submitWord, useHint, useWild, passTurn, rackCoverage,
  scoreNest, longestWord, summarize, previewNest, legalSuperstrings,
  dailyNumber, dailySeed, MAX_NESTS, START_LIVES,
} from '../game/src/nest.js';
import { isWord, superstrings } from '../game/src/words.js';

/** A run staged at ART with a rack that can build the scripted chain. */
function stagedRun() {
  const state = createRun(1);
  state.nest = 'art';
  state.chain = [{ word: 'art', score: 0 }];
  state.rack = ['p', 'e', 'a', 'r', 't', 's', 'n'];
  return state;
}

test('a new word must swallow the nest word whole and be longer', () => {
  const state = stagedRun();
  // "trap" contains "tra", not "art" — rejected, costs a life.
  const bad = submitWord(state, 'trap');
  assert.equal(bad.ok, false);
  assert.equal(bad.reason, 'swallow');
  assert.equal(state.lives, START_LIVES - 1);
  // "art" itself is not longer — rejected.
  assert.equal(submitWord(state, 'art').ok, false);
  assert.equal(submitWord(state, 'art').reason, 'short');
});

test('unknown words are rejected, real words nest', () => {
  const state = stagedRun();
  state.rack = ['z', 'z', 'z', 'q', 'q', 'j', 'x'];
  assert.equal(submitWord(state, 'zartz').reason, 'unknown');
  state.rack = ['p', 'e', 'a', 'r', 't', 's', 'n'];
  const ok = submitWord(state, 'part');
  assert.equal(ok.ok, true);
  assert.equal(ok.gained, 19); // 4^2 + P(3), streak 1 x1.0
  assert.equal(state.nest, 'part');
  assert.equal(state.score, 19);
});

test('rack tiles are consumed and refilled; missing letters are named', () => {
  const state = stagedRun();
  state.rack = ['a', 'e', 'i', 'o', 'u', 's', 't']; // no P anywhere
  const res = submitWord(state, 'part');
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'rack');
  assert.match(res.message, /P tile/);
  // After a success the rack is back to 7 tiles.
  state.rack = ['p', 'e', 'a', 'r', 't', 's', 'n'];
  submitWord(state, 'part');
  assert.equal(state.rack.length, 7);
});

test('scoring: length squared + rare letters, times the streak multiplier', () => {
  assert.equal(scoreNest('part', 'art', 1), 19); // (16+3) x1.0
  assert.equal(scoreNest('apart', 'part', 2), 33); // (25+1) x1.25 = 32.5 -> 33
  assert.equal(scoreNest('apartment', 'apart', 3), 131); // (81+6) x1.5 = 130.5 -> 131
  assert.equal(scoreNest('scared', 'cared', 3), 56); // (36+1) x1.5 = 55.5 -> 56
  assert.equal(scoreNest('swinging', 'swing', 3), 102); // (64+4) x1.5
});

test('the scripted chain wins by nests with the exact final score', () => {
  const state = stagedRun();
  const steps = [
    ['part', ['p', 'e', 'a', 'r', 't', 's', 'n']],
    ['apart', ['a', 'e', 'i', 'o', 'u', 's', 't']],
    ['apartment', ['m', 'e', 'n', 't', 'a', 'r', 's']],
  ];
  for (const [word, rack] of steps) {
    state.rack = [...rack];
    const res = submitWord(state, word);
    assert.equal(res.ok, true, `${word} should nest: ${res.message ?? ''}`);
  }
  assert.equal(state.over, true);
  assert.equal(state.won, true);
  assert.equal(state.wonHow, 'nests');
  assert.equal(state.nests, MAX_NESTS);
  assert.equal(state.score, 19 + 33 + 131);
  assert.equal(longestWord(state), 'apartment');
  assert.deepEqual(summarize(state).chain, ['art', 'part', 'apart', 'apartment']);
});

test('a word no longer word can legally swallow ends the run as a win', () => {
  // BEATEN has no superstring at all. APARTMENT's only superstring is its
  // banned plural, so it is terminal too — a run that reaches it wins.
  assert.deepEqual(superstrings('beaten'), []);
  assert.deepEqual(legalSuperstrings('apartment'), []);
  const state = createRun(7);
  state.nest = 'eat';
  state.chain = [{ word: 'eat', score: 0 }];
  state.rack = ['b', 'e', 'a', 'r', 't', 's', 'n'];
  assert.equal(submitWord(state, 'beat').ok, true);
  state.rack = ['e', 'n', 'a', 'r', 't', 's', 'o'];
  const res = submitWord(state, 'beaten');
  assert.equal(res.ok, true);
  assert.equal(state.over, true);
  assert.equal(state.won, true);
  assert.equal(state.wonHow, 'terminal');
  assert.equal(state.nests, 2);
});

test('three failures end the run; a success keeps it alive', () => {
  const state = stagedRun();
  submitWord(state, 'zzz');
  submitWord(state, 'qqq');
  const last = submitWord(state, 'xxx');
  assert.equal(last.over, true);
  assert.equal(state.won, false);
  assert.equal(state.lives, 0);
});

test('hint reveals the shortest buildable nest and costs 15 points', () => {
  const state = stagedRun();
  state.score = 40;
  const hint = useHint(state);
  assert.equal(hint.ok, true);
  assert.equal(isWord(hint.word), true);
  assert.equal(state.nest === 'art' && hint.word.includes('art'), true);
  assert.equal(hint.word, 'part'); // shortest LEGAL buildable superstring of ART (ARTS is a banned plural)
  assert.equal(state.hints, 2);
  assert.equal(state.score, 25);
  // A rack that fits no superstring: the hint is free and says so.
  state.rack = ['q', 'q', 'j', 'x', 'z', 'v', 'w'];
  const stuck = useHint(state);
  assert.equal(stuck.ok, false);
  assert.equal(state.hints, 2); // not charged
});

test('wild tile stands for any missing letter, once per run', () => {
  const state = stagedRun();
  state.rack = ['a', 'e', 'i', 'o', 'u', 's', 't']; // no P
  assert.equal(useWild(state).ok, true);
  assert.equal(state.rack.includes('*'), true);
  assert.equal(useWild(state).ok, false); // spent
  const res = submitWord(state, 'part');
  assert.equal(res.ok, true); // the wild covered the P
});

test('pass costs a life, breaks the streak and redraws the rack', () => {
  const state = stagedRun();
  state.streak = 2;
  const before = [...state.rack];
  const res = passTurn(state);
  assert.equal(res.ok, true);
  assert.equal(state.lives, START_LIVES - 1);
  assert.equal(state.streak, 0);
  assert.equal(state.rack.length, 7);
  assert.notDeepEqual(state.rack, before);
});

test('rack coverage: nest letters are free, the rest need tiles', () => {
  const cover = rackCoverage('apart', 'part', ['a', 'e', 'i', 'o', 'u', 's', 't']);
  assert.equal(cover.ok, true);
  assert.deepEqual(cover.used, [0]); // only the A comes from the rack
  const wild = rackCoverage('part', 'art', ['*', 'e', 'i', 'o', 'u', 's', 't']);
  assert.equal(wild.ok, true);
  const missing = rackCoverage('part', 'art', ['a', 'e', 'i', 'o', 'u', 's', 't']);
  assert.equal(missing.ok, false);
  assert.equal(missing.missing, 'p');
});

test('a lone -S is not a nest: the plural exploit is closed', () => {
  // Before the fix, ACT → ACTS, EAT → EATS and BAR → BARS each won a run
  // in a single move: the plural is a real word with no superstring, so
  // the terminal-win rule crowned it. All three are refused now.
  for (const [starter, plural] of [['act', 'acts'], ['eat', 'eats'], ['bar', 'bars']]) {
    const state = createRun(7);
    state.nest = starter;
    state.chain = [{ word: starter, score: 0 }];
    state.rack = ['s', 'e', 'a', 'r', 't', 'n', 'o'];
    const res = submitWord(state, plural);
    assert.equal(res.ok, false, `${starter} -> ${plural} must be refused`);
    assert.equal(res.reason, 'plural');
    assert.equal(state.lives, START_LIVES - 1); // costs a life, like any wrong word
    assert.equal(state.over, false);
  }
  // The old climax step is refused too: APARTMENT → APARTMENTS is a plural.
  const late = createRun(7);
  late.nest = 'apartment';
  late.chain = [
    { word: 'art', score: 0 }, { word: 'part', score: 19 },
    { word: 'apart', score: 33 }, { word: 'apartment', score: 131 },
  ];
  late.nests = 2;
  late.rack = ['s', 'a', 'e', 'i', 'o', 'u', 't'];
  assert.equal(submitWord(late, 'apartments').reason, 'plural');
});

test('prefix-S words still nest; only the trailing -S is banned', () => {
  // CAR → SCAR adds an S in front and makes a genuinely different word.
  const state = createRun(7);
  state.nest = 'car';
  state.chain = [{ word: 'car', score: 0 }];
  state.rack = ['s', 'e', 'a', 'r', 't', 'n', 'o'];
  assert.equal(submitWord(state, 'scar').ok, true);
  assert.equal(state.nest, 'scar');
});

test('previewNest validates without costing a life', () => {
  const state = stagedRun();
  assert.equal(previewNest(state, 'part').ok, true);
  assert.equal(previewNest(state, 'zartz').reason, 'unknown');
  assert.equal(previewNest(state, 'trap').reason, 'swallow');
  const s2 = stagedRun();
  s2.nest = 'part';
  s2.chain = [{ word: 'art', score: 0 }, { word: 'part', score: 19 }];
  assert.equal(previewNest(s2, 'parts').reason, 'plural');
  assert.equal(state.lives, START_LIVES); // untouched by previewing
  assert.equal(s2.lives, START_LIVES);
});

test('dailyNumber is stable within a day and advances the next day', () => {
  assert.equal(dailyNumber(new Date('2026-12-03T00:00:00Z')), 3);
  assert.equal(dailyNumber(new Date('2026-12-03T23:59:59Z')), 3);
  assert.equal(dailyNumber(new Date('2026-12-04T00:00:00Z')), 4);
  assert.equal(dailySeed(new Date('2026-12-03T12:00:00Z')), 3);
  // Same daily seed, same opening run — the daily puzzle is shared.
  const a = createRun(dailySeed(new Date('2026-12-03T09:00:00Z')));
  const b = createRun(dailySeed(new Date('2026-12-03T21:00:00Z')));
  assert.equal(a.nest, b.nest);
  assert.deepEqual(a.rack, b.rack);
});
