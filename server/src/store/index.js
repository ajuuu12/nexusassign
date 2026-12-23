import { config } from '../config.js';
import { LocalStore } from './local.js';
import { FirebaseStore } from './firebase.js';
import { SupabaseStore } from './supabase.js';

export let db;
export async function openStore() {
  if (config.driver === 'firebase') db = await FirebaseStore.open(config.firebase);
  else if (config.driver === 'supabase') db = await SupabaseStore.open(config.supabase);
  else db = new LocalStore(config.dataDir);
  return db;
}

// Scope read-heavy lists without introducing an incompatible store contract.
export async function listIn(collection, key, values, where = {}) {
  const ids = [...new Set(values.filter(v => v != null))];
  if (!ids.length) return [];
  if (db.listIn) return db.listIn(collection, key, ids, where);
  const scope = new Set(ids);
  return (await db.list(collection, where)).filter(row => scope.has(row[key]));
}
