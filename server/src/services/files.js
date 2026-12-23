import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { config } from '../config.js';
import { db } from '../store/index.js';
import { fail } from '../http.js';

export const TYPES = {
  pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', zip: 'application/zip',
  ...Object.fromEntries('txt md csv c h cpp java py js ts html css sql json xml php dart kt r ipynb'.split(' ').map((x) => [x, 'text/plain; charset=utf-8'])),
};
export const extOf = (n) => path.extname(n).slice(1).toLowerCase();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.maxFileMb * 1048576, files: 10 } }).array('files', 10);

/** Parses multipart: files + a JSON "data" field into req.body. */
export const receive = (req, res, next) => upload(req, res, (err) => {
  if (err?.code === 'LIMIT_FILE_SIZE') return next(fail(413, `Each file must be ${config.maxFileMb} MB or smaller.`));
  if (err?.code?.startsWith('LIMIT')) return next(fail(400, 'You can upload up to 10 files at a time.'));
  if (err) return next(err);
  try { if (typeof req.body?.data === 'string') req.body = JSON.parse(req.body.data); } catch { return next(fail(400, 'Malformed request.')); }
  if (req.body == null || typeof req.body !== 'object' || Array.isArray(req.body)) return next(fail(400, 'Malformed request.'));
  if (config.maxUploadMb && (req.files || []).reduce((n,f) => n + f.size, 0) > config.maxUploadMb * 1048576) return next(fail(413, `All files together must be ${config.maxUploadMb} MB or smaller.`));
  for (const f of req.files || []) {
    f.originalname = Buffer.from(f.originalname, 'latin1').toString('utf8').replace(/[\\/\x00-\x1f"]/g, '_').slice(-120);
    if (!f.size) return next(fail(400, `"${f.originalname}" is empty.`));
    if (!TYPES[extOf(f.originalname)]) return next(fail(400, `"${f.originalname}" is not a supported file type.`));
  }
  next();
});

export async function saveFiles(files, meta) {
  const out = [], uploaded = [];
  try {
  for (const f of files || []) {
    const id = crypto.randomUUID(), ext = extOf(f.originalname);
    await db.putFile(id, f.buffer, TYPES[ext]);
    uploaded.push({ id });
    const sha = crypto.createHash('sha256').update(f.buffer).digest('hex');
    await db.insert('files', { id, name: f.originalname, ext, size: f.size, sha, at: new Date().toISOString(), ...meta });
    out.push({ id, name: f.originalname, ext, size: f.size });
  }
  return out;
  } catch (err) {
    // Don't leave partially uploaded work behind when one file fails.
    await cleanupFiles(uploaded);
    throw err;
  }
}

export async function cleanupFiles(list) {
  const results = await Promise.allSettled((list || []).map(f => deleteFiles([f])));
  if (results.some(r => r.status === 'rejected')) console.warn('Some obsolete uploaded files could not be cleaned up.');
}

export async function deleteFiles(list) {
  for (const f of list || []) { await db.removeFile(f.id); await db.remove('files', f.id); await db.remove('features', f.id); }
}
