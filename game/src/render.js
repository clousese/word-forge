// WORD FORGE — everything the player sees. The DOM skeleton lives in
// index.html; this module paints the state onto it after every move, so
// the screen is never stale and the screenshots always show real play.

import { GAME } from './config.js';
import { PHASE_OVER, PHASE_PLAY, PHASE_TITLE, currentWord, finalRank } from './forge.js';

function el(id) {
  return document.getElementById(id);
}

/** Repaint the whole screen from the state. Cheap enough to run per move. */
export function render(state) {
  // Header: score and the forge's remaining heat.
  el('score-value').textContent = String(state.score);
  el('words-value').textContent = String(state.wordsForged);
  el('streak-value').textContent = String(state.streak);
  const heat = el('heat-fill');
  const pct = Math.max(0, (state.secondsLeft / GAME.maxSeconds) * 100);
  heat.style.width = `${pct}%`;
  heat.classList.toggle('low', state.secondsLeft <= 15);
  el('heat-seconds').textContent = `${Math.ceil(state.secondsLeft)}s`;

  // The word being built.
  const box = el('word-box');
  box.innerHTML = '';
  if (state.picked.length === 0) {
    const hint = document.createElement('span');
    hint.className = 'word-hint';
    hint.textContent = state.phase === PHASE_PLAY ? 'TYPE OR CLICK LETTERS' : '—';
    box.appendChild(hint);
  } else {
    for (const index of state.picked) {
      const tile = state.tray[index];
      const span = document.createElement('span');
      span.className = `word-letter${tile.golden ? ' golden' : ''}`;
      span.textContent = tile.letter;
      box.appendChild(span);
    }
  }

  // Feedback line under the word box.
  const feedback = el('feedback');
  feedback.textContent = state.feedback;
  feedback.className = `feedback${state.feedbackKind ? ` ${state.feedbackKind}` : ''}`;

  // The tray.
  const tray = el('tray');
  tray.innerHTML = '';
  state.tray.forEach((tile, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `tile${tile.golden ? ' golden' : ''}${tile.used ? ' used' : ''}`;
    button.dataset.tile = String(index);
    button.setAttribute('aria-label', `letter ${tile.letter}, ${tile.value} points`);
    const letter = document.createElement('span');
    letter.className = 'tile-letter';
    letter.textContent = tile.letter;
    const value = document.createElement('span');
    value.className = 'tile-value';
    value.textContent = String(tile.value);
    button.append(letter, value);
    tray.appendChild(button);
  });

  // Forged words, newest first.
  const forged = el('forged-list');
  forged.innerHTML = '';
  if (state.forged.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'forged-empty';
    empty.textContent = 'No words forged yet — your words will glow here.';
    forged.appendChild(empty);
  } else {
    for (let i = state.forged.length - 1; i >= 0; i -= 1) {
      const entry = state.forged[i];
      const li = document.createElement('li');
      li.className = `forged-word${entry.gold ? ' gold' : ''}`;
      li.textContent = `${entry.gold ? '★ ' : ''}${entry.word}  +${entry.points}`;
      forged.appendChild(li);
    }
  }

  // Best word line.
  el('best-value').textContent = state.bestWord
    ? `${state.bestWord} (+${state.bestWordPoints})`
    : '—';

  // Overlays.
  el('overlay-title').classList.toggle('hidden', state.phase !== PHASE_TITLE);
  el('overlay-over').classList.toggle('hidden', state.phase !== PHASE_OVER);
  if (state.phase === PHASE_OVER) {
    el('final-score').textContent = String(state.score);
    el('final-rank').textContent = finalRank(state);
    el('final-words').textContent = String(state.wordsForged);
    el('final-best').textContent = state.bestWord ? `${state.bestWord} (+${state.bestWordPoints})` : '—';
    el('final-longest').textContent = state.longestWord || '—';
    el('final-streak').textContent = String(state.bestStreak);
  }

  // Keep the word box in sync for screen readers.
  box.setAttribute('aria-label', `word being built: ${currentWord(state) || 'empty'}`);
}
