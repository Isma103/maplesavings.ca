// PreToolUse (Edit|Write|MultiEdit|NotebookEdit): cheap deterministic guards.
// 1. Secrets files and generated folders are never edited.
// 2. The Wealthsimple referral code can't be changed (needs the owner).
// 3. Content that looks like a credential is never written (the repo is public).
import { readStdinJson, block, REFERRAL_CODE } from './lib.mjs';

const SECRET_PATTERNS = [
  /\bgh[pousr]_[A-Za-z0-9]{30,}\b/, // GitHub tokens
  /\bgithub_pat_[A-Za-z0-9_]{40,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/, // AWS access key id
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b/, // Stripe-style live keys
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/, // Slack
  /\bAIza[0-9A-Za-z_-]{35}\b/, // Google API key
];

try {
  const data = await readStdinJson();
  const ti = data?.tool_input || {};
  const file = String(ti.file_path || ti.notebook_path || '').replace(/\\/g, '/');
  const content = [ti.content, ti.new_string, ...(Array.isArray(ti.edits) ? ti.edits.map((e) => e?.new_string) : [])]
    .filter((s) => typeof s === 'string')
    .join('\n');

  if (/(^|\/)\.env(\.[^/]*)?$/.test(file) && !/\.env\.example$/.test(file)) {
    block('Blocked by MapleSavings hook: .env files hold secrets and are off-limits.');
  }
  if (/\/maplesavings[^/]*\/(dist|node_modules|\.astro)\//.test(file)) {
    block('Blocked by MapleSavings hook: dist/, node_modules/ and .astro/ are generated. Edit the sources and rebuild.');
  }
  for (const m of content.matchAll(/wealthsimple\.com\/(?:[a-z]{2}-[a-z]{2}\/)?invite\/([A-Za-z0-9_-]+)/gi)) {
    if (m[1] !== REFERRAL_CODE) {
      block(`Blocked by MapleSavings hook: the referral code must stay ${REFERRAL_CODE} (found "${m[1]}"). Changing the referral arrangement needs the owner.`);
    }
  }
  if (SECRET_PATTERNS.some((re) => re.test(content))) {
    block('Blocked by MapleSavings hook: the content looks like a credential or token. Never write secrets into files (the repo is public).');
  }
  process.exit(0);
} catch {
  process.exit(0);
}
