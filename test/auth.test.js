import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet as login } from '../functions/auth/login.js';
import { onRequestGet as callback } from '../functions/auth/callback.js';
import { onRequestGet as year } from '../functions/api/year.js';
import { onRequestGet as logo } from '../functions/api/logo.js';
import { onRequestPost as disconnect } from '../functions/auth/disconnect.js';
import { open, seal } from '../lib/session.js';

const env = { GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret', SESSION_SECRET: 'x'.repeat(40) }, at = 'https://reel.test';
const jar = (res) => Object.fromEntries(res.headers.getSetCookie().map((c) => c.split(';')[0]).map((c) => [c.slice(0, c.indexOf('=')), c.slice(c.indexOf('=') + 1)]));
const req = (path, cookies = {}, init = {}) => new Request(at + path, { ...init, headers: { ...init.headers, cookie: Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ') } });
const stub = (t, fn) => { const calls = []; t.mock.method(globalThis, 'fetch', async (u, i) => { calls.push([String(u), i]); return fn(String(u), i); }); return calls; };

test('login asks only for read:user, with state and PKCE', async () => {
  const res = await login({ request: req('/auth/login'), env }), to = new URL(res.headers.get('location')).searchParams;
  assert.equal(to.get('scope'), 'read:user'); assert.equal(to.get('redirect_uri'), at + '/auth/callback'); assert.equal(to.get('code_challenge_method'), 'S256');
  assert.match(res.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Lax/);
});
test('full repo access is only asked for by choice', async () => {
  const res = await login({ request: req('/auth/login?private'), env }); assert.equal(new URL(res.headers.get('location')).searchParams.get('scope'), 'read:user repo');
});
test('logo requests cannot wander off the repos path', async () => {
  for (const r of ['../user', 'a/..', 'a/b/c', 'a', 'a/b?x']) assert.equal((await logo({ request: req('/api/logo?repo=' + encodeURIComponent(r)), env })).status, 400, r);
  assert.equal((await logo({ request: req('/api/logo?repo=a/b'), env })).status, 401);
});
test('the whole sign-in hands back an encrypted token cookie', async (t) => {
  const start = await login({ request: req('/auth/login'), env }), state = new URL(start.headers.get('location')).searchParams.get('state');
  const calls = stub(t, () => Response.json({ access_token: 'gho_token' }));
  const res = await callback({ request: req(`/auth/callback?code=abc&state=${state}`, jar(start)), env });
  assert.equal(res.headers.get('location'), '/reel?new');
  const sealed = jar(res)['__Host-reel']; assert.ok(!sealed.includes('gho_token')); assert.equal(await open(sealed, env.SESSION_SECRET), 'gho_token');
  assert.ok(JSON.parse(calls[0][1].body).code_verifier.length >= 43);
});
test('a forged or missing state never reaches GitHub', async (t) => {
  const start = await login({ request: req('/auth/login'), env }), calls = stub(t, () => Response.json({ access_token: 'no' }));
  for (const [path, c] of [['/auth/callback?code=abc&state=wrong', jar(start)], ['/auth/callback?code=abc&state=x', {}]]) {
    const res = await callback({ request: req(path, c), env }); assert.equal(res.headers.get('location'), '/?problem=expired');
  }
  assert.equal(calls.length, 0);
});
test('cancelling on GitHub comes back with an explanation', async () => {
  assert.equal((await callback({ request: req('/auth/callback?error=access_denied'), env })).headers.get('location'), '/?problem=denied');
});
test('expired and tampered cookies are refused', async () => {
  const old = await seal('t', env.SESSION_SECRET, -1), good = await seal('t', env.SESSION_SECRET, 60);
  assert.equal(await open(old, env.SESSION_SECRET), null); assert.equal(await open(good.slice(0, -4) + 'AAAA', env.SESSION_SECRET), null);
  assert.equal((await year({ request: req('/api/year'), env })).status, 401);
});
test('a revoked token signs the person out, a busy GitHub does not', async (t) => {
  const c = { '__Host-reel': await seal('t', env.SESSION_SECRET, 60) }; let status = 401;
  stub(t, () => new Response('', { status })); t.mock.method(console, 'error', () => {});
  const gone = await year({ request: req('/api/year', c), env }); assert.equal(gone.status, 401); assert.match(gone.headers.get('set-cookie'), /Max-Age=0/);
  status = 403; const busy = await year({ request: req('/api/year', c), env }); assert.equal(busy.status, 502); assert.equal((await busy.json()).error, 'busy'); assert.equal(busy.headers.get('set-cookie'), null);
});
test('disconnect removes the grant and ignores other sites', async (t) => {
  const c = { '__Host-reel': await seal('tok', env.SESSION_SECRET, 60) }, calls = stub(t, () => new Response(null, { status: 204 }));
  assert.equal((await disconnect({ request: req('/auth/disconnect', c, { method: 'POST', headers: { origin: 'https://evil.test' } }), env })).status, 403); assert.equal(calls.length, 0);
  const res = await disconnect({ request: req('/auth/disconnect', c, { method: 'POST', headers: { origin: at } }), env });
  assert.deepEqual(await res.json(), { removed: true }); assert.match(calls[0][0], /applications\/id\/grant$/); assert.equal(calls[0][1].method, 'DELETE');
});
