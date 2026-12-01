// Shared helpers for the MapleSavings Claude Code hooks.
// Hooks must never break a session: on unexpected errors they exit 0 (fail open)
// and only exit 2 for deliberate policy blocks.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const REFERRAL_CODE = 'E7IMSP';

export function readStdinJson(timeoutMs = 3000) {
  return new Promise((done) => {
    let buf = '';
    const finish = () => {
      try { done(buf.trim() ? JSON.parse(buf) : {}); } catch { done({}); }
    };
    const t = setTimeout(finish, timeoutMs);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => { buf += c; });
    process.stdin.on('end', () => { clearTimeout(t); finish(); });
    process.stdin.on('error', () => { clearTimeout(t); finish(); });
  });
}

export function isMapleRepo(dir) {
  try {
    return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name === 'maplesavings';
  } catch {
    return false;
  }
}

/** The repo that holds these hooks (they always live in <repo>/.claude/hooks). */
export function repoDir() {
  const fromHere = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  if (isMapleRepo(fromHere)) return fromHere;
  const proj = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  if (isMapleRepo(proj)) return proj;
  const sibling = resolve(proj, '..', 'maplesavings.ca');
  return isMapleRepo(sibling) ? sibling : null;
}

/** Nearest ancestor of `file` that is a MapleSavings checkout (repo or a git worktree of it). */
export function projectForFile(file) {
  let dir = dirname(resolve(file));
  for (let i = 0; i < 12; i++) {
    if (existsSync(join(dir, 'package.json'))) return isMapleRepo(dir) ? dir : null;
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return null;
}

export function run(cmd, args, cwd, timeoutMs = 300000) {
  // Vitest on Windows breaks ("reading 'config'") when the cwd has a lowercase drive letter.
  if (process.platform === 'win32') cwd = cwd.replace(/^[a-z]:/, (d) => d.toUpperCase());
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', shell: process.platform === 'win32', timeout: timeoutMs, maxBuffer: 20 * 1024 * 1024 });
  return { ok: r.status === 0, status: r.status, out: `${r.stdout || ''}${r.stderr || ''}` };
}

export function git(args, cwd) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', timeout: 10000 });
  return r.status === 0 ? (r.stdout || '').trim() : '';
}

export const tail = (text, n = 60) => text.split(/\r?\n/).filter(Boolean).slice(-n).join('\n');

export function block(reason) {
  process.stderr.write(reason.endsWith('\n') ? reason : reason + '\n');
  process.exit(2);
}
