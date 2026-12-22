// Deletes all local data. The next start recreates the demo college (or an empty one).
import fs from 'node:fs';
import { config } from './config.js';
if (config.driver !== 'local') { console.error('Reset only works with local storage.'); process.exit(1); }
fs.rmSync(config.dataDir, { recursive: true, force: true });
console.log('Local data removed. Run "npm start" to begin again.');
