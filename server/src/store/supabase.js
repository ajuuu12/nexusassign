// Supabase driver: PostgreSQL tables + Supabase Storage + self-managed password hashes.
// Keeps the same store interface as local/firebase so the rest of the app needs no changes.
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { createClient } from '@supabase/supabase-js';

const scrypt = promisify(crypto.scrypt);

// The project's SQL uses unquoted identifiers, folded to lowercase by
// PostgreSQL. Translate only top-level row keys (JSON feature data is opaque).
const fields = [
  'sessionV', 'createdAt', 'rollNo', 'classId', 'startsOn', 'endsOn',
  'teacherIds', 'yearId', 'teacherId', 'dueAt', 'maxMarks', 'graceHours',
  'acceptLate', 'penaltyPerDay', 'maxPenaltyPct', 'allowedTypes', 'subjectId',
  'assignmentId', 'studentId', 'submittedAt', 'gradedAt', 'ownerId',
  'requestedDueAt', 'newDueAt', 'decidedAt', 'userId', 'reviewedAt',
  'studentA', 'studentB', 'foundAt',
];
const toColumn = new Map(fields.map(key => [key, key.toLowerCase()]));
const fromColumn = new Map(fields.map(key => [key.toLowerCase(), key]));
const column = key => toColumn.get(key) || key;
export const toDbRow = doc => Object.fromEntries(Object.entries(doc).map(([k, v]) => [column(k), v]));
export const fromDbRow = doc => doc == null ? null : Object.fromEntries(Object.entries(doc).map(([k, v]) => [fromColumn.get(k) || k, v]));

export class SupabaseStore {
  name = 'supabase';

  static async open({ url, serviceKey, bucket }) {
    if (!url || !serviceKey || !bucket) {
      throw new Error('DATA_DRIVER=supabase needs SUPABASE_URL, SUPABASE_SERVICE_KEY and SUPABASE_BUCKET');
    }
    const sb = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const s = new SupabaseStore();
    s.sb = sb;
    s.bucket = bucket;
    return s;
  }

  async list(c, where = {}) {
    let q = this.sb.from(c).select('*');
    for (const [k, v] of Object.entries(where)) q = v === null ? q.is(column(k), null) : q.eq(column(k), v);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []).map(fromDbRow);
  }

  async get(c, id) {
    if (!id) return null;
    const { data, error } = await this.sb.from(c).select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return fromDbRow(data);
  }

  async insert(c, doc) {
    const d = { ...doc, id: doc.id || crypto.randomUUID() };
    const table = this.sb.from(c);
    const { error } = await (doc.id ? table.upsert(toDbRow(d)) : table.insert(toDbRow(d)));
    if (error) throw error;
    return d;
  }

  async update(c, id, patch) {
    const { error } = await this.sb.from(c).update(toDbRow(patch)).eq('id', id);
    if (error) throw error;
    return this.get(c, id);
  }

  async remove(c, id) {
    const { error } = await this.sb.from(c).delete().eq('id', id);
    if (error) throw error;
  }

  async putFile(id, buffer, mime) {
    const { error } = await this.sb.storage.from(this.bucket).upload(`uploads/${id}`, buffer, {
      contentType: mime,
      upsert: true,
    });
    if (error) throw error;
  }

  async getFile(id) {
    const { data, error } = await this.sb.storage.from(this.bucket).download(`uploads/${id}`);
    if (error) throw error;
    return Buffer.from(await data.arrayBuffer());
  }

  async removeFile(id) {
    const { error } = await this.sb.storage.from(this.bucket).remove([`uploads/${id}`]);
    if (error) throw error;
  }

  // ---- logins (password hashes stored in a _logins table, keyed by users.id) ----
  async passwordRow(uid, password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = (await scrypt(password, salt, 64)).toString('hex');
    return { uid, salt, hash };
  }
  async createLogin(uid, email, password) {
    const { error } = await this.sb.from('_logins').upsert(await this.passwordRow(uid, password), { onConflict: 'uid', ignoreDuplicates: true });
    if (error) throw error;
  }
  async repairPlaceholderAdmin(uid, email, password) {
    const { salt, hash } = await this.passwordRow(uid, password);
    const { data, error } = await this.sb.rpc('nexus_repair_placeholder_admin', {
      target_id: uid, new_email: email, new_salt: salt, new_hash: hash,
    });
    if (error) throw error;
    return data === true;
  }
  async setPassword(uid, password) {
    const { error } = await this.sb.from('_logins').upsert(await this.passwordRow(uid, password));
    if (error) throw error;
  }
  async getLogin(uid) {
    if (!uid) return null;
    const { data, error } = await this.sb.from('_logins').select('salt,hash').eq('uid', uid).maybeSingle();
    if (error) throw error;
    return data;
  }
  async hasLogin(uid) { return !!(await this.getLogin(uid)); }
  async updateLoginEmail() {}
  async removeLogin(uid) {
    const { error } = await this.sb.from('_logins').delete().eq('uid', uid);
    if (error) throw error;
  }
  async verifyLogin(user, password) {
    const data = await this.getLogin(user?.id);
    const hash = await scrypt(password, data?.salt || 'none', 64);
    const expected = Buffer.from(data?.hash || '', 'hex');
    return expected.length === hash.length && crypto.timingSafeEqual(hash, expected);
  }
}
