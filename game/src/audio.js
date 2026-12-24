// Tiny synthesized sound: discovery chimes, shell sparkles, task fanfares and a
// soft buggy hum. No audio files, everything is oscillators created on first input.
let ctx = null, engine = null, engineGain = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}
function tone(freq, at, dur, type = 'sine', vol = 0.16) {
  if (!ctx) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ctx.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + at); osc.stop(ctx.currentTime + at + dur + 0.05);
}
export function playEvent(name) {
  if (!ctx) return;
  if (name === 'discover') { tone(659, 0, 0.35); tone(880, 0.12, 0.45); }
  else if (name === 'shell') { tone(1175, 0, 0.22, 'triangle'); tone(1568, 0.08, 0.3, 'triangle'); }
  else if (name === 'task') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.2)); }
  else if (name === 'win') { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.16, 0.7, 'triangle', 0.22)); }
  else if (name === 'door') { tone(392, 0, 0.18, 'square', 0.07); tone(587, 0.1, 0.24, 'square', 0.07); }
}
export function setEngine(on, speedRatio) {
  if (!ctx) return;
  if (on && !engine) {
    engine = ctx.createOscillator(); engineGain = ctx.createGain();
    engine.type = 'sawtooth'; engineGain.gain.value = 0.0;
    engine.connect(engineGain).connect(ctx.destination); engine.start();
  }
  if (engine) {
    engine.frequency.value = 55 + Math.abs(speedRatio) * 95;
    engineGain.gain.value = on ? 0.035 + Math.abs(speedRatio) * 0.03 : 0;
  }
}
