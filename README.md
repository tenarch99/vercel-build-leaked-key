# vercel-build-leaked-key

A Vite app that builds on the developer's laptop but fails on Vercel, and puts an OpenAI key in the public JavaScript. Both fixed.

![before and after test runs](docs/before-after.png)

Demo repo, not a client project.

## What was wrong

- `vite.config.js` called `.replace` on `process.env.API_BASE_URL`. That variable was in the developer's own shell, never in Vercel, so the build died with `Cannot read properties of undefined (reading 'replace')`.
- The OpenAI key was read from `import.meta.env.VITE_OPENAI_API_KEY`. Vite copies every `VITE_*` variable into the bundle, so anyone can open DevTools and take the key.

## The fix

The browser now calls `/api/chat`, a small serverless function in `api/chat.js` that reads `OPENAI_API_KEY` on the server. `API_BASE_URL` is optional and defaults to same-origin. `.env.example` says which variables are public and which are server-only. The tests build with only the variables Vercel would have and then search `dist/` for the key.

## Run it

```
npm install
git checkout broken && npm test   # 3 tests fail
git checkout main && npm test     # all 6 pass
```

## On a real job

Deleting the key from the code does not undo the leak. Rotate it straight away, check old deployments and git history for it, and put a spend limit and rate limit on the proxy.
