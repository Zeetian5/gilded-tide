// audio.js — WebAudio synth only: water, splashes, the reel's ratchet,
// bite plips and landing chimes. No files, no network.

let ctx = null;
let muted = false;
let master = null;

export function ensureAudio() {
  if (ctx || typeof window === 'undefined') return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startWaves();
  } catch { ctx = null; }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.14, freq = 900, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

function startWaves() {
  // a slow breathing wash of filtered noise, forever, very quietly
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = last * 0.98 + (Math.random() * 2 - 1) * 0.02;
    data[i] = last * 6;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 480;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
}

export const sfx = {
  cast() { noise(0.35, { gain: 0.07, freq: 1600 }); tone(620, 0.28, { slide: -260, gain: 0.05 }); },
  plip() { tone(880, 0.12, { slide: -420, gain: 0.1 }); noise(0.12, { gain: 0.06, freq: 1100 }); },
  nibble() { tone(520, 0.09, { gain: 0.06 }); },
  bite() { tone(1180, 0.16, { type: 'triangle', gain: 0.16 }); tone(1560, 0.2, { type: 'triangle', gain: 0.13, delay: 0.07 }); noise(0.2, { gain: 0.12, freq: 900 }); },
  hook() { tone(340, 0.22, { type: 'triangle', slide: 320, gain: 0.16 }); noise(0.3, { gain: 0.14, freq: 700 }); },
  reelTick() { tone(1900, 0.03, { type: 'square', gain: 0.025 }); },
  surge() { noise(0.45, { gain: 0.16, freq: 620 }); tone(180, 0.4, { slide: -70, gain: 0.1 }); },
  snap() { tone(1400, 0.3, { type: 'sawtooth', slide: -1200, gain: 0.12 }); noise(0.25, { gain: 0.12, freq: 2000 }); },
  landed(rarity = 0) {
    const notes = [523, 659, 784, 1046, 1318];
    notes.slice(0, 3 + Math.min(2, rarity)).forEach((n, i) =>
      tone(n, 0.42, { type: 'triangle', gain: 0.15, delay: i * 0.11 }));
    noise(0.5, { gain: 0.1, freq: 800 });
  },
  coin() { tone(1568, 0.14, { type: 'square', gain: 0.06 }); tone(2093, 0.22, { type: 'square', gain: 0.05, delay: 0.06 }); },
  quest() { [784, 988, 1175].forEach((n, i) => tone(n, 0.3, { type: 'triangle', gain: 0.12, delay: i * 0.09 })); },
  ui() { tone(700, 0.07, { type: 'triangle', gain: 0.07 }); },
};
