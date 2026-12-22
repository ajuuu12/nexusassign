// Compares every pair of submissions of an assignment and stores the pairs worth a teacher's look.
import crypto from 'node:crypto';
import { db } from '../store/index.js';
import { featuresFor } from './extract.js';
import { prepare, ignoreSet, compareText } from './textsimilarity.js';
import { handwritingDistance, mergeHandwriting, pictureSimilarity } from './imagefeatures.js';
import { notify } from './notify.js';

export const TEXT_FLAG = 0.35;
export const HAND_FLAG_DISTANCE = 0.06;
const PICTURE_FLAG = 0.82;

/** Maps chi-square distance to a readable scale; the flag distance lands near 0.74. Never 1: handwriting is not certain. */
export const handScore = (d) => Math.min(0.97, 1 / (1 + (d / 0.085) ** 3));

export async function ignoredText(assignment) {
  const refs = [];
  for (const f of assignment.files || []) refs.push((await featuresFor(f)).text);
  return ignoreSet([assignment.title, assignment.instructions || '', ...refs]);
}

// A scan is current only for the exact submission versions and reference material.
export function snapshot(assignment, submissions) {
  const refs = (assignment.files || []).map(f => f.id).sort();
  const versions = submissions.map(s => [s.studentId, s.version]).sort((a,b) => a[0].localeCompare(b[0]));
  return crypto.createHash('sha256').update(JSON.stringify([assignment.title, assignment.instructions || '', refs, versions])).digest('hex');
}
export function pairIsCurrent(p, submissions) {
  const a = submissions.find(s => s.assignmentId === p.assignmentId && s.studentId === p.studentA);
  const b = submissions.find(s => s.assignmentId === p.assignmentId && s.studentId === p.studentB);
  return !!a && !!b && p.versions === `${a.version}.${b.version}`;
}
export async function submissionFeatures(sub) {
  const f = [];
  for (const x of sub.files) f.push(await featuresFor(x));
  const hand = mergeHandwriting(f.map((x) => x.handwriting));
  return { text: f.map((x) => x.text).filter((t) => t.trim()).join('\n\n'), hand, hashes: f.flatMap((x) => x.hashes), errors: f.filter((x) => x.error || (!x.text?.trim() && !x.handwriting && !x.hashes?.length)).length };
}

async function analyze(assignmentId) {
  const a = await db.get('assignments', assignmentId);
  if (!a) return;
  const subs = await db.list('submissions', { assignmentId });
  const scanned = snapshot(a, subs);
  const ignore = await ignoredText(a);
  const items = [];
  for (const s of subs) {
    const feat = await submissionFeatures(s);
    const files = await Promise.all(s.files.map((f) => db.get('files', f.id)));
    items.push({ s, feat, text: prepare(feat.text, ignore), shas: new Set(files.filter(Boolean).map((f) => f.sha)) });
  }
  // If students changed work during extraction, the queued follow-up should
  // compare the newer snapshot rather than publish obsolete results.
  const current = await db.get('assignments', a.id);
  if (!current || snapshot(current, await db.list('submissions', { assignmentId })) !== scanned) return;
  const old = new Map((await db.list('pairs', { assignmentId })).map((p) => [p.id, p]));
  let fresh = 0;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const [x, y] = [items[i], items[j]].sort((p, q) => (p.s.studentId < q.s.studentId ? -1 : 1));
    const text = compareText(x.text, y.text);
    const identical = [...x.shas].some((h) => y.shas.has(h));
    let picture = 0;
    for (const p of x.feat.hashes) for (const q of y.feat.hashes) picture = Math.max(picture, pictureSimilarity(p, q));
    const distance = x.feat.hand && y.feat.hand ? handwritingDistance(x.feat.hand, y.feat.hand) : null;
    const duplicate = identical ? 1 : Math.max(text?.score || 0, picture >= PICTURE_FLAG ? picture : 0);
    const hand = distance === null ? null : handScore(distance);
    const reasons = [];
    if (identical) reasons.push('identical_file');
    else if (picture >= PICTURE_FLAG) reasons.push('same_picture');
    if (text && text.score >= TEXT_FLAG) reasons.push('copied_text');
    if (distance !== null && distance < HAND_FLAG_DISTANCE) reasons.push('similar_handwriting');
    if (!reasons.length) continue;
    const id = `${a.id}_${x.s.studentId}_${y.s.studentId}`;
    const versions = `${x.s.version}.${y.s.version}`;
    const prev = old.get(id);
    old.delete(id);
    const keep = prev && prev.versions === versions; // a teacher's decision survives until either student resubmits
    await db.insert('pairs', {
      id, assignmentId: a.id, studentA: x.s.studentId, studentB: y.s.studentId, versions, reasons,
      duplicate: round(duplicate), copied: text ? round(text.copied) : null, vocabulary: text ? round(text.vocabulary) : null,
      handwriting: hand === null ? null : round(hand),
      status: keep ? prev.status : 'open', note: keep ? prev.note : '', foundAt: keep ? prev.foundAt : new Date().toISOString(),
    });
    if (!keep) fresh++;
  }
  for (const id of old.keys()) await db.remove('pairs', id);
  const unread = items.filter((x) => !x.feat.text.trim() && !x.feat.hand && !x.feat.hashes.length).length;
  await db.update('assignments', a.id, { analysis: { at: new Date().toISOString(), compared: items.length, unreadable: unread, unreadableFiles: items.reduce((n,x) => n + x.feat.errors, 0), snapshot: scanned } });
  if (fresh) await notify([a.teacherId], { kind: 'similarity', title: 'Similar submissions found', body: `${fresh} new ${fresh === 1 ? 'pair' : 'pairs'} to review in "${a.title}".`, link: `/teacher/assignments/${a.id}?tab=similarity` });
}
const round = (v) => Math.round(v * 1000) / 1000;

// One analysis at a time keeps memory flat on small servers.
let chain = Promise.resolve();
const queued = new Map();
export function queueAnalysis(id) {
  if (queued.has(id)) return queued.get(id);
  const p = chain.then(() => { queued.delete(id); return analyze(id); });
  chain = p.catch((e) => console.error('Similarity analysis failed:', e));
  queued.set(id, p);
  return p;
}
export const idle = () => chain;
