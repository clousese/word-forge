// WORD FORGE — tuning and look. One place for every number the game
// balances on, so a tweak never means hunting through the logic.

export const GAME = {
  title: 'WORD FORGE',
  tagline: 'Melt letters into words before the forge goes cold',
  // A round lasts this long at the start; every forged word adds fuel.
  startSeconds: 90,
  maxSeconds: 90,
  // The letter tray always holds this many tiles.
  traySize: 10,
  // Shortest word the forge accepts.
  minWord: 3,
  // Seconds a forged word adds back, by its length.
  fuelByLength: { 3: 4, 4: 5, 5: 6, 6: 8, 7: 10, 8: 12 },
  // Seconds an invalid word costs.
  badWordPenaltySeconds: 3,
  // Golden letters are worth double and pay this bonus when forged.
  goldBonus: 10,
  // Streak bonus: every 3rd forged word in a row without a miss pays this.
  streakBonus: 15,
  // Score ranks shown on the end screen.
  ranks: [
    { min: 700, name: 'LEGENDARY FORGER' },
    { min: 450, name: 'GRAND FORGER' },
    { min: 250, name: 'MASTER SMITH' },
    { min: 100, name: 'JOURNEYMAN SMITH' },
    { min: 0, name: 'APPRENTICE SMITH' },
  ],
};

// Scrabble-style letter values. J, Q, X and Z are the golden letters.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8,
  K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1,
  U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

export const GOLDEN_LETTERS = new Set(['J', 'Q', 'X', 'Z']);

// How often each letter shows up as tray filler, roughly English frequency.
export const FILLER_BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

export const COLORS = {
  page: '#171310',
  panel: '#221b16',
  panelEdge: '#3a2d22',
  ember: '#ff7a1a',
  emberSoft: '#ffb347',
  gold: '#f5c542',
  goldDark: '#8a6d1a',
  cream: '#f7ead7',
  muted: '#b8a58d',
  green: '#7dd87d',
  red: '#ff6b5e',
  tile: '#2e241c',
  tileEdge: '#574433',
  tileUsed: '#1a140f',
};
