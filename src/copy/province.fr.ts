// Version française de ./province.en.ts : les pages des provinces et territoires (/fr/<slug>/), avec les
// mêmes chiffres, calculés par src/lib/provinces.ts à partir du moteur de calcul. Le nom d’une province
// prend sa préposition et son article : « au Québec », « en Ontario », « dans les Territoires du Nord-Ouest »
// (PROVINCE_IN) et « du Québec », « de l’Ontario » (PROVINCE_OF). On ne les reconstruit jamais à partir du nom.
// NBSP (\u00a0) : espace insécable avant « : ; ? ! % $ ¢ » et à l’intérieur des guillemets.
import type { Province } from '../lib/tax/engine';
import type { Copy, PageArgs, NoteFn, Bracket } from './province.en';

/** « Au Québec », « en Ontario » : où l’on est. */
export const PROVINCE_IN: Record<Province, string> = {
  AB: 'en Alberta', BC: 'en Colombie-Britannique', MB: 'au Manitoba', NB: 'au Nouveau-Brunswick',
  NL: 'à Terre-Neuve-et-Labrador', NS: 'en Nouvelle-Écosse', NT: 'dans les Territoires du Nord-Ouest',
  NU: 'au Nunavut', ON: 'en Ontario', PE: 'à l’Île-du-Prince-Édouard', QC: 'au Québec',
  SK: 'en Saskatchewan', YT: 'au Yukon',
};

/** « Du Québec », « de l’Ontario » : à qui c’est. */
export const PROVINCE_OF: Record<Province, string> = {
  AB: 'de l’Alberta', BC: 'de la Colombie-Britannique', MB: 'du Manitoba', NB: 'du Nouveau-Brunswick',
  NL: 'de Terre-Neuve-et-Labrador', NS: 'de la Nouvelle-Écosse', NT: 'des Territoires du Nord-Ouest',
  NU: 'du Nunavut', ON: 'de l’Ontario', PE: 'de l’Île-du-Prince-Édouard', QC: 'du Québec',
  SK: 'de la Saskatchewan', YT: 'du Yukon',
};

type X = PageArgs;
const NBSP = '\u00a0';
const MOTS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
const liste = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`);
const top = (b: readonly Bracket[]) => b[b.length - 1];
const dans = (x: X) => PROVINCE_IN[x.code];
const de = (x: X) => PROVINCE_OF[x.code];
const palier = (x: X) => (x.territory ? 'territorial' : 'provincial');
const colonne = (x: X) => `Économie pour ${x.n.money(x.column)} au REER`;

/** Les règles propres à chaque province que le calculateur applique, pour l’année d’imposition de la page. Des faits seulement. */
const notes: Record<Province, NoteFn> = {
  AB: ({ bpa, year, brackets: b }, n) => ({
    intro: `L’Alberta a le montant personnel de base le plus élevé de toutes les provinces (${n.money(bpa)} pour ${year}) et un palier à ${n.rate(b[0][1])} sur les premiers ${n.money(b[1][0])} de revenu, ajouté en 2025.`,
    notes: [`Le palier à ${n.rate(b[0][1])} s’applique au revenu imposable jusqu’à ${n.money(b[1][0])}${NBSP}; le palier suivant est à ${n.rate(b[1][1])}.`, `Les crédits de l’Alberta, y compris le montant personnel de base, sont calculés à ${n.rate(b[0][1])}, le taux le plus bas de l’Alberta.`],
  }),
  BC: ({ year, brackets: b, prev, bc }, n) => ({
    intro: `Le taux le plus bas de la Colombie-Britannique est passé de ${n.pct(prev[0][1])} à ${n.pct(b[0][1])} pour ${year}, et son taux le plus élevé, de ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`,
    notes: [`La réduction d’impôt de la Colombie-Britannique (jusqu’à ${n.money(bc.max)} pour ${year}) réduit l’impôt des personnes à revenu modeste. Elle diminue de ${n.rate(bc.rate)} du revenu net qui dépasse ${n.money(bc.threshold)}${NBSP}: dans cette tranche, chaque dollar versé dans un REER fait donc économiser ${n.cents(bc.rate)} de plus.`, `La Colombie-Britannique compte ${MOTS[b.length]} paliers${NBSP}; parmi les provinces, seule Terre-Neuve-et-Labrador en compte plus.`],
  }),
  MB: ({ bpa, year, brackets: b, mb }, n) => ({
    intro: `Les seuils des paliers du Manitoba restent à ${n.money(b[1][0])} et à ${n.money(b[2][0])} pour ${year}${NBSP}: le Manitoba a cessé de les indexer, tout comme son montant personnel de base, à partir de 2025.`,
    notes: [`Depuis 2025, le montant personnel de base du Manitoba (${n.money(bpa)}) diminue lorsque le revenu net se situe entre ${n.money(mb.phaseOut[0])} et ${n.money(mb.phaseOut[1])}, ce qui fait monter le taux marginal dans cette tranche.`],
  }),
  NB: ({ bpa, year, brackets: b }, n) => ({
    intro: `Le Nouveau-Brunswick impose le revenu selon ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])} pour ${year}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [`Les crédits sont calculés à ${n.rate(b[0][1])}, le taux le plus bas du Nouveau-Brunswick.`],
  }),
  NL: ({ bpa, year, brackets: b }, n) => ({
    intro: `Terre-Neuve-et-Labrador compte ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} jusqu’à ${n.rate(top(b)[1])} sur le revenu au-delà de ${n.money(top(b)[0])}.`,
    notes: [`Le montant personnel de base est de ${n.money(bpa)} pour ${year}.`],
  }),
  NS: ({ year, brackets: b }, n) => ({
    intro: `La Nouvelle-Écosse a commencé à indexer ses paliers et son montant personnel de base en 2025. Pour ${year}, le premier palier se termine à ${n.money(b[1][0])} et le taux le plus élevé, de ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`,
    notes: [`Le deuxième palier de la Nouvelle-Écosse, à ${n.rate(b[1][1])}, commence à un revenu plus bas que dans la plupart des provinces${NBSP}: les revenus moyens y atteignent donc plus tôt un taux marginal élevé.`],
  }),
  NT: ({ bpa, year, brackets: b }, n) => ({
    intro: `Les Territoires du Nord-Ouest comptent ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])} pour ${year}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [`Les crédits sont calculés à ${n.rate(b[0][1])}, le taux le plus bas des Territoires du Nord-Ouest.`],
  }),
  NU: ({ bpa, year, brackets: b }, n) => ({
    intro: `Le Nunavut a les taux territoriaux les plus bas au Canada pour ${year}${NBSP}: de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: ['Comme les taux du Nunavut sont bas, la plus grande partie de l’économie d’impôt d’un REER ou d’un CELIAPP au Nunavut vient de l’impôt fédéral.'],
  }),
  ON: ({ year, brackets: b, on }, n) => ({
    intro: `Sur papier, les taux de l’Ontario semblent bas, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])}, mais la surtaxe de l’Ontario, la contribution-santé de l’Ontario et le crédit d’impôt pour les personnes et les familles à faible revenu (CIPFR) changent ce que vous coûte chaque dollar de plus.`,
    notes: [
      `Pour ${year}, la surtaxe ajoute ${n.rate(on.surtaxRates[0])} de l’impôt de base de l’Ontario au-delà de ${n.money(on.surtax[0])}, et ${n.rate(on.surtaxRates[1])} au-delà de ${n.money(on.surtax[1])}${NBSP}: le taux le plus élevé, de ${n.rate(top(b)[1])}, passe ainsi à ${n.pct(on.topWithSurtax)}.`,
      `La contribution-santé de l’Ontario augmente par étapes jusqu’à ${n.money(on.healthPremiumMax)}, selon le revenu imposable. Une déduction qui vous fait redescendre d’une étape vous fait aussi économiser une partie de la contribution.`,
      `Le CIPFR (jusqu’à ${n.money(on.lift.max)}) diminue de ${n.rate(on.lift.reduction)} du revenu net au-delà de ${n.money(on.lift.threshold)}${NBSP}: entre environ ${n.money(on.lift.threshold)} et ${n.money(on.lift.end)}, chaque dollar versé dans un REER fait donc économiser ${n.cents(on.lift.reduction)} de plus.`,
    ],
  }),
  PE: ({ bpa, year, brackets: b }, n) => ({
    intro: `L’Île-du-Prince-Édouard impose le revenu selon ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])} pour ${year}, avec un montant personnel de base de ${n.money(bpa)}.`,
    // L’avant-dernier palier, puis le dernier
    notes: [`À l’Î.-P.-É., le palier à ${n.rate(b[b.length - 2][1])} commence à ${n.money(b[b.length - 2][0])}, et le palier le plus élevé, à ${n.rate(top(b)[1])}, au-delà de ${n.money(top(b)[0])}.`],
  }),
  QC: ({ year, brackets: b, qc }, n) => ({
    intro: `Les résidents du Québec produisent une déclaration de revenus provinciale distincte auprès de Revenu Québec. Pour ${year}, les taux du Québec vont de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])}, et l’abattement du Québec remboursable réduit l’impôt fédéral de ${n.rate(qc.abatement)}.`,
    notes: [
      `Les salariés du Québec cotisent au RRQ (${n.pct(qc.qpp)} pour ${year}) plutôt qu’au RPC, paient des cotisations d’assurance-emploi à un taux plus bas (${n.pct(qc.ei)}) et cotisent au RQAP (${n.pct(qc.qpip, 3)}).`,
      `La déduction pour travailleur (${n.rate(qc.workerRate)} du revenu d’emploi, jusqu’à ${n.money(qc.workerMax)} pour ${year}) réduit seulement votre revenu imposable du Québec.`,
      'Les déductions pour un REER et pour un CELIAPP réduisent à la fois votre revenu imposable fédéral et votre revenu imposable du Québec.',
    ],
  }),
  SK: ({ bpa, year, brackets: b }, n) => ({
    intro: `La Saskatchewan compte ${MOTS[b.length]} paliers pour ${year}${NBSP}: ${liste(b.map(([, r]) => n.rate(r)))}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [`Le taux le plus élevé de la Saskatchewan, de ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`],
  }),
  YT: ({ bpa, year, brackets: b }, n) => ({
    intro: `Les paliers du Yukon suivent les seuils fédéraux, et son montant personnel de base (${n.money(bpa)} pour ${year}) diminue pour les revenus élevés, exactement comme le montant fédéral.`,
    // L’avant-dernier palier, puis le dernier
    notes: [`Le Yukon accorde aussi un crédit pour le montant canadien pour emploi, calculé à ${n.rate(b[0][1])}.`, `Au Yukon, le revenu entre ${n.money(b[b.length - 2][0])} et ${n.money(top(b)[0])} est imposé à ${n.rate(b[b.length - 2][1])}, et le revenu au-delà de ${n.money(top(b)[0])}, à ${n.rate(top(b)[1])}.`],
  }),
};

export const fr: Copy = {
  // Moins de 60 caractères avec « | MapleSavings » quand c’est possible : les noms longs prennent une forme plus courte.
  title: (x) => {
    const full = `Calculateur d’impôt ${dans(x)} ${x.year}`;
    if (full.length <= 45) return full;
    const mid = `Calcul d’impôt ${dans(x)} ${x.year}`;
    return mid.length <= 46 ? mid : `Calcul d’impôt ${x.year}, ${x.name}`;
  },
  description: (x) => {
    const base = `Calculez votre impôt ${x.year} ${dans(x)}${NBSP}: taux marginal (${x.n.pct(x.at.marginal, 1)} à ${x.n.short(x.at.income)}) et économie d’impôt estimée d’un REER ou d’un CELIAPP.`;
    const checked = x.quebec ? ` Sources${NBSP}: Revenu Québec et ARC.` : ` Source${NBSP}: ARC.`;
    return (base + checked).length <= 160 ? base + checked : base;
  },
  h1: (x) => `Calculateur d’impôt ${dans(x)}`,
  lede: (x) => `Votre impôt sur le revenu de ${x.year} ${dans(x)}, et l’impôt sur le prochain dollar que vous gagnerez.`,
  range: (from, to) => `${from} à ${to}`,
  over: (from) => `Plus de ${from}`,
  rates: {
    h: (x) => `Taux d’imposition ${de(x)} pour ${x.year}`,
    source: (x) => `Montant personnel de base${NBSP}: ${x.n.money(x.bpa)}. ${x.quebec ? 'Sources' : 'Source'}${NBSP}: ARC${x.quebec ? ' et Revenu Québec' : ''}, ${x.year}.`,
    income: 'Revenu imposable',
    rate: 'Taux',
  },
  byIncome: {
    h: 'Impôt et taux marginal selon le revenu',
    intro: (x) => `Revenu d’emploi, ${x.year}, impôt fédéral et ${palier(x)} combinés, après les crédits pour les cotisations au RPC ou au RRQ et à l’assurance-emploi.`,
    income: 'Revenu',
    tax: 'Impôt sur le revenu',
    marginal: 'Taux marginal',
    saves: colonne,
    fhsa: (x) => [
      `Une cotisation à un CELIAPP est aussi une déduction${NBSP}: ${x.n.money(x.column)} versés dans un CELIAPP et déduits pour ${x.year} font économiser le montant indiqué dans la colonne «${NBSP}${colonne(x)}${NBSP}». Le CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) s’adresse aux personnes qui achètent leur première habitation${NBSP}: jusqu’à ${x.n.money(x.fhsa.annual)} par année et ${x.n.money(x.fhsa.lifetime)} au total, et un retrait admissible pour acheter votre première habitation n’est pas imposé. `,
      { href: x.L('/fhsa-calculator/'), text: 'Voyez vos droits de participation au CELIAPP et votre économie' },
      '.',
    ],
  },
  specific: {
    h: (x) => `Les particularités ${de(x)}`,
    more: (x) => [
      `Vous voulez le portrait complet, avec le RPC ou le RRQ et l’assurance-emploi${NBSP}? Essayez le `,
      { href: x.L('/take-home-pay/'), text: 'calculateur de salaire net' },
      ' ou l’',
      { href: x.L('/tax-refund/'), text: 'estimateur de remboursement d’impôt' },
      `. Vous avez vendu des placements détenus hors d’un CELI, d’un REER ou d’un CELIAPP${NBSP}? Le `,
      { href: x.L('/capital-gains/'), text: 'calculateur de gain en capital' },
      ` estime l’impôt sur le gain ${dans(x)}.`,
    ],
  },
  notes,
  faq: (x, rows) => {
    const n = x.n;
    return [
      { q: `Quels sont les paliers d’imposition ${de(x)} pour ${x.year}${NBSP}?`, a: `<p>${rows.map((r, i) => `${i ? r.range.charAt(0).toLowerCase() + r.range.slice(1) : r.range}${NBSP}: ${r.rate}`).join(`${NBSP}; `)}. Ces taux s’ajoutent aux taux fédéraux, qui vont de ${n.rate(x.fed.low)} à ${n.rate(x.fed.top)}.</p>` },
      { q: `Quel est le taux marginal d’imposition à ${n.money(x.at.income)} ${dans(x)}${NBSP}?`, a: `<p>Avec un revenu d’emploi de ${n.money(x.at.income)} en ${x.year}, le taux marginal combiné (fédéral et ${palier(x)}) est de <strong>${n.pct(x.at.marginal)}</strong>. Au total, votre impôt sur le revenu est d’environ ${n.money(x.at.tax)}, soit un taux moyen de ${n.pct(x.at.avg, 1)}.</p>` },
      { q: `Combien une cotisation de ${n.money(x.save.amount)} à un REER fait-elle économiser ${dans(x)}${NBSP}?`, a: `<p>Avec un revenu d’emploi de ${n.money(x.at.income)}, elle réduit votre impôt de ${x.year} d’environ <strong>${n.money(x.save.saved)}</strong>. Utilisez le calculateur ci-dessus avec votre propre revenu${NBSP}: l’économie dépend du palier dans lequel tombent les dollars déduits.</p>` },
      { q: `Quel est le taux marginal d’imposition le plus élevé ${dans(x)}${NBSP}?`, a: `<p>Le taux combiné le plus élevé pour ${x.year} est de <strong>${n.pct(x.top)}</strong> sur le revenu ordinaire, comme le salaire et les intérêts.</p>` },
      { q: `Puis-je ouvrir un CELIAPP ${dans(x)}${NBSP}?`, a: `<p>Oui. Le CELIAPP est un compte fédéral offert dans toutes les provinces et tous les territoires. Si vous êtes résident du Canada, que vous avez au moins ${x.fhsa.minAge}${NBSP}ans${x.fhsa.minAge === 19 ? ` (l’âge de la majorité ${dans(x)})` : ''} à l’ouverture du compte et ${x.fhsa.maxAge}${NBSP}ans ou moins au 31${NBSP}décembre de cette année-là, et que vous n’avez pas habité, cette année ou au cours des quatre années civiles précédentes, dans une habitation dont vous ou votre époux ou conjoint de fait actuel étiez propriétaire, vous pouvez cotiser ${n.money(x.fhsa.annual)} par année, jusqu’à ${n.money(x.fhsa.lifetime)} au total, et déduire ces cotisations de votre revenu.</p>` },
    ];
  },
  faqTitle: (x) => `Questions sur l’impôt ${dans(x)}`,
  faqMore: (x) => [
    { href: x.L('/take-home-pay/'), label: 'Salaire net après impôt' },
    { href: x.L('/blog/tax-brackets-canada-2026/'), label: `Paliers d’imposition ${x.year} de chaque province` },
    { href: x.L('/rrsp-calculator/'), label: 'Calculateur de REER' },
    { href: x.L('/fhsa-calculator/'), label: `Vous économisez pour une première propriété${NBSP}? Calculateur de CELIAPP` },
    { href: x.L('/tfsa-calculator/'), label: 'Calculateur de droits CELI' },
    { href: x.L('/blog/marginal-tax-rate-explained/'), label: 'Le taux marginal d’imposition, expliqué' },
  ],
  others: 'Autres provinces et territoires',
};
