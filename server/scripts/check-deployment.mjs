import fs from 'node:fs';
import assert from 'node:assert/strict';
const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
for (const file of ['public/index.html', 'public/flutter_bootstrap.js', 'public/main.dart.js', 'api/nexus.js']) {
  assert.ok(fs.statSync(file).size > 0, 'Missing deployment artifact: ' + file);
}
assert.equal(config.outputDirectory, 'public');
assert.ok(config.rewrites[0].destination.startsWith('/api/nexus?'));
console.log('Flutter assets and Node API entry point are present.');
