// The few Cloudflare types this Worker uses, declared here so the repo's own typecheck covers the
// Worker without an extra dependency. They match the D1 Worker API.

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: { rows_read?: number; rows_written?: number; size_after?: number };
}
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}
export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}
export interface Env {
  DB: D1Database;
  /** Worker secret: the dashboard's password. Without it the dashboard stays closed. */
  DASHBOARD_PASSWORD?: string;
  /** The site's origin; beacons from anywhere else are dropped. */
  ALLOWED_ORIGIN?: string;
  /** The public feed of commits on main; each one becomes a "deploy" note on the trend chart. */
  DEPLOY_FEED?: string;
}
export interface Ctx { waitUntil(p: Promise<unknown>): void }
/** What Cloudflare adds to a request. Only these are read: never the IP or the city. The network's
 *  number (asn) is compared with a short list of hosting companies and then dropped (collect.ts). */
export interface CfProps { country?: string; regionCode?: string; asn?: number }

/** Binds only as many values as the statement has numbered parameters (?1, ?2...): D1 refuses extra ones. */
export function bindN(db: D1Database, sql: string, values: unknown[]): D1PreparedStatement {
  let max = 0;
  for (const m of sql.matchAll(/\?(\d+)/g)) max = Math.max(max, Number(m[1]));
  return db.prepare(sql).bind(...values.slice(0, max));
}
