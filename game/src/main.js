// WORD FORGE — bootstrap. Reads ?shot=start|play|end&seed=N for the
// screenshot scenes (a plain visit is a fresh game), wires the controls,
// and runs the forge clock while a round is in progress.

import { makeRng } from './random.js';
import { newGame, tick } from './forge.js';
import { render } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isFinite(seedParam) ? seedParam : (Date.now() % 2147483647);
const shot = params.get('shot');
const state = newGame(makeRng(seed));

let clockId = null;

function stopClock() {
  if (clockId !== null) {
    window.clearInterval(clockId);
    clockId = null;
  }
}

function startClock() {
  stopClock();
  let last = performance.now();
  clockId = window.setInterval(() => {
    const now = performance.now();
    const dt = Math.min(0.5, (now - last) / 1000);
    last = now;
    if (tick(state, dt)) {
      stopClock();
    }
    render(state);
  }, 100);
}

wireInput(state, {
  onAction() {
    render(state);
  },
  onStart() {
    startClock();
  },
  onRestart() {
    startClock();
  },
});

if (shot) {
  // A screenshot scene: a frozen frame of real play, no ticking clock.
  stageShot(shot, state);
  stopClock();
  render(state);
} else {
  render(state);
}
