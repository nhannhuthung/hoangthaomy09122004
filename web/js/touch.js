"use strict";
/* Touching the bouquet: tap a rose and it sparkles and lets a petal go; shake the phone and petals fall from all
   over the bouquet, which sways. It runs on its own clock, so it plays even while the bouquet is paused. */

const TOUCH = { clock: 0, sparks: [], petals: [], used: false, n: 0 };
const MAX_PETALS = 80, SPARK_LIFE = 1.4, SHAKE_PETALS = 18;
const touchRand = (j, seed) => mix32((Math.imul(j + 1, 0x9e3779b1) ^ Math.imul(seed + 7, 0x85ebca6b)) >>> 0) / 4294967296;

function roseAt(x, y) {                 // the rose under that point of the window (or a finger's width from it): its number, or -1
  if (!G || G.rows !== view.rows || G.cols !== view.cols) return -1;
  const rect = canvas.getBoundingClientRect(), { rows, cols, sid } = G;
  const c0 = Math.floor((x - rect.left - view.ox) / view.cw), r0 = Math.floor((y - rect.top - view.oy) / view.ch);
  const R = Math.max(1, Math.round(10 / view.ch)), C = Math.max(1, Math.round(10 / view.cw));
  let best = -1, near = Infinity;
  for (let dr = -R; dr <= R; dr++) for (let dc = -C; dc <= C; dc++) {
    const r = r0 + dr, c = c0 + dc;
    if (r < 0 || r >= rows || c < 0 || c >= cols || sid[r * cols + c] < 0) continue;
    const d = (dr * view.ch) ** 2 + (dc * view.cw) ** 2;
    if (d < near) { near = d; best = sid[r * cols + c] >> 6; }
  }
  return best;
}
function headNow(k, out) {              // rose k's face as it is turned right now (her turn and the swing), unturned
  const a = spinAt(state.t) + userTurn.angle, c = Math.cos(a), s = Math.sin(a), p = ROSE_POS[k], d = ROSE_DIR[k];
  const x = p[0] + d[0] * out, y = p[1] + d[1] * out, z = p[2] + d[2] * out;
  return [c * x + s * z, y, -s * x + c * z];
}
function addPetal(k, head, t0, seed, push) {
  TOUCH.petals.push({ rose: k, head, t0, seed, push });
  if (TOUCH.petals.length > MAX_PETALS) TOUCH.petals.shift();
}
function tapRose(k) {                   // a burst of sparkles from the rose, and one of its petals comes loose
  const seed = TOUCH.n++, head = headNow(k, 0.12);
  TOUCH.sparks.push({ head, t0: TOUCH.clock, seed });
  addPetal(k, headNow(k, 0.06), TOUCH.clock + 0.15, seed, 0.25);
  TOUCH.used = true;
}
function shakeBouquet() {               // petals from roses all over the bouquet, and it sways
  const seed = TOUCH.n++;
  for (let j = 0; j < SHAKE_PETALS; j++) {
    const k = FALL_FROM[Math.floor(touchRand(j, seed) * FALL_FROM.length)];
    addPetal(k, headNow(k, 0.06 + 0.08 * touchRand(j, seed + 1)), TOUCH.clock + 0.45 * touchRand(j, seed + 2), seed * 97 + j, 0.9);
  }
  userTurn.speed += (touchRand(0, seed + 3) < 0.5 ? -3 : 3); userTurn.settling = false;
  TOUCH.used = true;
}
function touchTick(dt) {                // the clock moves on; what has finished is let go
  TOUCH.clock += dt;
  const now = TOUCH.clock;
  TOUCH.sparks = TOUCH.sparks.filter((s) => now - s.t0 < SPARK_LIFE);
  TOUCH.petals = TOUCH.petals.filter((p) => now - p.t0 < FALL_PERIOD);
}
function touchSparks(fn) {              // the same little burst of gold sparks as a rose opening
  for (const sp of TOUCH.sparks) {
    const age = TOUCH.clock - sp.t0, h = sp.head;
    if (!(age > 0 && age < SPARK_LIFE)) continue;
    for (let s = 0; s < POP_N; s++) {
      const a = touchRand(4 * s, sp.seed) * TAU, up = 0.4 + 0.8 * touchRand(4 * s + 1, sp.seed), speed = 0.45 + 0.5 * touchRand(4 * s + 2, sp.seed);
      const glint = touchRand(4 * s + 3, sp.seed);
      fn(h[0] + Math.cos(a) * speed * age, h[1] + up * age - 0.9 * age * age, h[2] + Math.sin(a) * speed * age,
        (1 - age / SPARK_LIFE) ** 1.2 * (0.8 + 0.5 * glint), glint > 0.5);
    }
  }
}
function touchPetals(fn) {              // tumbling down like the loose petals, after a little throw outwards
  for (const p of TOUCH.petals) {
    const age = TOUCH.clock - p.t0, h = p.head, r = (i) => touchRand(i, p.seed);
    if (age < 0) continue;
    const throwOut = p.push * (1 - Math.exp(-2.5 * age)) / 2.5, dir = r(1) * TAU;
    const x = h[0] + Math.cos(dir) * throwOut + 0.2 * (r(2) - 0.5) * age + 0.06 * Math.sin(age * (2 + 2 * r(3)));
    const y = h[1] + 0.5 * throwOut - 0.3 * age;
    const z = h[2] + 0.4 * Math.abs(Math.sin(dir)) * throwOut + 0.25 * age * r(4) + 0.05 * Math.cos(age * (2 + r(5)));
    const pose = FALL_TURN[Math.floor(age * (3 + 3 * r(3)) + r(6) * 8) % FALL_TURN.length];
    fn(x, y, z, p.rose, pose, smooth(age / 0.25) * smooth((FALL_PERIOD - age) / 0.6));
  }
}
