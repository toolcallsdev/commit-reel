const q = new URLSearchParams(location.search), box = document.getElementById('say');
const words = {
  denied: 'You cancelled on GitHub, so nothing was connected.', expired: 'Connect GitHub to see your reel.',
  github: 'GitHub didn’t finish the sign-in. Try connecting again.', setup: 'GitHub sign-in isn’t switched on yet. You can still watch the example.',
};
const text = q.has('ai') ? 'Your AI tokens are in. Connect GitHub to see them in your reel.' : words[q.get('problem')];
if (text) { box.textContent = text; box.hidden = false; history.replaceState(null, '', '/'); }
const priv = document.getElementById('private'), sync = () => { document.getElementById('connect').href = priv.checked ? '/auth/login?private' : '/auth/login'; document.getElementById('why').hidden = !priv.checked; };
priv.addEventListener('change', sync); addEventListener('pageshow', sync); sync();
