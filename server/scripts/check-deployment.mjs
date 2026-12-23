import fs from 'node:fs';
import assert from 'node:assert/strict';
const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
for (const file of ['public/index.html', 'public/flutter_bootstrap.js', 'api/nexus.js']) {
  assert.ok(fs.statSync(file).size > 0, 'Missing deployment artifact: ' + file);
}
const bootstrap = fs.readFileSync('public/flutter_bootstrap.js', 'utf8');
const entry = bootstrap.match(/"mainJsPath":"(release\/[a-f0-9]{64}\/main\.dart\.js)"/)?.[1];
const renderer = bootstrap.match(/canvasKitBaseUrl: "(release\/[a-f0-9]{64}\/canvaskit\/)"/)?.[1];
assert.ok(entry && renderer, 'Missing immutable web asset paths');
assert.ok(fs.statSync('public/' + entry).size > 0);
for (const file of ['canvaskit.js','canvaskit.wasm','chromium/canvaskit.js','chromium/canvaskit.wasm'])
  assert.ok(fs.statSync('public/' + renderer + file).size > 0);
assert.ok(fs.readFileSync('public/index.html','utf8').includes(entry), 'Entry must be preloaded');
assert.equal(config.outputDirectory, 'public');
assert.ok(config.rewrites[0].destination.startsWith('/api/nexus?'));
console.log('Flutter assets and Node API entry point are present.');
