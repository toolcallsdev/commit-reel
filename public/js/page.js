import { mount } from './reel.js';
import { readAi } from './story.js';
const app = document.getElementById('app'), q = new URLSearchParams(location.search), off = document.getElementById('off'), KEY = 'reel';
const note = (title, text, label, href) => { app.innerHTML = '<div class="note"><h1></h1><p></p><a class="btn"></a></div>'; app.querySelector('h1').textContent = title; app.querySelector('p').textContent = text; const a = app.querySelector('a'); a.textContent = label; a.href = href; };
const still = +q.get('slide') || 0;

// Shrinks a project's own icon to what the slides need.
async function logo(repo) {
  try {
    const res = await fetch('/api/logo?repo=' + encodeURIComponent(repo.full), { signal: AbortSignal.timeout(8000) });
    if (res.status !== 200) return;
    const url = URL.createObjectURL(await res.blob()), img = new Image(); img.src = url; await img.decode();
    const w = img.naturalWidth || 256, h = img.naturalHeight || 256, S = 256, c = document.createElement('canvas'); c.width = c.height = S;
    const k = Math.min(S / w, S / h), x = c.getContext('2d'), corner = () => x.getImageData(4, 4, 1, 1).data[3] < 40 && x.getImageData(S / 2, 2, 1, 1).data[3] < 40;
    x.drawImage(img, (S - w * k) / 2, (S - h * k) / 2, w * k, h * k);
    // Logos without their own background get one, so they never vanish into a slide.
    if (corner()) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#f5f2f8'; x.fillRect(0, 0, S, S); }
    repo.logo = c.toDataURL('image/png'); URL.revokeObjectURL(url);
  } catch { /* the letter tile is fine */ }
}
const leave = () => fetch('/auth/disconnect', { method: 'POST' }).then((r) => r.json()).then((r) => r.removed).catch(() => false);

// The agent's totals stay in this browser. They never reach our server.
const hash = location.hash.match(/^#ai=([\w-]+)$/), ai = hash && readAi(hash[1]);
if (hash) { history.replaceState(null, '', location.pathname); if (ai) localStorage.setItem('ai', JSON.stringify(ai)); }
const withAi = (data) => { try { const a = JSON.parse(localStorage.getItem('ai')); if (a?.year === data.year) data.ai = a; } catch { /* no AI slide */ } return data; };

if (q.has('example')) {
  document.documentElement.classList.toggle('embed', q.has('embed'));
  const { demo } = await import('./demo.js');
  await mount(app, demo(), { loop: q.has('embed'), still });
} else {
  if (q.has('new')) { sessionStorage.removeItem(KEY); history.replaceState(null, '', '/reel'); }
  let data = null, res = null;
  try { data = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* start fresh */ }
  if (data) await mount(app, withAi(data), { still });
  else if (hash) location.replace(ai ? '/?ai' : '/ai?problem');
  else {
    try { res = await fetch('/api/year'); } catch { /* offline, handled below */ }
    if (res?.status === 401) location.replace('/?problem=expired');
    else if (!res?.ok) { const busy = (await res?.json().catch(() => null))?.error === 'busy'; note(busy ? 'GitHub needs a minute' : 'GitHub didn’t answer', busy ? 'Your account made a lot of requests just now. Wait a few minutes, then try again.' : 'Check your connection, then load your year again.', 'Try again', '/reel'); }
    else {
      data = await res.json();
      await Promise.all(data.repos.slice(0, 5).map(logo));
      try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch { /* a reload will ask GitHub again */ }
      // Everything is read, so give the access back. The button only appears if GitHub didn't confirm.
      leave().then((gone) => { document.documentElement.dataset.left = gone; off.hidden = gone; });
      await mount(app, withAi(data), { still });
      off.onclick = async () => { off.disabled = true; const gone = await leave(); off.disabled = false; off.hidden = gone; if (!gone) off.textContent = 'Remove it in GitHub settings'; };
    }
  }
}
document.documentElement.dataset.ready = '1';
