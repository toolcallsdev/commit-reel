// The GitHub token lives only in an encrypted, HttpOnly cookie. Nothing is stored on the server.
const enc = new TextEncoder(), dec = new TextDecoder();
export const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
export const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
export const challenge = async (verifier) => b64(await crypto.subtle.digest('SHA-256', enc.encode(verifier)));

async function key(secret) {
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET is missing or too short');
  return crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', enc.encode(secret)), 'AES-GCM', false, ['encrypt', 'decrypt']);
}
export async function seal(value, secret, seconds) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body = enc.encode(JSON.stringify({ value, exp: Date.now() + seconds * 1000 }));
  return b64(iv) + '.' + b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(secret), body));
}
export async function open(sealed, secret) {
  const k = await key(secret);
  try {
    const [iv, body] = sealed.split('.').map(unb64);
    const { value, exp } = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, k, body)));
    return exp > Date.now() ? value : null;
  } catch { return null; }
}
export const SESSION = '__Host-reel', FLOW = '__Host-reel-flow';
export const cookie = (name, value, seconds) => `${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`;
export function readCookie(request, name) {
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const at = part.indexOf('=');
    if (part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
  return '';
}
