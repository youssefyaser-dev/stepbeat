import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyPattern, toggle, euclid, setEuclid, stepTime, hitsAt, density, encode, decode, PRESETS, TRACKS } from '../src/pattern.js';

test('toggle flips one cell and leaves the original alone', () => {
  const p = emptyPattern();
  const q = toggle(p, 'kick', 3);
  assert.equal(q.tracks.kick[3], 1);
  assert.equal(p.tracks.kick[3], 0);
  assert.equal(toggle(q, 'kick', 3).tracks.kick[3], 0);
});

test('euclid matches known rhythms', () => {
  assert.deepEqual(euclid(4, 16).join(''), '0001000100010001');
  assert.equal(euclid(3, 8).reduce((a, b) => a + b), 3);
  assert.equal(euclid(5, 8).join(''), '01011011');
  assert.deepEqual(euclid(0, 4), [0, 0, 0, 0]);
  assert.deepEqual(euclid(9, 4), [1, 1, 1, 1]);
});

test('euclid rotation keeps the hit count', () => {
  const a = euclid(5, 13), b = euclid(5, 13, 4);
  assert.equal(a.length, b.length);
  assert.equal(a.reduce((x, y) => x + y), b.reduce((x, y) => x + y));
  assert.notDeepEqual(a, b);
  assert.deepEqual(euclid(5, 13, 13), a);
  assert.deepEqual(euclid(5, 13, -13), a);
});

test('setEuclid fills a track', () => {
  const p = setEuclid(emptyPattern(), 'hat', 7);
  assert.equal(p.tracks.hat.reduce((a, b) => a + b), 7);
});

test('stepTime applies swing only to odd steps', () => {
  const s = 60 / 120 / 4;
  assert.ok(Math.abs(stepTime(2, 120, 0.5) - 2 * s) < 1e-9);
  assert.ok(Math.abs(stepTime(1, 120, 0) - s) < 1e-9);
  assert.ok(stepTime(1, 120, 0.5) > s);
  assert.ok(stepTime(1, 120, 1) < 2 * s);
});

test('hitsAt and density', () => {
  let p = emptyPattern();
  p = toggle(toggle(p, 'kick', 0), 'hat', 0);
  assert.deepEqual(hitsAt(p, 0), ['kick', 'hat']);
  assert.equal(density(p), 2 / (TRACKS.length * 16));
});

test('encode and decode round trip', () => {
  for (const s of Object.values(PRESETS)) assert.equal(encode(decode(s)), s);
});

test('decode rejects bad input', () => {
  assert.throws(() => decode('nonsense'));
  assert.throws(() => decode('300/0|' + Array(6).fill('x...').join('|')));
  assert.throws(() => decode('100/0|x...|x...|x...|x...|x...|x..'));
  assert.throws(() => decode('100/0|x..q|x...|x...|x...|x...|x...'));
});
