// Firebase driver: Authentication + Cloud Firestore + Cloud Storage.
import crypto from 'node:crypto';

export class FirebaseStore {
  name = 'firebase';
  static async open({ projectId, bucket, apiKey }) {
    if (!projectId || !bucket || !apiKey) {
      throw new Error('DATA_DRIVER=firebase needs FIREBASE_PROJECT_ID, FIREBASE_STORAGE_BUCKET and FIREBASE_WEB_API_KEY');
    }
    const { initializeApp, applicationDefault } = await import('firebase-admin/app');
    const { getFirestore } = await import('firebase-admin/firestore');
    const { getAuth } = await import('firebase-admin/auth');
    const { getStorage } = await import('firebase-admin/storage');
    const emulated = !!process.env.FIRESTORE_EMULATOR_HOST;
    const app = initializeApp({ projectId, storageBucket: bucket, ...(emulated ? {} : { credential: applicationDefault() }) });
    const s = new FirebaseStore();
    s.db = getFirestore(app);
    s.db.settings({ ignoreUndefinedProperties: true });
    s.auth = getAuth(app);
    s.bucket = getStorage(app).bucket();
    const host = process.env.FIREBASE_AUTH_EMULATOR_HOST;
    s.signInUrl = `${host ? `http://${host}/` : 'https://'}identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`;
    return s;
  }
  async list(c, where = {}) {
    let q = this.db.collection(c);
    for (const [k, v] of Object.entries(where)) q = q.where(k, '==', v);
    return (await q.get()).docs.map((d) => d.data());
  }
  async get(c, id) { return id ? (await this.db.collection(c).doc(id).get()).data() ?? null : null; }
  async insert(c, doc) {
    const d = { ...doc, id: doc.id || crypto.randomUUID() };
    await this.db.collection(c).doc(d.id).set(d);
    return d;
  }
  async update(c, id, patch) {
    try { await this.db.collection(c).doc(id).update(patch); } catch (e) { if (e.code === 5) return null; throw e; }
    return this.get(c, id);
  }
  async remove(c, id) { await this.db.collection(c).doc(id).delete(); }

  async putFile(id, buffer, mime) { await this.bucket.file(`uploads/${id}`).save(buffer, { contentType: mime, resumable: false }); }
  async getFile(id) { return (await this.bucket.file(`uploads/${id}`).download())[0]; }
  async removeFile(id) { await this.bucket.file(`uploads/${id}`).delete({ ignoreNotFound: true }); }

  async createLogin(uid, email, password) { await this.auth.createUser({ uid, email, password }); }
  async setPassword(uid, password) { await this.auth.updateUser(uid, { password }); }
  async updateLoginEmail(uid, email) { await this.auth.updateUser(uid, { email }); }
  async removeLogin(uid) { await this.auth.deleteUser(uid).catch((e) => { if (e.code !== 'auth/user-not-found') throw e; }); }
  async verifyLogin(user, password) {
    if (!user) return false;
    const r = await fetch(this.signInUrl, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: user.email, password, returnSecureToken: true }),
    });
    const body = await r.json();
    if (!r.ok && !/INVALID|NOT_FOUND|DISABLED|TOO_MANY/.test(body?.error?.message || '')) throw new Error(`Firebase sign-in failed: ${body?.error?.message}`);
    return r.ok && body.localId === user.id;
  }
}
