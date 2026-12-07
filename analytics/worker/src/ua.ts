// The user agent, read once per request and reduced to a bot verdict and two coarse families.
// The string itself is never stored.

const BOT =
  /bot\b|bot\/|bot;|crawl|spider|slurp|scrape|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|preview|facebookexternalhit|embedly|quora link|whatsapp|discord|telegram|skypeuripreview|python|curl|wget|httpclient|okhttp|go-http|java\/|node-fetch|axios|undici|phantom|selenium|puppeteer|playwright|electron/i;

export function isBot(ua: string | null): boolean {
  return !ua || ua.length < 20 || BOT.test(ua);
}

export function browserOf(ua: string): string {
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/FBAN|FBAV|FB_IAB/.test(ua)) return 'facebook';
  if (/musical_ly|TikTok|BytedanceWebview/i.test(ua)) return 'tiktok';
  if (/Edg(e|A|iOS)?\//.test(ua)) return 'edge';
  if (/SamsungBrowser/.test(ua)) return 'samsung';
  if (/Firefox|FxiOS/.test(ua)) return 'firefox';
  if (/CriOS|Chrome\//.test(ua)) return 'chrome';
  if (/Safari\//.test(ua)) return 'safari';
  return 'other';
}

export function osOf(ua: string): string {
  if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Windows/.test(ua)) return 'windows';
  if (/CrOS/.test(ua)) return 'chromeos';
  if (/Mac OS X|Macintosh/.test(ua)) return 'mac';
  if (/Linux/.test(ua)) return 'linux';
  return 'other';
}
