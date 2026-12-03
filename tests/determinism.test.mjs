// WORDNEST determinism: the same seed replays the same run, and the same
// scripted moves always score the same. The screenshots depend on this:
// ?shot=cover&seed=1 must show the same frame on every shoot.
// Runs with: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, submitWord } from '../game/src/nest.js';
import { superstrings } from '../game/src/words.js';

test('same seed, same starter, same rack, same bag', () => {
  const a = createRun(42);
  const b = createRun(42);
  assert.equal(a.nest, b.nest);
  assert.deepEqual(a.rack, b.rack);
  assert.deepEqual(a.bag, b.bag);
  assert.equal(a.seed, 42);
});

test('different seeds diverge', () => {
  const a = createRun(1);
  const b = createRun(2);
  assert.ok(a.nest !== b.nest || JSON.stringify(a.rack) !== JSON.stringify(b.rack));
});

test('the scripted winning run scores identically on replay', () => {
  const play = () => {
    const state = createRun(1);
    state.nest = 'art';
    state.chain = [{ word: 'art', score: 0 }];
    const steps = [
      ['part', ['p', 'e', 'a', 'r', 't', 's', 'n']],
      ['apart', ['a', 'e', 'i', 'o', 'u', 's', 't']],
      ['apartment', ['m', 'e', 'n', 't', 'a', 'r', 's']],
      ['apartments', ['s', 'a', 'e', 'i', 'o', 'u', 't']],
    ];
    for (const [word, rack] of steps) {
      state.rack = [...rack];
      const res = submitWord(state, word);
      assert.equal(res.ok, true);
    }
    return { score: state.score, chain: state.chain.map((link) => link.word) };
  };
  const first = play();
  const second = play();
  assert.deepEqual(first, second);
  assert.equal(first.score, 385);
});

test('superstrings are ordered shortest-first, then alphabetical', () => {
  const found = superstrings('art');
  assert.equal(found[0], 'arts');
  for (let i = 1; i < found.length; i += 1) {
    const prev = found[i - 1];
    const cur = found[i];
    assert.ok(
      cur.length > prev.length || (cur.length === prev.length && cur > prev),
      `${prev} should come before ${cur}`,
    );
  }
});
