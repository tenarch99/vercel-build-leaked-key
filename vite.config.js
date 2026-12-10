import { defineConfig } from 'vite';

// Only PUBLIC, non-secret values may be inlined into the client (anything VITE_* or `define`d ends up in the bundle).
// API_BASE_URL is optional: empty string = same-origin /api (what Vercel serves).
const apiBase = (process.env.API_BASE_URL ?? '').replace(/\/$/, '');

export default defineConfig({
  define: { __API_BASE__: JSON.stringify(apiBase) },
});
