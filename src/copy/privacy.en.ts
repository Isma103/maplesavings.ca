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
  short: 'What you type into a calculator stays on your device. There are no ads and no cookies of ours. We count how pages are used, never with your name, your IP address or anything you type.',
  /** Said right after the short version: the policy in the other language (Charter of the French Language). */
  alsoIn: (x: X) => `This policy is also available <a href="${x.other}" hreflang="fr-CA" data-lang-switch>in French</a>.`,
  /** The name of the list of the page's sections, under the short version. */
  toc: 'On this page',
  inputs: {
    h: 'Calculator inputs',
    p: 'Every calculation runs in your browser. Your income, contributions and other entries are never sent to our server or anyone else’s, and are never stored in cookies.',
  },
  session: {
    h: 'Numbers kept from page to page',
    p: 'The site keeps the few figures you enter (such as your income, province and savings amount) in your browser’s session storage, so you don’t type them again on every page. They stay on your device, and we can’t read them. The browser erases them when you close the tab. “Start over” on the home page or “Forget it” on a calculator erases them sooner.',
  },
  share: {
    h: 'Shared scenario links',
    p: '“Copy a link to this scenario” or “Copy a link to this plan” writes your entries into the link, after the <code>#</code> sign. Browsers never send that part to a web server, so we don’t receive it. Anyone you give the link to can see those numbers.',
  },
  cookies: {
    h: 'Cookies',
    p: 'MapleSavings sets no cookies of its own. Nothing here uses cookies for advertising or to follow you from site to site.',
    cloudflare: 'In normal use, Cloudflare, the network the site is served through, sets no cookie either. If its security systems ever ask your browser to pass a check (for example during an attack on the site), Cloudflare may set one security cookie, <code>cf_clearance</code>, to remember the result. You can block or delete it, and the calculators work the same.',
  },
  hosting: {
    h: 'Hosting',
    p: 'The site is hosted on Vercel and served through Cloudflare. Both process standard request data (such as IP address and browser type) to deliver pages and protect the site. If a page or file fails to load, Chrome, Edge and similar browsers send a short error report to Cloudflare (at <code>a.nel.cloudflare.com</code>). It holds the address that failed (without anything after <code>#</code>), the page it was requested from, the kind of error and how long it took. Cloudflare states that it does not log your IP address from these reports. We don’t run Google Analytics or any advertising tracker.',
  },
  stats: {
    h: 'Visit statistics',
    p: 'Two cookie-free tools count visits and measure speed, and our own visit log shows how the site is used. None of them receives anything you type. Whatever follows a <code>#</code> or a <code>?</code> in a page address is left out, except the campaign tags on our own links (such as <code>utm_source=instagram</code>).',
    items: (x: X) => [
      `<strong>Vercel Web Analytics</strong> records the page address, the site you came from, and your browser, operating system, device type and country. It turns your IP address and browser details into a temporary identifier, discarded after ${x.vercelHours} hours, so we see totals, never individuals. With a Do Not Track or Global Privacy Control signal, we don’t load it at all.`,
      `<strong>Our own visit log</strong> shows which pages help people and where they get stuck. It notes the site you came from (its name only, such as google.com) and the campaign tags on our own links. It notes your device type, window size, browser and operating system family, and language. It notes your country and province or state, which Cloudflare works out for us (your IP address is never stored). On each page, it notes how long you spend, how far you scroll, which parts you see, and which buttons, links and calculator fields you use, by name, including whether you follow a Wealthsimple link. It ignores check boxes and drop-down lists. It notes how quickly and steadily the page loaded, as classes from fast to slow. It notes whether the page was touched at all, which helps us leave automated visits out. When a script fails, it notes the kind of error and where in our code, never the error’s message. It never reads what you type, the answers you get or any other number on the page. A random code in your browser’s session storage groups the pages of one visit. The browser erases it when you close the tab, so one visit can’t be linked to another, and we never try to link a visit to a person. It sets no cookies. Cloudflare tells us which network a request comes from. We keep only whether it is a hosting company’s, never the network. The records are kept in our own database at Cloudflare, are never sold or shared, and are deleted after ${x.retentionMonths} months. Daily totals that hold no visit code are kept longer. With a Do Not Track or Global Privacy Control signal, it sends nothing.`,
      '<strong>Cloudflare Web Analytics</strong> measures how fast most pages load (not the home pages, in English and French). For each page view it sends Cloudflare the page’s and the previous page’s address (both without anything after <code>?</code> or <code>#</code>), loading times, your browser’s and operating system’s versions, and a random code used for that page view only. Cloudflare adds it as pages pass through its network, so it does not take those two browser signals into account. Cloudflare states that it does not use it to follow people across websites.',
    ],
    after: 'We use these records to learn which pages help people and what to improve. To switch off Vercel Web Analytics and our visit log, open <code>maplesavings.ca/?analytics=off</code> once (<code>?analytics=on</code> switches them back on). Your browser keeps that choice in its local storage, on your device. Vercel, Cloudflare and Google (which holds our email) are US-based companies, so this information may be processed or stored outside Quebec and Canada.',
  },
  fonts: {
    h: 'Fonts',
    p: 'Our fonts come from our own domain. No font requests go to Google or other third parties.',
  },
  wealthsimple: {
    h: 'Wealthsimple links',
    p: (x: X) => `When you follow a referral link, Wealthsimple’s privacy policy applies. The link carries only our referral code. If you sign up with our link or code, Wealthsimple shows your first name to the person who runs MapleSavings, in their referral history, as it does for every referrer. We use it only to know that a referral happened. We don’t contact you or copy it anywhere, and we never match a name with a visit. We only compare totals, such as sign-ups credited against referral links followed. See the <a href="${x.L('/disclosure/')}">referral disclosure</a>.`,
  },
  language: {
    h: 'Language',
    p: 'The language of a page is its address: English at <code>maplesavings.ca/</code>, French at <code>maplesavings.ca/fr/</code>. The site doesn’t pick a language from your browser’s settings, and nothing stores your choice.',
  },
  email: {
    h: 'Email',
    p: (x: X) => `If you email ${mail(x)}, Cloudflare’s email forwarding passes the message to our inbox at Gmail (Google). We keep it only to reply, never add you to a list and never share your address.`,
  },
  responsible: {
    h: 'Who is responsible for your information',
    p: (x: X) => `The person in charge of the protection of personal information at MapleSavings is its owner (in Quebec, the <i lang="fr">responsable de la protection des renseignements personnels</i>). Send questions, requests and complaints to ${mail(x)}.`,
  },
  rights: {
    h: 'Your rights',
    p: (x: X) => `You can ask whether we hold personal information about you, get a copy of it, and ask us to correct it or delete it. You can also withdraw your consent, for example by switching off the visit log as described above. In practice, all we might hold is an email you sent us or the first name Wealthsimple shows us if you signed up through our link or code. Write to the address above; we answer in writing within ${x.replyDays} days. If you’re not satisfied, you can complain to the ${out(x.caiUrl, 'Commission d’accès à l’information du Québec')} or the ${out(x.opcUrl, 'Office of the Privacy Commissioner of Canada')}. These rights come from Quebec’s Act respecting the protection of personal information in the private sector and Canada’s Personal Information Protection and Electronic Documents Act (PIPEDA).`,
  },
};

export type Copy = typeof en;
