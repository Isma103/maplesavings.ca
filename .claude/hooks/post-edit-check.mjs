// PostToolUse (Edit|Write|MultiEdit): fast feedback on the riskiest code.
// After an edit to the tax engine, site constants or tests, run the vitest suite.
// A failure is returned to Claude (exit 2) so it fixes the regression immediately.
import { readStdinJson, projectForFile, run, block, tail } from './lib.mjs';

try {
  const data = await readStdinJson();
  const ti = data?.tool_input || {};
  const raw = String(ti.file_path || '');
  const file = raw.replace(/\\/g, '/');
  if (!/\/(src\/lib\/|tests\/)[^]*\.(ts|mjs|js)$/.test(file)) process.exit(0);

  const project = projectForFile(raw);
  if (!project) process.exit(0);
  const r = run('npm', ['test', '--silent'], project, 170000);
  if (!r.ok) {
    block(`MapleSavings tax tests FAILED after editing ${file}. Fix this before continuing (never loosen a test to make it pass unless an official source shows the expected value was wrong).\n${tail(r.out, 50)}`);
  }
  process.exit(0);
} catch {
  process.exit(0);
}
