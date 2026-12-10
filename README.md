# Rescue #3 — Vercel build fails on an env var + API key leaked in the client bundle

![before and after test runs](docs/before-after.png)

**Symptom:** "It works locally, Vercel deploy fails" — and after someone "fixes" the deploy, a key is readable in the browser.
**Root causes:**
1. `vite.config.js` calls `.replace` on `process.env.API_BASE_URL`. It exists in the founder's shell / untracked `.env.local`, not on Vercel → `TypeError: Cannot read properties of undefined (reading 'replace')`.
2. The OpenAI key is read as `import.meta.env.VITE_OPENAI_API_KEY`. Vite inlines every `VITE_*` variable into the public JS bundle, so anyone can open DevTools and take the key.

> Self-built demo repo that reproduces a very common failure pattern. It is not a client project.

## Before / after
The tag `broken` marks the version as received; `main` has the fix on top. `git diff broken main -- src api vite.config.js` is the whole rescue.

| Check | Before | After |
|---|---|---|
| `vite build` with only the Vercel dashboard variables | **crashes** | passes |
| Key string present in `dist/` | **yes** | no |
| Any `sk-...`-shaped string in `dist/` | **yes** | no |
| Browser talks to | api.openai.com with the key | own `/api/chat` |

## Reproduce
```bash
npm install
git checkout broken && npm test   # 3 failures
git checkout main   && npm test  # 6 passing
```

## The fix
* Client calls `/api/chat`; `api/chat.js` (Vercel serverless function) holds `OPENAI_API_KEY` in a **server-only** variable, trims input, and never echoes the key or upstream error text.
* `API_BASE_URL` is optional with a safe default, so a missing variable can't kill the build.
* `.env.example` documents which variables are public vs server-only; `.env*` is git-ignored.
* Regression tests build with exactly the Vercel variable set and scan `dist/` for the key.

## In a real engagement, also (not demonstrable in a repo)
* **Rotate the leaked key immediately** — assume it was scraped. Deleting it from the code does not un-leak it.
* Check git history and previous deployments for the key (`git log -S`), purge or just rotate.
* Add a spend cap and per-user rate limit on the proxy.
