// PreToolUse (Bash|PowerShell): release gate for `git push`.
// - Blocks force-pushes (history rewrites need the owner).
// - Runs `npm run verify` (typecheck, tax tests, build, dist checks) before any push;
//   a failure blocks the push and shows Claude the tail of the output.
import { readStdinJson, repoDir, run, block, tail } from './lib.mjs';

try {
  const data = await readStdinJson();
  const cmd = String(data?.tool_input?.command || '');
  if (!/\bgit\b[^\n]*\bpush\b/.test(cmd)) process.exit(0);

  const pushPart = cmd.slice(cmd.search(/\bpush\b/)).split(/&&|\|\||;|\n/)[0];
  if (/\s(--force|-f|--force-with-lease)(\s|=|$)|\s\+[\w/.-]+/.test(pushPart)) {
    block('Blocked by MapleSavings hook: force-pushing rewrites published history. Use `git revert` instead, or ask the owner.');
  }
  if (/\s--delete\b|\s:main\b/.test(pushPart)) {
    block('Blocked by MapleSavings hook: deleting remote branches needs the owner.');
  }
  if (/--dry-run/.test(pushPart)) process.exit(0);

  const repo = repoDir();
  if (!repo) process.exit(0);
  const r = run('npm', ['run', 'verify', '--silent'], repo, 540000);
  if (!r.ok) {
    block(`Blocked by MapleSavings pre-push gate: \`npm run verify\` failed in ${repo}. Fix the cause, commit, then push again.\n--- last lines ---\n${tail(r.out, 60)}`);
  }
  process.exit(0);
} catch {
  process.exit(0);
}
