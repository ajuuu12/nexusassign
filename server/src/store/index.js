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
