// Supabase driver: PostgreSQL tables + Supabase Storage + self-managed password hashes.
// Keeps the same store interface as local/firebase so the rest of the app needs no changes.
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const scrypt = (password, salt) => crypto.scrypt(password, salt, 64);

export class SupabaseStore {
  name = 'supabase';

  static async open({ url, serviceKey, bucket }) {
    if (!url || !serviceKey || !bucket) {
      throw new Error('DATA_DRIVER=supabase needs SUPABASE_URL, SUPABASE_SERVICE_KEY and SUPABASE_BUCKET');
    }
    const sb = createClient(url, serviceKey);
    const s = new SupabaseStore();
    s.sb = sb;
    s.bucket = bucket;
    return s;
  }

  async list(c, where = {}) {
    let q = this.sb.from(c).select('*');
    for (const [k, v] of Object.entries(where)) q = q.eq(k, v);
    const { data, error } = await q;
    if (error) throw error;
    return data || [];
  }

  async get(c, id) {
    const { data, error } = await this.sb.from(c).select('*').eq('id', id).single();
    if (error) return null;
    return data;
  }

  async insert(c, doc) {
    const d = { ...doc, id: doc.id || crypto.randomUUID() };
    const { error } = await this.sb.from(c).insert(d);
    if (error) throw error;
    return d;
  }

  async update(c, id, patch) {
    const { error } = await this.sb.from(c).update(patch).eq('id', id);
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
  async createLogin(uid, email, password) { await this.setPassword(uid, password); }
  async setPassword(uid, password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = (await scrypt(password, salt)).toString('hex');
    await this.sb.from('_logins').upsert({ uid, salt, hash });
  }
  async updateLoginEmail() {}
  async removeLogin(uid) { await this.sb.from('_logins').delete().eq('uid', uid); }
  async verifyLogin(user, password) {
    const { data } = await this.sb.from('_logins').select('salt, hash').eq('uid', user?.id).single();
    if (!data) return false;
    const h = await scrypt(password, data.salt);
    return crypto.timingSafeEqual(h, Buffer.from(data.hash, 'hex'));
  }
}
