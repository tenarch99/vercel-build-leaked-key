// The browser only talks to OUR endpoint. The OpenAI key lives server-side (api/chat.js).
async function ask(q) {
  const r = await fetch(`${__API_BASE__}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question: q }),
  });
  if (!r.ok) return `(error ${r.status})`;
  return (await r.json()).answer ?? '(no answer)';
}

document.getElementById('f').addEventListener('submit', async (e) => {
  e.preventDefault();
  document.getElementById('out').textContent = await ask(document.getElementById('q').value);
});
