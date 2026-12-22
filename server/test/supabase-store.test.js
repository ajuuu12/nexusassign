import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SupabaseStore, fromDbRow, toDbRow } from '../src/store/supabase.js';

test('SQL column names map to the app without changing JSON values', () => {
  const doc = { id:'x', classId:'class', sessionV:2, teacherIds:['t'],
    files:[{ ownerId:'s' }], analysis:{ foundAt:'date' } };
  assert.deepEqual(toDbRow(doc),{ id:'x', classid:'class', sessionv:2, teacherids:['t'],
    files:[{ ownerId:'s' }], analysis:{ foundAt:'date' } });
  assert.deepEqual(fromDbRow(toDbRow(doc)),doc);
});

test('real scrypt password hashes verify and duplicate creation never resets passwords', async () => {
  const db = new SupabaseStore();
  const rows = new Map();
  db.sb = { from(table) {
    assert.equal(table,'_logins');
    return {
      upsert(row, options) {
        if (!options?.ignoreDuplicates || !rows.has(row.uid)) rows.set(row.uid, row);
        return Promise.resolve({error:null});
      },
      select() { return {eq(key, uid) { assert.equal(key,'uid'); return {maybeSingle:async () => ({data:rows.get(uid)||null,error:null})}; }}; },
      delete() {return {eq:async (_, uid) => {rows.delete(uid); return {error:null}; }};}
    };
  }};
  const account = {id:'admin'};
  await db.createLogin(account.id,'admin@example.test','test-first-password');
  assert.ok(/^[a-f0-9]{128}$/.test(rows.get(account.id).hash));
  assert.equal(await db.verifyLogin(account,'test-first-password'),true);
  assert.equal(await db.verifyLogin(account,'wrong-password'),false);
  assert.equal(await db.verifyLogin(null,'wrong-password'),false);
  await db.createLogin(account.id,'admin@example.test','other-password');
  assert.equal(await db.verifyLogin(account,'test-first-password'),true);
  await db.setPassword(account.id,'other-password');
  assert.equal(await db.verifyLogin(account,'test-first-password'),false);
  assert.equal(await db.verifyLogin(account,'other-password'),true);
});

test('Supabase query errors are not reported as successful writes', async () => {
  const db = new SupabaseStore();
  db.sb = {from(){return {upsert:async () => ({error:new Error('bad schema')})};}};
  await assert.rejects(db.setPassword('test','password123'),/bad schema/);
});
