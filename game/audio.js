// Cinder Ledger — procedural WebAudio sound effects. No audio files:
// every sound is a few oscillators and noise bursts shaped by envelopes.
'use strict';

const Sfx = (() => {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, filterFreq, delay) {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 1200;
    const gain = ctx.createGain(); gain.gain.value = vol || 0.15;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  }
  return {
    get muted() { return muted; },
    toggle() { muted = !muted; return muted; },
    unlock() { ensure(); },
    click() { tone(660, 0.07, 'triangle', 0.06); },
    draw() { noise(0.12, 0.05, 3200); },
    play() { tone(420, 0.12, 'triangle', 0.09, 640); noise(0.08, 0.04, 2400); },
    hit() { noise(0.16, 0.2, 900); tone(150, 0.16, 'square', 0.08, 60); },
    heavyHit() { noise(0.3, 0.28, 600); tone(90, 0.32, 'square', 0.14, 40); },
    block() { tone(240, 0.14, 'triangle', 0.1, 180); noise(0.08, 0.06, 1800); },
    hurt() { tone(220, 0.2, 'sawtooth', 0.09, 110); },
    poison() { tone(520, 0.25, 'sine', 0.07, 260); tone(780, 0.2, 'sine', 0.05, 390, 0.06); },
    burn() { noise(0.35, 0.12, 700); tone(180, 0.3, 'sawtooth', 0.05, 320); },
    heal() { tone(523, 0.22, 'sine', 0.08); tone(659, 0.22, 'sine', 0.08, null, 0.09); tone(784, 0.3, 'sine', 0.08, null, 0.18); },
    gold() { tone(1320, 0.09, 'square', 0.045); tone(1760, 0.14, 'square', 0.045, null, 0.06); },
    potion() { tone(380, 0.18, 'sine', 0.09, 760); },
    death() { tone(300, 0.5, 'sawtooth', 0.1, 50); noise(0.4, 0.12, 500); },
    victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.13)); },
    defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.16)); },
    turn() { tone(880, 0.08, 'triangle', 0.05); },
    error() { tone(160, 0.14, 'square', 0.06, 120); },
  };
})();
