import { defineConfig } from 'vite';

// Works on the founder's laptop because API_BASE_URL lives in an untracked .env.local / shell.
// On Vercel nobody set it, so `.replace` runs on undefined and the build dies:
//   TypeError: Cannot read properties of undefined (reading 'replace')
const apiBase = process.env.API_BASE_URL.replace(/\/$/, '');

export default defineConfig({
  define: { __API_BASE__: JSON.stringify(apiBase) },
});
