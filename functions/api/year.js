import { fetchYear, reelYear } from '../../lib/github.js';
import { SESSION, cookie, open, readCookie } from '../../lib/session.js';

export async function onRequestGet({ request, env }) {
  const say = (body, status, extra) => Response.json(body, { status, headers: { 'cache-control': 'private, no-store', ...extra } });
  const token = await open(readCookie(request, SESSION), env.SESSION_SECRET);
  if (!token) return say({ error: 'connect' }, 401);
  try { return say(await fetchYear(env, token, reelYear()), 200); } catch (e) {
    console.error(e.message);
    if (e.status === 401) return say({ error: 'connect' }, 401, { 'set-cookie': cookie(SESSION, '', 0) });
    return say({ error: e.status === 403 || e.status === 429 ? 'busy' : 'github' }, 502);
  }
}
