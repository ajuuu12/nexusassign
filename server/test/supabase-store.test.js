import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SupabaseStore, fromDbRow, toDbRow } from '../src/store/supabase.js';

const account = { id:'person-1', authId:'auth-1', email:'person@example.test', active:true };
test('SQL columns map correctly without altering nested JSON', () => {
  const doc={id:'x',classId:'class',sessionV:2,authId:'a',teacherIds:['t'],files:[{ownerId:'s'}]};
  assert.deepEqual(fromDbRow(toDbRow(doc)),doc);
  assert.equal(toDbRow(doc).authid,'a');
});
test('native sign-in validates the matching confirmed Auth account, never a legacy password', async () => {
  const db=new SupabaseStore();
  let result={data:{user:{id:'auth-1',email_confirmed_at:'2026-01-01'}},error:null};
  let calls=0;
  db.createAuthClient=()=>({auth:{signInWithPassword:async input=>{calls++; assert.equal(input.email,account.email);return result;}}});
  assert.equal(await db.verifyLogin(account,'synthetic-test-password'),true);
  result={data:{user:{id:'other',email_confirmed_at:'2026-01-01'}},error:null};
  assert.equal(await db.verifyLogin(account,'synthetic-test-password'),false);
  result={data:null,error:{code:'invalid_credentials'}};
  assert.equal(await db.verifyLogin(account,'synthetic-test-password'),false);
  assert.equal(await db.verifyLogin({...account,authId:null},'synthetic-test-password'),false);
  assert.equal(calls,3);
  result={data:null,error:new Error('network failure')};
  await assert.rejects(db.verifyLogin(account,'synthetic-test-password'),/network failure/);
});
test('creating a native account binds Auth ID to the existing profile and does not overwrite a linked user', async () => {
  const db=new SupabaseStore(); let profile={...account,authId:null}; const created=[]; const removed=[];
  db.get=async()=>profile; db.update=async(_c,_id,patch)=>Object.assign(profile,patch);
  db.sb={auth:{admin:{createUser:async attrs=>{created.push(attrs);return {data:{user:{id:'auth-1'}},error:null}},deleteUser:async id=>{removed.push(id);return {error:null}}}}};
  await db.createLogin(account.id,account.email,'synthetic-pass-123');
  await db.createLogin(account.id,account.email,'different');
  assert.equal(created.length,1);assert.equal(profile.authId,'auth-1');assert.equal(created[0].email_confirm,true);
  profile={...account,authId:null};db.update=async()=>{throw Error('link failed')};
  await assert.rejects(db.createLogin(account.id,account.email,'synthetic-pass-123'),/link failed/);
  assert.deepEqual(removed,['auth-1']);
});
test('native password and email changes use admin API, not application password storage',async()=>{
  const db=new SupabaseStore();db.get=async()=>account;const calls=[];
  db.sb={auth:{admin:{updateUserById:async(id,patch)=>{calls.push([id,patch]);return {error:null}},deleteUser:async()=>({error:null}),getUserById:async()=>({data:{user:{id:'auth-1'}},error:null})}}};
  await db.setPassword(account.id,'synthetic-new-password');
  await db.updateLoginEmail(account.id,'new@example.test');
  assert.equal(calls[0][0],'auth-1');assert.equal(calls[1][1].email,'new@example.test');
  assert.equal(await db.verifySession(account,{authId:'auth-1'}),true);
  assert.equal(await db.verifySession(account,{authId:'wrong'}),false);
});

test('large Supabase rosters use ordered pages instead of silently dropping students', async () => {
  const db = new SupabaseStore();
  const dataset = Array.from({length: 1205}, (_,i) => ({id:String(i).padStart(4,'0'), role:'student', classid:'class-a'}));
  const ranges = [];
  db.sb = {from(table) {
    assert.equal(table,'users');
    const query = {
      select() { return query; },
      eq(key,value) { assert.equal(key,'classid'); assert.equal(value,'class-a'); return query; },
      order(key, options) { assert.equal(key,'id'); assert.equal(options.ascending,true); return query; },
      async range(start,end) { ranges.push([start,end]); return {data:dataset.slice(start,end+1),error:null}; }
    };
    return query;
  }};
  const rows = await db.list('users',{classId:'class-a'});
  assert.equal(rows.length,1205);
  assert.equal(rows[1204].classId,'class-a');
  assert.deepEqual(ranges,[[0,999],[1000,1999]]);
});

test('native self-enrollment remains unconfirmed until scoped approval', async () => {
  const db = new SupabaseStore(), user = {...account, active:false,authId:null};
  let profile = {...user}, made, approved;
  db.update = async (_c,_id,patch) => Object.assign(profile,patch);
  db.sb = {auth:{admin:{
    createUser:async attrs=>{made=attrs;return {data:{user:{id:'auth-new'}},error:null}},
    getUserById:async id=>({data:{user:{id,email:user.email,app_metadata:{nexusassign_profile_id:user.id,nexusassign_enrollment:'pending'}}},error:null}),
    updateUserById:async (id,attrs)=>{approved={id,attrs};return {error:null}}
  }}};
  await db.createPendingLogin(user.id,user.email,'synthetic-password');
  assert.equal(made.email_confirm,false);
  assert.equal(profile.authId,'auth-new');
  await db.approvePendingLogin(profile);
  assert.equal(approved.id,'auth-new');
  assert.equal(approved.attrs.email_confirm,true);
  assert.equal(approved.attrs.app_metadata.nexusassign_enrollment,'approved');
  await assert.rejects(db.approvePendingLogin({...profile,email:'different@example.test'}),/identity mismatch/);
});

test('batched scoped Supabase reads never scan all rows, deduplicate IDs and preserve pagination', async () => {
  const db = new SupabaseStore();
  const calls = [];
  const rows = Array.from({length:1205}, (_,i)=>({id:String(i), classid:'c', role:'student'}));
  db.sb = {from(table) {
    assert.equal(table,'users');
    let inclusion;
    const q = {
      select() { return q; },
      eq(k,v) { assert.equal(k,'role'); assert.equal(v,'student'); return q; },
      in(k,ids) { assert.equal(k,'classid'); inclusion = ids; assert.ok(ids.length <= 80); return q; },
      order(k,o) { assert.equal(k,'id'); assert.equal(o.ascending,true); return q; },
      async range(start,end) { assert.ok(inclusion); calls.push({ids:inclusion,start,end}); return {data: (inclusion.includes('c') ? rows : []).slice(start,end+1),error:null}; },
    }; return q;
  }};
  assert.deepEqual(await db.listIn('users','classId',[],{role:'student'}),[]);
  assert.equal(calls.length,0);
  const scopes = ['c','c',null,...Array.from({length:81},(_,i)=>'other-'+i)];
  const got = await db.listIn('users','classId',scopes,{role:'student'});
  assert.equal(got.length,1205);
  assert.equal(calls.length,3);
  assert.equal(calls[1].start,1000);
  assert.equal(calls[2].ids.length,2);
});
