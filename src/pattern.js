export const TRACKS = ['kick', 'snare', 'hat', 'clap', 'tom', 'bell'];

export function emptyPattern(steps = 16) {
  return { steps, bpm: 110, swing: 0, tracks: Object.fromEntries(TRACKS.map((t) => [t, Array(steps).fill(0)])) };
}

export function toggle(p, track, i) {
  const next = structuredClone(p);
  next.tracks[track][i] = next.tracks[track][i] ? 0 : 1;
  return next;
}

// Euclidean rhythm: spread k hits as evenly as possible over n steps (Bjorklund via accumulator).
export function euclid(k, n, rotate = 0) {
  if (n <= 0) return [];
  k = Math.max(0, Math.min(k, n));
  const out = [];
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += k;
    if (acc >= n) { acc -= n; out.push(1); } else out.push(0);
  }
  const r = ((rotate % n) + n) % n;
  return out.slice(r).concat(out.slice(0, r));
}

export function setEuclid(p, track, k, rotate = 0) {
  const next = structuredClone(p);
  next.tracks[track] = euclid(k, p.steps, rotate);
  return next;
}

// Seconds from the start of the bar for a step, with swing delaying every odd 16th.
export function stepTime(i, bpm, swing = 0) {
  const sixteenth = 60 / bpm / 4;
  const delay = i % 2 === 1 ? sixteenth * swing * 0.5 : 0;
  return i * sixteenth + delay;
}

export function hitsAt(p, i) {
  return TRACKS.filter((t) => p.tracks[t][i]);
}

export function density(p) {
  const total = TRACKS.length * p.steps;
  const on = TRACKS.reduce((s, t) => s + p.tracks[t].reduce((a, b) => a + b, 0), 0);
  return on / total;
}

// Compact text form: one line per track, x for hit and . for rest. Used for sharing.
export function encode(p) {
  const head = `${p.bpm}/${p.swing}`;
  return [head, ...TRACKS.map((t) => p.tracks[t].map((v) => (v ? 'x' : '.')).join(''))].join('|');
}

export function decode(s) {
  const parts = String(s).split('|');
  if (parts.length !== TRACKS.length + 1) throw new Error('bad pattern');
  const [bpm, swing] = parts[0].split('/').map(Number);
  if (!(bpm >= 40 && bpm <= 240) || !(swing >= 0 && swing <= 1)) throw new Error('bad tempo');
  const steps = parts[1].length;
  const p = emptyPattern(steps);
  p.bpm = bpm; p.swing = swing;
  TRACKS.forEach((t, i) => {
    const row = parts[i + 1];
    if (row.length !== steps || /[^x.]/.test(row)) throw new Error('bad row');
    p.tracks[t] = [...row].map((c) => (c === 'x' ? 1 : 0));
  });
  return p;
}

export const PRESETS = {
  'Four on the floor': '122/0|x...x...x...x...|....x.......x...|..x...x...x...x.|........x.......|................|................',
  'Boom bap': '90/0.4|x.....x...x.....|....x.......x...|x.x.x.x.x.x.x.x.|................|..............x.|................',
  'Afro': '104/0.2|x..x..x...x.x...|......x.....x...|x.xx.xx.x.xx.xx.|..x...x...x...x.|.x..x..x.x..x...|x..x..x.........',
};
