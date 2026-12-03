// WORD FORGE — the game itself: the tray, the word being built, the forge
// timer, the score. No DOM here: this module only knows the rules, so the
// renderer and the screenshot pilot can both drive it.

import { GAME, GOLDEN_LETTERS, FILLER_BAG } from './config.js';
import { intBelow, pick, shuffled } from './random.js';
import { SEED_WORDS, isForgeable, letterValue } from './words.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_OVER = 'over';

/** A fresh game state, dealt from the seeded rng. */
export function newGame(rng) {
  const state = {
    phase: PHASE_TITLE,
    rng,
    tray: [],
    // Indexes into tray[] that make up the word being built, in order.
    picked: [],
    forged: [], // { word, points, gold } newest last
    score: 0,
    wordsForged: 0,
    bestWord: '',
    bestWordPoints: 0,
    longestWord: '',
    streak: 0,
    bestStreak: 0,
    secondsLeft: GAME.startSeconds,
    feedback: '', // the line under the word box
    feedbackKind: '', // '', 'good', 'bad', 'gold'
    shakes: 0, // counts invalid forges, for the end screen
    startedAt: 0,
  };
  dealTray(state);
  return state;
}

/** Fill the tray to GAME.traySize: seed it with a real word's letters first
 * (so a forge is always possible), then top up from the filler bag. */
export function dealTray(state) {
  const seedWord = pick(state.rng, SEED_WORDS).toUpperCase();
  const letters = shuffled(state.rng, seedWord.split(''));
  while (letters.length < GAME.traySize) {
    letters.push(FILLER_BAG[intBelow(state.rng, FILLER_BAG.length)]);
  }
  state.tray = shuffled(state.rng, letters).map((letter) => ({
    letter,
    value: letterValue(letter),
    golden: GOLDEN_LETTERS.has(letter),
    used: false,
  }));
  state.picked = [];
}

/** The word the player has built so far, as a string. */
export function currentWord(state) {
  return state.picked.map((i) => state.tray[i].letter).join('');
}

/** Take a tile into the word being built. Returns false when the tile is
 * already used or the word is already ten letters long. */
export function pickTile(state, index) {
  const tile = state.tray[index];
  if (!tile || tile.used || state.picked.length >= 10) return false;
  tile.used = true;
  state.picked.push(index);
  return true;
}

/** Put the last picked tile back on the tray. */
export function unpickLast(state) {
  const index = state.picked.pop();
  if (index !== undefined) state.tray[index].used = false;
}

/** Clear the word being built, returning every tile to the tray. */
export function clearWord(state) {
  for (const index of state.picked) state.tray[index].used = false;
  state.picked = [];
}

function fuelFor(length) {
  return GAME.fuelByLength[Math.min(length, 8)] ?? 4;
}

function rankFor(score) {
  for (const rank of GAME.ranks) {
    if (score >= rank.min) return rank.name;
  }
  return GAME.ranks[GAME.ranks.length - 1].name;
}

/**
 * Forge the word being built. Returns an object describing what happened:
 * { ok, word, points, fuel, gold, reason } — the renderer turns it into
 * feedback. A forged word's tiles melt away and fresh letters drop in.
 */
export function forgeWord(state) {
  const word = currentWord(state);
  if (word.length < GAME.minWord) {
    state.feedback = `TOO SHORT — FORGE AT LEAST ${GAME.minWord} LETTERS`;
    state.feedbackKind = 'bad';
    return { ok: false, word, reason: 'short' };
  }
  if (!isForgeable(word.toLowerCase())) {
    state.secondsLeft = Math.max(0, state.secondsLeft - GAME.badWordPenaltySeconds);
    state.streak = 0;
    state.shakes += 1;
    state.feedback = `${word} IS NOT A WORD — THE FORGE COOLS ${GAME.badWordPenaltySeconds}s`;
    state.feedbackKind = 'bad';
    clearWord(state);
    return { ok: false, word, reason: 'unknown' };
  }
  const gold = state.picked.some((i) => state.tray[i].golden);
  let points = state.picked.reduce((sum, i) => sum + state.tray[i].value, 0);
  points *= word.length; // longer words pay more per letter
  if (gold) points += GAME.goldBonus;
  if (state.streak > 0 && (state.streak + 1) % 3 === 0) points += GAME.streakBonus;
  const fuel = fuelFor(word.length);
  state.score += points;
  state.wordsForged += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  if (points > state.bestWordPoints) {
    state.bestWordPoints = points;
    state.bestWord = word;
  }
  if (word.length > state.longestWord.length) state.longestWord = word;
  state.secondsLeft = Math.min(GAME.maxSeconds, state.secondsLeft + fuel);
  state.forged.push({ word, points, gold });
  if (state.forged.length > 8) state.forged.shift();
  const used = new Set(state.picked);
  state.tray = state.tray.filter((_, i) => !used.has(i));
  state.picked = [];
  topUpTray(state);
  state.feedback = gold
    ? `GOLD RUSH! ${word} FORGED FOR ${points} — +${fuel}s OF FUEL`
    : `${word} FORGED FOR ${points} — +${fuel}s OF FUEL`;
  state.feedbackKind = gold ? 'gold' : 'good';
  return { ok: true, word, points, fuel, gold };
}

/** Refill the tray after a forge: a fresh seed word's letters, shuffled in. */
function topUpTray(state) {
  const seedWord = pick(state.rng, SEED_WORDS).toUpperCase();
  const fresh = shuffled(state.rng, seedWord.split(''));
  while (state.tray.length + fresh.length < GAME.traySize) {
    fresh.push(FILLER_BAG[intBelow(state.rng, FILLER_BAG.length)]);
  }
  for (const letter of fresh) {
    if (state.tray.length >= GAME.traySize) break;
    state.tray.push({ letter, value: letterValue(letter), golden: GOLDEN_LETTERS.has(letter), used: false });
  }
  state.tray = shuffled(state.rng, state.tray);
}

/** Advance the clock by `dt` seconds. Returns true the moment time runs out. */
export function tick(state, dt) {
  if (state.phase !== PHASE_PLAY) return false;
  state.secondsLeft = Math.max(0, state.secondsLeft - dt);
  if (state.secondsLeft <= 0) {
    state.phase = PHASE_OVER;
    state.feedback = '';
    return true;
  }
  return false;
}

/** The rank title for the final score. */
export function finalRank(state) {
  return rankFor(state.score);
}

/** Start a round: reset the clock and the score, keep the same tray. */
export function startRound(state) {
  state.phase = PHASE_PLAY;
  state.score = 0;
  state.wordsForged = 0;
  state.bestWord = '';
  state.bestWordPoints = 0;
  state.longestWord = '';
  state.streak = 0;
  state.bestStreak = 0;
  state.forged = [];
  state.secondsLeft = GAME.startSeconds;
  state.feedback = 'FORGE YOUR FIRST WORD!';
  state.feedbackKind = 'good';
  state.shakes = 0;
  clearWord(state);
}
