import { defineConfig } from 'vite';

// optional, empty means same-origin /api. Anything defined here ends up in the public bundle.
const apiBase = (process.env.API_BASE_URL ?? '').replace(/\/$/, '');

export default defineConfig({
  define: { __API_BASE__: JSON.stringify(apiBase) },
});
