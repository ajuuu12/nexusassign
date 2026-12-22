// Vercel serverless entry point
// Wraps the Express app so it runs as a serverless function instead of .listen()
import { init } from '../server/src/index.js';

let cachedApp = null;

export default async function handler(req, res) {
  if (!cachedApp) {
    cachedApp = await init();
  }
  return cachedApp(req, res);
}
