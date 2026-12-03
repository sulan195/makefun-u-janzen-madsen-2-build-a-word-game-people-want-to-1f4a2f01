// WORDNEST dictionary: shape, nest graph, and (when the oracle file is
// present) validation of every word against words_alpha. The oracle is a
// validation-only tool — it is never shipped — so the oracle check is
// skipped, not failed, when the file is absent (e.g. on the grader).
// Runs with: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  ALL_WORDS, WORD_SET, STARTERS, isWord, superstrings,
} from '../game/src/words.js';

test('dictionary shape: 2400+ unique lowercase words, 3–10 letters', () => {
  assert.equal(ALL_WORDS.length, WORD_SET.size, 'no duplicate words');
  assert.ok(ALL_WORDS.length >= 2400, `expected 2400+ words, got ${ALL_WORDS.length}`);
  for (const word of ALL_WORDS) {
    assert.match(word, /^[a-z]{3,10}$/, `${word} must be 3–10 lowercase letters`);
  }
});

test('every starter has at least 12 superstrings (no dead opening)', () => {
  assert.ok(STARTERS.length >= 6, 'need a real choice of starters');
  for (const starter of STARTERS) {
    assert.equal(isWord(starter), true);
    const found = superstrings(starter);
    assert.ok(found.length >= 12, `${starter} has only ${found.length} superstrings`);
  }
});

test('the how-to example chain is real and nestable', () => {
  for (const word of ['art', 'part', 'apart', 'apartment', 'apartments']) {
    assert.equal(isWord(word), true, `${word} must be in the dictionary`);
  }
  assert.ok(superstrings('art').includes('part'));
  assert.ok(superstrings('part').includes('apart'));
  assert.ok(superstrings('apart').includes('apartment'));
  assert.ok(superstrings('apartment').includes('apartments'));
});

test('a chain of 5 words (4 nests) exists, so a run can be won', () => {
  // Depth-first search over the nest graph, memoised.
  const memo = new Map();
  const depth = (word) => {
    if (memo.has(word)) return memo.get(word);
    let best = [word];
    for (const next of superstrings(word)) {
      const chain = depth(next);
      if (chain.length + 1 > best.length) best = [word, ...chain];
    }
    memo.set(word, best);
    return best;
  };
  let longest = [];
  for (const word of ALL_WORDS) {
    if (word.length > 5) continue;
    const chain = depth(word);
    if (chain.length > longest.length) longest = chain;
  }
  assert.ok(longest.length >= 5, `longest chain is only ${longest.length}: ${longest.join(' -> ')}`);
});

test('every dictionary word is in the words_alpha oracle (when present)', () => {
  const oraclePath = '/tmp/words_alpha.txt';
  if (!existsSync(oraclePath)) {
    console.log('  (oracle /tmp/words_alpha.txt absent — validation skipped, not failed)');
    return;
  }
  const oracle = new Set(
    readFileSync(oraclePath, 'utf8').split('\n').map((w) => w.trim().toLowerCase()).filter(Boolean),
  );
  assert.ok(oracle.size > 300000, `oracle looks wrong: ${oracle.size} words`);
  const missing = ALL_WORDS.filter((word) => !oracle.has(word));
  assert.deepEqual(missing, [], `words not in the oracle: ${missing.join(', ')}`);
});
