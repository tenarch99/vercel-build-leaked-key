import test from 'node:test';
import assert from 'node:assert/strict';
import { makeHandler } from '../api/chat.js';

const res = () => { const r = { code: 0, body: null, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; };

test('proxy forwards the question with the server-side key and returns only the answer', async () => {
  let seen;
  const h = makeHandler({ getKey: () => 'sk-server', fetchImpl: async (url, init) => { seen = { url, init }; return { ok: true, json: async () => ({ choices: [{ message: { content: 'hi' } }] }) }; } });
  const r = res(); await h({ method: 'POST', body: { question: 'hello' } }, r);
  assert.equal(r.code, 200); assert.deepEqual(r.body, { answer: 'hi' });
  assert.equal(seen.init.headers.authorization, 'Bearer sk-server');
});

test('response never contains the key, even when upstream fails', async () => {
  const h = makeHandler({ getKey: () => 'sk-server-SECRET', fetchImpl: async () => ({ ok: false, status: 401, text: async () => 'bad key sk-server-SECRET' }) });
  const r = res(); await h({ method: 'POST', body: { question: 'x' } }, r);
  assert.equal(r.code, 502); assert.ok(!JSON.stringify(r.body).includes('SECRET'));
});

test('missing key, wrong method and empty question are handled', async () => {
  const h = makeHandler({ getKey: () => undefined });
  let r = res(); await h({ method: 'POST', body: { question: 'x' } }, r); assert.equal(r.code, 500);
  r = res(); await h({ method: 'GET' }, r); assert.equal(r.code, 405);
  r = res(); await h({ method: 'POST', body: {} }, r); assert.equal(r.code, 400);
});
