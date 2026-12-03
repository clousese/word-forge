// WORD FORGE — keyboard and mouse. Every way to play funnels through the
// same few calls into forge.js, so the keyboard and the tiles can never
// disagree about what a move means.

import { PHASE_OVER, PHASE_PLAY, PHASE_TITLE, clearWord, forgeWord, pickTile, startRound, unpickLast } from './forge.js';

/**
 * Wire the controls. `ui` is the set of callbacks the renderer provides:
 *   onAction() — re-render after any move
 *   onStart()  — a round has just begun (start the clock)
 *   onRestart() — the player asked for a fresh round from the end screen
 */
export function wireInput(state, ui) {
  const root = document.getElementById('game');

  // Clicking a tile picks it; clicking the word box clears it.
  root.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (tile) {
      if (state.phase === PHASE_TITLE) { begin(state, ui); return; }
      if (state.phase !== PHASE_PLAY) return;
      pickTile(state, Number(tile.dataset.tile));
      ui.onAction();
      return;
    }
    if (event.target.closest('[data-action="forge"]')) {
      if (state.phase !== PHASE_PLAY) return;
      forgeWord(state);
      ui.onAction();
      return;
    }
    if (event.target.closest('[data-action="clear"]')) {
      if (state.phase !== PHASE_PLAY) return;
      clearWord(state);
      ui.onAction();
      return;
    }
    if (event.target.closest('[data-action="start"]')) {
      if (state.phase === PHASE_TITLE) begin(state, ui);
      return;
    }
    if (event.target.closest('[data-action="restart"]')) {
      if (state.phase === PHASE_OVER) begin(state, ui);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (state.phase === PHASE_TITLE) {
      if (key === 'Enter' || key === ' ') { event.preventDefault(); begin(state, ui); }
      return;
    }
    if (state.phase === PHASE_OVER) {
      if (key === 'r' || key === 'R' || key === 'Enter') { event.preventDefault(); begin(state, ui); }
      return;
    }
    // Playing.
    if (key === 'Enter') {
      event.preventDefault();
      forgeWord(state);
      ui.onAction();
    } else if (key === 'Backspace') {
      event.preventDefault();
      unpickLast(state);
      ui.onAction();
    } else if (key === 'Escape') {
      clearWord(state);
      ui.onAction();
    } else if (/^[a-zA-Z]$/.test(key)) {
      const letter = key.toUpperCase();
      // Take the first free tile showing that letter.
      for (let i = 0; i < state.tray.length; i += 1) {
        const tile = state.tray[i];
        if (!tile.used && tile.letter === letter) {
          pickTile(state, i);
          ui.onAction();
          break;
        }
      }
    }
  });

  function begin(gameState, callbacks) {
    startRound(gameState);
    callbacks.onStart();
    callbacks.onAction();
  }
}
