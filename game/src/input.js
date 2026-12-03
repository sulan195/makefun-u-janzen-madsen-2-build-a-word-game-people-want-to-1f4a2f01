// WORDNEST — input: keyboard, rack-tile clicks and buttons.
// This module only translates events into callbacks; the typed word, the
// rules and the screens all live in main.js / nest.js.

/**
 * Wire every control. `actions`:
 *   active()      — true while keystrokes should reach the game (play screen)
 *   onLetter(ch)  — a letter typed or a rack tile tapped
 *   onBackspace() — Backspace pressed
 *   onSubmit()    — Enter pressed or "Nest it" tapped
 *   onHint()      — H pressed or "Hint" tapped
 *   onWild()      — W pressed or "Wild" tapped
 *   onPass()      — Esc pressed or "Pass" tapped
 *   onStart()     — "Start nesting" tapped (how-to screen)
 *   onAgain()     — "Nest again" tapped (end screen)
 */
export function bindInput(actions) {
  const $ = (id) => document.getElementById(id);

  $('btn-start').addEventListener('click', () => actions.onStart());
  $('btn-again').addEventListener('click', () => actions.onAgain());
  $('btn-submit').addEventListener('click', () => actions.onSubmit());
  $('btn-hint').addEventListener('click', () => actions.onHint());
  $('btn-wild').addEventListener('click', () => actions.onWild());
  $('btn-pass').addEventListener('click', () => actions.onPass());

  // Rack tiles: one delegated listener; the tile's index tells main.js
  // which tile the letter came from, so it can grey it out while typed.
  $('rack').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile || tile.disabled) return;
    const index = Number(tile.dataset.index);
    const letter = actions.rackLetter ? actions.rackLetter(index) : null;
    if (letter) actions.onLetter(letter, index);
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter') {
      if (event.repeat) return;
      event.preventDefault();
      if (actions.active()) actions.onSubmit();
      return;
    }
    if (key === 'Backspace') {
      if (actions.active()) {
        event.preventDefault();
        actions.onBackspace();
      }
      return;
    }
    if (key === 'Escape') {
      if (event.repeat) return;
      if (actions.active()) actions.onPass();
      return;
    }
    if (!actions.active()) return;
    // H / W are commands, not letters — check them before the letter test.
    if ((key === 'h' || key === 'H') && !event.repeat) {
      actions.onHint();
      return;
    }
    if ((key === 'w' || key === 'W') && !event.repeat) {
      actions.onWild();
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      actions.onLetter(key.toLowerCase(), null);
      return;
    }
  });
}
