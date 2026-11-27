// Drum voices built from oscillators and filtered noise. Browser only.
export function createSynth() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const env = (g, t, peak, dur) => { g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); };
  const osc = (type, f0, f1, t, dur, peak) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, peak, dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
  };
  const noise = (type, freq, t, dur, peak) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; env(g, t, peak, dur);
    s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + dur + 0.02);
  };
  const voices = {
    kick: (t) => osc('sine', 150, 42, t, 0.35, 1),
    snare: (t) => { noise('highpass', 1500, t, 0.18, 0.7); osc('triangle', 220, 140, t, 0.1, 0.5); },
    hat: (t) => noise('highpass', 7000, t, 0.05, 0.4),
    clap: (t) => { for (let i = 0; i < 3; i++) noise('bandpass', 1200, t + i * 0.012, 0.09, 0.5); },
    tom: (t) => osc('sine', 200, 90, t, 0.25, 0.8),
    bell: (t) => { osc('sine', 1318, 1310, t, 0.5, 0.25); osc('sine', 1976, 1970, t, 0.4, 0.15); },
  };
  return { ctx, play: (track, t) => voices[track](t) };
}
