// "You": the few facts a visitor gives the plan, kept in the browser's session storage so every
// calculator on the site opens with their numbers during the same visit. Session storage is
// per tab and is erased when the tab closes; nothing here is ever sent anywhere (see /privacy/).
import { PROVINCES, type Province } from './tax/engine';
import type { Cadence, Goal } from './plan';

export interface Profile {
  income?: number;
  province?: Province;
  /** Savings amount as typed, per `cadence`. */
  amount?: number;
  cadence?: Cadence;
  goal?: Goal;
  owned?: 'yes' | 'no';
  fhsaRoom?: number;
  rrspRoom?: number;
  birthYear?: number;
}

const KEY = 'ms:you:1';
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function store(): Store | null {
  try { return typeof sessionStorage === 'undefined' ? null : sessionStorage; } catch { return null; }
}

const num = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : undefined);

/** Keep only well-formed fields, so a damaged or hand-edited entry can never break a calculator. */
export function cleanProfile(raw: unknown): Profile {
  if (!raw || typeof raw !== 'object') return {};
  const r = raw as Record<string, unknown>;
  const out: Profile = {};
  const income = num(r.income, 5_000_000); if (income !== undefined) out.income = income;
  if (typeof r.province === 'string' && (PROVINCES as readonly string[]).includes(r.province)) out.province = r.province as Province;
  const amount = num(r.amount, 1_000_000); if (amount !== undefined) out.amount = amount;
  if (r.cadence === 'month' || r.cadence === 'year') out.cadence = r.cadence;
  if (r.goal === 'home' || r.goal === 'retire' || r.goal === 'flex') out.goal = r.goal;
  if (r.owned === 'yes' || r.owned === 'no') out.owned = r.owned;
  const fhsaRoom = num(r.fhsaRoom, 16_000); if (fhsaRoom !== undefined) out.fhsaRoom = fhsaRoom;
  const rrspRoom = num(r.rrspRoom, 1_000_000); if (rrspRoom !== undefined) out.rrspRoom = rrspRoom;
  const birthYear = num(r.birthYear, 2100); if (birthYear !== undefined && birthYear >= 1900) out.birthYear = birthYear;
  return out;
}

export function readProfile(s: Store | null = store()): Profile {
  try { return cleanProfile(JSON.parse(s?.getItem(KEY) ?? 'null')); } catch { return {}; }
}

/** Merge a change into the stored profile. A field set to undefined is removed. */
export function writeProfile(patch: Partial<Profile>, s: Store | null = store()): Profile {
  const next = cleanProfile({ ...readProfile(s), ...patch });
  try { s?.setItem(KEY, JSON.stringify(next)); } catch { /* private mode or storage full: the page still works */ }
  return next;
}

export function clearProfile(s: Store | null = store()): void {
  try { s?.removeItem(KEY); } catch { /* nothing to clear */ }
}

/**
 * A first guess at the province from the device's time zone and language, made on the device
 * (no lookup, nothing sent). It only chooses the starting example; the visitor sees it and can
 * change it. Browsers on Windows report US zone names for Canadian zones, so those map too.
 */
export function guessProvince(timeZone: string | undefined, language: string | undefined): Province {
  const french = (language ?? '').toLowerCase().startsWith('fr');
  switch (timeZone) {
    case 'America/St_Johns': case 'America/Goose_Bay': return 'NL';
    case 'America/Halifax': case 'America/Glace_Bay': return 'NS';
    case 'America/Moncton': return 'NB';
    case 'America/Winnipeg': case 'America/Chicago': return 'MB';
    case 'America/Regina': case 'America/Swift_Current': return 'SK';
    case 'America/Edmonton': case 'America/Denver': return 'AB';
    case 'America/Vancouver': case 'America/Los_Angeles': return 'BC';
    case 'America/Whitehorse': case 'America/Dawson': return 'YT';
    case 'America/Yellowknife': case 'America/Inuvik': return 'NT';
    case 'America/Iqaluit': case 'America/Rankin_Inlet': case 'America/Cambridge_Bay': return 'NU';
    case 'America/Montreal': case 'America/Blanc-Sablon': return 'QC';
    default: return french ? 'QC' : 'ON';
  }
}
