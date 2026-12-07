// The few Cloudflare types this Worker uses, declared here so the repo's own typecheck covers the
// Worker without an extra dependency. They match the D1 Worker API.

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: { rows_read?: number; rows_written?: number };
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
}
export interface Ctx { waitUntil(p: Promise<unknown>): void }
/** What Cloudflare adds to a request. Only these two are read: never the IP, city or network. */
export interface CfProps { country?: string; regionCode?: string }
