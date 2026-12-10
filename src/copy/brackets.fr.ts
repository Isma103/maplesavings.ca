// Version française de ./brackets.en.ts : les guides des paliers d’imposition
// (/fr/guides/paliers-imposition-canada-2025/ et -2026/). Mêmes chiffres, écrits par `n`.
// NBSP : espace insécable avant « : ; ? ! % $ ».
import type { Copy } from './brackets.en';

const NBSP = ' ';
const MOTS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];

export const fr: Copy = {
  intro: (year, f) => `En ${year}, les taux fédéraux vont de ${f.low} sur les premiers ${f.lowTo} de revenu imposable à ${f.top} au-delà de ${f.topFrom}. Au Canada, le revenu est imposé par paliers${NBSP}: chaque taux s’applique seulement à la tranche de revenu comprise dans son palier, jamais à la totalité de votre revenu. L’impôt fédéral est calculé en premier, puis votre province ou votre territoire ajoute ses propres paliers. Voici les paliers fédéraux de ${year}, ainsi que les taux le plus bas et le plus élevé de chaque province et territoire.`,
  range: (from, to) => `${from} à ${to}`,
  over: (from) => `Plus de ${from}`,
  fed: {
    h: (year) => `Paliers d’imposition fédéraux ${year}`,
    income: 'Revenu imposable',
    rate: 'Taux fédéral',
    bpa: (x, n) => `Le montant personnel de base fédéral pour ${x.year} est de <strong>${n.money(x.max)}</strong>. Il donne droit à un crédit égal à ${n.rate(x.low)} de ce montant${NBSP}: les premiers ${n.money(x.max)} de revenu ne sont donc, en pratique, pas imposés au fédéral. Il diminue jusqu’à ${n.money(x.min)} lorsque le revenu net se situe entre ${n.money(x.from)} et ${n.money(x.to)}.`,
  },
  example: {
    h: (income) => `Comment fonctionnent les paliers${NBSP}: ${income} de revenu imposable`,
    aria: (income) => `Impôt fédéral sur ${income}`,
    first: (amount, rate) => `Premiers ${amount} × ${rate}`,
    next: (amount, rate) => `${amount} suivants × ${rate}`,
    total: 'Impôt fédéral avant les crédits',
    after: (threshold, rate) => `Seuls les dollars au-delà de ${threshold} sont imposés à ${rate}. Les crédits, à commencer par le montant personnel de base, réduisent ensuite ce montant, puis l’impôt provincial s’y ajoute.`,
  },
  changed: {
    h: (prev, year) => `Ce qui a changé de ${prev} à ${year}`,
    hidden: 'Ce qui a changé',
    lowest: 'Taux fédéral le plus bas',
    starts: (bracket) => `Début du palier ${bracket}`,
    bpa: 'Montant personnel de base',
    note2026: (x, n) => `Le taux fédéral le plus bas est passé à ${n.rate(x.low)} le ${x.cut}${NBSP}: pour ${x.prev}, un taux de ${n.rate(x.prevLow)}, qui combine l’ancien et le nouveau taux, s’applique donc à toute l’année. L’année ${x.year} est la première année complète à ${n.rate(x.low)}. Les seuils ont augmenté de ${n.rate(x.indexed)} en raison de l’inflation.`,
  },
  prov: {
    h: (year) => `Taux provinciaux et territoriaux pour ${year}`,
    intro: (fedTop, abatement) => `Le taux combiné le plus élevé additionne le taux fédéral le plus élevé (${fedTop}) et celui de la province, en tenant compte de la surtaxe de l’Ontario et de l’abattement du Québec remboursable de ${abatement} sur l’impôt fédéral.`,
    name: 'Province ou territoire',
    low: 'Taux le plus bas',
    top: 'Taux le plus élevé',
    topFrom: 'Seuil du taux le plus élevé',
    combined: 'Taux combiné maximal',
    sources: (x, n) => [
      `Sources${NBSP}: `,
      { href: x.src.craAll, text: 'taux d’imposition et tranches de revenu de l’ARC' },
      ' pour les taux fédéraux, provinciaux et territoriaux, et ',
      { href: x.src.rq, text: 'taux d’imposition de Revenu Québec' },
      ` pour le Québec. Le Manitoba fait exception${NBSP}: `,
      { href: x.src.mbAct, text: 'sa Loi de l’impôt sur le revenu' },
      ` maintient ses seuils à ${n.money(x.mb[0])} et à ${n.money(x.mb[1])} depuis ${x.since}, comme les formules de calcul des retenues sur la paie de l’ARC pour ${x.payrollYear} (T4127) et le formulaire MB428 (Manitoba) de l’ARC pour ${x.formYear}.${x.cra ? ` La page des taux de ${x.year} de l’ARC indique ${n.money(x.cra[0])} et ${n.money(x.cra[1])}.` : ''}`,
    ],
  },
  rrsp: {
    h: 'Comment les cotisations au REER et au CELIAPP utilisent les paliers',
    p: (x, n) => `Une déduction se soustrait du haut de votre revenu, là où votre taux est le plus élevé. En Ontario, une personne qui gagne ${n.money(x.income)} en ${x.year} et qui cotise ${n.money(x.amount)} à un REER économise environ <strong>${n.money(x.saved)}</strong> d’impôt, parce que ces dollars sortent des paliers fédéraux et ontariens les plus élevés qu’elle atteint. <a href="${x.plan}">Faites votre propre calcul</a>.`,
  },
  next: {
    title: `Pas encore de REER ni de CELIAPP${NBSP}?`,
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Voyez ce qu’une cotisation vous ferait économiser',
    body: 'La déduction n’existe qu’une fois l’argent versé dans un REER ou un CELIAPP, et elle ne réduit votre impôt que si votre revenu est assez élevé pour que vous payiez de l’impôt, et si vous avez des droits de cotisation au REER ou des droits de participation au CELIAPP. Le CELIAPP est réservé aux personnes qui achètent leur première habitation.',
  },
  toNext: (year, href) => `<strong>Vous préparez votre déclaration de ${year}${NBSP}?</strong> Consultez les <a href="${href}">paliers d’imposition ${year}</a>.`,
  toPrev: (year, href) => `Vous cherchez l’année précédente${NBSP}? Consultez les <a href="${href}">paliers d’imposition ${year}</a>.`,
  toLater: (year, href) => `L’impôt retenu sur la paie dès janvier ${year} suit les paliers de ${year}${NBSP}; ceux publiés jusqu’ici sont dans le <a href="${href}">guide des paliers d’imposition ${year}</a>.`,
  page: {
    // 60 caractères au plus avec « | MapleSavings » ; « tranches d’imposition », l’autre mot cherché, dans la description
    title: (year) => `Taux et paliers d’imposition ${year} au Canada`,
    eyebrow: (year) => `Paliers d’imposition ${year}`,
    description: (year) => `Paliers et tranches d’imposition ${year}${NBSP}: les paliers fédéraux et, par province ou territoire, le taux le plus bas, le plus élevé et le taux combiné maximal.`,
    h1: (year) => `Paliers d’imposition ${year} au Canada${NBSP}: taux fédéraux et provinciaux`,
    faq: (g, n) => [
      { q: `Quels sont les paliers d’imposition fédéraux pour ${g.year}${NBSP}?`, a: `<p>Voyez le tableau ci-dessus${NBSP}: ${MOTS[g.count]} paliers fédéraux, de ${n.rate(g.low)} à ${n.rate(g.top)}. Chaque taux s’applique seulement au revenu compris dans son palier.</p>` },
      { q: `Le montant personnel de base est-il une déduction${NBSP}?`, a: `<p>Non. C’est un crédit d’impôt non remboursable${NBSP}: le montant est multiplié par le taux fédéral le plus bas, puis soustrait de votre impôt. Pour ${g.year}, le montant fédéral est de ${n.money(g.bpa)}.</p>` },
      { q: `L’impôt provincial s’ajoute-t-il à l’impôt fédéral${NBSP}?`, a: `<p>Oui. Votre province ou votre territoire a ses propres paliers et crédits, calculés sur le même revenu imposable et ajoutés à votre impôt fédéral. Les résidents du Québec produisent une déclaration de revenus provinciale distincte et ont droit à l’abattement du Québec remboursable, qui réduit leur impôt fédéral de ${n.rate(g.abatement)}.</p>` },
      { q: `Si je passe à un palier plus élevé, est-ce qu’il me reste moins d’argent${NBSP}?`, a: `<p>Non. Un taux plus élevé s’applique seulement aux dollars au-dessus du seuil${NBSP}: gagner plus vous laisse donc plus d’argent après l’impôt sur le revenu. (Les prestations fondées sur le revenu, comme l’Allocation canadienne pour enfants, peuvent diminuer quand le revenu augmente${NBSP}; c’est un effet distinct.)</p>` },
    ],
  },
};
