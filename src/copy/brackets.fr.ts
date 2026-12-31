// Version française de ./brackets.en.ts : les guides des paliers d’imposition
// (/fr/guides/paliers-imposition-canada-2025/ et -2026/). Mêmes chiffres, écrits par `n`.
// NBSP : espace insécable avant « : ; ? ! % $ ».
import type { Copy } from './brackets.en';
import { RRSP_IS, FHSA_GLOSS } from './accounts.fr';

const NBSP = ' ';
const MOTS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];

export const fr: Copy = {
  intro: (year, f) => `En ${year}, les taux fédéraux vont de ${f.low} sur les premiers ${f.lowTo} de revenu imposable à ${f.top} au-delà de ${f.topFrom}.`,
  how: 'Le revenu imposable est votre revenu après les déductions. Chaque taux s’applique seulement à la partie comprise dans son palier.',
  range: (from, to) => `${from} à ${to}`,
  over: (from) => `Plus de ${from}`,
  fed: {
    h: (year) => `Paliers d’imposition fédéraux ${year}`,
    income: 'Revenu imposable',
    rate: 'Taux fédéral',
    bpa: (x, n) => [
      ['Montant personnel de base', `<strong>${n.money(x.max)}</strong> pour ${x.year}. Il donne droit à un crédit (un montant soustrait de votre impôt) égal à ${n.rate(x.low)} de ce montant${NBSP}: en pratique, les premiers ${n.money(x.max)} de revenu ne sont donc pas imposés au fédéral.`],
      ['Revenus élevés', `Il diminue au-delà d’un revenu net de ${n.money(x.from)}, jusqu’à ${n.money(x.min)} à partir de ${n.money(x.to)}.`],
    ],
  },
  example: {
    h: (income) => `Comment fonctionnent les paliers${NBSP}: ${income} de revenu imposable`,
    aria: (income) => `Impôt fédéral sur ${income}`,
    first: (amount, rate) => `Premiers ${amount} × ${rate}`,
    next: (amount, rate) => `${amount} suivants × ${rate}`,
    total: 'Impôt fédéral avant les crédits',
    after: (threshold, rate) => `Seuls les dollars au-delà de ${threshold} sont imposés à ${rate}. Les crédits réduisent ensuite ce montant, puis votre province ajoute son propre impôt, avec ses propres paliers.`,
  },
  changed: {
    h: (prev, year) => `Ce qui a changé de ${prev} à ${year}`,
    hidden: 'Ce qui a changé',
    lowest: 'Taux fédéral le plus bas',
    starts: (bracket) => `Début du palier ${bracket}`,
    bpa: 'Montant personnel de base',
    note2026: (x, n) => [
      ['Taux le plus bas', `Passé à ${n.rate(x.low)} le ${x.cut}. Pour ${x.prev}, un seul taux combiné de ${n.rate(x.prevLow)} vaut pour toute l’année. L’année ${x.year} est la première année complète à ${n.rate(x.low)}.`],
      ['Seuils', `Les revenus où commence chaque palier ont augmenté de ${n.rate(x.indexed)} en raison de l’inflation.`],
    ],
  },
  prov: {
    h: (year) => `Taux provinciaux et territoriaux pour ${year}`,
    intro: (fedTop, abatement) => [
      ['Combiné maximal', `Le taux sur les derniers dollars des revenus les plus élevés${NBSP}: le taux fédéral le plus élevé (${fedTop}) plus celui de la province.`],
      ['Il tient compte de', `La surtaxe de l’Ontario (un impôt sur l’impôt) et l’abattement du Québec remboursable de ${abatement} (une réduction de l’impôt fédéral pour les résidents du Québec).`],
    ],
    name: 'Province ou territoire',
    low: 'Taux le plus bas',
    top: 'Taux le plus élevé',
    topFrom: (from) => `dès ${from}`,
    combined: 'Combiné maximal',
    sources: (x, n) => [
      `Sources${NBSP}: `,
      { href: x.src.craAll, text: 'taux d’imposition et tranches de revenu de l’ARC' },
      ' pour les taux fédéraux, provinciaux et territoriaux, et ',
      { href: x.src.rq, text: 'taux d’imposition de Revenu Québec' },
      ' pour le Québec.',
      ` Manitoba${NBSP}: `,
      { href: x.src.mbAct, text: 'sa Loi de l’impôt sur le revenu' },
      ` maintient ses seuils à ${n.money(x.mb[0])} et à ${n.money(x.mb[1])} depuis ${x.since}, comme les formules de l’ARC pour le calcul des retenues sur la paie de ${x.payrollYear} (T4127) et le formulaire MB428 (Manitoba) de l’ARC pour ${x.formYear}.`,
      ...(x.cra ? [` La page des taux de ${x.year} de l’ARC indique ${n.money(x.cra[0])} et ${n.money(x.cra[1])}.`] : []),
    ],
  },
  rrsp: {
    h: 'Comment les cotisations au REER et au CELIAPP utilisent les paliers',
    what: `${RRSP_IS} L’argent qu’on y verse, comme dans ${FHSA_GLOSS}, est déduit${NBSP}: soustrait de votre revenu avant le calcul de l’impôt.`,
    p: (x, n) => [
      ['Quels dollars', 'Il est retranché de vos derniers dollars de revenu, là où votre taux est le plus élevé.'],
      [`Exemple, Ontario, ${x.year}`, `Une personne qui gagne ${n.money(x.income)} et verse ${n.money(x.amount)} dans un REER économise environ <strong>${n.money(x.saved)}</strong> d’impôt.`],
      ['Ce qu’il faut', 'Il faut que votre revenu soit assez élevé pour que vous payiez de l’impôt sur le revenu, et que vous ayez les droits nécessaires (le maximum que vous pouvez verser et déduire).'],
    ],
  },
  next: {
    title: `Pas encore de REER ni de CELIAPP${NBSP}?`,
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Voyez ce qu’une cotisation vous ferait économiser',
    body: 'Une cotisation REER (retraite) ou CELIAPP (première habitation) ne réduit votre impôt que lorsque l’argent est dans le compte.',
  },
  toNext: (year, href) => `<strong>Vous préparez votre déclaration de ${year}${NBSP}?</strong> Consultez les <a href="${href}">paliers d’imposition ${year}</a>.`,
  toPrev: (year, href) => `Vous cherchez l’année précédente${NBSP}? Consultez les <a href="${href}">paliers d’imposition ${year}</a>.`,
  toLater: (year, href) => `La paie dès janvier ${year} suit les paliers de ${year}${NBSP}: voyez le <a href="${href}">guide des paliers d’imposition ${year}</a>.`,
  page: {
    // 60 caractères au plus avec « | MapleSavings » ; « tranches d’imposition », l’autre mot cherché, dans la description
    title: (year) => `Taux et paliers d’imposition ${year} au Canada`,
    eyebrow: (year) => `Paliers d’imposition ${year}`,
    description: (year) => `Paliers et tranches d’imposition ${year}${NBSP}: les paliers fédéraux et, par province ou territoire, le taux le plus bas, le plus élevé et le taux combiné maximal.`,
    h1: (year) => `Paliers d’imposition ${year} au Canada${NBSP}: taux fédéraux et provinciaux`,
    faq: (g, n) => [
      { q: `Quels sont les paliers d’imposition fédéraux pour ${g.year}${NBSP}?`, a: `<p>Voyez le tableau ci-dessus${NBSP}: ${MOTS[g.count]} paliers fédéraux, de ${n.rate(g.low)} à ${n.rate(g.top)}. Chaque taux s’applique seulement au revenu compris dans son palier.</p>` },
      { q: `Le montant personnel de base est-il une déduction${NBSP}?`, a: `<p>Non. Une déduction se soustrait de votre revenu. Le montant personnel de base est un crédit d’impôt non remboursable${NBSP}: le montant est multiplié par le taux fédéral le plus bas, puis le résultat est soustrait de votre impôt.</p><p>«${NBSP}Non remboursable${NBSP}» veut dire qu’il peut ramener votre impôt à zéro, mais pas plus bas. Pour ${g.year}, le montant fédéral est de ${n.money(g.bpa)}.</p>` },
      { q: `L’impôt provincial s’ajoute-t-il à l’impôt fédéral${NBSP}?`, a: `<p>Oui. Votre province ou votre territoire a ses propres paliers et crédits, calculés sur le même revenu imposable et ajoutés à votre impôt fédéral.</p><p>Les résidents du Québec produisent une déclaration de revenus provinciale distincte et ont droit à l’abattement du Québec remboursable, qui réduit leur impôt fédéral de ${n.rate(g.abatement)}.</p>` },
      { q: `Si je passe à un palier plus élevé, est-ce qu’il me reste moins d’argent${NBSP}?`, a: `<p>Non. Un taux plus élevé s’applique seulement aux dollars au-dessus du seuil${NBSP}: gagner plus vous laisse donc plus d’argent après l’impôt sur le revenu.</p><p>Les prestations fondées sur le revenu, comme l’Allocation canadienne pour enfants, peuvent diminuer quand le revenu augmente. C’est un effet distinct.</p>` },
    ],
  },
};
