import { config } from './config.js';
import { openStore } from './store/index.js';
import { createApp } from './app.js';
import { startReminders } from './services/reminders.js';
import { bootstrap } from './seed.js';

await openStore();
await bootstrap();
startReminders();
createApp().listen(config.port, '0.0.0.0', () => console.log(`NexusAssign is running at http://localhost:${config.port} (${config.driver} storage)`));
