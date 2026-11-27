import { TRACKS, emptyPattern, toggle, setEuclid, stepTime, hitsAt, encode, decode, PRESETS } from './src/pattern.js';
import { createSynth } from './src/synth.js';

const $ = (id) => document.getElementById(id);
let p = decode(Object.values(PRESETS)[0]), synth = null, playing = false, step = 0, nextAt = 0, timer = null, barStart = 0;

$('preset').innerHTML = Object.keys(PRESETS).map((n) => `<option>${n}</option>`).join('');
$('etrack').innerHTML = TRACKS.map((t) => `<option>${t}</option>`).join('');

function draw() {
  $('grid').innerHTML = TRACKS.map((t, ti) => `<div class="track" style="--c:var(--c${ti})"><span>${t}</span>${p.tracks[t].map((v, i) => `<button class="pad${v ? ' on' : ''}" data-t="${t}" data-i="${i}" aria-label="${t} step ${i + 1}"></button>`).join('')}</div>`).join('');
  $('bpm').value = p.bpm; $('swing').value = Math.round(p.swing * 100); $('bo').textContent = p.bpm; $('so').textContent = Math.round(p.swing * 100) + '%';
  mark();
}
function mark() { document.querySelectorAll('.pad').forEach((b) => b.classList.toggle('now', playing && +b.dataset.i === step)); }
$('grid').addEventListener('click', (e) => { const b = e.target.closest('.pad'); if (b) { p = toggle(p, b.dataset.t, +b.dataset.i); draw(); } });
$('preset').onchange = () => { p = decode(PRESETS[$('preset').value]); draw(); };
$('bpm').oninput = () => { p.bpm = +$('bpm').value; $('bo').textContent = p.bpm; };
$('swing').oninput = () => { p.swing = $('swing').value / 100; $('so').textContent = $('swing').value + '%'; };
$('clear').onclick = () => { p = emptyPattern(); draw(); };
$('eapply').onclick = () => { p = setEuclid(p, $('etrack').value, +$('ek').value, +$('er').value); draw(); };
$('share').onclick = () => navigator.clipboard?.writeText(encode(p));
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; };

function tick() {
  while (nextAt < synth.ctx.currentTime + 0.12) {
    const t = barStart + stepTime(step, p.bpm, p.swing);
    for (const tr of hitsAt(p, step)) synth.play(tr, Math.max(t, synth.ctx.currentTime));
    const cur = step; setTimeout(() => { step = cur; mark(); }, Math.max(0, (t - synth.ctx.currentTime) * 1000));
    step++; if (step >= p.steps) { step = 0; barStart += stepTime(p.steps, p.bpm, 0); }
    nextAt = barStart + stepTime(step, p.bpm, p.swing);
  }
}
$('play').onclick = () => {
  synth ??= createSynth();
  playing = !playing; $('play').textContent = playing ? 'Stop' : 'Play';
  if (playing) { synth.ctx.resume(); step = 0; barStart = synth.ctx.currentTime + 0.05; nextAt = barStart; timer = setInterval(tick, 25); }
  else { clearInterval(timer); mark(); }
};
draw(); window.__ready = true; window.__preview = () => { playing = true; step = 6; mark(); };
