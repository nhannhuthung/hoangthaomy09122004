"use strict";
/* The special days' background (DAY_BACKDROPS in settings.js):
   confetti   her birthday: confetti tumbling down all over the sky, and party poppers going off in the corners
   fireworks  New Year: rockets shooting up from the bottom - willows in all colours whose sparks droop and slowly
              twinkle away, and full blooms that open wide and fade where they are
   santa      Christmas: Santa in his sleigh with two reindeer, flying across the sky on a different path each time
   lanterns   the Women's Days: glowing paper lanterns floating slowly up the sky, swaying, their flames flickering
   All of it is behind the bouquet, except Santa, who flies in front of it. Everything is worked out from the clock,
   so pausing or replaying keeps it in step. Positions are in pixels; box is where the bouquet is; put(x, y, char,
   colour, alpha, size, solid) draws one character there, size times the bouquet's letters (solid: on a dark patch
   that hides what is behind it); put.glow(x, y, radius, "#rrggbb", alpha) a soft light. */

const BACKDROP = DAY_BACKDROPS[TODAY_KEY] || null;
function backdrop(t, W, H, px, box, front, put) {
  if (!BACKDROP || t < T_BACKDROP) return;
  const T = (t - T_BACKDROP) * FX_PACE;
  if (front) { if (BACKDROP === "santa") santa(T, W, H, px, put); return; }
  if (BACKDROP === "confetti") confetti(T, W, H, px, put);
  else if (BACKDROP === "fireworks") fireworks(T, W, H, px, box, put);
  else if (BACKDROP === "lanterns") lanterns(T, W, H, px, put);
}
function openSky(W, H, box, u, v) {     // a point in the open sky round the bouquet - beside it or above it - for u, v in 0..1
  const left = Math.max(0, box.x0), right = Math.max(0, W - box.x1), above = Math.max(0, box.y0);
  const side = 0.55 * H, areas = [left * side, right * side, W * above], total = areas[0] + areas[1] + areas[2];
  if (total < 1) return [W * u, H * 0.2];
  let pick = u * total;
  if (pick < areas[0]) return [left * (0.15 + 0.7 * (pick / areas[0])), H * (0.1 + 0.4 * v)];
  pick -= areas[0];
  if (pick < areas[1]) return [box.x1 + right * (0.15 + 0.7 * (pick / areas[1])), H * (0.1 + 0.4 * v)];
  pick -= areas[1];
  return [W * (0.1 + 0.8 * (pick / areas[2])), above * (0.35 + 0.45 * v)];
}

/* ---------------------------------------------------------------- birthday: confetti */
const CONFETTI_SPIN = ["-", "\\", "|", "/"];             // a strip of paper, turning over as it falls
function confettiBit(T, k, seed) {
  const r = (j) => fxRand(k, seed + j);
  return r(0) < 0.75 ? CONFETTI_SPIN[Math.floor(T * (5 + 5 * r(1)) + 4 * r(2)) % 4] : r(0) < 0.88 ? "o" : "*";
}
const brightHue = (u) => `hsl(${Math.floor(360 * u)},100%,64%)`;
function confetti(T, W, H, px, put) {
  const n = clamp(Math.round(W / 8), 45, 140);           // raining down all over, some bits bigger than others
  for (let k = 0; k < n; k++) {
    const r = (j) => fxRand(k, 100 + j), size = 1.3 + 0.5 * r(5), s = size * px;
    const fall = (0.1 + 0.08 * r(0)) * H, period = (H + 4 * s) / fall, since = T - 2 * r(1);
    if (since < 0) continue;
    const round = Math.floor(since / period), u = (since % period) / period, seed = k * 977 + round;
    const x = fxRand(seed, 104) * W + Math.sin(T * (1 + r(3)) + 6 * r(4)) * 2 * s;
    put(x, -2 * s + u * (H + 4 * s), confettiBit(T, seed, 106), brightHue(fxRand(seed, 105)), 1, size);
  }
  const every = 2.2, life = 4.2;                         // party poppers going off in the bottom corners, by turns
  for (let p = Math.max(0, Math.floor(T / every) - 2); p <= Math.floor(T / every); p++) {
    const tp = T - p * every - 0.3;
    if (tp < 0 || tp > life) continue;
    const left = p % 2 === 0, ox = left ? 0.05 * W : 0.95 * W, oy = 0.98 * H, fade = clamp((life - tp) / 1, 0, 1);
    for (let i = 0; i < 55; i++) {
      const r = (j) => fxRand(p * 53 + i, 111 + j), v = (0.5 + 0.5 * r(1)) * 0.95 * H;
      const ang = -Math.PI / 2 + (left ? 1 : -1) * (0.1 + 0.55 * r(0)), out = (1 - Math.exp(-1.9 * tp)) / 1.9;
      const x = ox + Math.cos(ang) * v * out + Math.sin(tp * 3 + 6 * r(2)) * 2 * px;
      const y = oy + Math.sin(ang) * v * out + 0.09 * H * tp;                 // flung up, then fluttering down
      put(x, y, confettiBit(T, p * 53 + i, 116), brightHue(r(3)), fade, 1.3 + 0.5 * r(4));
    }
  }
}

/* ---------------------------------------------------------------- New Year: fireworks */
const FIREWORK_COLOURS = ["#ffd27a", "#ff4d4d", "#ff6ec7", "#4dc3ff", "#7dff8a", "#b98cff", "#ffffff", "#ff9f43", "#5cf2e0", "#ffe066"];
function fireworks(T, W, H, px, box, put) {
  const every = 0.9, life = 5.6, size = 1.1;
  const last = Math.floor(T / every);
  for (let b = Math.max(0, last - Math.ceil(life / every)); b <= last; b++) {
    const tb = T - b * every, r = (j) => fxRand(b, 70 + j);
    if (tb < 0 || tb > life) continue;
    const [x0, top] = openSky(W, H, box, r(0), r(1)), rise = 0.9 + 0.5 * r(2);   // it bursts in the open sky
    const colour = FIREWORK_COLOURS[Math.floor(r(4) * FIREWORK_COLOURS.length)];
    const colour2 = FIREWORK_COLOURS[Math.floor(r(5) * FIREWORK_COLOURS.length)];
    if (tb < rise) {                               // the rocket climbing, slowing, a little trail under it
      for (let j = 0; j < 4; j++) {
        const e = 1 - (1 - Math.max(0, tb - 0.05 * j) / rise) ** 2;
        put(x0, H - (H - top) * e, j ? "." : "|", "#ffe8b0", 1 - 0.25 * j, size);
      }
      continue;
    }
    const a = tb - rise;
    if (r(3) < 0.5) {                              // a willow: sparks fly out, droop, and slowly twinkle away
      const fade = clamp(1 - (a - 1.5) / 2.6, 0, 1), speed = 0.22 * H;
      if (fade <= 0) continue;
      for (let i = 0; i < 44; i++) {
        const ang = TAU * fxRand(b * 97 + i, 80), v = speed * (0.55 + 0.45 * fxRand(b * 97 + i, 81));
        for (let j = 0; j < 5; j++) {              // the spark, and the trail it leaves
          const aj = a - 0.12 * j;
          if (aj < 0) break;
          const d = (1 - Math.exp(-1.3 * aj)) / 1.3;
          let alpha = fade * (j ? 0.55 - 0.1 * j : 1);
          if (a > 1 && fxRand(b * 997 + i * 7 + j, Math.floor(T * 14)) < 0.35) alpha *= 0.15;   // twinkling
          put(x0 + Math.cos(ang) * v * d, top + Math.sin(ang) * v * d + 0.045 * H * aj * aj, j ? "." : a < 0.5 ? "*" : "+",
            colour, alpha, size);
        }
      }
    } else {                                       // a bloom: sparks fill a ragged circle that keeps opening, then fades in place
      const fade = clamp(1 - (a - 1.1) / 1.6, 0, 1), R = 0.14 * H * (0.8 + 0.4 * r(6));
      if (fade <= 0) continue;
      const open = (1 - Math.exp(-2.8 * a)) * (1 + 0.1 * a), lobes = 3 + Math.floor(3 * r(7)), lobeAt = TAU * r(8);
      for (let i = 0; i < 90; i++) {
        const q = (j) => fxRand(b * 131 + i, 85 + j), ang = TAU * q(0), edge = i < 46;
        const reach = (edge ? 0.8 + 0.2 * q(1) : 0.12 + 0.62 * q(1)) * (1 + 0.13 * Math.sin(lobes * ang + lobeAt));   // not a perfect circle
        const d = R * reach * open, cx = Math.cos(ang), cy = Math.sin(ang);
        let alpha = fade;
        if (a > 0.9 && fxRand(b * 991 + i, Math.floor(T * 12)) < 0.3) alpha *= 0.2;                    // twinkling
        put(x0 + cx * d, top + cy * d, a < 0.35 ? "*" : edge ? "+" : ".", edge ? colour : colour2, alpha, size);
        if (edge && a < 1.2) put(x0 + cx * d * 0.86, top + cy * d * 0.86, ".", colour, 0.5 * alpha, size);   // streaks while it opens
      }
    }
  }
}

/* ---------------------------------------------------------------- Christmas: Santa */
// facing right: Santa in his sleigh, the reins, two reindeer (the front one with a red nose) - [line, colours]
const SANTA_BODY = [["    *    ", "    W    "], ["   / \\   ", "   R R   "], ["  /___\\  ", "  RRRRR  "], ["  (o.o)  ", "  SSSSS  "],
  [" _(~~~)_ ", " RWWWWWR "], ["\\_______/", "RRRRRRRRR"], [" '-----'~", " GGGGGGGG"]];
const DEER = [["    \\_/  ", "    AAA  "], ["~___(o)> ", "GBBBBBBB "], ["(____/   ", "BBBBBB   "]];
const DEER_LEGS = ["//  \\\\   ", " ||  ||  "];   // galloping: legs stretched out, then tucked in
const SANTA_INK = { R: "#e8343f", S: "#ffd7b5", W: "#ffffff", G: "#ffd166", A: "#d9a066", B: "#b07a45", N: "#ff2d2d" };
const MIRROR = { "/": "\\", "\\": "/", "(": ")", ")": "(", "<": ">", ">": "<", "'": "'" };
function santaRows(step, ltr) {         // the picture, galloping, facing the way it flies
  const blank = "         ", rows = [];
  for (let r = 0; r < 7; r++) {
    const [body, bodyInk] = SANTA_BODY[r], deer = (k) => {
      if (r < 3) return [blank, blank];
      if (r === 6) { const legs = DEER_LEGS[(step + k) % 2]; return [legs, legs.replace(/\S/g, "B")]; }
      const [line, ink] = DEER[r - 3];
      return [line, k === 1 && r === 4 ? ink.slice(0, 7) + "N" + ink.slice(8) : ink];
    };
    const [d1, i1] = deer(0), [d2, i2] = deer(1), rein = r === 4;
    let line = body + (rein ? "~~~~" : "    ") + d1 + d2;
    let ink = bodyInk + (rein ? "GGGG" : "    ") + i1 + i2;
    if (!ltr) { line = [...line].reverse().map((c) => MIRROR[c] || c).join(""); ink = [...ink].reverse().join(""); }
    rows.push([line, ink]);
  }
  return rows;
}
const SANTA_WIDE = santaRows(0, true)[4][0].length;
function santa(T, W, H, px, put) {
  const size = 1.5, s = size * px, adv = 0.6 * s, wide = SANTA_WIDE * adv, every = 13, since = T - 1;
  if (since < 0) return;
  const pass = Math.floor(since / every), q = (j) => fxRand(pass, 90 + j), cross = 7 + 3 * q(0), u = (since % every) / cross;
  if (u > 1) return;
  const ltr = q(1) < 0.65;                         // mostly left to right, now and then the other way
  const yMin = 0.03 * H + 2.4 * px, yMax = Math.max(yMin, 0.58 * H - 7 * s);
  const mid = yMin + (yMax - yMin) * (0.2 + 0.6 * q(2)), amp = (yMax - yMin) * (0.15 + 0.3 * q(3));
  const f1 = 0.5 + 0.9 * q(4), f2 = 1.2 + 1.3 * q(6), p1 = TAU * q(5), p2 = TAU * q(7);
  const at = (v) => {                              // where the sleigh is at v (0..1 of the way across): a wandering path
    const y = mid + amp * (0.65 * Math.sin(TAU * f1 * v + p1) + 0.35 * Math.sin(TAU * f2 * v + p2));
    const along = v + 0.03 * Math.sin(TAU * v * 2 + p2);
    return [-wide + (ltr ? along : 1 - along) * (W + 2 * wide), clamp(y, yMin, yMax)];
  };
  const back = ltr ? 1.5 * adv : wide - 1.5 * adv;  // the back of the sleigh, where the sparkles come from
  for (let j = 1; j <= 18; j++) {                  // the trail of sparkles, following the path it took
    const [tx, ty] = at(u - j * 0.007);
    let alpha = 1 - j / 19;
    if (fxRand(j + 31 * pass, Math.floor(T * 10)) < 0.3) alpha *= 0.2;
    put(tx + back, ty + 5.6 * s + Math.sin(j * 1.7 + T * 5) * 0.3 * s, j < 6 ? "*" : j < 12 ? "+" : ".", j % 3 ? "#ffd166" : "#ffffff", alpha, size);
  }
  const [x, y] = at(u);
  santaRows(Math.floor(T * 6), ltr).forEach(([line, ink], row) => {
    for (let i = 0; i < line.length; i++) if (line[i] !== " ") put(x + i * adv, y + row * s, line[i], SANTA_INK[ink[i]] || "#ffffff", 1, size, true);
  });
}

/* ---------------------------------------------------------------- Women's Days: floating lanterns */
const LANTERN = [" .--. ", "|    |", "|    |", " \\__/ "];   // a paper sky lantern, its flame showing at the opening below
const LANTERN_COLOURS = ["#ff9f43", "#ffb37a", "#ff7b5c", "#ffd27a", "#ff8fab", "#ffa8c5"];
const LANTERN_SEED = Math.floor(Math.random() * 1e6);  // a different sky every time the page is opened
function lanterns(T, W, H, px, put) {
  const n = clamp(Math.round(W / 55), 10, 22);
  for (let k = 0; k < n; k++) {
    const r = (j) => fxRand(k + LANTERN_SEED, 160 + j), depth = r(0);                   // depth: 0 far away .. 1 near
    const size = 1.0 + 1.0 * depth, s = size * px, adv = 0.6 * s, period = 15 + 9 * (1 - depth);   // the far ones smaller, slower
    const since = T - 7 * r(1);                    // they set off at different times, then keep coming round
    if (since < 0) continue;
    const round = Math.floor(since / period), u = (since % period) / period, seed = k * 313 + round + LANTERN_SEED;
    const x = (0.05 + 0.9 * fxRand(seed, 165)) * W + Math.sin(T * (0.35 + 0.3 * r(2)) + TAU * r(3)) * 2.5 * adv;   // swaying
    const y = H + 4 * s - u * (H + 9 * s);         // from under the bottom of the window up past the top
    const fade = smooth(u / 0.06) * smooth((1 - u) / 0.3) * (0.5 + 0.5 * depth);       // fading as it goes higher
    const colour = LANTERN_COLOURS[Math.floor(fxRand(seed, 166) * LANTERN_COLOURS.length)];
    const flicker = 0.82 + 0.18 * Math.sin(T * 9 + 7 * k) * Math.sin(T * 5.3 + 3 * k);
    put.glow(x, y + 0.6 * s, 3.4 * s, colour, 0.55 * fade * flicker);                     // lit from inside
    LANTERN.forEach((line, row) => {
      for (let i = 0; i < line.length; i++) if (line[i] !== " ") put(x + (i - 2.5) * adv, y + (row - 1.5) * s, line[i], colour, fade, size);
    });
    put(x, y + 2.3 * s, flicker > 0.9 ? "*" : "+", "#ffe680", fade * flicker, 0.8 * size);   // its flame
  }
}
