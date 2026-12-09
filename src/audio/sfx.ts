// Gentle synthesized sound effects (no audio files, works offline).
let ctx: AudioContext | null = null;
let enabled = true;
export const setSfxEnabled = (on: boolean) => { enabled = on; };

function ac() {
  if (!ctx) { try { ctx = new AudioContext(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.05);
}

export const sfx = {
  tap() { if (enabled) tone(660, 0, 0.09, 'triangle', 0.12); },
  pop() { if (!enabled) return; tone(880, 0, 0.06, 'square', 0.06); tone(1320, 0.04, 0.08, 'triangle', 0.08); },
  correct() { if (!enabled) return; [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle', 0.16)); },
  soft() { if (!enabled) return; tone(392, 0, 0.18, 'sine', 0.12); tone(330, 0.12, 0.22, 'sine', 0.1); },
  star() { if (!enabled) return; [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.25, 'sine', 0.12)); },
  fanfare() { if (!enabled) return; [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.15)); },
  count(n: number) { if (enabled) tone(440 + n * 40, 0, 0.12, 'triangle', 0.12); },
};
