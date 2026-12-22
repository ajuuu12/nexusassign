// Runs file analysis in a separate process, with a time limit, and caches the result.
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { db } from '../store/index.js';

const VERSION = 1, TIMEOUT_MS = 90000, IDLE_MS = 60000;
const script = fileURLToPath(new URL('./extract-worker.js', import.meta.url));
let worker = null, idleTimer = null;

function run(ext, data) {
  clearTimeout(idleTimer);
  worker ??= fork(script, { serialization: 'advanced', execArgv: ['--max-old-space-size=512'] });
  const w = worker;
  return new Promise((resolve, reject) => {
    const done = (fn, v, kill) => {
      clearTimeout(timer); w.off('message', onMessage); w.off('exit', onExit); w.off('error', onExit);
      if (kill) { w.kill('SIGKILL'); if (worker === w) worker = null; } else idleTimer = setTimeout(stopWorker, IDLE_MS).unref();
      fn(v);
    };
    const onMessage = (m) => (m.ok ? done(resolve, m.ok) : done(reject, new Error(m.error)));
    const onExit = () => done(reject, new Error('the analysis process stopped'), true);
    const timer = setTimeout(() => done(reject, new Error('analysis took too long'), true), TIMEOUT_MS);
    w.on('message', onMessage); w.on('exit', onExit); w.on('error', onExit);
    w.send({ ext, data });
  });
}
export function stopWorker() { worker?.kill(); worker = null; }

// strictly one file at a time
let chain = Promise.resolve();
export function featuresFor(file) {
  const p = chain.then(async () => {
    const cached = await db.get('features', file.id);
    if (cached?.version === VERSION) return cached;
    let out = { text: '', handwriting: null, hashes: [] }, error = null;
    try { out = await run(file.ext, await db.getFile(file.id)); } catch (e) {
      error = 'This file could not be read for comparison.';
      console.warn(`Could not analyse file ${file.id}: ${e.message}`);
    }
    return db.insert('features', { id: file.id, version: VERSION, ...out, error });
  });
  chain = p.catch(() => {});
  return p;
}
