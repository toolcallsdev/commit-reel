import { exchange } from '../../lib/github.js';
import { FLOW, SESSION, cookie, open, readCookie, seal } from '../../lib/session.js';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), headers = new Headers({ 'cache-control': 'no-store' });
  const go = (path) => { headers.set('location', path); headers.append('set-cookie', cookie(FLOW, '', 0)); return new Response(null, { status: 302, headers }); };
  if (url.searchParams.get('error')) return go('/?problem=denied');
  const flow = await open(readCookie(request, FLOW), env.SESSION_SECRET), code = url.searchParams.get('code');
  if (!flow || !code || url.searchParams.get('state') !== flow.state) return go('/?problem=expired');
  let token = null;
  try { token = await exchange(env, code, flow.verifier, new URL('/auth/callback', request.url).href); } catch (e) { console.error(e.message); }
  if (!token) return go('/?problem=github');
  headers.append('set-cookie', cookie(SESSION, await seal(token, env.SESSION_SECRET, 3600), 3600));
  return go('/reel?new');
}
