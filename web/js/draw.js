"use strict";
/* Drawing on the page: fitting the grid to the window, the characters, the note, the glow and the status lines. */

const MONO = getComputedStyle(document.documentElement).getPropertyValue("--mono").trim() || "monospace";
const INK = "rgb(240,240,245)", HEART = [255, 64, 104], STAT_INK = "rgb(150,150,160)", TIMER_INK = "rgb(255,120,160)";
const canvas = document.getElementById("stage"), ctx = canvas.getContext("2d", { alpha: false });
const view = { W: 0, H: 0, dpr: 1, font: 0, cw: 0, ch: 0, rows: 0, cols: 0, ox: 0, oy: 0, stat: 11, padL: 16, padR: 16, padT: 0, padB: 0 };
function layout() {                     // fit the grid to the window: about GRID_ROWS rows; a phone gets a finer grid
  const rect = canvas.getBoundingClientRect();
  view.W = Math.max(rect.width, 50); view.H = Math.max(rect.height, 50); view.dpr = Math.min(window.devicePixelRatio || 1, 3);
  const body = getComputedStyle(document.body), root = getComputedStyle(document.documentElement);
  view.padL = parseFloat(body.paddingLeft) || 16; view.padR = parseFloat(body.paddingRight) || 16;   // the page's margins
  view.padT = parseFloat(root.paddingTop) || 0; view.padB = parseFloat(root.paddingBottom) || 0;    // (and a phone's notch)
  canvas.width = Math.round(view.W * view.dpr); canvas.height = Math.round(view.H * view.dpr);
  view.font = clamp(Math.round(Math.min(view.H, view.W / 0.82) / GRID_ROWS), 6, 24);
  ctx.font = `${view.font}px ${MONO}`;
  view.cw = ctx.measureText("M").width || view.font * 0.6; view.ch = view.font;
  view.rows = Math.max(Math.floor(view.H / view.ch), 8); view.cols = Math.max(Math.floor(view.W / view.cw), 8);
  view.ox = (view.W - view.cols * view.cw) / 2; view.oy = (view.H - view.rows * view.ch) / 2;
  view.stat = Math.max(11, view.font);
}
function drawCells(list) {              // [row, col, char, colour] cells
  const { cw, ch, ox, oy } = view;
  for (const [r, c, chr, col] of list) { ctx.fillStyle = PALETTE[col]; ctx.fillText(chr, ox + c * cw, oy + r * ch); }
}
const BUCKETS = Array.from({ length: N_COLORS }, () => []);
function drawBouquet(g) {               // one colour at a time
  const { cw, ch, ox, oy, rows, cols } = view, { char, col } = g, n = rows * cols;
  for (let i = 0; i < n; i++) if (char[i]) BUCKETS[col[i]].push(i);
  for (let k = 1; k < N_COLORS; k++) {
    const b = BUCKETS[k];
    if (!b.length) continue;
    ctx.fillStyle = PALETTE[k];
    for (const i of b) { const r = (i / cols) | 0; ctx.fillText(CHAR_STR[char[i]], ox + (i - r * cols) * cw, oy + r * ch); }
    b.length = 0;
  }
}
function draw(t, idle) {
  const { dpr, cw, ch, ox, oy, rows, cols } = view, review = reviewColours();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, view.W, view.H);
  ctx.font = `${view.font}px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "top";
  let f = null;
  if (idle) {                           // before it opens: only the stars
    drawCells(sprites(t, grids(rows, cols), (cols * cw) / (rows * ch), SKY_VIEW, false).sky);
  } else {
    f = frame(t, rows, cols, cw, ch);
    const o = f.over;
    drawCells(o.sky);
    if (BACKDROP) drawBackdrop(t, f.g, f.note, false);
    drawBouquet(f.g);
    for (const [x, y, chr, col2] of o.loose) { ctx.fillStyle = PALETTE[col2]; ctx.fillText(chr, Math.round(x * cw + ox), Math.round(y * ch + oy)); }
    drawCells(o.sparks);
    drawCells(o.drawing);
    if (BACKDROP) drawBackdrop(t, f.g, f.note, true);
    if (f.note) drawNote(f.note);
  }
  glow();
  if (!idle && SHOW_STATS) drawStats(t, f.stats);
  if (!idle) drawHint(t);
  if (review) drawReview(review);
}
function drawReview({ days, a, b, f }) { // TEMPORARY: which day of the colour cycle is showing (COLOR_REVIEW in settings.js)
  const day = new Date(Date.UTC(FIRST_YEAR, BIRTHDAY[0] - 1, BIRTHDAY[1] + Math.floor(days)));
  const label = `colour review: ${day.toUTCString().slice(5, 11)}  ${a + 1} -> ${b + 1}  ${Math.round(f * 100)}%`;
  ctx.font = `${view.stat}px ${MONO}`; ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillStyle = TIMER_INK;
  ctx.fillText(label, view.W - view.padR, view.H - view.padB - 8);
  ctx.textAlign = "left"; ctx.textBaseline = "top";
}
const HINT = matchMedia("(pointer: coarse)").matches ? "tap a rose  ·  < swipe >  ·  shake" : "tap a rose  ·  < drag to spin >";
function drawHint(t) {                  // what she can do, fading in and out at the top - until she has done one of them
  const [t0, t1] = T_HINT;
  if (userTurn.used || TOUCH.used || t < t0 || t > t1) return;
  const a = Math.min(1, (t - t0) / 0.8, (t1 - t) / 0.8);
  ctx.font = `${view.stat}px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "top";
  ctx.globalAlpha = 0.85 * a; ctx.fillStyle = "rgb(201,155,255)";
  ctx.fillText(HINT, view.W / 2, view.padT + 10);
  ctx.globalAlpha = 1; ctx.textAlign = "left";
}
let bouquetBox = null;
function boxOf(g) {                     // where the bouquet is in the window (px), padded a little: { x0, x1, y0, y1 }
  const { cw, ch, ox, oy, rows, cols } = view;
  let r0 = rows, r1 = -1, c0 = cols, c1 = -1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!g.char[r * cols + c]) continue;
    if (r < r0) r0 = r; if (r > r1) r1 = r; if (c < c0) c0 = c; if (c > c1) c1 = c;
  }
  if (r1 < 0) return { x0: view.W / 2, x1: view.W / 2, y0: view.H / 2, y1: view.H / 2 };
  return { x0: ox + (c0 - 2) * cw, x1: ox + (c1 + 3) * cw, y0: oy + (r0 - 1) * ch, y1: oy + (r1 + 2) * ch };
}
function drawBackdrop(t, g, note, front) {   // the special day's background - behind the bouquet (or, front: over it) and faint behind the note
  const { cw, ch, ox, oy, rows, cols, font, W, H } = view, clear = note ? note.clear : null, key = `${W}x${H}`;
  if (!bouquetBox || bouquetBox.key !== key) {          // (once it has grown - then it holds still, so the bursts do too)
    if (t < T_BACKDROP) return;
    bouquetBox = { key, ...boxOf(g) };
  }
  let size = 0;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const where = (x, y) => {                              // over the bouquet (behind it, so hidden) or behind the note (faint)?
    const r = Math.floor((y - oy) / ch), c = Math.floor((x - ox) / cw);
    if (r < 0 || r >= rows || c < 0 || c >= cols) return 1;
    if (!front && g.char[r * cols + c]) return 0;
    return clear && r >= clear[0] && r < clear[1] && c >= clear[2] && c < clear[3] ? 0.2 : 1;
  };
  const put = (x, y, chr, colour, alpha, scale, solid, turn) => {
    if (alpha < 0.03 || x < -20 || x > W + 20 || y < -20 || y > H + 20) return;
    alpha *= where(x, y);
    if (alpha < 0.03) return;
    if (scale !== size) { size = scale; ctx.font = `${Math.round(font * scale)}px ${MONO}`; }
    if (solid) {                                         // a dark patch first, so what is behind doesn't show through
      const w = 0.6 * font * scale, h = font * scale;
      ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(x - w / 2 - 0.5, y - h / 2 - 0.5, w + 1, h + 1);
    }
    ctx.globalAlpha = alpha; ctx.fillStyle = colour;
    if (turn) { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.fillText(chr, 0, 0); ctx.restore(); }   // tilted
    else ctx.fillText(chr, x, y);
  };
  put.glow = (x, y, radius, hex, alpha) => {             // a soft light round x, y, fading out ("#rrggbb")
    alpha *= Math.max(0.3, where(x, y));
    if (alpha < 0.02 || x < -radius || x > W + radius || y < -radius || y > H + radius) return;
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, hex); light.addColorStop(0.45, hex + "66"); light.addColorStop(1, hex + "00");
    ctx.globalAlpha = alpha; ctx.fillStyle = light; ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  };
  backdrop(t, W, H, font, bouquetBox, front, put);
  ctx.globalAlpha = 1; ctx.font = `${font}px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "top";
}
function drawNote(note) {               // small letters, spaced out; the <3 beats as one; [marked] words get the day's effect
  const { cw, ch, ox, oy } = view, px = Math.max(8, Math.round(note.size * 0.62));
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };   // round the [marked] letters shown so far
  ctx.font = `${px}px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const ln of note.lines) {
    const cy = oy + ln.row * ch + ch / 2;
    for (let i = 0; i < ln.shown; i++) {
      const letter = ln.text[i];
      if (letter === " " || (ln.love >= 0 && i === ln.love + 1)) continue;
      ctx.globalAlpha = clamp(ln.typed - i, 0, 1);
      const cx = ox + ln.x0 + (i + 0.5) * note.advance;
      if (ln.love >= 0 && i === ln.love) {
        const w = 0.4 * Math.min(ln.beat, 1), s = 1 + 0.3 * ln.beat, c = HEART.map((a) => Math.round(a + (255 - a) * w));
        ctx.save(); ctx.translate(cx + note.advance / 2, cy); ctx.scale(s, s);
        ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillText("<3", 0, 0); ctx.restore();
      } else if (ln.marked && ln.marked[i]) {
        fxLetter(note.fx, letter, cx, cy, ln.a + i, note.t, px);
        box.x0 = Math.min(box.x0, cx); box.x1 = Math.max(box.x1, cx); box.y0 = Math.min(box.y0, cy); box.y1 = Math.max(box.y1, cy);
      } else { ctx.fillStyle = INK; ctx.fillText(letter, cx, cy); }
    }
  }
  ctx.globalAlpha = 1;
  if (box.x0 <= box.x1) fxAround(note.fx, box, note.t - note.fxDone, px, note.advance);
  ctx.globalAlpha = 1; ctx.textAlign = "left"; ctx.textBaseline = "top";
}
const GLOW_BUF = [];
function glowBuffer(i, w, h) {
  let b = GLOW_BUF[i];
  if (!b) { const c = document.createElement("canvas"); b = GLOW_BUF[i] = { c, x: c.getContext("2d") }; }
  if (b.c.width !== w || b.c.height !== h) { b.c.width = w; b.c.height = h; }
  b.x.imageSmoothingEnabled = true; b.x.imageSmoothingQuality = "high";
  return b;
}
function glow() {                       // a soft glow: a blurred, dimmed copy of the picture added on top
  if (GLOW <= 0) return;
  const tw = Math.max(1, Math.round(view.W / 5)), th = Math.max(1, Math.round(view.H / 5));
  let src = canvas, sw = canvas.width, sh = canvas.height, i = 0;
  while (sw / 2 >= tw * 1.4 && sh / 2 >= th * 1.4) {      // halve step by step, so it averages smoothly
    const b = glowBuffer(i++, Math.ceil(sw / 2), Math.ceil(sh / 2));
    b.x.drawImage(src, 0, 0, b.c.width, b.c.height);
    src = b.c; sw = b.c.width; sh = b.c.height;
  }
  const last = glowBuffer(i, tw, th);
  last.x.drawImage(src, 0, 0, tw, th);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = GLOW; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(last.c, 0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
}
function drawStats(t, s) {              // the status lines at the bottom and the timer at the top, clear of the edges
  const { W, H, padL, padR, padT, padB } = view, px = view.stat, lh = px, room = W - padL - padR;
  ctx.font = `${px}px ${MONO}`; ctx.textAlign = "left"; ctx.textBaseline = "top";
  const lines = s.growing < 1 ? [`growing  ${(s.growing * 100).toFixed(1)}%`]
    : [`roses open  ${s.open}/${N_ROSES}      petals falling  ${s.falling}`];
  lines.push(`letters ${s.letters.toLocaleString("en-US")}`);
  let y = H - padB - 8 - lines.length * (lh + 4);
  ctx.fillStyle = STAT_INK;
  for (const line of lines) {
    const w = ctx.measureText(line).width;
    if (w > room) { const k = room / w; ctx.save(); ctx.translate(padL, y); ctx.scale(k, k); ctx.fillText(line, 0, 0); ctx.restore(); }
    else ctx.fillText(line, padL, y);
    y += lh + 4;
  }
  const timer = `t ${t.toFixed(2).padStart(5, "0")}s`, x = W - padR - ctx.measureText(timer).width, top = padT + 8;
  ctx.fillStyle = TIMER_INK; ctx.fillText(timer, x, top);
  if (Math.floor(t * 2) % 2 === 0) { ctx.beginPath(); ctx.arc(x - 8, top + lh / 2, Math.max(2, lh / 4), 0, TAU); ctx.fill(); }
}
