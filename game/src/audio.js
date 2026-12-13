// Emberfall Tactics — sound: tiny WebAudio synth. No audio files, no network.
// Every effect is an oscillator envelope; a soft drone loop is the ambience.
// All calls are guarded so a missing AudioContext can never break the game.

let ctx = null;
let droneNodes = null;

export function ensureAudio(muted) {
  if (muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch (e) {
    return null;
  }
}

function tone(freq, dur, type, vol, when, slideTo) {
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch (e) { /* sound is decoration, never fatal */ }
}

export function sfx(name, muted) {
  if (muted) return;
  if (!ensureAudio(muted)) return;
  try {
    if (name === 'select') tone(660, 0.07, 'triangle', 0.08);
    else if (name === 'move') { tone(320, 0.09, 'sine', 0.09, 0, 520); }
    else if (name === 'hit') { tone(180, 0.16, 'sawtooth', 0.14, 0, 70); tone(90, 0.2, 'square', 0.08); }
    else if (name === 'miss') { tone(420, 0.12, 'sine', 0.06, 0, 240); }
    else if (name === 'ability') { tone(523, 0.12, 'triangle', 0.1); tone(784, 0.16, 'triangle', 0.1, 0.09); tone(1046, 0.2, 'triangle', 0.08, 0.18); }
    else if (name === 'heal') { tone(523, 0.14, 'sine', 0.09); tone(659, 0.14, 'sine', 0.09, 0.1); tone(880, 0.2, 'sine', 0.07, 0.2); }
    else if (name === 'victory') { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.14)); }
    else if (name === 'defeat') { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, 'sine', 0.1, i * 0.16)); }
    else if (name === 'turn') tone(440, 0.08, 'triangle', 0.07);
  } catch (e) { /* ignore */ }
}

export function startDrone(muted) {
  if (muted || droneNodes) return;
  if (!ensureAudio(muted)) return;
  try {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 55;
    osc2.type = 'sine';
    osc2.frequency.value = 82.5;
    gain.gain.value = 0.035;
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc2.start();
    droneNodes = { osc, osc2, gain };
  } catch (e) { /* ignore */ }
}

export function stopDrone() {
  if (!droneNodes) return;
  try {
    droneNodes.osc.stop();
    droneNodes.osc2.stop();
  } catch (e) { /* ignore */ }
  droneNodes = null;
}
