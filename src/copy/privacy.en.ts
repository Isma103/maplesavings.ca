// The privacy policy (src/pages/privacy.astro, and /fr/confidentialite/ in French). It must describe what
// the live site does (CLAUDE.md, rule 4): when tracking, hosting or Cloudflare settings change, change both
// languages together, and keep the French saying exactly what this says. Entries with links, code or
// emphasis are HTML (the page renders them with set:html); links come from `x`, in the page's language.

export interface PrivacyArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  email: string;
  /** Hours after which Vercel discards its temporary identifier. */
  vercelHours: number;
  /** Months the visit log keeps its records (analytics/worker/src/collect.ts, RETENTION_MS). */
  retentionMonths: number;
  /** Days within which we answer a privacy request in writing. */
  replyDays: number;
  /** The Commission d’accès à l’information du Québec, and the Office of the Privacy Commissioner of Canada, in the page's language. */
  caiUrl: string;
  opcUrl: string;
  /** This page's address in the other language (alternate(pathname).href): /fr/confidentialite/ or /privacy/. */
  other: string;
}
type X = PrivacyArgs;
const mail = (x: X) => `<a href="mailto:${x.email}">${x.email}</a>`;
const out = (href: string, text: string) => `<a href="${href}" rel="noopener noreferrer" target="_blank">${text}</a>`;

export const en = {
  title: 'Privacy Policy',
  description: 'Our calculators run in your browser, and we never receive your income or contribution numbers. No ads, and no cookies in normal use.',
  h1: 'Privacy policy',
  eyebrow: 'Privacy',
  short: 'The short version: what you type into a calculator stays on your device. There are no ads, no tracking pixels and no cookies of ours. We keep a record of how the pages are used that never holds your name, your IP address or anything you type. In normal use, Cloudflare, the network that delivers the site, sets no cookie either; it may set one security cookie only if its security systems ask your browser to pass a check.',
  /** Said right after the short version: the policy in the other language (Charter of the French Language). */
  alsoIn: (x: X) => `This policy is also available <a href="${x.other}" hreflang="fr-CA" data-lang-switch>in French</a>.`,
  /** The name of the list of the page's sections, under the short version. */
  toc: 'On this page',
  inputs: {
    h: 'Calculator inputs',
    p: 'Every calculation runs as JavaScript in your browser. Your income, contributions and other entries are never sent to our server or anyone else’s, and are never stored in cookies.',
  },
  session: {
    h: 'Numbers that follow you from page to page',
    p: 'So you don’t have to type your income again on every calculator, the site keeps the few figures you enter (such as your income, province and savings amount) in your browser’s session storage. That storage belongs to the browser tab you’re using: it is on your device only, we can’t read it, and the browser erases it when you close the tab. You can erase it sooner with “Start over” on the home page or “Forget it” on a calculator.',
  },
  share: {
    h: 'Shared scenario links',
    p: 'If you choose “Copy a link to this scenario” on a calculator, or “Copy a link to this plan” on the home page, your entries are written into the link after the <code>#</code> sign. Browsers never send that part of a link to a web server, so we don’t receive it. Anyone you give the link to can see those numbers, so share it only with people you trust.',
  },
  cookies: {
    h: 'Cookies',
    p: 'MapleSavings sets no cookies of its own, and nothing here uses cookies for advertising or to follow you from site to site.',
    cloudflare: 'In normal use, Cloudflare, the network the site is served through, sets no cookie either. If its security systems ever ask your browser to pass a check (for example during an attack on the site), Cloudflare may set one security cookie, <code>cf_clearance</code>, to remember the result. Our pages never write to it. You can block or delete it in your browser’s settings and the calculators work the same.',
  },
  hosting: {
    h: 'Hosting',
    p: 'The site is hosted on Vercel and served through Cloudflare, which process standard request data (such as IP address and browser type) to deliver pages and protect the site. If a page or file from this site fails to load, Chrome, Edge and other Chromium-based browsers send a short error report to Cloudflare (at <code>a.nel.cloudflare.com</code>): the address that failed (without anything after <code>#</code>), the page it was requested from, the kind of error and how long it took. Cloudflare uses these reports to find network problems and states that it does not log your IP address. We don’t run Google Analytics or any advertising tracker.',
  },
  stats: {
    h: 'Visit statistics',
    p: 'Two cookie-free tools count visits and measure speed, and our own visit log shows us how the site is used. None of them receives anything you type into a calculator. Whatever follows a <code>#</code> in a page address is left out, and so is whatever follows a <code>?</code>, except the campaign tags we put on our own links (such as <code>utm_source=instagram</code>), so your scenario numbers are never included.',
    items: (x: X) => [
      `<strong>Vercel Web Analytics</strong> records the page address, the site you came from, and your browser, operating system, device type and country. Vercel turns your IP address and browser details into a temporary identifier that is discarded after ${x.vercelHours} hours, so we see totals, never individuals. If your browser sends a Do Not Track or Global Privacy Control signal, we don’t load it at all.`,
      `<strong>Our own visit log</strong> shows us which pages help people and where they get stuck. A small script on each page notes the site you came from (its name only, such as google.com) and the campaign tags on our own links; your device type, window size, browser and operating system family, and language; your country and province or state, which Cloudflare works out for us (your IP address is never stored); and, on each page, how long you spend, how far you scroll, which parts you see, and which buttons, links and calculator fields you use, by their name, including whether you follow a Wealthsimple link. It ignores check boxes and drop-down lists altogether. It notes how quickly the page appeared and responded and how steady it stayed while loading, each as one of a few classes from fast to slow; whether the page was touched at all (a pointer, a key or a touch), which helps us leave automated visits out; and, when a script on the page fails, which kind of error it was and where in our code, never the error’s message. It never reads what you type, the answers you get or any other number on the page. A random code in your browser’s session storage groups the pages of one visit; the browser erases it when you close the tab, so one visit can’t be linked to another, and we never try to link a visit to a person. It sets no cookies. To leave automated traffic out of our counts, Cloudflare tells us which network a request comes from; we use that once, to note whether it is a hosting company’s, and keep only that yes or no, never the network. The records are kept in our own database at Cloudflare, are never sold or shared, and are deleted after ${x.retentionMonths} months. Daily totals that hold no visit code, such as how many visits a page had that day, are kept longer. If your browser sends a Do Not Track or Global Privacy Control signal, it sends nothing.`,
      '<strong>Cloudflare Web Analytics</strong> measures how fast most pages load (the home pages, in English and French, don’t carry it). For each page view it sends Cloudflare the page address and the previous page’s address (both without anything after <code>?</code> or <code>#</code>), loading times, and your browser’s and operating system’s versions, with a random code used for that page view only. Cloudflare adds it to pages as they pass through its network, so it does not take those two browser signals into account. Cloudflare states that it does not use it to follow people across websites.',
    ],
    after: 'We use these records to learn which pages help people and what to improve. To switch off Vercel Web Analytics and our visit log in your browser, open <code>maplesavings.ca/?analytics=off</code> once (<code>?analytics=on</code> switches them back on); your browser keeps that choice in its local storage, on your device. Vercel, Cloudflare and Google (which holds our email) are US-based companies, so the information described on this page may be processed or stored outside Quebec and Canada.',
  },
  fonts: {
    h: 'Fonts',
    p: 'Our fonts (Bricolage Grotesque and Inter) are served from our own domain. No font requests go to Google or other third parties.',
  },
  wealthsimple: {
    h: 'Wealthsimple links',
    p: (x: X) => `When you follow a referral link, you leave MapleSavings and Wealthsimple’s privacy policy applies. The link carries only our referral code. If you sign up with our link or code, Wealthsimple lists your first name in the referral history it shows the person who runs MapleSavings, as it does for every referrer. We use it only to know that a referral happened: we don’t contact you or copy it anywhere, and we never match a name with a visit. We only compare totals, such as how many sign-ups were credited against how many referral links were followed. See the <a href="${x.L('/disclosure/')}">referral disclosure</a>.`,
  },
  language: {
    h: 'Language',
    p: 'The language of a page is its address: the English pages are at <code>maplesavings.ca/</code> and the French pages at <code>maplesavings.ca/fr/</code>. The site doesn’t pick a language from your browser’s settings, and no cookie or browser storage keeps your choice. The language link at the top of each page opens the same page in the other language, where there is one.',
  },
  email: {
    h: 'Email',
    p: (x: X) => `If you email us at ${mail(x)}, Cloudflare’s email forwarding passes the message to our inbox at Gmail (Google). We keep it only to reply, never add you to a list and never share your address.`,
  },
  responsible: {
    h: 'Who is responsible for your personal information',
    p: (x: X) => `The person in charge of the protection of personal information at MapleSavings is its owner (in Quebec, the <i lang="fr">responsable de la protection des renseignements personnels</i>). Contact: ${mail(x)}. Questions, requests and complaints about privacy go to that address.`,
  },
  rights: {
    h: 'Your rights',
    p: (x: X) => `Under Quebec’s Act respecting the protection of personal information in the private sector and Canada’s Personal Information Protection and Electronic Documents Act (PIPEDA), you can ask whether we hold personal information about you, get a copy of it, and ask us to correct it or delete it. You can also withdraw your consent, for example by switching off the visit log as described above. In practice the only personal information we might hold is an email you sent us or, if you signed up at Wealthsimple through our link or code, the first name Wealthsimple shows us in the referral history. Write to the address above; we answer in writing within ${x.replyDays} days. If you’re not satisfied with our answer, you can complain to the ${out(x.caiUrl, 'Commission d’accès à l’information du Québec')} or the ${out(x.opcUrl, 'Office of the Privacy Commissioner of Canada')}.`,
  },
};

export type Copy = typeof en;
