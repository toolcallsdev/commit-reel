import { hosts } from '../../lib/github.js';
import { FLOW, challenge, cookie, random, seal } from '../../lib/session.js';

// GitHub has no read-only permission for private repositories, so `repo` is asked for only when the person chooses it.
export async function onRequestGet({ request, env }) {
  const scope = new URL(request.url).searchParams.has('private') ? 'read:user repo' : 'read:user';
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return Response.redirect(new URL('/?problem=setup', request.url), 302);
  const state = random(), verifier = random(), to = new URL(hosts(env).web + '/login/oauth/authorize');
  to.search = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID, redirect_uri: new URL('/auth/callback', request.url).href, scope, state,
    code_challenge: await challenge(verifier), code_challenge_method: 'S256',
  });
  return new Response(null, { status: 302, headers: { location: to.href, 'cache-control': 'no-store', 'set-cookie': cookie(FLOW, await seal({ state, verifier }, env.SESSION_SECRET, 600), 600) } });
}
