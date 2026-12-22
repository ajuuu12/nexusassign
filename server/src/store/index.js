import { config } from '../config.js';
import { LocalStore } from './local.js';
import { FirebaseStore } from './firebase.js';

export let db;
export async function openStore() {
  db = config.driver === 'firebase' ? await FirebaseStore.open(config.firebase) : new LocalStore(config.dataDir);
  return db;
}
