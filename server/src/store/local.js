// Built-in storage: one JSON document file + a folder of uploads. No setup needed.
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);

export class LocalStore {
  name = 'local';
  supportsRegistration = true;
  constructor(dir) {
    this.dir = dir;
    this.file = path.join(dir, 'db.json');
    this.uploads = path.join(dir, 'uploads');
    fs.mkdirSync(this.uploads, { recursive: true });
    this.data = fs.existsSync(this.file) ? JSON.parse(fs.readFileSync(this.file, 'utf8')) : {};
    this.pending = null;
    this.writing = Promise.resolve();
  }
  // Writes made in the same tick share one atomic file replace; callers await durability.
  save() {
    this.pending ??= this.writing = this.writing.catch(() => {}).then(async () => {
      this.pending = null;
      const tmp = this.file + '.tmp';
      await fsp.writeFile(tmp, JSON.stringify(this.data));
      await fsp.rename(tmp, this.file);
    });
    return this.pending;
  }
  col(c) { return (this.data[c] ??= {}); }
  async list(c, where = {}) {
    const keys = Object.entries(where);
    return Object.values(this.col(c)).filter((d) => keys.every(([k, v]) => d[k] === v)).map((d) => structuredClone(d));
  }
  async get(c, id) { const d = this.col(c)[id]; return d && Object.hasOwn(this.col(c), id) ? structuredClone(d) : null; }
  async insert(c, doc) {
    const d = { ...structuredClone(doc), id: doc.id || crypto.randomUUID() };
    this.col(c)[d.id] = d;
    await this.save();
    return structuredClone(d);
  }
  async update(c, id, patch) {
    if (!this.col(c)[id]) return null;
    Object.assign(this.col(c)[id], structuredClone(patch));
    await this.save();
    return this.get(c, id);
  }
  async remove(c, id) { delete this.col(c)[id]; await this.save(); }

  async putFile(id, buffer) { await fsp.writeFile(path.join(this.uploads, id), buffer); }
  async getFile(id) { return fsp.readFile(path.join(this.uploads, id)); }
  async removeFile(id) { await fsp.rm(path.join(this.uploads, id), { force: true }); }

  async createPendingLogin(uid, email, password) { await this.createLogin(uid,email,password); }
  async approvePendingLogin() {}
  async commitEnrollmentDecision(id, patch) {
    const u = this.col('users')[id];
    if (!u || u.enrollmentStatus !== 'pending' || u.active) return false;
    Object.assign(u,structuredClone(patch)); await this.save();
    return true;
  }
  async createLogin(uid, email, password) { await this.setPassword(uid, password); }
  async setPassword(uid, password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = (await scrypt(password, salt, 64)).toString('hex');
    this.col('_logins')[uid] = { salt, hash };
    await this.save();
  }
  async updateLoginEmail() {}
  async removeLogin(uid) { delete this.col('_logins')[uid]; await this.save(); }
  async verifyLogin(user, password) {
    const l = this.col('_logins')[user?.id];
    // hash even for unknown users so response time does not reveal who exists
    const h = await scrypt(password, l?.salt || 'none', 64);
    return !!l && crypto.timingSafeEqual(h, Buffer.from(l.hash, 'hex'));
  }
}
