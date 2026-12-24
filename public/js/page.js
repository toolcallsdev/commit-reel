import { mount } from './reel.js';
const app = document.getElementById('app'), q = new URLSearchParams(location.search), off = document.getElementById('off');
const note = (title, text, label, href) => { app.innerHTML = '<div class="note"><h1></h1><p></p><a class="btn"></a></div>'; app.querySelector('h1').textContent = title; app.querySelector('p').textContent = text; const a = app.querySelector('a'); a.textContent = label; a.href = href; };
const still = +q.get('slide') || 0;
if (q.has('example')) {
  document.documentElement.classList.toggle('embed', q.has('embed'));
  const { demo } = await import('./demo.js');
  await mount(app, demo(), { loop: q.has('embed'), still });
} else {
  let res; try { res = await fetch('/api/year'); } catch { /* offline, handled below */ }
  if (res?.status === 401) location.replace('/?problem=expired');
  else if (!res?.ok) { const busy = (await res?.json().catch(() => null))?.error === 'busy'; note(busy ? 'GitHub needs a minute' : 'GitHub didn’t answer', busy ? 'Your account made a lot of requests just now. Wait a few minutes, then try again.' : 'Your connection is fine to keep. Try loading your year again.', 'Try again', '/reel'); }
  else {
    await mount(app, await res.json(), { still }); off.hidden = false;
    off.onclick = async () => { off.disabled = true; off.textContent = 'Disconnecting…'; const r = await fetch('/auth/disconnect', { method: 'POST' }).then((x) => x.json()).catch(() => ({ removed: false })); location.replace(r.removed ? '/?done' : '/?problem=disconnect'); };
  }
}
document.documentElement.dataset.ready = '1';
