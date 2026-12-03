# makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sulan195/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sulan195/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**WORDNEST** — a small, complete word game people want to play. One word grows
like a Russian doll: every new word must swallow the last one whole.

## The game

A 3-letter word sits in the nest. Your job: type (or tap) a real English word
that **contains the nest word, letter for letter, in order — and is longer**.
The nest word's letters are free; new letters come from your 7-tile rack.

```
ART → PART → APART → APARTMENT
```

- **3 nests** finish a run — or grow the word until no longer word can swallow it (a perfect nest). A wrong word or a pass costs a life — you have 3.
- **No lazy plurals:** adding only -S to the nest word doesn't count as a nest — grow the word, don't just pluralize it. (A lone -S used to win runs in a single move; the rule closes that.)
- **Daily #N:** every day brings one shared puzzle — the same starter and rack for everyone. Play again any time for a fresh random seed.
- **Score:** a nest scores the square of its new length. Rare letters pay
  extra. Unbroken streaks multiply.
- **Hints:** 3 per run, each reveals one valid nest (−15 points).
- **Wild tile:** 1 per run, counts as any letter.
- **Controls:** type letters + `Enter` to nest, `H` hint, `W` wild,
  `Esc` pass. Mouse and touch work too — tap the tiles, then **Nest it**.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No install, no network, no build step: static files under `game/`, opened in
desktop Chrome. The hand-in program at the repository root (`main.ts`,
Node 22, standard library only) copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page: how-to, play, and end-of-run screens
- `game/styles.css` — the whole look (the nest at dusk: midnight pine, firefly gold, ember orange)
- `game/src/main.js` — boot + screen state machine
- `game/src/nest.js` — run state, nest rules, scoring, lives, hints, wild
- `game/src/words.js` — the dictionary + nest finder (for hints)
- `game/src/render.js` — DOM rendering, bloom animation, particles
- `game/src/input.js` — keyboard + tile clicks
- `game/src/shots.js` — deterministic states for the screenshots
- `main.ts` — hand-in program (copies the game + screenshots, writes the dossier)
- `vendor/makefun-game.ts` — the make.fun dossier library (from the kit, unchanged)
- `tests/` — automated suite (nest rules, dictionary, determinism) + headless playthrough

## Rules, controls, and the wordplay at its heart

The wordplay is **nesting**: a word that hides another word inside it.
Finding the swallow is the whole puzzle — vocabulary, not reflexes — and
every success is visible: the new word blooms around the old one, the chain
grows down the side of the screen, and the score pops. Before you nest, the
hint under your word says whether it will work — a doomed word shows its
reason there, so a life is never lost as a surprise. A short game that
works end to end beats a long one that half works: one run is 3 nests, about
three minutes, start to finish.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
