# Bagpipes: The Manual — Interactive Edition

A standalone, no-build web edition of Lloyd M. Bogart's _Bagpipes: The Manual_
(© 1990, La Crosse, WI). It presents the manual's actual pages in a modern
reader, with a play-along audio engine you can tune to your own chanter.

Standalone for now; designed to fold into the LDPD website later.

## Provenance & permission

Reproduced **by written permission of the author, Lloyd M. Bogart, and at his
request.** The book's own copyright page reserves all rights and states that
copying "includes translating into another language or format," so this digital
edition rests on that written permission. Keep the permission emails on file
with the project.

## Approach

The manual is dense with hand-set fingering figures and hand-notated music.
Rather than re-typing the text (which would lose the notation and the author's
layout), this edition **shows his actual pages** — verbatim by definition — and
layers interactivity on top:

- **Page reader** — all 123 pages, with a table of contents, prev/next,
  keyboard arrows, swipe, a page scrubber, tap-to-zoom, and light/dark themes.
- **Chanter-pitch control** — a global reference-A slider (415–490 Hz) that
  tunes all audio playback to the student's own chanter (Highland chanters play
  sharp of concert pitch), plus a tap-a-note row to match by ear.
- **Play-along** — pages with an encoded drill show a player (tempo, metronome,
  live note highlighting) that sounds the exercise at the chosen pitch.

## Page images

`pages/page-001.jpg … page-123.jpg` — the manual's pages, converted from the
author's photos (HEIC → JPG), rotated upright, and web-optimized (≤1600 px,
~180 KB each). These are the licensed content this edition publishes.

## Adding play-along to more pages

Exercise coverage is built out page by page. For a page with a drill, add an
entry to `EXERCISES` in `content/manual.js`, keyed by page number:

```js
EXERCISES[60] = [{
  name: 'Section 5-1A — High g′ gracenote',
  bpm: 60, beatsPerBar: 2,
  notes: [{ note: 'Low A', beats: 1, graces: ['High G'] }, /* … */],
}]
```

`note` must match a name in `BASE_NOTES` (`js/audio.js`): Low G, Low A, B, C, D,
E, F, High G, High A. `graces` (optional) are sounded as a flam before the note.
**Encode each drill from a careful read of that page's notation — never guess.**

## Run locally

No build step. Serve the repo folder over HTTP (module scripts need a server):

```
python -m http.server 8000
# open http://localhost:8000
```

## Files

- `index.html` — reader shell
- `styles.css` — theme + layout
- `js/audio.js` — reed-tone synth, pitch scaling, sequence playback
- `js/player.js` — global tuning control + exercise-player UI
- `js/app.js` — page reader (navigation, TOC, zoom, play-along wiring)
- `content/manual.js` — section map + per-page exercise data
- `pages/` — the manual's page images
