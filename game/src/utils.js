// Emberfall Tactics — small helpers: seeded RNG, clamp, ids, formatting.
// A seeded RNG keeps screenshot staging and autoplay fully deterministic.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function manhattan(ax, ay, bx, by) {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function key(x, y) {
  return x + ',' + y;
}

export function inBounds(x, y, cols, rows) {
  return x >= 0 && y >= 0 && x < cols && y < rows;
}

export function rollPercent(rng, pct) {
  return rng() * 100 < pct;
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = out[i];
    out[i] = out[j];
    out[j] = t;
  }
  return out;
}

export function hpBarColor(hp, max) {
  const f = hp / max;
  if (f > 0.55) return '#4ade80';
  if (f > 0.28) return '#facc15';
  return '#ef4444';
}

export function formatDamage(n) {
  return Math.max(1, Math.round(n));
}
