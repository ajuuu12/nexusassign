// Text comparison: 5-word shingles (copied wording) + term-frequency cosine (shared vocabulary).
const K = 5, MIN_WORDS = 25;
const STOP = new Set(('a an and are as at be been but by can could did do does for from had has have he her his i if in into is it its may more most no not of on or our she so such than that the their them then there these they this those to was we were what when where which who will with would you your also using used use').split(' '));

export function tokenize(text) {
  const words = [], pos = [];
  for (const m of text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)) { words.push(m[0].toLowerCase()); pos.push([m.index, m.index + m[0].length]); }
  return { words, pos };
}
const shinglesOf = (words) => {
  const s = [];
  for (let i = 0; i + K <= words.length; i++) s.push(words.slice(i, i + K).join(' '));
  return s;
};

/** `ignore`: the question text and reference material, which everybody may quote legitimately. */
export function prepare(text, ignore = new Set()) {
  const { words, pos } = tokenize(text);
  const list = shinglesOf(words);
  const tf = new Map();
  for (const w of words) if (w.length > 2 && !STOP.has(w)) tf.set(w, (tf.get(w) || 0) + 1);
  let norm = 0;
  for (const [w, n] of tf) { const v = 1 + Math.log(n); tf.set(w, v); norm += v * v; }
  return { text, words, pos, list, ignore, set: new Set(list.filter((s) => !ignore.has(s))), tf, norm: Math.sqrt(norm) };
}
export const ignoreSet = (texts) => new Set(texts.flatMap((t) => shinglesOf(tokenize(t).words)));

export function compareText(a, b) {
  if (a.words.length < MIN_WORDS || b.words.length < MIN_WORDS) return null;
  const [s, l] = a.set.size < b.set.size ? [a, b] : [b, a];
  if (s.set.size < 10) return null;
  let common = 0;
  for (const x of s.set) if (l.set.has(x)) common++;
  const copied = common / s.set.size;
  let dot = 0;
  for (const [w, v] of a.tf) dot += v * (b.tf.get(w) || 0);
  const vocabulary = dot / (a.norm * b.norm || 1);
  return { copied, vocabulary, score: Math.max(copied, 0.75 * copied + 0.25 * vocabulary) };
}

/** Character ranges in `a` whose wording also appears in `b`. */
export function matchedRanges(a, b) {
  const hit = new Uint8Array(a.words.length);
  a.list.forEach((s, i) => { if (!a.ignore.has(s) && b.set.has(s)) hit.fill(1, i, i + K); });
  const out = [];
  for (let i = 0; i < hit.length; i++) {
    if (!hit[i]) continue;
    let j = i; while (j + 1 < hit.length && hit[j + 1]) j++;
    out.push([a.pos[i][0], a.pos[j][1]]);
    i = j;
  }
  return out;
}
