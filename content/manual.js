// Content model for the interactive edition of Lloyd M. Bogart's
// "Bagpipes: The Manual" (1990), reproduced by written permission of the author
// (and at his request). The manual's own pages are the content — presented as
// images — so the reader sees his exact words, layout, and hand-set notation.
//
// The section map below is derived from the page labels printed on each page
// (each page carries its "Section N-x  Title" header). Start pages are the
// author's own page order. Refine a start page if a boundary is off by one.
//
// EXERCISES maps a page number to one or more playable versions of the drill(s)
// on that page, so the pitch-adjustable engine can sound them. Encode a page's
// exercise only from a careful read of that page's notation — never guess.

export const MANUAL_META = {
  title: 'Bagpipes: The Manual',
  subtitle: 'World-Class Finger Training for the Piping Enthusiast',
  author: 'Lloyd M. Bogart',
  year: 1990,
  place: 'La Crosse, Wisconsin',
  permission: 'Reproduced by written permission of the author, at his request.',
}

export const PAGE_COUNT = 123

/** Path to a page image (1-indexed). */
export function pagePath(n) {
  return `pages/page-${String(n).padStart(3, '0')}.jpg`
}

/**
 * Table of contents. `startPage` is where each part begins; the reader lists
 * these and jumps to the page. Titles match the manual's own section names.
 * @type {{id:string, title:string, startPage:number, note?:string}[]}
 */
export const SECTIONS = [
  { id: 'front', title: 'Cover & Front Matter', startPage: 1 },
  { id: 'contents', title: 'Contents', startPage: 6 },
  { id: 's1', title: 'Section 1 — Fundamentals', startPage: 7, note: 'Equipment, naming the fingers, fingering technique, intro to the triad exercises' },
  { id: 's2', title: 'Section 2 — Right-Hand Triad Exercises', startPage: 15, note: 'Index, then R-1 … R-10' },
  { id: 's3', title: 'Section 3 — Left-Hand Triad Exercises', startPage: 27, note: 'Index, then L-1 … L-10' },
  { id: 's4', title: 'Section 4 — Two-Handed Triad Exercises', startPage: 39, note: 'Index, then T-1 … T-16' },
  { id: 's5', title: 'Section 5 — Embellishments I', startPage: 57, note: 'Gracenotes, doublings, strikes & slurs, the birl, time signatures' },
  { id: 's6', title: 'Section 6 — Embellishments II', startPage: 92, note: 'The throw on D, shakes, leumluath & grips, the taorluath' },
  { id: 's7', title: 'Section 7 — Tachum, Cut Notes & Timing', startPage: 107 },
  { id: 's8', title: 'Section 8 — Beginning with Tunes', startPage: 112, note: 'Amazing Grace · ’Gin I Were a Baron’s Heir · I See Mull' },
  { id: 'ref', title: 'Quick Reference', startPage: 117 },
]

/** Which section a given page belongs to (for the reader's location label). */
export function sectionForPage(n) {
  let cur = SECTIONS[0]
  for (const s of SECTIONS) if (n >= s.startPage) cur = s
  return cur
}

// ---- Playable exercises, keyed by page number ------------------------------
//
// Each entry is one or more exercises the engine can play. `notes` are
// {note, beats} using names from BASE_NOTES (js/audio.js): Low G, Low A, B, C,
// D, E, F, High G, High A. `graces` (optional) are gracenote names sounded as a
// flam before the note — this is how the manual's embellishment drills sound.
//
// Coverage is being built out page by page, each read directly from the page's
// notation and checked before it's added here. Pages without an entry simply
// show the page image and the global pitch/reference controls.

// A 6/8 "TRIAD" drill (the format of every numbered triad exercise in
// Sections 2-4): alternate the two notes of one transition — "a b a | b a b" —
// two bars, played slowly, then repeated. Read off the R-1 and R-7 pages.
function triad(a, b) {
  const bar = [a, b, a, b, a, b]
  return [...bar, ...bar].map((note) => ({ note, beats: 1 }))
}

// Gracenote drill: sound each principal note in `principals` with a leading
// gracenote `g` (a single-gracenote embellishment, per Section 5-1..5-3).
function graceEach(principals, g) {
  return principals.map((note) => ({ note, beats: 1, graces: [g] }))
}

// A doubling as the manual constructs it: two gracenotes on the same note —
// sounded as grace, (brief) note, grace, note. `g1`/`g2` are the two gracenote
// pitches named on that doubling's page (e.g. doubling of F = two High g').
function doubling(note, g1, g2, beats = 1) {
  return { note, beats, graces: [g1, note, g2] }
}

// A half-doubling: the doubling without its first gracenote — (brief) note,
// gracenote g2, note. Used after a higher note (e.g. half-doubling of F after
// High G'/High A').
function halfDoubling(note, g2, beats = 1) {
  return { note, beats, graces: [note, g2] }
}

// The High A'/High G' doublings are exceptions to the usual form: the note is
// preceded by two brief gracenotes g1,g2 (e.g. High A' doubling sounds a' g' A').
function twoGrace(note, g1, g2, beats = 1) {
  return { note, beats, graces: [g1, g2] }
}

// A compound embellishment (throws, shakes, grips, taorluath): a rapid run of
// gracenotes `gs` flammed before the held principal note. e.g. the throw on D
// is ['Low G','D','C'] before the final D.
function movement(note, gs, beats = 1) {
  return { note, beats, graces: gs }
}

// A strike ("echo beat"): the note, then the note again with a brief LOWER note
// in front of it — e.g. the High A strike sounds A' g' A'. Returns two notes.
function strike(note, low) {
  return [{ note, beats: 1 }, { note, beats: 1, graces: [low] }]
}

// A slur: from `from`, briefly down to `low`, then up to `to` — e.g. the High A
// slur sounds A' f G'. Returns two notes.
function slur(from, low, to) {
  return [{ note: from, beats: 1 }, { note: to, beats: 1, graces: [low] }]
}

/** @type {Record<number, {name:string, bpm:number, beatsPerBar:number, notes:Array}[]>} */
export const EXERCISES = {
  // Warm-up: the full scale, ascending and descending. (Not a numbered drill —
  // a play-along warm-up available from the reader's start.)
  0: [
    {
      name: 'Warm-up — the scale, up and down',
      bpm: 60,
      beatsPerBar: 4,
      notes: [
        { note: 'Low G', beats: 1 }, { note: 'Low A', beats: 1 }, { note: 'B', beats: 1 },
        { note: 'C', beats: 1 }, { note: 'D', beats: 1 }, { note: 'E', beats: 1 },
        { note: 'F', beats: 1 }, { note: 'High G', beats: 1 }, { note: 'High A', beats: 2 },
        { note: 'High G', beats: 1 }, { note: 'F', beats: 1 }, { note: 'E', beats: 1 },
        { note: 'D', beats: 1 }, { note: 'C', beats: 1 }, { note: 'B', beats: 1 },
        { note: 'Low A', beats: 1 }, { note: 'Low G', beats: 2 },
      ],
    },
  ],

  // Section 2 — Right-Hand (bottom-hand) Triad Exercises. Note pairs are from
  // the Section 2 index (page 16); each drill starts on the first note listed.
  17: [{ name: 'R-1 — Low A to B, and back', bpm: 80, beatsPerBar: 3, notes: triad('Low A', 'B') }],
  18: [{ name: 'R-2 — Low A to C, and back', bpm: 80, beatsPerBar: 3, notes: triad('Low A', 'C') }],
  19: [{ name: 'R-3 — Low A to D, and back', bpm: 80, beatsPerBar: 3, notes: triad('Low A', 'D') }],
  20: [{ name: 'R-4 — B to C, and back', bpm: 80, beatsPerBar: 3, notes: triad('B', 'C') }],
  21: [{ name: 'R-5 — B to D, and back', bpm: 80, beatsPerBar: 3, notes: triad('B', 'D') }],
  22: [{ name: 'R-6 — C to D, and back', bpm: 80, beatsPerBar: 3, notes: triad('C', 'D') }],
  23: [{ name: 'R-7 — Low A to Low G, and back', bpm: 80, beatsPerBar: 3, notes: triad('Low A', 'Low G') }],
  24: [{ name: 'R-8 — B to Low G, and back', bpm: 80, beatsPerBar: 3, notes: triad('B', 'Low G') }],
  25: [{ name: 'R-9 — C to Low G, and back', bpm: 80, beatsPerBar: 3, notes: triad('C', 'Low G') }],
  26: [{ name: 'R-10 — D to Low G, and back', bpm: 80, beatsPerBar: 3, notes: triad('D', 'Low G') }],

  // Section 3 — Left-Hand (top-hand) Triad Exercises. Note pairs from the
  // Section 3 index (page 28); High G'/High A' map to High G / High A.
  29: [{ name: 'L-1 — Low A to E, and back', bpm: 80, beatsPerBar: 3, notes: triad('Low A', 'E') }],
  30: [{ name: 'L-2 — Low A to F, and back', bpm: 80, beatsPerBar: 3, notes: triad('Low A', 'F') }],
  31: [{ name: 'L-3 — Low A to High G, and back', bpm: 80, beatsPerBar: 3, notes: triad('Low A', 'High G') }],
  32: [{ name: 'L-4 — Low A to High A, and back', bpm: 80, beatsPerBar: 3, notes: triad('Low A', 'High A') }],
  33: [{ name: 'L-5 — E to F, and back', bpm: 80, beatsPerBar: 3, notes: triad('E', 'F') }],
  34: [{ name: 'L-6 — E to High G, and back', bpm: 80, beatsPerBar: 3, notes: triad('E', 'High G') }],
  35: [{ name: 'L-7 — E to High A, and back', bpm: 80, beatsPerBar: 3, notes: triad('E', 'High A') }],
  36: [{ name: 'L-8 — F to High G, and back', bpm: 80, beatsPerBar: 3, notes: triad('F', 'High G') }],
  37: [{ name: 'L-9 — F to High A, and back', bpm: 80, beatsPerBar: 3, notes: triad('F', 'High A') }],
  38: [{ name: 'L-10 — High G to High A, and back', bpm: 80, beatsPerBar: 3, notes: triad('High G', 'High A') }],

  // Section 4 — Two-Handed Triad Exercises (transitions across both hands).
  // Note pairs from the Section 4 index (page 40); High G'/High A' = High G / High A.
  41: [{ name: 'T-1 — B to E, and back', bpm: 80, beatsPerBar: 3, notes: triad('B', 'E') }],
  42: [{ name: 'T-2 — B to F, and back', bpm: 80, beatsPerBar: 3, notes: triad('B', 'F') }],
  43: [{ name: 'T-3 — B to High G, and back', bpm: 80, beatsPerBar: 3, notes: triad('B', 'High G') }],
  44: [{ name: 'T-4 — B to High A, and back', bpm: 80, beatsPerBar: 3, notes: triad('B', 'High A') }],
  45: [{ name: 'T-5 — C to E, and back', bpm: 80, beatsPerBar: 3, notes: triad('C', 'E') }],
  46: [{ name: 'T-6 — C to F, and back', bpm: 80, beatsPerBar: 3, notes: triad('C', 'F') }],
  47: [{ name: 'T-7 — C to High G, and back', bpm: 80, beatsPerBar: 3, notes: triad('C', 'High G') }],
  48: [{ name: 'T-8 — C to High A, and back', bpm: 80, beatsPerBar: 3, notes: triad('C', 'High A') }],
  49: [{ name: 'T-9 — D to E, and back', bpm: 80, beatsPerBar: 3, notes: triad('D', 'E') }],
  50: [{ name: 'T-10 — D to F, and back', bpm: 80, beatsPerBar: 3, notes: triad('D', 'F') }],
  51: [{ name: 'T-11 — D to High G, and back', bpm: 80, beatsPerBar: 3, notes: triad('D', 'High G') }],
  52: [{ name: 'T-12 — D to High A, and back', bpm: 80, beatsPerBar: 3, notes: triad('D', 'High A') }],
  53: [{ name: 'T-13 — E to Low G, and back', bpm: 80, beatsPerBar: 3, notes: triad('E', 'Low G') }],
  54: [{ name: 'T-14 — F to Low G, and back', bpm: 80, beatsPerBar: 3, notes: triad('F', 'Low G') }],
  55: [{ name: 'T-15 — High G to Low G, and back', bpm: 80, beatsPerBar: 3, notes: triad('High G', 'Low G') }],
  56: [{ name: 'T-16 — High A to Low G, and back', bpm: 80, beatsPerBar: 3, notes: triad('High A', 'Low G') }],

  // Section 5 — Embellishments I. Single-gracenote drills (read from the pages;
  // underlined letters on the page denote low notes). The engine sounds the
  // gracenote as a quick flam before each principal note.
  // 5-1A: the High g' gracenote on notes lower than F (Low A, B, C, D, E, Low G).
  60: [{
    name: "5-1A — High g' gracenote on Low A, B, C, D, E, Low G",
    bpm: 70, beatsPerBar: 2,
    notes: graceEach(['Low A', 'Low A', 'B', 'B', 'C', 'C', 'D', 'D', 'E', 'E', 'Low G', 'Low G'], 'High G'),
  }],
  // 5-2A: the d gracenote on B, Low A, Low G.
  63: [{
    name: '5-2A — d gracenote on Low A, B, Low A, Low G',
    bpm: 70, beatsPerBar: 2,
    notes: graceEach(['Low A', 'Low A', 'B', 'B', 'Low A', 'Low A', 'Low G', 'Low G'], 'D'),
  }],
  // 5-3: the e gracenote (shown on the Low A / B triad).
  65: [{
    name: '5-3 — e gracenote on the Low A / B triad',
    bpm: 70, beatsPerBar: 3,
    notes: graceEach(['Low A', 'B', 'Low A', 'B', 'Low A', 'B', 'Low A', 'B', 'Low A', 'B', 'Low A', 'B'], 'E'),
  }],
  // 5-4A: Doubling of F — two High g' gracenotes on F (g'fg'F). Mastery drill:
  // each lower note followed by the doubling of F.
  66: [{
    name: '5-4A — Doubling of F (from each lower note)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'Low A', beats: 1 }, doubling('F', 'High G', 'High G'),
      { note: 'B', beats: 1 }, doubling('F', 'High G', 'High G'),
      { note: 'C', beats: 1 }, doubling('F', 'High G', 'High G'),
      { note: 'D', beats: 1 }, doubling('F', 'High G', 'High G'),
      { note: 'E', beats: 1 }, doubling('F', 'High G', 'High G'),
      { note: 'Low G', beats: 1 }, doubling('F', 'High G', 'High G'),
    ],
  }],
  // 5-4B: Half-doubling of F — the doubling without its first gracenote, played
  // after High G' or High A' (brief f, then High g' on the final F).
  67: [{
    name: '5-4B — Half-doubling of F (after High G, High A)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'High G', beats: 1 }, halfDoubling('F', 'High G'),
      { note: 'High A', beats: 1 }, halfDoubling('F', 'High G'),
    ],
  }],
  // 5-5A: Doubling of E — High g' grace, brief e, f grace, E (g'efE). Mastery
  // drill: each lower note followed by the doubling of E.
  68: [{
    name: '5-5A — Doubling of E (from each lower note)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'Low A', beats: 1 }, doubling('E', 'High G', 'F'),
      { note: 'B', beats: 1 }, doubling('E', 'High G', 'F'),
      { note: 'C', beats: 1 }, doubling('E', 'High G', 'F'),
      { note: 'D', beats: 1 }, doubling('E', 'High G', 'F'),
      { note: 'E', beats: 1 }, doubling('E', 'High G', 'F'),
      { note: 'Low G', beats: 1 }, doubling('E', 'High G', 'F'),
    ],
  }],
  // 5-5B: Doubling of E after F. Mastery drill: alternating doublings of E and F.
  69: [{
    name: '5-5B — Alternating doublings of E and F',
    bpm: 70, beatsPerBar: 2,
    notes: [
      doubling('E', 'High G', 'F'), doubling('F', 'High G', 'High G'),
      doubling('E', 'High G', 'F'), doubling('F', 'High G', 'High G'),
      doubling('E', 'High G', 'F'), doubling('F', 'High G', 'High G'),
    ],
  }],
  // 5-5C: Half-doubling of E (doubling without the first gracenote), after High G/High A.
  70: [{
    name: '5-5C — Half-doubling of E (after High G, High A)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'High G', beats: 1 }, halfDoubling('E', 'F'),
      { note: 'High A', beats: 1 }, halfDoubling('E', 'F'),
    ],
  }],
  // 5-6A: Strikes and Slurs. A strike is a brief LOWER note (echo beat); a slur
  // drops briefly to a lower note then opens up. Examples shown on the page.
  71: [
    {
      name: '5-6A — The "Strike" (High A: A g A)',
      bpm: 70, beatsPerBar: 2,
      notes: [...strike('High A', 'High G'), ...strike('High A', 'High G')],
    },
    {
      name: '5-6A — The "Slur" (High A to High G: A f G)',
      bpm: 70, beatsPerBar: 2,
      notes: [...slur('High A', 'F', 'High G'), ...slur('High A', 'F', 'High G')],
    },
  ],
  // 5-6B: Strikes on High G (G' f G'), F (F e F), and E (E a E, a = Low A).
  72: [{
    name: '5-6B — Strikes on High G, F, E',
    bpm: 70, beatsPerBar: 2,
    notes: [
      ...strike('High G', 'F'), ...strike('F', 'E'), ...strike('E', 'Low A'),
      ...strike('High G', 'F'), ...strike('F', 'E'), ...strike('E', 'Low A'),
    ],
  }],
  // 5-6C: D strike (D c D), Low-g slur on D (D g D), Low-g slur on C (C g C).
  73: [{
    name: '5-6C — D strike, Low-g slur on D and C',
    bpm: 70, beatsPerBar: 2,
    notes: [
      ...strike('D', 'C'), ...strike('D', 'Low G'), ...strike('C', 'Low G'),
      ...strike('D', 'C'), ...strike('D', 'Low G'), ...strike('C', 'Low G'),
    ],
  }],
  // 5-6D: Low-g slur on B (B g B) and on Low A (A g A).
  74: [{
    name: '5-6D — Low-g slur on B and Low A',
    bpm: 70, beatsPerBar: 2,
    notes: [
      ...strike('B', 'Low G'), ...strike('Low A', 'Low G'),
      ...strike('B', 'Low G'), ...strike('Low A', 'Low G'),
    ],
  }],
  // 5-7: Doubling of High A' (exception) — brief High A', strike (High G),
  // High A' (a' g' A'), from each lower note.
  75: [{
    name: "5-7 — Doubling of High A' (from each lower note)",
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'Low A', beats: 1 }, twoGrace('High A', 'High A', 'High G'),
      { note: 'B', beats: 1 }, twoGrace('High A', 'High A', 'High G'),
      { note: 'C', beats: 1 }, twoGrace('High A', 'High A', 'High G'),
      { note: 'D', beats: 1 }, twoGrace('High A', 'High A', 'High G'),
      { note: 'E', beats: 1 }, twoGrace('High A', 'High A', 'High G'),
      { note: 'F', beats: 1 }, twoGrace('High A', 'High A', 'High G'),
      { note: 'High G', beats: 1 }, twoGrace('High A', 'High A', 'High G'),
      { note: 'Low G', beats: 1 }, twoGrace('High A', 'High A', 'High G'),
    ],
  }],
  // 5-8: Doubling of High G' (exception) — brief High G', strike (brief f),
  // High G' (g' f G'), from each lower note.
  76: [{
    name: "5-8 — Doubling of High G' (from each lower note)",
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'Low A', beats: 1 }, twoGrace('High G', 'High G', 'F'),
      { note: 'B', beats: 1 }, twoGrace('High G', 'High G', 'F'),
      { note: 'C', beats: 1 }, twoGrace('High G', 'High G', 'F'),
      { note: 'D', beats: 1 }, twoGrace('High G', 'High G', 'F'),
      { note: 'E', beats: 1 }, twoGrace('High G', 'High G', 'F'),
      { note: 'F', beats: 1 }, twoGrace('High G', 'High G', 'F'),
      { note: 'Low G', beats: 1 }, twoGrace('High G', 'High G', 'F'),
    ],
  }],
  // 5-9 (pp77-80): explanatory pages on time signatures (no new drill).
  // 5-10: g'-d-e gracenote sequence practised on Low A, B, C, Low G.
  81: [{
    name: "5-10 — g'-d-e gracenote exercise (Low A, B, C, Low G)",
    bpm: 70, beatsPerBar: 3,
    notes: ['Low A', 'B', 'C', 'Low G'].flatMap((n) => [
      { note: n, beats: 1, graces: ['High G'] },
      { note: n, beats: 1, graces: ['D'] },
      { note: n, beats: 1, graces: ['E'] },
    ]),
  }],
  // 5-11A: Half-doubling of Low A (brief Low A, d grace, Low A) and Doubling of
  // Low A (g' grace added first: g' a d A), shown from B. Uses the g-d order.
  82: [
    {
      name: '5-11A — Half-doubling of Low A (from B)',
      bpm: 70, beatsPerBar: 2,
      notes: [
        { note: 'B', beats: 1 }, halfDoubling('Low A', 'D'),
        { note: 'B', beats: 1 }, halfDoubling('Low A', 'D'),
      ],
    },
    {
      name: '5-11A — Doubling of Low A (from B)',
      bpm: 70, beatsPerBar: 2,
      notes: [
        { note: 'B', beats: 1 }, doubling('Low A', 'High G', 'D'),
        { note: 'B', beats: 1 }, doubling('Low A', 'High G', 'D'),
      ],
    },
  ],
  // 5-12/5-13/5-14: Half-doubling and Doubling of B, C, Low G — all use the g-d
  // order (High g' + d gracenotes), per Section 5-10 and confirmed on the B page.
  84: [
    { name: '5-12 — Half-doubling of B', bpm: 70, beatsPerBar: 2,
      notes: ['Low A', 'C', 'D'].flatMap((p) => [{ note: p, beats: 1 }, halfDoubling('B', 'D')]) },
    { name: '5-12 — Doubling of B', bpm: 70, beatsPerBar: 2,
      notes: ['Low A', 'C', 'D'].flatMap((p) => [{ note: p, beats: 1 }, doubling('B', 'High G', 'D')]) },
  ],
  85: [
    { name: '5-13 — Half-doubling of C', bpm: 70, beatsPerBar: 2,
      notes: ['Low A', 'B', 'D'].flatMap((p) => [{ note: p, beats: 1 }, halfDoubling('C', 'D')]) },
    { name: '5-13 — Doubling of C', bpm: 70, beatsPerBar: 2,
      notes: ['Low A', 'B', 'D'].flatMap((p) => [{ note: p, beats: 1 }, doubling('C', 'High G', 'D')]) },
  ],
  86: [
    { name: '5-14 — Half-doubling of Low G', bpm: 70, beatsPerBar: 2,
      notes: ['Low A', 'B', 'C'].flatMap((p) => [{ note: p, beats: 1 }, halfDoubling('Low G', 'D')]) },
    { name: '5-14 — Doubling of Low G', bpm: 70, beatsPerBar: 2,
      notes: ['Low A', 'B', 'C'].flatMap((p) => [{ note: p, beats: 1 }, doubling('Low G', 'High G', 'D')]) },
  ],
  // 5-15: Doubling of D — High g' grace on brief d, then e grace on final D
  // (g-e order, since D can't take a d gracenote).
  87: [{
    name: '5-15 — Doubling of D (from each note)',
    bpm: 70, beatsPerBar: 2,
    notes: ['Low A', 'B', 'C', 'E', 'F'].flatMap((p) => [{ note: p, beats: 1 }, doubling('D', 'High G', 'E')]),
  }],
  // 5-16: the High a' gracenote — used when the preceding note is High G' (so a
  // High g' gracenote can't be played): play High G', then the high-a' grace on
  // the following note. (The page also shows "thumb" doublings as a variant.)
  88: [{
    name: "5-16 — The High a' gracenote (from High G')",
    bpm: 70, beatsPerBar: 2,
    notes: ['F', 'E', 'D', 'C', 'B', 'Low A', 'Low G', 'High G'].flatMap((p) => [
      { note: 'High G', beats: 1 }, { note: p, beats: 1, graces: ['High A'] },
    ]),
  }],
  // 5-17: The Birl — always on Low A, usually from a higher note (E here). In
  // rapid even time: Low A, Low G, Low A, Low G, then the held final Low A
  // (a g a g A). Modeled as the four rapid notes flamming into the held Low A.
  89: [{
    name: '5-17A — The Birl (from E)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'E', beats: 1 }, { note: 'Low A', beats: 1, graces: ['Low A', 'Low G', 'Low A', 'Low G'] },
      { note: 'E', beats: 1 }, { note: 'Low A', beats: 1, graces: ['Low A', 'Low G', 'Low A', 'Low G'] },
    ],
  }],

  // Section 6 — Embellishments II (compound movements).
  // 6-1A: The Throw on D — from a preceding note (E), rapid even g-d-c-D
  // (close to Low g, open to d, strike D and hold): 'Low G','D','C' before D.
  93: [{
    name: '6-1A — The Throw on D (from E)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'E', beats: 1 }, movement('D', ['Low G', 'D', 'C']),
      { note: 'E', beats: 1 }, movement('D', ['Low G', 'D', 'C']),
    ],
  }],
  // 6-2: The c-Shake on D — usually preceded by D. High g' grace on the brief D,
  // then strike to c, on the final D (g' d c D). Like the throw but with a High g'
  // gracenote instead of the Low g.
  96: [{
    name: '6-2 — The c-Shake on D (from D)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'D', beats: 1 }, movement('D', ['High G', 'D', 'C']),
      { note: 'D', beats: 1 }, movement('D', ['High G', 'D', 'C']),
    ],
  }],
  // 6-3: The Low g-Shake on D — alternative to the c-shake: High g' grace, brief
  // D, then a Low-g slur on the final D (g' d g D).
  97: [{
    name: '6-3 — The Low g-Shake on D (from D)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'D', beats: 1 }, movement('D', ['High G', 'D', 'Low G']),
      { note: 'D', beats: 1 }, movement('D', ['High G', 'D', 'Low G']),
    ],
  }],
  // 6-4: The Shake on B — High g' grace, brief B, Low-g slur, B (g' b g B),
  // from each preceding note.
  98: [{
    name: '6-4 — The Shake on B (from each note)',
    bpm: 70, beatsPerBar: 2,
    notes: ['Low A', 'B', 'C', 'D', 'E', 'F'].flatMap((p) => [
      { note: p, beats: 1 }, movement('B', ['High G', 'B', 'Low G']),
    ]),
  }],
  // 6-5A: The Leumluath — a grip: close to Low g, d then Low g, open to the
  // following note (g d g X). The grip to E is the "leumluath". Grip = the run
  // 'Low G','D','Low G' before the following note.
  99: [{
    name: '6-5A — The Leumluath (grip to E)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'E', beats: 1 }, movement('E', ['Low G', 'D', 'Low G']),
      { note: 'E', beats: 1 }, movement('E', ['Low G', 'D', 'Low G']),
    ],
  }],
  // 6-6A: The Taorluath — the basic grip plus an e gracenote on the following
  // note (g d g e X). Played on Low A, B, C (rarely Low G). Example: to Low A.
  104: [{
    name: '6-6A — The Taorluath (to Low A, from E)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'E', beats: 1 }, movement('Low A', ['Low G', 'D', 'Low G', 'E']),
      { note: 'E', beats: 1 }, movement('Low A', ['Low G', 'D', 'Low G', 'E']),
    ],
  }],
  // Section 7. 7A: The Tachum — High g' on the first note, then a d gracenote AS
  // you cut down to a second, lower, longer note. The exercise's exact pitches
  // aren't cleanly legible in the photo, so this is a REPRESENTATIVE of the
  // movement (B->Low A, C->Low A) — verify against the page.
  107: [{
    name: '7A — The Tachum (representative — verify pitches)',
    bpm: 70, beatsPerBar: 2,
    notes: [
      { note: 'B', beats: 1, graces: ['High G'] }, { note: 'Low A', beats: 1, graces: ['D'] },
      { note: 'C', beats: 1, graces: ['High G'] }, { note: 'Low A', beats: 1, graces: ['D'] },
    ],
  }],
}
