// NexusAssign server entry point
// Works both locally (npm start) and on Vercel (serverless via api/index.js)
import { config } from './config.js';
import { openStore } from './store/index.js';
import { createApp } from './app.js';
import { bootstrap } from './seed.js';

let expressApp = null;
let initialized = false;

export async function init() {
  if (initialized) return expressApp;
  await openStore();
  await bootstrap();
  // Reminders are skipped on serverless (no persistent setInterval between invocations)
  expressApp = createApp();
  initialized = true;
  return expressApp;
}

// Local dev only: when run directly with `node src/index.js`, start listening
if (process.env.VERCEL !== '1') {
  init().then((app) =>
    app.listen(config.port, '0.0.0.0', () =>
      console.log(`NexusAssign running at http://localhost:${config.port} (${config.driver} storage)`)
    )
  );
}
