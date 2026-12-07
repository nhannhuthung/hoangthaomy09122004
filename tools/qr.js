"use strict";
/* A QR code maker and a drawer that styles it - the code behind qr.html. Works offline, needs nothing else.

   The code holds the link itself (a "static" QR code), so it never expires: it works for as long as the link does.
   The encoder follows the QR standard (ISO/IEC 18004) the way Project Nayuki's reference library does:
   the text as bytes, the smallest version (size) it fits in, Reed-Solomon error correction, the best of 8 masks. */

const QR = (() => {
  // error correction level -> [its format bits, its row in the tables]. H can rebuild 30% of the code, so a
  // picture can sit in the middle; M (15%) makes a smaller code for when there's nothing in the middle
  const LEVELS = { L: [1, 0], M: [0, 1], Q: [3, 2], H: [2, 3] };
  // per version (1-40), for L, M, Q, H: error correction codewords in each block ...
  const ECC_PER_BLOCK = [
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  ];
  // ... and how many blocks
  const BLOCKS = [
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
  ];
  const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x, y) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ];

  // modules left for data (and its error correction) once the fixed patterns are drawn
  function rawModules(ver) {
    let n = (16 * ver + 128) * ver + 64;
    if (ver >= 2) {
      const align = Math.floor(ver / 7) + 2;
      n -= (25 * align - 10) * align - 55;
      if (ver >= 7) n -= 36;
    }
    return n;
  }
  const dataCodewords = (ver, row) => Math.floor(rawModules(ver) / 8) - ECC_PER_BLOCK[row][ver] * BLOCKS[row][ver];

  // where the small alignment squares go (both ways)
  function alignPositions(ver, size) {
    if (ver === 1) return [];
    const n = Math.floor(ver / 7) + 2;
    const step = Math.floor((ver * 8 + n * 3 + 5) / (n * 4 - 4)) * 2;
    const at = [6];
    for (let pos = size - 7; at.length < n; pos -= step) at.splice(1, 0, pos);
    return at;
  }

  // Reed-Solomon over GF(256)
  function gfMul(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  }
  function rsDivisor(degree) {
    const d = Array(degree).fill(0);
    d[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i++) {
      for (let j = 0; j < d.length; j++) {
        d[j] = gfMul(d[j], root);
        if (j + 1 < d.length) d[j] ^= d[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    return d;
  }
  function rsRemainder(data, divisor) {
    const r = Array(divisor.length).fill(0);
    for (const b of data) {
      const factor = b ^ r.shift();
      r.push(0);
      divisor.forEach((c, i) => { r[i] ^= gfMul(c, factor); });
    }
    return r;
  }

  // text -> { size, dark[y][x] }
  function encode(text, level) {
    const bytes = Array.from(new TextEncoder().encode(text));
    const [formatBits, row] = LEVELS[level];
    let ver = 1;
    while (4 + (ver < 10 ? 8 : 16) + bytes.length * 8 > dataCodewords(ver, row) * 8) {
      if (++ver > 40) throw new Error("too long for a QR code");
    }

    // the bits: "bytes" mode, how many, the bytes, then an end marker and padding
    const bits = [];
    const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4);
    put(bytes.length, ver < 10 ? 8 : 16);
    bytes.forEach((b) => put(b, 8));
    const capacity = dataCodewords(ver, row) * 8;
    put(0, Math.min(4, capacity - bits.length));
    put(0, (8 - (bits.length % 8)) % 8);
    for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) put(pad, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));

    // split into blocks, give each its error correction, then interleave them
    const nBlocks = BLOCKS[row][ver], eccLen = ECC_PER_BLOCK[row][ver];
    const raw = Math.floor(rawModules(ver) / 8);
    const nShort = nBlocks - (raw % nBlocks), shortLen = Math.floor(raw / nBlocks);
    const divisor = rsDivisor(eccLen), blocks = [];
    for (let i = 0, k = 0; i < nBlocks; i++) {
      const block = data.slice(k, k + shortLen - eccLen + (i < nShort ? 0 : 1));
      k += block.length;
      const ecc = rsRemainder(block, divisor);
      if (i < nShort) block.push(0);
      blocks.push(block.concat(ecc));
    }
    const codewords = [];
    for (let i = 0; i < blocks[0].length; i++) {
      blocks.forEach((b, j) => { if (i !== shortLen - eccLen || j >= nShort) codewords.push(b[i]); });
    }

    // the grid: the fixed patterns first
    const size = ver * 4 + 17;
    const dark = [...Array(size)].map(() => Array(size).fill(false));
    const fixed = [...Array(size)].map(() => Array(size).fill(false));
    const set = (x, y, d) => { dark[y][x] = d; fixed[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
      }
    }
    const align = alignPositions(ver, size), last = align.length - 1;
    align.forEach((ax, i) => align.forEach((ay, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }));
    const drawFormat = (mask) => {
      const fmt = (formatBits << 3) | mask;
      let rem = fmt;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const fb = ((fmt << 10) | rem) ^ 0x5412, bit = (i) => ((fb >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, true);
    };
    drawFormat(0);   // keeps its place for now
    if (ver >= 7) {
      let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const vb = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const d = ((vb >>> i) & 1) !== 0, a = size - 11 + (i % 3), b = Math.floor(i / 3);
        set(a, b, d); set(b, a, d);
      }
    }

    // the data, zigzagging up and down in two-module columns from the bottom right
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!fixed[y][x] && i < codewords.length * 8) {
          dark[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0;
          i++;
        }
      }
    }

    // the mask that leaves the fewest confusing patterns
    const flip = (m) => {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        if (!fixed[y][x] && MASKS[m](x, y)) dark[y][x] = !dark[y][x];
      }
    };
    let best = 0, bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      flip(m); drawFormat(m);
      const score = penalty(dark, size);
      if (score < bestScore) { best = m; bestScore = score; }
      flip(m);
    }
    flip(best); drawFormat(best);
    return { size, dark, version: ver };
  }

  // the standard's score for patterns that make a code harder to read: long runs, 2x2 blocks,
  // look-alikes of the corner squares, too much or too little dark
  function penalty(dark, size) {
    let p = 0, nDark = 0;
    const line = (get) => {
      let run = 1;
      for (let i = 1; i <= size; i++) {
        if (i < size && get(i) === get(i - 1)) run++;
        else { if (run >= 5) p += run - 2; run = 1; }
      }
      for (let i = 0; i + 7 <= size; i++) {
        if (get(i) && !get(i + 1) && get(i + 2) && get(i + 3) && get(i + 4) && !get(i + 5) && get(i + 6)) {
          const before = [1, 2, 3, 4].every((k) => i - k < 0 || !get(i - k));
          const after = [7, 8, 9, 10].every((k) => i + k >= size || !get(i + k));
          if (before || after) p += 40;
        }
      }
    };
    for (let y = 0; y < size; y++) line((x) => dark[y][x]);
    for (let x = 0; x < size; x++) line((y) => dark[y][x]);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      if (dark[y][x]) nDark++;
      if (x < size - 1 && y < size - 1) {
        const c = dark[y][x];
        if (c === dark[y][x + 1] && c === dark[y + 1][x] && c === dark[y + 1][x + 1]) p += 3;
      }
    }
    const total = size * size;
    p += (Math.ceil(Math.abs(nDark * 20 - total * 10) / total) - 1) * 10;
    return p;
  }

  // ---- drawing it ----

  const HEART = "M.5 .93C.2 .72 .03 .56 .03 .34C.03 .17 .16 .05 .31 .05C.4 .05 .46 .1 .5 .17C.54 .1 .6 .05 .69 .05C.84 .05 .97 .17 .97 .34C.97 .56 .8 .72 .5 .93Z";
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const f = (v) => +v.toFixed(2);
  const roundRect = (x, y, w, h, r) =>
    `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${r} ${r} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(y + h - r)}A${r} ${r} 0 0 1 ${f(x + w - r)} ${f(y + h)}` +
    `H${f(x + r)}A${r} ${r} 0 0 1 ${f(x)} ${f(y + h - r)}V${f(y + r)}A${r} ${r} 0 0 1 ${f(x + r)} ${f(y)}Z`;
  const circle = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}A${r} ${r} 0 1 0 ${f(cx + r)} ${f(cy)}A${r} ${r} 0 1 0 ${f(cx - r)} ${f(cy)}Z`;

  /* o: text, colour1 + colour2 (the dots, shading from one to the other), eyes (the corner squares' colour),
        background, dots ("rounded" | "dots" | "square"), corners ("rounded" | "circle" | "square"),
        centre ("heart" | "rose" | "text" | "none"), centreText, caption (words under the code, or "")
     -> { svg (text), width, height, version, size (modules across) } */
  function draw(o) {
    const qr = encode(o.text, o.centre === "none" ? "M" : "H");
    const n = qr.size, u = 10, q = 4;                     // module size, quiet zone (modules) round the code
    const W = (n + 2 * q) * u, capH = o.caption ? 5 * u : 0, H = W + capH;
    const inEye = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    // the middle picture's square, kept clear of dots (at most ~5% of the code: H rebuilds far more)
    let k = o.centre === "none" ? 0 : Math.round(n * 0.22);
    if (k && (n - k) % 2) k++;
    const k0 = (n - k) / 2;
    const inMiddle = (x, y) => k && x >= k0 && x < k0 + k && y >= k0 && y < k0 + k;
    const on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && qr.dark[y][x] && !inEye(x, y) && !inMiddle(x, y);

    let dots = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!on(x, y)) continue;
      const X = (x + q) * u, Y = (y + q) * u;
      if (o.dots === "square") dots += `M${X} ${Y}h${u}v${u}h${-u}Z`;
      else if (o.dots === "dots") dots += circle(X + u / 2, Y + u / 2, 0.45 * u);
      else {   // rounded: a corner rounds off only where neither neighbour beside it is dark, so dots join up
        const r = u / 2, up = on(x, y - 1), down = on(x, y + 1), left = on(x - 1, y), right = on(x + 1, y);
        const tl = !up && !left ? r : 0, tr = !up && !right ? r : 0, br = !down && !right ? r : 0, bl = !down && !left ? r : 0;
        dots += `M${X + tl} ${Y}H${X + u - tr}` + (tr ? `A${r} ${r} 0 0 1 ${X + u} ${Y + tr}` : "") +
                `V${Y + u - br}` + (br ? `A${r} ${r} 0 0 1 ${X + u - br} ${Y + u}` : "") +
                `H${X + bl}` + (bl ? `A${r} ${r} 0 0 1 ${X} ${Y + u - bl}` : "") +
                `V${Y + tl}` + (tl ? `A${r} ${r} 0 0 1 ${X + tl} ${Y}` : "") + "Z";
      }
    }

    // the three corner squares: a ring, and a square inside it (drawn even-odd, so the gap stays clear)
    let eyes = "";
    for (const [ex, ey] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      const X = (ex + q) * u, Y = (ey + q) * u;
      if (o.corners === "circle") {
        const c = 3.5 * u;
        eyes += circle(X + c, Y + c, 3.5 * u) + circle(X + c, Y + c, 2.5 * u) + circle(X + c, Y + c, 1.5 * u);
      } else {
        const [r1, r2, r3] = o.corners === "rounded" ? [2.2 * u, 1.4 * u, 0.9 * u] : [0, 0, 0];
        eyes += roundRect(X, Y, 7 * u, 7 * u, r1) + roundRect(X + u, Y + u, 5 * u, 5 * u, r2) + roundRect(X + 2 * u, Y + 2 * u, 3 * u, 3 * u, r3);
      }
    }

    let middle = "";
    if (k) {
      const c = (q + n / 2) * u, s = k * u;
      if (o.centre === "heart") {
        middle = `<path d="${HEART}" fill="${o.colour2}" transform="translate(${f(c - s * 0.42)} ${f(c - s * 0.42)}) scale(${f(s * 0.84)})"/>`;
      } else if (o.centre === "rose") {
        middle = `<text x="${c}" y="${c}" font-size="${f(s * 0.8)}" text-anchor="middle" dominant-baseline="central">🌹</text>`;
      } else {
        const t = (o.centreText || "").trim() || "<3", size = Math.min(s * 0.62, (s * 1.5) / [...t].length);
        middle = `<text x="${c}" y="${c}" font-size="${f(size)}" font-weight="700" font-family="Georgia, 'Times New Roman', serif" ` +
                 `fill="${o.colour2}" text-anchor="middle" dominant-baseline="central">${esc(t)}</text>`;
      }
    }
    const caption = o.caption
      ? `<text x="${W / 2}" y="${W + 1.6 * u}" font-size="${2.8 * u}" font-family="Georgia, 'Times New Roman', serif" fill="${o.colour1}" ` +
        `text-anchor="middle" dominant-baseline="central">${esc(o.caption)}</text>`
      : "";
    // a hairline outline in the dots' own colour covers the faint seams where joined dots meet
    const seams = o.dots === "dots" ? "" : ` stroke="url(#qr-shade)" stroke-width="0.3"`;

    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
      `<defs><linearGradient id="qr-shade" gradientUnits="userSpaceOnUse" x1="${q * u}" y1="${q * u}" x2="${(q + n) * u}" y2="${(q + n) * u}">` +
      `<stop offset="0" stop-color="${o.colour1}"/><stop offset="1" stop-color="${o.colour2}"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" rx="${2 * u}" fill="${o.background}"/>` +
      `<path d="${dots}" fill="url(#qr-shade)"${seams}/>` +
      `<path d="${eyes}" fill="${o.eyes}" fill-rule="evenodd"/>` +
      middle + caption + `</svg>`;
    return { svg, width: W, height: H, version: qr.version, size: n };
  }

  // the SVG drawn on a canvas, width px wide (for the PNG)
  function toCanvas(picture, width) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(new Blob([picture.svg], { type: "image/svg+xml" }));
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = Math.round((width * picture.height) / picture.width);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("couldn't draw the SVG")); };
      img.src = url;
    });
  }

  // how much lighter one colour is than another (WCAG contrast ratio, 1 to 21)
  function contrast(a, b) {
    const lum = (hex) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const [x, y] = [lum(a), lum(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  const lighter = (a, b) => contrast(a, "#000000") > contrast(b, "#000000");

  return { encode, draw, toCanvas, contrast, lighter };
})();
