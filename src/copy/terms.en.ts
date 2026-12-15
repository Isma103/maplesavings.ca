// The terms of use (src/pages/terms.astro, and /fr/conditions/ in French). Until 2026-12-08 the text was a
// JSON page (src/content/pages/terms.json); since then the page is built like /privacy/: the short version in
// a blockquote, then each clause as an h2 and a paragraph directly in the article (design audit F9).
// The French version must keep every clause, in the same order, with the same meaning: no clause added or
// removed, the liability and governing-law clauses word for word in meaning. Entries are HTML (links,
// emphasis); links come from `x`, in the page's language.

export interface TermsArgs {
  /** link(lang, englishPath): the address of a page in the page's language. */
  L: (to: string) => string;
  email: string;
  /** This page's address in the other language (alternate(pathname).href): /fr/conditions/ or /terms/. */
  other: string;
}
type X = TermsArgs;
const mail = (x: X) => `<a href="mailto:${x.email}">${x.email}</a>`;

export const en = {
  title: 'Terms of Use',
  description: 'Terms of use for MapleSavings: free tax estimates for information only, not tax, financial or legal advice.',
  h1: 'Terms of use',
  eyebrow: 'Terms',
  short: 'The short version: MapleSavings provides free tax estimates for information only. It is not tax, financial, or legal advice, and results may differ from your official CRA assessment. Use of this site means you accept these terms.',
  /** Said right after the short version: the terms in the other language (Charter of the French Language). */
  alsoIn: (x: X) => `These terms are also available <a href="${x.other}" hreflang="fr-CA" data-lang-switch>in French</a>.`,
  clauses: (x: X) => [
    {
      h: 'Acceptance of these terms',
      p: `By accessing or using MapleSavings.ca ("MapleSavings", "we", "our"), you agree to these Terms of Use. If you do not agree, please do not use the site. If you have questions about these terms, contact us at ${mail(x)}.`,
    },
    {
      h: 'Not professional advice',
      p: 'The calculators and content on this site are provided for <strong>general information and educational purposes only</strong>. Nothing on this site constitutes tax advice, financial advice, investment advice, accounting advice, or legal advice, and nothing on this site should be relied on as a substitute for advice from a qualified professional who knows your personal circumstances. Before making decisions about contributions to an RRSP (Registered Retirement Savings Plan) or an FHSA (First Home Savings Account), tax filing, or investments, consult a qualified tax professional or financial advisor.',
    },
    {
      h: 'Estimates only: accuracy limitations',
      p: `<strong>Estimates only. Results may differ from your official CRA assessment.</strong> Our calculators use published federal and provincial tax brackets and rates (see our <a href="${x.L('/methodology/')}">Methodology page</a> for sources), but they simplify real tax situations. Among other limitations, the calculators do not account for every credit, deduction, or source of income that may apply to you. While we work to keep tax data accurate and current, we do not guarantee that any result is complete, accurate, or applicable to your situation.`,
    },
    {
      h: 'No CRA affiliation',
      p: 'MapleSavings is an independent website. We are <strong>not affiliated with, endorsed by, or connected to the Canada Revenue Agency (CRA)</strong>, Revenu Québec, or any government body. Results from our calculators are not official assessments and have no legal standing.',
    },
    {
      h: 'Referral links',
      p: `Some links on this site are referral links, meaning we may receive a bonus if you open and fund an account through them. This is explained in full on our <a href="${x.L('/disclosure/')}">Disclosure page</a>. Any account you open with a third party such as Wealthsimple is governed by that party's own terms, not ours. MapleSavings is not affiliated with or endorsed by Wealthsimple, and is not a registered dealer or adviser.`,
    },
    {
      h: 'Limitation of liability',
      p: 'To the maximum extent permitted by applicable law, MapleSavings and its operator will not be liable for any loss or damage (including lost profits, tax penalties, interest charges, or investment losses) arising from your use of, or reliance on, this site or its calculators. You use the site at your own risk and are solely responsible for decisions you make based on its output.',
    },
    {
      h: 'Intellectual property',
      p: "The content, design, and code of MapleSavings.ca are owned by the site operator unless otherwise noted. You may use the calculators for personal, non-commercial purposes. You may not copy with automated tools, republish, or redistribute the site's content or code without permission.",
    },
    {
      h: 'Third-party links',
      p: 'This site links to third-party websites (such as CRA documentation and Wealthsimple). We are not responsible for the content, accuracy, or practices of any third-party site. Apart from the Wealthsimple referral links described above, links are provided for convenience and do not imply endorsement.',
    },
    {
      h: 'Changes to the site and these terms',
      p: 'We may update, change, or discontinue any part of the site at any time without notice. If we make important changes to these terms, we will update the date at the top of this page. Continued use of the site after changes constitutes acceptance of the updated terms.',
    },
    {
      h: 'Governing law',
      p: 'These terms are governed by the laws applicable in Canada. If any provision of these terms is found unenforceable, the remaining provisions continue in effect.',
    },
  ],
};

export type Copy = typeof en;

/** The page's markup: the short version in a blockquote (the same callout as /privacy/), the line that points to the
 *  other language, then each clause as an h2 and a paragraph, direct children of the article's .prose so its spacing
 *  applies (until 2026-12-08 they sat in the JSON page's <section><div><div>, where the h2 touched its paragraph). */
export const termsBody = (t: Copy, x: X): string =>
  [
    `<blockquote>${t.short}</blockquote>`,
    `<p>${t.alsoIn(x)}</p>`,
    ...t.clauses(x).flatMap((c) => [`<h2>${c.h}</h2>`, `<p>${c.p}</p>`]),
  ].join('\n');
