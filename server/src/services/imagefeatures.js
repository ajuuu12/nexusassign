// Handwriting + picture fingerprinting.
//
// Handwriting: the "contour-hinge" writer-identification feature
// (Bulacu & Schomaker, IEEE TPAMI 2007). For every point on the outline of the
// ink we measure the angles of the two outline legs leaving that point. The joint
// distribution of those two angles captures slant, curvature and roundness - i.e.
// *how* somebody writes, independent of *what* they wrote.
import sharp from 'sharp';

const WIDTH = 1500;
const TARGET_LETTER_HEIGHT = 26;
const BINS = 24;
const LEG = 6;

async function toGray(input, width) {
  const { data, info } = await sharp(input, { limitInputPixels: 80e6 })
    .rotate().flatten({ background: '#fff' }).resize({ width, withoutEnlargement: false })
    .greyscale().raw().toBuffer({ resolveWithObject: true });
  return { px: data, w: info.width, h: info.height };
}

/** Adaptive (local mean) threshold: copes with shadows on phone photos. */
function binarize({ px, w, h }) {
  const W = w + 1;
  const integral = new Float64Array(W * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += px[y * w + x];
      integral[(y + 1) * W + x + 1] = integral[y * W + x + 1] + row;
    }
  }
  const r = 24, ink = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
      const sum = integral[y1 * W + x1] - integral[y0 * W + x1] - integral[y1 * W + x0] + integral[y0 * W + x0];
      const mean = sum / ((y1 - y0) * (x1 - x0));
      if (px[y * w + x] < mean - 22) ink[y * w + x] = 1;
    }
  }
  return ink;
}

/** Erase long, thin horizontal runs - the ruled lines of notebook paper. */
function removeRules(ink, w, h) {
  const minRun = Math.round(w / 12);
  const kill = [];
  for (let y = 0; y < h; y++) {
    let start = -1, gap = 0;
    for (let x = 0; x <= w; x++) {
      if (x < w && ink[y * w + x]) { if (start < 0) start = x; gap = 0; }
      else if (start >= 0 && (++gap > 2 || x === w)) {
        if (x - gap - start > minRun) kill.push([y, start, x - gap]);
        start = -1; gap = 0;
      }
    }
  }
  for (const [y, a, b] of kill) {
    for (let x = a; x <= b; x++) {
      // keep pixels where a pen stroke crosses the rule
      const above = y > 3 && ink[(y - 4) * w + x], below = y < h - 4 && ink[(y + 4) * w + x];
      if (!(above && below)) ink[y * w + x] = 0;
    }
  }
}

function components(ink, w, h) {
  const label = new Int32Array(w * h), stack = [], out = [];
  for (let i = 0; i < ink.length; i++) {
    if (!ink[i] || label[i]) continue;
    const id = out.length + 1;
    const c = { x0: w, x1: 0, y0: h, y1: 0, n: 0, start: i };
    label[i] = id; stack.push(i);
    while (stack.length) {
      const p = stack.pop(), x = p % w, y = (p / w) | 0;
      c.n++;
      if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x;
      if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx;
        if (ink[q] && !label[q]) { label[q] = id; stack.push(q); }
      }
    }
    out.push(c);
  }
  return { label, comps: out };
}

const isLetterLike = (c, w, h) => {
  const ch = c.y1 - c.y0 + 1, cw = c.x1 - c.x0 + 1;
  return ch >= 9 && ch < h / 6 && cw < w / 2 && c.n > 24;
};

const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
/** Moore-neighbour tracing of one component's outer outline. */
function trace(label, id, start, w, h) {
  const pts = [];
  let x = start % w, y = (start / w) | 0, dir = 0;
  const sx = x, sy = y;
  const on = (a, b) => a >= 0 && b >= 0 && a < w && b < h && label[b * w + a] === id;
  for (let guard = 0; guard < 6000; guard++) {
    pts.push(x, y);
    let moved = false;
    for (let k = 0; k < 8; k++) {
      const d = (dir + 6 + k) % 8;
      if (on(x + DX[d], y + DY[d])) { x += DX[d]; y += DY[d]; dir = d; moved = true; break; }
    }
    if (!moved || (x === sx && y === sy)) break;
  }
  return pts;
}

/** Returns { hist:number[576], letters } or null when the page holds too little writing. */
export async function handwritingFeature(buffer) {
  let img = await toGray(buffer, WIDTH);
  let ink = binarize(img); removeRules(ink, img.w, img.h);
  let { comps } = components(ink, img.w, img.h);
  const heights = comps.filter((c) => isLetterLike(c, img.w, img.h)).map((c) => c.y1 - c.y0 + 1).sort((a, b) => a - b);
  if (heights.length < 40) return null;
  // second pass at a normalised letter size so camera distance does not matter
  const scale = TARGET_LETTER_HEIGHT / heights[heights.length >> 1];
  const width = Math.max(500, Math.min(2400, Math.round(WIDTH * scale)));
  img = await toGray(buffer, width);
  ink = binarize(img); removeRules(ink, img.w, img.h);
  const lab = components(ink, img.w, img.h);
  const hist = new Float64Array(BINS * BINS);
  let total = 0, letters = 0;
  const bin = (dy, dx) => Math.min(BINS - 1, Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * BINS));
  lab.comps.forEach((c, i) => {
    if (!isLetterLike(c, img.w, img.h)) return;
    const p = trace(lab.label, i + 1, c.start, img.w, img.h), n = p.length / 2;
    if (n < 4 * LEG) return;
    letters++;
    for (let k = 0; k < n; k++) {
      const a = ((k + LEG) % n) * 2, b = ((k - LEG + n) % n) * 2;
      const x = p[k * 2], y = p[k * 2 + 1];
      hist[bin(p[a + 1] - y, p[a] - x) * BINS + bin(p[b + 1] - y, p[b] - x)]++;
      total++;
    }
  });
  if (letters < 40) return null;
  return { hist: Array.from(hist, (v) => +(v / total).toFixed(6)), letters };
}

export function mergeHandwriting(pages) {
  const ok = pages.filter(Boolean);
  if (!ok.length) return null;
  const letters = ok.reduce((s, p) => s + p.letters, 0);
  const hist = ok[0].hist.map((_, i) => +ok.reduce((s, p) => s + p.hist[i] * p.letters / letters, 0).toFixed(6));
  return { hist, letters };
}

/** Chi-square distance, 0 (same) .. 2 (nothing in common). */
export function handwritingDistance(a, b) {
  let d = 0;
  for (let i = 0; i < a.hist.length; i++) {
    const p = a.hist[i], q = b.hist[i];
    if (p + q > 0) d += (p - q) ** 2 / (p + q);
  }
  return d;
}

/** 256-bit gradient fingerprint used to spot the same photo or scan uploaded twice. */
export async function pictureHash(buffer) {
  const px = await sharp(buffer, { limitInputPixels: 80e6 }).rotate().flatten({ background: '#fff' })
    .greyscale().normalise().resize(25, 24, { fit: 'fill' }).raw().toBuffer();
  let bits = '';
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) bits += px[y * 25 + x] - px[y * 25 + x + 1] > 5 ? '1' : '0';
  return bits;
}

export function pictureSimilarity(a, b) {
  let and = 0, or = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '1' || b[i] === '1') or++;
    if (a[i] === '1' && b[i] === '1') and++;
  }
  return or < 20 ? 0 : and / or;
}
