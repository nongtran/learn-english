#!/usr/bin/env node
/**
 * Auto-runner that scans ./context (or a custom folder) for PDFs,
 * converts all text-selectable units into LingoQuest lessons via pdf-to-lesson.mjs
 * (with caching, rate-limit pacing, retry, and automatic index rebuild),
 * and optionally verifies the Next.js build.
 *
 * Usage:
 *   npm run import-all
 *   npm run import-all -- --dry-run
 *   npm run import-all -- --limit 5 --model gemini-3.5-flash-lite
 *   npm run import-all -- --no-build
 */

import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const rawArgs = process.argv.slice(2);
const skipBuild = rawArgs.includes('--no-build') || rawArgs.includes('--dry-run') || rawArgs.includes('--extract-only');
const passArgs = rawArgs.filter((a) => a !== '--no-build');

// Default to ./context if no positional input path was provided
const hasPositional = passArgs.some((a, idx) => {
  if (a.startsWith('-')) return false;
  const prev = passArgs[idx - 1];
  if (prev && ['--pages', '--unit', '--level', '--model', '--max-chars', '--min-chars', '--delay', '--limit'].includes(prev)) {
    return false;
  }
  return true;
});

const importerArgs = [
  path.join(__dirname, 'pdf-to-lesson.mjs'),
  ...(hasPositional ? [] : [path.join(ROOT_DIR, 'context')]),
  ...passArgs,
];

console.log('>>> Starting automatic PDF-to-Lesson import...');
const res = spawnSync(process.execPath, importerArgs, {
  cwd: ROOT_DIR,
  stdio: 'inherit',
});

if (res.status !== 0) {
  process.exit(res.status ?? 1);
}

if (!skipBuild) {
  console.log('\n>>> Verifying Next.js build with newly generated lessons...');
  const buildRes = spawnSync('npm', ['run', 'build'], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });
  process.exit(buildRes.status ?? 0);
}
