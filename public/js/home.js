const q = new URLSearchParams(location.search), box = document.getElementById('say');
const words = {
  denied: 'You cancelled on GitHub, so nothing was connected.', expired: 'Connect GitHub to see your reel. Each connection lasts an hour.',
  github: 'GitHub didn’t finish the sign-in. Try connecting again.', setup: 'GitHub sign-in isn’t switched on yet. You can still watch the example.',
  disconnect: 'You’re signed out here, but GitHub didn’t confirm the disconnect. Remove Commit Reel under GitHub settings, Applications.',
};
const text = q.has('done') ? 'GitHub is disconnected. Nothing was kept.' : words[q.get('problem')];
if (text) { box.textContent = text; box.hidden = false; history.replaceState(null, '', '/'); }
