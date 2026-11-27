# Stepbeat

A 16 step drum machine that runs in the browser. Six voices, tempo, swing, Euclidean fills and pattern codes you can paste to a friend.

![Stepbeat](docs/screenshots/stepbeat.png)

## How it works
- `src/pattern.js` holds the pattern as plain data and every operation on it: toggle, Euclidean fill with rotation, swing timing, and a compact text code (`x` for a hit, `.` for a rest).
- `src/synth.js` builds the drums from oscillators and filtered noise, no samples.
- `app.js` schedules notes a little ahead of the audio clock so timing stays steady when the tab is busy.

## Euclidean fills
Pick a track and a number of hits. They are spread as evenly as the grid allows, so 5 hits over 8 steps gives `01011011`. Rotate shifts the phrase.

## Pattern code
`122/0|x...x...x...x...|...` is tempo, swing, then one row per track. Copy code puts it on the clipboard.

## Run
```
npm test
npm start   # http://localhost:8798
```
