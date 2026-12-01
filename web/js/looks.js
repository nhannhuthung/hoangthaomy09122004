"use strict";
/* How things look: the colour of every material, and the characters everything is drawn with. */

const MATERIALS = [
  // name,           colour stops dark / mid / light,                     shine, back face
  ["paper",         [[24, 24, 30], [66, 66, 76], [124, 124, 134]], 0.0, "paper_in"],
  ["paper_in",      [[16, 16, 22], [44, 44, 52], [86, 86, 96]], 0.0, null],
  ["rim",           [[60, 60, 70], [170, 170, 180], [236, 236, 242]], 0.3, null],
  ["ribbon",        [[120, 80, 0], [240, 188, 40], [255, 244, 160]], 0.6, null],
  ["stem",          [[10, 70, 30], [40, 190, 80], [150, 255, 170]], 0.0, null],
  ["foliage",       [[8, 60, 26], [30, 160, 70], [130, 240, 140]], 0.0, null],
  ["leaf",          [[10, 70, 30], [40, 190, 80], [150, 255, 160]], 0.3, null],
  ["blossom",       [[140, 140, 150], [236, 236, 246], [255, 255, 255]], 0.0, null],
  ["sepal",         [[10, 70, 30], [40, 180, 80], [150, 250, 160]], 0.0, null],
  ["rose_lavender", [[70, 38, 134], [148, 102, 236], [202, 164, 255]], 0.25, null],
  ["rose",          [[60, 10, 84], [172, 64, 224], [242, 184, 255]], 0.25, null],
  ["rose_deep",     [[34, 4, 60], [112, 36, 172], [200, 140, 246]], 0.25, null],
  ["rose_plum",     [[66, 8, 70], [176, 52, 188], [248, 182, 248]], 0.25, null],
  ["star",          [[110, 100, 120], [222, 212, 232], [255, 255, 255]], 0.0, null],
  ["gold",          [[150, 100, 10], [255, 210, 80], [255, 250, 200]], 0.0, null],
  ["glint",         [[140, 130, 150], [240, 236, 250], [255, 255, 255]], 0.0, null],
];
const MAT = {};
MATERIALS.forEach((m, i) => { MAT[m[0]] = i; });
const SHINE = MATERIALS.map((m) => m[2]);
const BACK = MATERIALS.map((m, i) => (m[3] ? MAT[m[3]] : i));
const ROSE_MATS = [MAT.rose_lavender, MAT.rose, MAT.rose_deep, MAT.rose_plum];
const IS_ROSE = new Uint8Array(MATERIALS.length);
ROSE_MATS.forEach((m) => { IS_ROSE[m] = 1; });

/* The roses' colours today (ROSE_COLORS in settings.js): from her first birthday with the bouquet they turn from
   one colour to the next, a little each day, reaching it every SHADE_DAYS days, then round again; before that they
   keep the first. A colour given as four shades sets each kind of rose apart; given as one, the four purples all
   turn the same way, so they stay four different shades. */
function hexRgb(hex) {
  let s = hex.replace("#", "");
  if (s.length === 3) s = s.split("").map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}
function rgbHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo;
  if (d === 0) return [0, 0, l];
  const h = hi === r ? (g - b) / d + (g < b ? 6 : 0) : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
}
function hslRgb([h, s, l]) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((pmod(h, 360) / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(pmod(h, 360) / 60) % 6];
  return [r, g, b].map((v) => Math.round((v + m) * 255));
}
const ROSE_BASE = rgbHsl([172, 64, 224]);   // the purple a one-shade colour is made around ("rose", mid)
function recolour(rgb, from, to) {      // that colour, turned the way the colour "from" turns into the colour "to"
  const [h, s, l] = rgbHsl(rgb), [bh, bs, bl] = from;
  return hslRgb([h + to[0] - bh, clamp(s * to[1] / bs, 0, 1), clamp(l + (to[2] - bl) * (1 - Math.abs(2 * l - 1)), 0, 1)]);
}
const sameColour = (p, q) => Math.abs(p[0] - q[0]) < 0.5 && Math.abs(p[1] - q[1]) < 0.005 && Math.abs(p[2] - q[2]) < 0.005;
// every colour of the cycle, worked out once: [colour][kind of rose] -> its dark, mid and light
const ROSE_TINTS = ROSE_COLORS.map((colour) => ROSE_MATS.map((m, i) => {
  const own = MATERIALS[m][1], from = Array.isArray(colour) ? rgbHsl(own[1]) : ROSE_BASE;
  const to = rgbHsl(hexRgb(Array.isArray(colour) ? colour[i % colour.length] : colour));
  return sameColour(from, to) ? own.map((rgb) => rgb.slice()) : own.map((rgb) => recolour(rgb, from, to));
}));
function setRoseColours(days) {         // the roses' colours that many days after her first birthday with the bouquet
  const n = ROSE_TINTS.length;
  let a = 0, b = 0, f = 0;
  if (n >= 2 && days > 0) { const step = days / SHADE_DAYS; a = Math.floor(step) % n; b = (a + 1) % n; f = step - Math.floor(step); }
  ROSE_MATS.forEach((m, i) => {
    const p = ROSE_TINTS[a][i], q = ROSE_TINTS[b][i];
    MATERIALS[m][1] = p.map((rgb, s) => rgb.map((v, c) => Math.round(v + (q[s][c] - v) * f)));
  });
  return { a, b, f };
}
const ROSE_TODAY = setRoseColours(dayNumber(...TODAY) - dayNumber(FIRST_YEAR, BIRTHDAY[0], BIRTHDAY[1]));
const N_SHADE = 12;
const PALETTE = ["rgb(0,0,0)"];
function shadesOf(m) {                  // material m's 12 shades, dark to light, into the palette
  const [lo, mid, hi] = MATERIALS[m][1];
  for (let s = 0; s < N_SHADE; s++) {
    const x = s / (N_SHADE - 1), c = [0, 1, 2].map((i) => Math.round(x < 0.5 ? lo[i] + (mid[i] - lo[i]) * 2 * x : mid[i] + (hi[i] - mid[i]) * (2 * x - 1)));
    PALETTE[1 + m * N_SHADE + s] = `rgb(${c[0]},${c[1]},${c[2]})`;
  }
}
MATERIALS.forEach((_, m) => shadesOf(m));
const N_COLORS = PALETTE.length;
function reviewColours() {              // TEMPORARY (COLOR_REVIEW in settings.js): a day of the colour cycle every few seconds
  if (!(COLOR_REVIEW > 0)) return null;
  const days = performance.now() / 1000 / COLOR_REVIEW, now = setRoseColours(days);
  ROSE_MATS.forEach(shadesOf);
  return { days, ...now };
}
const colourOf = (mat, level) => 1 + mat * N_SHADE + clamp(Math.floor(level * N_SHADE), 0, N_SHADE - 1);

// characters by brightness, darkest first: a cell picks one of its set at random, and keeps picking
// anew every so often - so the letters run. Roses use rounder, curly ones. Edges get strokes instead.
const GLYPH_SETS = [".,'`", ":;-~=", "+=<>!()[]{}il", "cvxzrtjnu", "oeasmwkQ0", "&%$#8B@"];
const ROSE_GLYPH_SETS = [".", ".:'", "co", "oce", "@&%", "@&"];
const GLYPH_LIMITS = [0.12, 0.25, 0.42, 0.6, 0.78];
const STROKE_CHARS = "-/|\\_" + "()_-/\\";               // edge strokes 0-4, then the petals' outlines
const PICKS = 64;
const codesOf = (sets) => sets.map((s) => Uint16Array.from({ length: PICKS }, (_, i) => s.charCodeAt(i % s.length)));
const SET_CODES = codesOf(GLYPH_SETS), ROSE_CODES = codesOf(ROSE_GLYPH_SETS);
const STROKE_CODES = Uint16Array.from(STROKE_CHARS, (c) => c.charCodeAt(0));
const CHAR_STR = [];
for (let i = 0; i < 128; i++) CHAR_STR.push(String.fromCharCode(i));
function bucketOf(lum) { let b = 0; while (b < 5 && lum >= GLYPH_LIMITS[b]) b++; return b; }
