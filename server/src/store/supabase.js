// Supabase driver: PostgreSQL tables + private Storage + native Supabase Auth.
// Keeps the same store interface as local/firebase so the rest of the app needs no changes.
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';


// The project's SQL uses unquoted identifiers, folded to lowercase by
// PostgreSQL. Translate only top-level row keys (JSON feature data is opaque).
const fields = [
  'authId', 'enrollmentStatus', 'sessionV', 'createdAt', 'rollNo', 'classId', 'startsOn', 'endsOn',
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
  supportsRegistration = false;

  static async open({ url, serviceKey, publishableKey, bucket }) {
    if (!url || !serviceKey || !bucket) {
      throw new Error('DATA_DRIVER=supabase needs SUPABASE_URL, SUPABASE_SERVICE_KEY and SUPABASE_BUCKET');
    }
    const sb = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const s = new SupabaseStore();
    s.sb = sb;
    s.createAuthClient = () => createClient(url, publishableKey || serviceKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    s.bucket = bucket;
    return s;
  }

  async list(c, where = {}, inclusion) {
    const pageSize = 1000, rows = [];
    for (let start = 0; ; start += pageSize) {
      let q = this.sb.from(c).select('*');
      for (const [k, v] of Object.entries(where)) q = v === null ? q.is(column(k), null) : q.eq(column(k), v);
      if (inclusion) q = q.in(column(inclusion.key), inclusion.values);
      const { data, error } = await q.order('id', { ascending: true }).range(start, start + pageSize - 1);
      if (error) throw error;
      rows.push(...(data || []).map(fromDbRow));
      if (!data || data.length < pageSize) return rows;
    }
  }

  // Cap URL length and concurrent queries; each chunk still uses full ordered pagination.
  // Empty scopes must never turn into an unfiltered table scan.
  async listIn(c, key, values, where = {}) {
    const ids = [...new Set(values.filter(v => v != null))];
    const result = [];
    for (let start = 0; start < ids.length; start += 80) {
      result.push(...await this.list(c, where, { key, values: ids.slice(start, start + 80) }));
    }
    return result;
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

  async signedFileUrl(id, { download = false } = {}) {
    const { data, error } = await this.sb.storage.from(this.bucket).createSignedUrl('uploads/' + id, 600, { download });
    if (error) throw error;
    return data.signedUrl;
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

  // ---- Supabase Auth. The application profile keeps its existing id and role.
  // A fresh client per sign-in prevents the service-role client's database
  // authorization from being overwritten by an end-user Auth session.
  async createLogin(uid, email, password) {
    const profile = await this.get('users', uid);
    if (!profile) throw new Error('Account profile is missing.');
    if (profile.authId) return;
    const { data, error } = await this.sb.auth.admin.createUser({
      email, password, email_confirm: true,
      app_metadata: { nexusassign_profile_id: uid },
    });
    if (error) throw error;
    const authId = data.user?.id;
    if (!authId) throw new Error('Supabase did not create an account.');
    try {
      await this.update('users', uid, { authId });
    } catch (err) {
      // Do not leave an orphaned newly-created Auth account on failed linkage.
      await this.sb.auth.admin.deleteUser(authId);
      throw err;
    }
  }
  // Self-enrollment is an unconfirmed native Auth account until a teacher
  // verifies the student's identity and explicitly approves it. No email is sent.
  async createPendingLogin(uid, email, password) {
    const { data, error } = await this.sb.auth.admin.createUser({
      email, password, email_confirm: false,
      app_metadata: { nexusassign_profile_id: uid, nexusassign_enrollment: 'pending' },
    });
    if (error) throw error;
    const authId = data.user?.id;
    if (!authId) throw new Error('Supabase did not create the pending account.');
    try { await this.update('users', uid, { authId }); }
    catch (err) {
      const profile = await this.get('users',uid).catch(() => undefined);
      if (profile !== undefined && profile?.authId !== authId) await this.sb.auth.admin.deleteUser(authId);
      if (profile?.authId !== authId) throw err;
    }
  }
  async approvePendingLogin(user) {
    if (!user.authId) throw new Error('Pending account is not linked.');
    const { data, error } = await this.sb.auth.admin.getUserById(user.authId);
    if (error) throw error;
    const authUser = data.user;
    if (authUser?.id !== user.authId || authUser.email?.toLowerCase() !== user.email.toLowerCase() ||
        authUser.app_metadata?.nexusassign_profile_id !== user.id) throw new Error('Pending account identity mismatch.');
    const { error: updateError } = await this.sb.auth.admin.updateUserById(user.authId, {
      email_confirm: true, app_metadata: { ...authUser.app_metadata, nexusassign_enrollment: 'approved' },
    });
    if (updateError) throw updateError;
  }
  async commitEnrollmentDecision(id, patch) {
    // Compare-and-set prevents simultaneous reviewers from overriding a decision.
    const { data, error } = await this.sb.from('users').update(toDbRow(patch)).eq('id',id)
      .eq('enrollmentstatus','pending').eq('active',false).select('id').maybeSingle();
    if (error) throw error;
    return !!data;
  }
  async setPassword(uid, password) {
    const user = await this.get('users', uid);
    if (!user?.authId) throw new Error('Link this user to Supabase Auth first.');
    const { error } = await this.sb.auth.admin.updateUserById(user.authId, { password });
    if (error) throw error;
  }
  async updateLoginEmail(uid, email) {
    const user = await this.get('users', uid);
    if (!user?.authId) throw new Error('Link this user to Supabase Auth first.');
    const { error } = await this.sb.auth.admin.updateUserById(user.authId, { email, email_confirm: true });
    if (error) throw error;
  }
  async removeLogin(uid) {
    const user = await this.get('users', uid);
    if (!user?.authId) return;
    const { error } = await this.sb.auth.admin.deleteUser(user.authId);
    if (error && error.code !== 'user_not_found') throw error;
  }
  async verifyLogin(user, password) {
    if (!user?.authId || !user.active) return false;
    const auth = this.createAuthClient();
    const { data, error } = await auth.auth.signInWithPassword({ email: user.email, password });
    if (error) {
      if (['invalid_credentials','email_not_confirmed','user_banned','user_not_found','validation_failed'].includes(error.code)) return false;
      if (error.status === 429) throw Object.assign(new Error('Too many login attempts. Try again later.'), { status: 429, expose: true });
      throw error;
    }
    return !!data.user?.id && data.user.id === user.authId && !!data.user.email_confirmed_at;
  }
  async verifyNativeSchema() {
    const [{ error }, probe] = await Promise.all([
      this.sb.from('users').select('authid').limit(1),
      this.sb.from('users').select('enrollmentstatus').limit(1),
    ]);
    if (error) throw error;
    // The optional enrollment migration is additive. Existing sites remain usable.
    this.supportsRegistration = !probe.error;
  }
  async verifySession(user, token) {
    if (!user.authId || token.authId !== user.authId) return false;
    return this.verifyTokenSession(token);
  }
  async verifyTokenSession(token) {
    if (!token.authId) return false;
    // Called only after the application token signature is verified. The
    // middleware also verifies the authoritative profile's authId, role,
    // active state and session version before accepting the request.
    const { data, error } = await this.sb.auth.admin.getUserById(token.authId);
    if (error?.code === 'user_not_found') return false;
    if (error) throw error;
    return data.user?.id === token.authId && (!data.user.banned_until || Date.parse(data.user.banned_until) <= Date.now());
  }
}
