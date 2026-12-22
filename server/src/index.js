// Start the Express app locally or reuse one initialized instance on Vercel.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config, validateDeploymentConfig } from './config.js';
import { openStore } from './store/index.js';
import { createApp } from './app.js';
import { bootstrap } from './seed.js';
import { startReminders } from './services/reminders.js';

let initPromise;
export function init() {
  // Coalesce concurrent cold-start requests; allow a retry after failure.
  initPromise ??= (async () => {
    validateDeploymentConfig();
    await openStore();
    await bootstrap();
    return createApp();
  })().catch(err => { initPromise = undefined; throw err; });
  return initPromise;
}

// An imported entry point must never open a listening socket.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.env.VERCEL !== '1') {
  init().then(app => {
    app.listen(config.port, '0.0.0.0', () =>
      console.log('NexusAssign running at http://localhost:' + config.port + ' (' + config.driver + ' storage)'));
    startReminders();
  }).catch(err => {
    console.error('NexusAssign startup failed:', err);
    process.exitCode = 1;
  });
}
