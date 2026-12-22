import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { StartupError, startupDiagnostic } from '../src/startup-diagnostic.js';
import { isServerSupabaseKey, deriveSupabaseSessionSecret } from '../src/config.js';
import path from 'node:path';

const key = 'sb_secret_' + 'fake-test-key-not-a-real-project-secret';
const anon = 'sb_publishable_' + 'fake-test-key-not-a-real-project-secret';

test('server key derivation uses a stable isolated signing key and rejects public keys', () => {
  assert.equal(isServerSupabaseKey(key), true);
  assert.equal(isServerSupabaseKey(anon), false);
  assert.throws(() => deriveSupabaseSessionSecret(anon), /server-only/);
  const a = deriveSupabaseSessionSecret(key);
  assert.equal(a.length, 64);
  assert.equal(a, deriveSupabaseSessionSecret(key));
  assert.notEqual(a, key);
  assert.notEqual(a, deriveSupabaseSessionSecret(key, 'short-test-context'));
  assert.notEqual(a, deriveSupabaseSessionSecret(key + 'rotation'));
});

test('safe startup codes never relay provider errors or arbitrary settings', () => {
  assert.deepEqual(startupDiagnostic(new StartupError('SUPABASE_SETTINGS_REQUIRED','secret-value',['SUPABASE_URL','arbitrary-secret'])),
    {status:'unavailable',code:'SUPABASE_SETTINGS_REQUIRED',missing:['SUPABASE_URL']});
  assert.deepEqual(startupDiagnostic({code:'PGRST205',message:'private schema contents'}), {status:'unavailable',code:'STORAGE_SCHEMA_MISSING'});
  assert.equal(startupDiagnostic({status:401,message:'private credential'}).code,'STORAGE_ACCESS_DENIED');
  assert.equal(startupDiagnostic(Error('TypeError: fetch failed')).code,'STORAGE_UNAVAILABLE');
  assert.equal(startupDiagnostic(Error('No administrator exists. Set ADMIN_EMAIL and ADMIN_PASSWORD.')).code,'ADMIN_SETUP_REQUIRED');
  assert.deepEqual(startupDiagnostic(Error('private error with secret values')), {status:'unavailable',code:'STARTUP_FAILED'});
});

const run = (script, vars) => execFileSync(process.execPath, ['--input-type=module','-e',script], {
  cwd:path.resolve(import.meta.dirname,'..'),
  env: {...process.env, VERCEL:'1', DATA_DRIVER:'', SESSION_SECRET:'', SUPABASE_URL:'', SUPABASE_SERVICE_KEY:'', SUPABASE_SERVICE_ROLE_KEY:'', SUPABASE_SECRET_KEY:'', NEXT_PUBLIC_SUPABASE_URL:'', SUPABASE_BUCKET:'', ...vars}
}).toString();

test('Vercel integration-style environment works without a second signing secret or bucket setting', () => {
  const result=run(`
    import { config, validateDeploymentConfig, sessionSecret } from './src/config.js';
    validateDeploymentConfig();
    console.log(JSON.stringify({ driver:config.driver, bucket:config.supabase.bucket, signLength:sessionSecret().length }));
  `, {NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co', SUPABASE_SERVICE_ROLE_KEY:key, SESSION_SECRET:'short-test'});
  assert.deepEqual(JSON.parse(result),{driver:'supabase',bucket:'uploads',signLength:64});
});

test('health endpoint reports missing server settings safely, normal API errors stay generic', () => {
  const result=run(`
    import handler from './api/nexus.js';
    const call = async url => {
      let result;
      const res = { setHeader(){}, end(body){result={status:this.statusCode,body:JSON.parse(body)};} };
      await handler({url},res);
      return result;
    };
    console.error=()=>{};
    console.log(JSON.stringify([await call('/api/health'),await call('/api/config')]));
  `, {});
  const [health,config]=JSON.parse(result);
  assert.equal(health.status,503);
  assert.equal(health.body.code,'SUPABASE_SETTINGS_REQUIRED');
  assert.deepEqual(health.body.missing,['SUPABASE_URL','SUPABASE_SERVICE_KEY']);
  assert.equal(config.status,503);
  assert.deepEqual(Object.keys(config.body),['error']);
});
