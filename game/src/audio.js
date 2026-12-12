'use strict';
/* Lanternfall — tiny procedural WebAudio chimes. No audio files,
   nothing plays before the first user gesture, M mutes. */
window.G = window.G || {};

G.audio = {
  ctx: null, muted: false,
  ensure() {
    if (G.audio.ctx || typeof window.AudioContext !== 'function') return;
    try { G.audio.ctx = new window.AudioContext(); } catch (e) { G.audio.ctx = null; }
  },
  tone(freq, dur, type, gain, slideTo) {
    if (G.audio.muted || !G.audio.ctx) return;
    const ctx = G.audio.ctx;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain || 0.05, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp); amp.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  },
  play(name) {
    if (G.shotMode) return;
    G.audio.ensure();
    switch (name) {
      case 'card': G.audio.tone(520, 0.09, 'triangle', 0.04, 780); break;
      case 'hit': G.audio.tone(180, 0.14, 'sawtooth', 0.05, 70); break;
      case 'block': G.audio.tone(300, 0.1, 'square', 0.025, 240); break;
      case 'hurt': G.audio.tone(140, 0.2, 'sawtooth', 0.06, 60); break;
      case 'coin': G.audio.tone(990, 0.08, 'sine', 0.04); setTimeout(() => G.audio.tone(1320, 0.12, 'sine', 0.04), 70); break;
      case 'relic': [523, 659, 784].forEach((f, i) => setTimeout(() => G.audio.tone(f, 0.18, 'triangle', 0.05), i * 90)); break;
      case 'victory': [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => G.audio.tone(f, 0.3, 'triangle', 0.055), i * 130)); break;
      case 'defeat': [330, 262, 196, 131].forEach((f, i) => setTimeout(() => G.audio.tone(f, 0.35, 'sine', 0.05), i * 170)); break;
      case 'turn': G.audio.tone(440, 0.07, 'sine', 0.03); break;
      default: break;
    }
  },
};
