import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECRET = 'sk-proj-TESTSECRET-0123456789abcdef';

// Only the variables Vercel would have, nothing from the laptop.
function vercelEnv() {
  const env = { ...process.env };
  for (const k of Object.keys(env)) if (/^(API_BASE_URL|VITE_|OPENAI)/.test(k)) delete env[k];
  return { ...env, VITE_OPENAI_API_KEY: SECRET, OPENAI_API_KEY: SECRET, CI: '1' };
}

function walk(d) {
  return readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
}

function runBuild(extra = {}) {
  rmSync(path.join(root, 'dist'), { recursive: true, force: true });
  return spawnSync(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'build'], { cwd: root, env: { ...vercelEnv(), ...extra }, encoding: 'utf8' });
}

test('build succeeds with only the variables Vercel has', () => {
  const build = runBuild();
  assert.equal(build.status, 0, (build.stderr || build.stdout).split('\n').filter(Boolean).slice(0, 4).join('\n'));
});

// the leak tests build with API_BASE_URL set so they don't depend on the crash above
test('secret key is not in any shipped file', () => {
  runBuild({ API_BASE_URL: 'https://api.example.com/' });
  assert.ok(existsSync(path.join(root, 'dist')), 'no dist (build failed)');
  const hits = walk(path.join(root, 'dist')).filter(f => readFileSync(f, 'utf8').includes(SECRET));
  assert.deepEqual(hits.map(h => path.relative(root, h)), []);
});

test('no key-shaped string (sk-...) in any shipped file', () => {
  runBuild({ API_BASE_URL: 'https://api.example.com/' });
  assert.ok(existsSync(path.join(root, 'dist')), 'no dist (build failed)');
  const hits = walk(path.join(root, 'dist')).filter(f => /sk-[A-Za-z0-9_-]{20,}/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(hits, []);
});
