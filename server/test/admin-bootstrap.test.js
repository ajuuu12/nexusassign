import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ensureAdmin, validateAdminCredentials } from '../src/admin-bootstrap.js';

const config = { adminEmail: ' Admin@College.test ', adminPassword: 'Unique-Password-13413', demo: false };
const env = { VERCEL: '1', VERCEL_ENV: 'production' };
const placeholder = { id: 'a', email: 'admin_email', active: true, role: 'admin' };
test('literal environment placeholders and weak setup credentials are rejected', () => {
  for (const c of [{ ...config, adminEmail: 'admin_email' }, { ...config, adminPassword: 'admin_password' }, { ...config, adminEmail: 'admin@yourcollege.edu' }]) {
    assert.throws(() => validateAdminCredentials(c), err => err.code === 'ADMIN_SETUP_REQUIRED');
  }
  assert.equal(validateAdminCredentials(config).email, 'admin@college.test');
});
test('production safely recovers only the literal invalid placeholder', async () => {
  const calls = [];
  const db = { name: 'supabase', list: async () => [placeholder], repairPlaceholderAdmin: async (...args) => { calls.push(args); return true; } };
  assert.equal(await ensureAdmin(db, config, env), true);
  assert.deepEqual(calls, [['a', 'admin@college.test', config.adminPassword]]);
  await assert.rejects(ensureAdmin(db, config, { ...env, VERCEL_ENV: 'preview' }), err => err.code === 'ADMIN_SETUP_REQUIRED');
  assert.equal(calls.length, 1);
});
test('valid existing administrators are not overwritten and duplicate-role recovery is not attempted', async () => {
  for (const users of [[{ ...placeholder, email: 'other@college.test' }], [placeholder, { ...placeholder, id: 'b', email:'other@college.test' }]]) {
    const db = { name:'supabase', list: async () => users, repairPlaceholderAdmin: async () => assert.fail('unexpected recovery'), hasLogin: async () => true };
    assert.equal(await ensureAdmin(db, config, env), true);
  }
});
test('another cold start may finish recovery first, without repeating credentials', async () => {
  const db = { name:'supabase', list: async () => [placeholder], repairPlaceholderAdmin: async () => false, get: async () => ({ ...placeholder, email:'admin@college.test' }) };
  assert.equal(await ensureAdmin(db,config,env),true);
});
