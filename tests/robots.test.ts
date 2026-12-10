// public/robots.txt: search engines and the AI search and answer crawlers may read every page, so answers can cite
// and link the site; crawlers that collect pages to train models (or to sell as training data) are asked to stay
// out (DECISIONS 2026-12-09, "robots.txt: the training list"). Read group by group, as a crawler would: the group
// that names an agent is the only one that applies to it, and an agent named nowhere falls under `*`.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const text = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');

/** Each group's agents (lower case) and rules, in file order. */
function groups(src: string) {
  const out: { agents: string[]; rules: string[] }[] = [];
  let open = false;
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) continue;
    const [, key, value] = line.match(/^([^:]+):\s*(.*)$/) ?? [];
    if (!key) continue;
    if (/^user-agent$/i.test(key)) {
      if (!open) out.push({ agents: [], rules: [] });
      out[out.length - 1].agents.push(value.toLowerCase());
      open = true;
    } else {
      open = false;
      if (/^(allow|disallow)$/i.test(key) && out.length) out[out.length - 1].rules.push(`${key.toLowerCase()}: ${value}`);
    }
  }
  return out;
}

const all = groups(text);
/** The rules that apply to an agent: its own group's, or `*`'s when no group names it. */
const rulesFor = (agent: string) => (all.find((g) => g.agents.includes(agent.toLowerCase())) ?? all.find((g) => g.agents.includes('*'))!).rules;

const SEARCH = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'DuckAssistBot', 'Applebot'];
const TRAINING = [
  'GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot', 'Amazonbot', 'FacebookBot', 'Bytespider', 'Applebot-Extended', 'meta-externalagent',
  // added 2026-12-09 (Ahrefs site audit): the ones the list left under the general allow
  'DeepseekBot', 'anthropic-ai', 'xAI-Bot', 'cohere-ai', 'Diffbot', 'Omgilibot', 'ImagesiftBot', 'PanguBot', 'Timpibot', 'Kangaroo Bot', 'AI2Bot',
];

describe('robots.txt', () => {
  it('lets everyone not named read every page, and points to the sitemap', () => {
    expect(rulesFor('*')).toEqual(['allow: /']);
    expect(text).toMatch(/^Sitemap: https:\/\/maplesavings\.ca\/sitemap\.xml$/m);
  });
  it('lets search engines and AI search and answer crawlers read every page', () => {
    for (const a of SEARCH) expect(rulesFor(a), a).toEqual(['allow: /']);
  });
  it('asks every training crawler on the list to stay out of the whole site', () => {
    for (const a of TRAINING) expect(rulesFor(a), a).toEqual(['disallow: /']);
  });
  it('names each agent once, and blocks nobody outside the training list', () => {
    const named = all.flatMap((g) => g.agents);
    expect(new Set(named).size).toBe(named.length);
    const blocked = all.filter((g) => g.rules.includes('disallow: /')).flatMap((g) => g.agents);
    expect(blocked.sort()).toEqual(TRAINING.map((a) => a.toLowerCase()).sort());
  });
});
