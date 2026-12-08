// What the owner adds to the dashboard, and what the Worker adds for them:
//  - notes: dated remarks shown on the trend chart (a copy change, a Reel posted). Each push to
//    `main` becomes a "deploy" note by itself, read from the repository's public feed of commits;
//  - sign-ups: the running total the Wealthsimple app shows, typed in by the owner, so referral
//    clicks can be set against sign-ups (Wealthsimple shares no data).
// None of it comes from a visitor.
import type { D1Database, D1PreparedStatement } from './d1';
import { addDays, dayOf, isDay } from './tz';

export interface Note { id: number; day: string; kind: 'deploy' | 'note'; text: string }
export interface SignupRow { day: string; total: number }

export const NOTE_MAX = 200;
/** A note's text: one line, no control characters, at most NOTE_MAX characters. */
export function cleanText(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const s = v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX);
  return s || null;
}

export const notesStatement = (db: D1Database, fromDay: string, toDay: string): D1PreparedStatement =>
  db.prepare('SELECT id, day, kind, text FROM notes WHERE day >= ?1 AND day <= ?2 ORDER BY day, id LIMIT 500').bind(fromDay, toDay);
export const signupsStatement = (db: D1Database): D1PreparedStatement =>
  db.prepare('SELECT day, total FROM signups ORDER BY day LIMIT 1000');

/** A change asked for from the dashboard, checked: the statement to run, or null to refuse it. */
export function adminStatement(db: D1Database, path: string, body: unknown, now: number): D1PreparedStatement | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const today = dayOf(now);
  const day = typeof b.day === 'string' && isDay(b.day) && b.day <= addDays(today, 1) && b.day >= '2026-01-01' ? b.day : null;
  if (path === '/api/note') {
    if (b.delete !== undefined) {
      return Number.isInteger(b.delete) ? db.prepare("DELETE FROM notes WHERE id = ?1 AND kind = 'note'").bind(b.delete) : null;
    }
    const text = cleanText(b.text);
    return day && text ? db.prepare("INSERT INTO notes (day, kind, text, created) VALUES (?1, 'note', ?2, ?3)").bind(day, text, now) : null;
  }
  if (path === '/api/signups') {
    if (!day) return null;
    if (b.delete === true) return db.prepare('DELETE FROM signups WHERE day = ?1').bind(day);
    const total = b.total;
    if (typeof total !== 'number' || !Number.isInteger(total) || total < 0 || total > 1_000_000) return null;
    return db.prepare('INSERT INTO signups (day, total, updated) VALUES (?1, ?2, ?3) ON CONFLICT(day) DO UPDATE SET total = excluded.total, updated = excluded.updated')
      .bind(day, total, now);
  }
  return null;
}

// ---- Deploys, from the repository's public Atom feed of commits ----

export interface Commit { sha: string; title: string; time: number }

const unescape = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');

/** The commits in a GitHub Atom feed: id, first line of the message, time. */
export function parseFeed(xml: string): Commit[] {
  const out: Commit[] = [];
  for (const entry of xml.split('<entry>').slice(1, 60)) {
    const sha = /<id>[^<]*Commit\/([0-9a-f]{40})<\/id>/.exec(entry)?.[1];
    const time = Date.parse(/<updated>([^<]+)<\/updated>/.exec(entry)?.[1] ?? '');
    const title = cleanText(unescape(/<title>([\s\S]*?)<\/title>/.exec(entry)?.[1] ?? ''));
    if (sha && title && Number.isFinite(time)) out.push({ sha, title, time });
  }
  return out;
}

/** Commits that only touch the notes (the handoff docs), and merges (their own commits are already
 *  in the feed), are not worth a mark on the chart. */
export const isDocsOnly = (title: string) => /^(v\d+(\.\d+)*\s+)?docs\b/i.test(title) || /^Merge /.test(title);

/** How far back a commit may be and still become a note (the feed is read every hour). */
const FEED_WINDOW_MS = 3 * 86_400_000;

/** The statements that add a "deploy" note for each new commit in the feed. */
export function deployStatements(db: D1Database, commits: Commit[], known: Set<string>, now: number): D1PreparedStatement[] {
  return commits
    .filter((c) => !known.has(c.sha) && now - c.time < FEED_WINDOW_MS && c.time <= now + 600_000 && !isDocsOnly(c.title))
    .map((c) => db.prepare("INSERT OR IGNORE INTO notes (day, kind, text, ref, created) VALUES (?1, 'deploy', ?2, ?3, ?4)")
      .bind(dayOf(c.time), c.title, c.sha, now));
}

/** Reads the feed and notes the new commits. Returns how many were added; never throws. */
export async function noteDeploys(db: D1Database, feedUrl: string | undefined, now: number, fetcher: typeof fetch = fetch): Promise<number> {
  try {
    if (!feedUrl || !feedUrl.startsWith('https://github.com/')) return 0;
    // No redirect is followed ('manual': a 3xx comes back as it is and is not ok; Workers throw on
    // 'error'), and a feed far larger than GitHub's is not read
    const res = await fetcher(feedUrl, { redirect: 'manual', headers: { 'user-agent': 'maplesavings-visit-log', accept: 'application/atom+xml' } });
    if (!res.ok || Number(res.headers.get('content-length') ?? 0) > 1_000_000) return 0;
    const commits = parseFeed((await res.text()).slice(0, 400_000));
    if (!commits.length) return 0;
    const have = await db.prepare("SELECT ref FROM notes WHERE kind = 'deploy' AND created >= ?1").bind(now - 2 * FEED_WINDOW_MS).all<{ ref: string }>();
    const statements = deployStatements(db, commits, new Set(have.results.map((r) => r.ref)), now);
    if (statements.length) await db.batch(statements);
    return statements.length;
  } catch {
    return 0;
  }
}
