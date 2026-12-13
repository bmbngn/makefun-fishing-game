// Procedural WebAudio: every sound is synthesized, no files, no network.
// Waves under everything, a plop for the lure, a ding for the real bite,
// reel clicks while line is won, a chime arpeggio when a catch lands.
let ctx = null;
let master = null;
let muted = false;
let waveGain = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startWaves();
}
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export const isMuted = () => muted;

function noiseBuffer(seconds = 2) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}
function startWaves() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(3);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  waveGain = ctx.createGain();
  waveGain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(waveGain.gain);
  src.connect(filter).connect(waveGain).connect(master);
  src.start();
  lfo.start();
}
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, freq, vol = 0.2, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(1);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}

// Named game sounds, called by the engine's event queue.
export const sfx = {
  cast() { noiseBurst(0.35, 1400, 0.12); tone(520, 0.3, 'sine', 0.05, 980); },
  plop() { tone(340, 0.16, 'sine', 0.22, 90); noiseBurst(0.12, 700, 0.1); },
  nibble() { tone(880, 0.07, 'triangle', 0.08); },
  bite() { tone(1320, 0.18, 'triangle', 0.25); tone(1760, 0.22, 'triangle', 0.2, null, 0.07); noiseBurst(0.2, 900, 0.16); },
  hook() { tone(220, 0.14, 'square', 0.1, 440); noiseBurst(0.25, 1100, 0.18); },
  reelClick() { noiseBurst(0.03, 2600, 0.05); },
  surge() { tone(160, 0.4, 'sawtooth', 0.1, 90); },
  snap() { tone(1400, 0.1, 'square', 0.16, 300); noiseBurst(0.15, 3000, 0.12); },
  splash(big = false) { noiseBurst(big ? 0.5 : 0.25, 800, big ? 0.3 : 0.15); },
  landed(legend = false) {
    const notes = legend ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
    notes.forEach((n, i) => tone(n, 0.32, 'triangle', 0.2, null, i * 0.09));
    noiseBurst(0.4, 700, 0.18);
  },
  coin() { tone(1568, 0.1, 'square', 0.08); tone(2093, 0.16, 'square', 0.08, null, 0.06); },
  quest() { [659, 784, 988].forEach((n, i) => tone(n, 0.25, 'triangle', 0.16, null, i * 0.08)); },
  ui() { tone(740, 0.06, 'triangle', 0.07); },
};
