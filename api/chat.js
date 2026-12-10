// Vercel serverless function: POST /api/chat. Reads OPENAI_API_KEY from the server environment only.
export function makeHandler({ fetchImpl = fetch, getKey = () => process.env.OPENAI_API_KEY } = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
    const question = typeof req.body?.question === 'string' ? req.body.question.slice(0, 2000) : '';
    if (!question) return res.status(400).json({ error: 'question required' });
    const key = getKey();
    if (!key) return res.status(500).json({ error: 'server not configured' });   // no key detail leaked

    const r = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: question }] }),
    });
    if (!r.ok) return res.status(502).json({ error: 'upstream error' });
    const data = await r.json();
    return res.status(200).json({ answer: data.choices?.[0]?.message?.content ?? null });
  };
}
export default makeHandler();
