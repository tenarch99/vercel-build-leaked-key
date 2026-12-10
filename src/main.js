// Calls OpenAI straight from the browser. Key is "hidden" in an env var, but VITE_* is inlined into the bundle.
const OPENAI_KEY = import.meta.env.VITE_OPENAI_API_KEY;

async function ask(q) {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${OPENAI_KEY}` },
    body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: q }] }),
  });
  return (await r.json()).choices?.[0]?.message?.content ?? '(no answer)';
}

document.getElementById('f').addEventListener('submit', async (e) => {
  e.preventDefault();
  document.getElementById('out').textContent = await ask(document.getElementById('q').value);
});
console.log('api base', __API_BASE__);
