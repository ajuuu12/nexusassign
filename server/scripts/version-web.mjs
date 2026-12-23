// Content-address build assets so clients/CDN can keep the large JS and
// CanvasKit files without revalidation. HTML/bootstrap/manifest stay fresh.
// Keep all deferred dart2js parts beside the main script.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const dir = path.resolve(process.argv[2] || 'app/build/web');
const at = name => path.join(dir, name);
const hash = files => {
  const digest = crypto.createHash('sha256');
  for (const name of files.sort()) digest.update(name).update('\0').update(fs.readFileSync(at(name)));
  return digest.digest('hex');
};
const scripts = fs.readdirSync(dir).filter(name => /^main\.dart\.js(?:_\d+\.part\.js)?$/.test(name));
assert.ok(scripts.includes('main.dart.js'));
const appRelease = 'release/' + hash(scripts);
const canvasFiles = ['canvaskit/canvaskit.js','canvaskit/canvaskit.wasm','canvaskit/chromium/canvaskit.js','canvaskit/chromium/canvaskit.wasm'];
const canvasRelease = 'release/' + hash(canvasFiles);
fs.rmSync(at('release'), { recursive: true, force: true });
fs.mkdirSync(at(appRelease), { recursive: true });
for (const name of scripts) fs.renameSync(at(name), at(appRelease + '/' + name));
// Retain only the two CanvasKit variants shipped by the existing JS build.
for (const name of fs.readdirSync(at('canvaskit'))) {
  if (!['canvaskit.js','canvaskit.wasm','chromium'].includes(name))
    fs.rmSync(at('canvaskit/' + name), { recursive: true, force: true });
}
fs.mkdirSync(at(canvasRelease), { recursive: true });
fs.renameSync(at('canvaskit'), at(canvasRelease + '/canvaskit'));
const entry = appRelease + '/main.dart.js';
const renderer = canvasRelease + '/canvaskit/';
const bootstrap = fs.readFileSync(at('flutter_bootstrap.js'), 'utf8');
assert.ok(bootstrap.includes('"mainJsPath":"main.dart.js"') && bootstrap.includes('_flutter.loader.load({'));
fs.writeFileSync(at('flutter_bootstrap.js'), bootstrap
  .replace('"mainJsPath":"main.dart.js"', '"mainJsPath":"' + entry + '"')
  .replace('_flutter.loader.load({', '_flutter.loader.load({\n  config: { canvasKitBaseUrl: "' + renderer + '" },'));
const html = fs.readFileSync(at('index.html'), 'utf8');
fs.writeFileSync(at('index.html'), html.replace('</head>', '  <link rel="preload" as="script" href="' + entry + '">\n</head>'));
console.log('Versioned web entry and renderer; deferred chunks:', scripts.length - 1);
