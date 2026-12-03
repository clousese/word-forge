// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh game with a simple autopilot that forges
// words out of the tray, so every frame is what a short game really looks
// like and the same seed always gives the same frame.

import { PHASE_OVER, PHASE_PLAY, PHASE_TITLE, clearWord, forgeWord, pickTile, startRound } from './forge.js';
import { ALL_WORDS } from './words.js';

// Long words first: the autopilot forges the best word it can see.
const CANDIDATES = [...ALL_WORDS]
  .filter((word) => word.length >= 4)
  .sort((a, b) => b.length - a.length || a.localeCompare(b));

/** True when the tray, as it stands, can spell `word`. */
function canSpell(state, word) {
  const counts = new Map();
  for (const tile of state.tray) {
    if (!tile.used) counts.set(tile.letter, (counts.get(tile.letter) ?? 0) + 1);
  }
  for (const letter of word.toUpperCase()) {
    const left = counts.get(letter) ?? 0;
    if (left === 0) return false;
    counts.set(letter, left - 1);
  }
  return true;
}

/** Forge the longest word the tray can spell. False when none fits. */
function forgeBest(state) {
  for (const word of CANDIDATES) {
    if (!canSpell(state, word)) continue;
    let complete = true;
    for (const letter of word.toUpperCase()) {
      const index = state.tray.findIndex((tile) => !tile.used && tile.letter === letter);
      if (index === -1) { complete = false; break; }
      pickTile(state, index);
    }
    if (!complete) {
      clearWord(state);
      continue;
    }
    const result = forgeWord(state);
    if (result.ok) return true;
    clearWord(state);
  }
  return false;
}

/** Pick the first few letters of a word the tray can spell, and leave the
 * word half-built on screen, as a player mid-thought would. */
function startAWord(state, letters) {
  for (const word of CANDIDATES) {
    if (!canSpell(state, word)) continue;
    let picked = 0;
    for (const letter of word.toUpperCase()) {
      if (picked >= letters) break;
      const index = state.tray.findIndex((tile) => !tile.used && tile.letter === letter);
      if (index === -1) break;
      pickTile(state, index);
      picked += 1;
    }
    if (picked >= letters) return true;
    clearWord(state);
  }
  return false;
}

/**
 * Set `state` to the named scene (start, play or end; any other name is
 * start). The state is rendered afterwards by the normal renderer.
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'end') {
    state.phase = PHASE_TITLE;
    return;
  }
  startRound(state);
  const forges = name === 'end' ? 5 : 3;
  for (let i = 0; i < forges; i += 1) {
    if (!forgeBest(state)) break;
  }
  if (name === 'play') {
    startAWord(state, 3);
    state.secondsLeft = 47;
    state.phase = PHASE_PLAY;
  } else {
    state.secondsLeft = 0;
    state.phase = PHASE_OVER;
    state.feedback = '';
  }
}
