const b = document.getElementById('copy'), p = document.getElementById('prompt');
document.getElementById('bad').hidden = !new URLSearchParams(location.search).has('problem');
b.onclick = async () => { try { await navigator.clipboard.writeText(p.textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(p); b.textContent = 'Selected, now copy it'; } setTimeout(() => { b.textContent = 'Copy prompt'; }, 2500); };
