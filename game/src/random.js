// A tiny seeded random number generator (mulberry32) so a screenshot
// seed always deals the same tray, and a normal game still feels fresh.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer from 0 to `n` - 1. */
export function intBelow(rng, n) {
  return Math.floor(rng() * n);
}

/** Pick one item from an array, at random. */
export function pick(rng, items) {
  return items[intBelow(rng, items.length)];
}

/** A shuffled copy of an array (Fisher-Yates), using the seeded rng. */
export function shuffled(rng, items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = intBelow(rng, i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
