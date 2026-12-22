// Turns an uploaded file into comparable features (text, handwriting, picture hashes).
// Runs in its own process (see extract.js) so a damaged file can never bring the website down.
import mammoth from 'mammoth';
import { createCanvas } from '@napi-rs/canvas';
import { getDocument, VerbosityLevel } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { handwritingFeature, mergeHandwriting, pictureHash } from './imagefeatures.js';

const MAX_TEXT = 150000, MAX_PAGES = 4;
const TEXT_EXT = new Set('txt md csv c h cpp java py js ts html css sql json xml php dart kt r ipynb'.split(' '));
const IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);

async function readPdf(buffer) {
  const task = getDocument({ data: new Uint8Array(buffer), verbosity: VerbosityLevel.ERRORS, isEvalSupported: false });
  const doc = await task.promise;
  try {
    let text = '';
    for (let i = 1; i <= Math.min(doc.numPages, 60) && text.length < MAX_TEXT; i++) {
      const page = await doc.getPage(i);
      text += (await page.getTextContent()).items.map((t) => t.str + (t.hasEOL ? '\n' : '')).join('') + '\n';
      page.cleanup();
    }
    if (text.replace(/\s/g, '').length > 150) return { text, images: [] };
    // Little or no text layer: a scan. Render the first pages as pictures.
    const images = [];
    for (let i = 1; i <= Math.min(doc.numPages, MAX_PAGES); i++) {
      const page = await doc.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: Math.min(1500 / base.width, 2200 / base.height) });
      const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
      await page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport }).promise;
      images.push(canvas.toBuffer('image/png'));
      page.cleanup();
    }
    return { text, images };
  } finally { await task.destroy(); }
}

async function extract(ext, buffer) {
  const out = { text: '', handwriting: null, hashes: [] };
  let images = [];
  if (TEXT_EXT.has(ext)) out.text = buffer.toString('utf8');
  else if (ext === 'docx') out.text = (await mammoth.extractRawText({ buffer })).value;
  else if (ext === 'pdf') ({ text: out.text, images } = await readPdf(buffer));
  else if (IMAGE_EXT.has(ext)) images = [buffer];
  out.text = out.text.slice(0, MAX_TEXT);
  const pages = [];
  for (const img of images) { out.hashes.push(await pictureHash(img)); pages.push(await handwritingFeature(img)); }
  out.handwriting = mergeHandwriting(pages);
  return out;
}

process.on('message', async ({ ext, data }) => {
  try { process.send({ ok: await extract(ext, Buffer.from(data)) }); } catch (e) { process.send({ error: String(e?.message || e) }); }
});
