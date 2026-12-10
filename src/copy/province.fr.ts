// Version française de ./province.en.ts : les pages des provinces et territoires (/fr/<slug>/), avec les
// mêmes chiffres, calculés par src/lib/provinces.ts à partir du moteur de calcul. Le nom d’une province
// prend sa préposition et son article : « au Québec », « en Ontario », « dans les Territoires du Nord-Ouest »
// (PROVINCE_IN) et « du Québec », « de l’Ontario » (PROVINCE_OF). On ne les reconstruit jamais à partir du nom.
// NBSP (\u00a0) : espace insécable avant « : ; ? ! % $ ¢ » et à l’intérieur des guillemets.
import type { Province } from '../lib/tax/engine';
import type { Copy, PageArgs, NoteFn, Bracket, Rank, ExampleLine, SlicesWords } from './province.en';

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
/** Le nom avec son article, tiré de PROVINCE_OF : « l’Alberta », « le Yukon », « les Territoires du Nord-Ouest », « Terre-Neuve-et-Labrador ». */
const article = (code: Province) => PROVINCE_OF[code].replace(/^du /, 'le ').replace(/^des /, 'les ').replace(/^de (la |l’)/, '$1').replace(/^de /, '');
/** « le plus bas », « le 6e plus bas », « le 2e plus élevé (à égalité avec l’Alberta) » : compté depuis l’extrémité la plus proche. */
const rang = (r: Rank) => {
  const bas = r.low <= r.high;
  const k = bas ? r.low : r.high;
  const egal = r.ties.length ? ` (à égalité avec ${liste(r.ties.map(article))})` : '';
  return `le ${k === 1 ? '' : `${k}e `}plus ${bas ? 'bas' : 'élevé'}${egal}`;
};
/** Le nom d’une réduction pour faible revenu dans l’exemple détaillé. */
const REDUCTION: Partial<Record<Province, string>> = {
  ON: 'Réduction d’impôt de l’Ontario et CIPFR',
  BC: 'Réduction d’impôt de la Colombie-Britannique',
  PE: 'Réduction d’impôt de l’Île-du-Prince-Édouard pour les personnes à faible revenu',
};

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
    intro: `Les seuils des paliers du Manitoba (${n.money(b[1][0])} et ${n.money(b[2][0])}) et son montant personnel de base (${n.money(bpa)}) sont les mêmes pour ${year} que pour ${mb.since}${NBSP}: le Manitoba ne les indexe plus à l’inflation.`,
    notes: [
      `Depuis 2025, le montant personnel de base du Manitoba (${n.money(bpa)}) diminue lorsque le revenu net se situe entre ${n.money(mb.phaseOut[0])} et ${n.money(mb.phaseOut[1])}, ce qui fait monter le taux marginal dans cette tranche.`,
      `La page des taux de ${year} de l’ARC indique ${n.money(mb.craPage[0])} et ${n.money(mb.craPage[1])} comme seuils du Manitoba. La Loi de l’impôt sur le revenu du Manitoba, les formules de calcul des retenues sur la paie de l’ARC pour ${year} (T4127) et le formulaire MB428 de l’ARC pour ${mb.formYear} utilisent ${n.money(b[1][0])} et ${n.money(b[2][0])}, comme nous.`,
    ],
  }),
  NB: ({ bpa, year, brackets: b }, n) => ({
    intro: `Le Nouveau-Brunswick impose le revenu selon ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])} pour ${year}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [
      `Les crédits sont calculés à ${n.rate(b[0][1])}, le taux le plus bas du Nouveau-Brunswick.`,
      'Pour les revenus plus bas, la réduction d’impôt du Nouveau-Brunswick pour les personnes à faible revenu peut réduire davantage l’impôt provincial, parfois jusqu’à zéro. Les chiffres de cette page et le calculateur n’en tiennent pas compte.',
    ],
  }),
  NL: ({ bpa, year, brackets: b }, n) => ({
    intro: `Terre-Neuve-et-Labrador compte ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} jusqu’à ${n.rate(top(b)[1])} sur le revenu au-delà de ${n.money(top(b)[0])}.`,
    notes: [
      `Le montant personnel de base est de ${n.money(bpa)} pour ${year}.`,
      'Pour les revenus plus bas, la réduction d’impôt de Terre-Neuve-et-Labrador pour les personnes à faible revenu peut réduire davantage l’impôt provincial, parfois jusqu’à zéro. Les chiffres de cette page et le calculateur n’en tiennent pas compte.',
    ],
  }),
  NS: ({ year, brackets: b }, n) => ({
    intro: `La Nouvelle-Écosse a commencé à indexer ses paliers et son montant personnel de base en 2025. Pour ${year}, le premier palier se termine à ${n.money(b[1][0])} et le taux le plus élevé, de ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`,
    notes: [`Le deuxième palier de la Nouvelle-Écosse, à ${n.rate(b[1][1])}, commence à un revenu plus bas que dans la plupart des provinces${NBSP}: les revenus moyens y atteignent donc plus tôt un taux marginal élevé.`,
      'Pour les revenus plus bas, la réduction d’impôt de la Nouvelle-Écosse pour les personnes à faible revenu peut réduire davantage l’impôt provincial, parfois jusqu’à zéro. Les chiffres de cette page et le calculateur n’en tiennent pas compte.',
    ],
  }),
  NT: ({ bpa, year, prevYear, brackets: b, prev, index }, n) => ({
    intro: `Les Territoires du Nord-Ouest comptent ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])} pour ${year}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [
      `Les crédits sont calculés à ${n.rate(b[0][1])}, le taux le plus bas des Territoires du Nord-Ouest.`,
      `Pour ${year}, le territoire a relevé de ${n.rate(index)} les seuils de ses paliers et son montant personnel de base${NBSP}: le premier palier se termine maintenant à ${n.money(b[1][0])} (${n.money(prev[1][0])} pour ${prevYear}), et le taux le plus élevé, de ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`,
      nordique('des Territoires du Nord-Ouest'),
    ],
  }),
  NU: ({ bpa, year, prevYear, brackets: b, prev, index }, n) => ({
    intro: `Le Nunavut a les taux territoriaux les plus bas au Canada pour ${year}${NBSP}: de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [
      'Comme les taux du Nunavut sont bas, la plus grande partie de l’économie d’impôt d’un REER ou d’un CELIAPP au Nunavut vient de l’impôt fédéral.',
      `Pour ${year}, le Nunavut a relevé de ${n.rate(index)} les seuils de ses paliers et son montant personnel de base${NBSP}: le palier à ${n.rate(b[1][1])} commence maintenant à ${n.money(b[1][0])} (${n.money(prev[1][0])} pour ${prevYear}), celui à ${n.rate(b[2][1])} à ${n.money(b[2][0])}, et le palier le plus élevé, à ${n.rate(top(b)[1])}, au-delà de ${n.money(top(b)[0])}.`,
      nordique('du Nunavut'),
    ],
  }),
  ON: ({ year, brackets: b, on }, n) => ({
    intro: `À première vue, les taux de l’Ontario semblent bas, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])}, mais la surtaxe de l’Ontario, la contribution-santé de l’Ontario et le crédit d’impôt pour les personnes et les familles à faible revenu (CIPFR) changent ce que vous coûte chaque dollar de plus.`,
    notes: [
      `Pour ${year}, la surtaxe ajoute ${n.rate(on.surtaxRates[0])} de l’impôt de base de l’Ontario au-delà de ${n.money(on.surtax[0])}, et ${n.rate(on.surtaxRates[1])} au-delà de ${n.money(on.surtax[1])}${NBSP}: le taux le plus élevé, de ${n.rate(top(b)[1])}, passe ainsi à ${n.pct(on.topWithSurtax)}.`,
      `La contribution-santé de l’Ontario augmente par étapes jusqu’à ${n.money(on.healthPremiumMax)}, selon le revenu imposable. Une déduction qui vous fait redescendre d’une étape vous fait aussi économiser une partie de la contribution.`,
      `Le CIPFR (jusqu’à ${n.money(on.lift.max)}) diminue de ${n.rate(on.lift.reduction)} du revenu net au-delà de ${n.money(on.lift.threshold)}${NBSP}: entre environ ${n.money(on.lift.threshold)} et ${n.money(on.lift.end)}, chaque dollar versé dans un REER fait donc économiser ${n.cents(on.lift.reduction)} de plus.`,
    ],
  }),
  PE: ({ bpa, year, brackets: b, pe }, n) => ({
    intro: `L’Île-du-Prince-Édouard impose le revenu selon ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])} pour ${year}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [
      // L’avant-dernier palier, puis le dernier
      `À l’Î.-P.-É., le palier à ${n.rate(b[b.length - 2][1])} commence à ${n.money(b[b.length - 2][0])}, et le palier le plus élevé, à ${n.rate(top(b)[1])}, au-delà de ${n.money(top(b)[0])}.`,
      `Le calculateur tient compte de la réduction d’impôt de l’Île-du-Prince-Édouard pour les personnes à faible revenu${NBSP}: jusqu’à ${n.money(pe.base)} pour une personne seule, moins ${n.rate(pe.rate)} du revenu net au-delà de ${n.money(pe.threshold)}. Elle disparaît donc à ${n.money(pe.end)}. Dans cette tranche, chaque dollar versé dans un REER fait économiser ${n.cents(pe.rate)} de plus.`,
    ],
  }),
  QC: ({ year, brackets: b, qc }, n) => ({
    intro: `Les résidents du Québec produisent deux déclarations de revenus${NBSP}: la déclaration fédérale (T1) auprès de l’ARC et la déclaration du Québec (TP-1) auprès de Revenu Québec. Pour ${year}, les taux du Québec vont de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])}, et l’abattement du Québec remboursable réduit l’impôt fédéral de ${n.rate(qc.abatement)}.`,
    notes: [
      `Les salariés du Québec cotisent au RRQ (${n.pct(qc.qpp)} pour ${year}) plutôt qu’au RPC, paient des cotisations d’assurance-emploi à un taux plus bas (${n.pct(qc.ei)}) et cotisent au RQAP (${n.pct(qc.qpip, 3)}).`,
      `La déduction pour travailleur (${n.rate(qc.workerRate)} de vos revenus d’emploi et de vos revenus nets de travail autonome, jusqu’à ${n.money(qc.workerMax)} pour ${year}) réduit seulement votre revenu imposable du Québec.`,
      'Les déductions pour un REER et pour un CELIAPP réduisent à la fois votre revenu imposable fédéral et votre revenu imposable du Québec.',
    ],
  }),
  SK: ({ bpa, prevBpa, year, brackets: b, index, sk }, n) => ({
    intro: `La Saskatchewan compte ${MOTS[b.length]} paliers pour ${year}${NBSP}: ${liste(b.map(([, r]) => n.rate(r)))}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [
      `En Saskatchewan, le palier à ${n.rate(b[1][1])} commence à ${n.money(b[1][0])}, et le taux le plus élevé, de ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`,
      `Pour ${year}, la Saskatchewan a relevé de ${n.rate(index)} les seuils de ses paliers, et davantage son montant personnel de base, passé de ${n.money(prevBpa)} à ${n.money(bpa)}${NBSP}: sa loi sur l’abordabilité (Saskatchewan Affordability Act) y ajoute ${n.money(sk.step)} par année, en plus de l’indexation, pour chacune des années ${sk.from} à ${sk.to}. Ce montant donne un crédit calculé à ${n.rate(b[0][1])}, le taux le plus bas de la Saskatchewan.`,
    ],
  }),
  YT: ({ bpa, year, brackets: b }, n) => ({
    intro: `Les quatre premiers paliers du Yukon suivent les seuils fédéraux, et son montant personnel de base (${n.money(bpa)} pour ${year}) diminue pour les revenus élevés, exactement comme le montant fédéral.`,
    // L’avant-dernier palier, puis le dernier
    notes: [`Le Yukon accorde aussi un crédit pour le montant canadien pour emploi, calculé à ${n.rate(b[0][1])}.`, `Au Yukon, le revenu entre ${n.money(b[b.length - 2][0])} et ${n.money(top(b)[0])} est imposé à ${n.rate(b[b.length - 2][1])}, et le revenu au-delà de ${n.money(top(b)[0])}, à ${n.rate(top(b)[1])}.`, nordique('du Yukon')],
  }),
};

/** Les déductions pour les habitants de régions éloignées, que le moteur ne compte pas : tous les lieux des trois
 *  territoires sont dans la zone nordique visée par règlement (ARC, « Ligne 25500 – Déductions pour les habitants de
 *  régions éloignées », lue le 2026-12-09). `de` : « du Yukon », « des Territoires du Nord-Ouest ». */
function nordique(de: string) {
  return `L’ensemble ${de} se trouve dans une zone nordique visée par règlement${NBSP}: si vous y avez habité au moins six mois de suite, vous pouvez demander les déductions pour les habitants de régions éloignées (ligne 25500 de votre déclaration), qui réduisent votre revenu imposable. Cette page et le calculateur n’en tiennent pas compte${NBSP}: votre impôt peut donc être plus bas que celui indiqué.`;
}

/** « 912 $ à 29,65 % (270 $), 4 632 $ à 23,15 % (1 072 $) et 4 456 $ à 19,05 % (849 $) ». */
const tranches = (s: SlicesWords) => liste(s.parts.map((p) => `${p.amount} à ${p.rate} (${p.saved})`));
/** Les autres lignes de l’impôt qui bougent avec une déduction, chacune dans sa courte phrase. */
const autres = (x: X, s: SlicesWords) => s.extras.map((e) => (e.key === 'healthPremium'
  ? ` La contribution-santé de l’Ontario baisse d’une étape, ce qui fait économiser ${e.amount} de plus.`
  : ` ${REDUCTION[x.code] ?? 'La réduction d’impôt pour les personnes à faible revenu'}${NBSP}: ${e.amount} de plus.`)).join('');

export const fr: Copy = {
  // Moins de 60 caractères avec « | MapleSavings » quand c’est possible : les noms longs prennent une forme plus courte.
  title: (x) => {
    // Québec : les mots que l’on cherche, « taux d’imposition … combinés » (PLAN-CRITIQUE, section 4 ; 58 caractères
    // avec « | MapleSavings »). Les titres restent ensuite tels quels jusqu’au 1er février 2027.
    if (x.code === 'QC') return `Impôt Québec ${x.year} : calcul et taux combinés`;
    const full = `Calculateur d’impôt ${dans(x)} ${x.year}`;
    if (full.length <= 45) return full;
    const mid = `Calcul d’impôt ${dans(x)} ${x.year}`;
    return mid.length <= 46 ? mid : `Impôt ${x.year} ${dans(x)}`;
  },
  description: (x) => {
    const base = `Calculez votre impôt ${x.year} ${dans(x)}${NBSP}: taux marginal (${x.n.pct(x.at.marginal, 1)} à ${x.n.short(x.at.income)}) et économie d’impôt estimée d’un REER ou d’un CELIAPP.`;
    const checked = ` Paliers officiels ${x.year}.`;
    return (base + checked).length <= 158 ? base + checked : base;
  },
  h1: (x) => `Calculateur d’impôt ${dans(x)}`,
  lede: (x) => `Votre impôt sur le revenu de ${x.year} ${dans(x)}, et l’impôt sur le prochain dollar que vous gagnerez.`,
  answer: (x, e) => `Par exemple, pour un salaire de ${e.income}, l’impôt sur le revenu de ${e.year} ${dans(x)} est d’environ ${e.tax}, et le prochain dollar gagné est imposé à ${e.marginal}.`,
  // « à » reste avec le montant qui suit : une colonne étroite ne le laisse jamais seul sur sa ligne
  range: (from, to) => `${from} à${NBSP}${to}`,
  over: (from) => `Plus de ${from}`,
  rates: {
    h: (x) => `Taux d’imposition ${de(x)} pour ${x.year}`,
    source: (x) => {
      const mpb = `Montant personnel de base${NBSP}: ${x.n.money(x.bpa)}. `;
      if (x.quebec) return [`${mpb}Source${NBSP}: `, { href: x.src.rq, text: 'Revenu Québec, taux d’imposition' }, `, ${x.year}.`];
      if (x.code === 'MB') return [`${mpb}Sources${NBSP}: `, { href: x.src.mbAct, text: 'Loi de l’impôt sur le revenu du Manitoba' }, ` et formules de calcul des retenues sur la paie de l’ARC pour ${x.year} (T4127).`];
      return [`${mpb}Source${NBSP}: `, { href: x.src.craYear, text: `taux d’imposition et tranches de revenu de ${x.year} de l’ARC` }, '.'];
    },
    income: 'Revenu imposable',
    rate: 'Taux',
  },
  combined: {
    h: (x) => `Taux d’imposition combinés fédéral et Québec ${x.year}`,
    intro: (_x, abatement) => `Les taux des paliers fédéral et québécois qui s’appliquent à chaque dollar additionnel de revenu imposable, additionnés. Les taux fédéraux sont ceux qui restent après l’abattement du Québec remboursable de ${abatement}, qui réduit l’impôt fédéral de base des résidents du Québec (ligne 44000 de la déclaration fédérale).`,
    caption: (x) => `Taux d’imposition marginaux combinés, fédéral et Québec, ${x.year}`,
    income: 'Revenu imposable',
    fed: 'Fédéral',
    prov: 'Québec',
    total: 'Combiné',
    note: (x, w) => [
      `Taux des paliers sur le revenu imposable seulement. Entre ${w.from} et ${w.to}, le montant personnel de base fédéral diminue à mesure que le revenu augmente, ce qui ajoute environ ${w.extra} point de pourcentage au taux (le tableau de l’impôt selon le revenu, sur cette page, en tient compte). Les prestations et crédits qui dépendent du revenu, comme le crédit pour la TPS/TVH, l’Allocation canadienne pour enfants, le crédit d’impôt pour solidarité et la prime au travail, ne sont pas comptés. Le Québec impose le revenu après la déduction pour travailleur (${w.rate} du revenu de travail, jusqu’à ${w.max} en ${x.year}) : pour un salarié, chaque palier québécois commence donc jusqu’à ${w.max} plus haut. Sources : `,
      { href: x.src.craYear, text: `ARC, taux ${x.year}` }, ` ; `, { href: x.src.rq, text: 'Revenu Québec, taux d’imposition' }, '.',
    ],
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
  rrsp: {
    h: (x) => `Ce qu’une cotisation REER fait économiser ${dans(x)}`,
    deadline: (r) => `Pour votre déclaration de revenus de ${r.year}, les cotisations versées au plus tard le ${r.due} comptent.`,
    intro: (x) => `Le tableau montre l’impôt qu’une cotisation REER fait économiser à une personne qui n’a que des revenus d’emploi ${dans(x)}, et ce que la cotisation coûte vraiment une fois cette économie comptée. Ce sont des économies d’impôt estimées, pas des montants de remboursement${NBSP}: votre remboursement dépend aussi de l’impôt déjà retenu sur votre paie. Chaque ligne suppose que vous avez les droits de cotisation REER nécessaires.`,
    caption: (x, year) => `Économie d’impôt estimée d’une cotisation REER ${dans(x)}, année d’imposition ${year}`,
    deposit: 'Cotisation REER',
    saved: 'Impôt économisé',
    cost: 'Coût réel',
    group: (salary) => `Salaire de ${salary}`,
    explain: (x, e) => `Comment se calcule la ligne de ${e.deposit} pour un salaire de ${e.salary}${NBSP}: la cotisation fait passer le revenu imposable de ${e.from} (le salaire moins la déduction pour les cotisations bonifiées au ${x.quebec ? 'RRQ' : 'RPC'}) à ${e.to}${e.shift ? ` (le Québec impose ce revenu après la déduction pour travailleur de ${e.shift}${NBSP}: chaque seuil des paliers québécois se trouve donc ${e.shift} plus haut)` : ''}. Chaque tranche retirée fait économiser le taux combiné, fédéral et ${palier(x)}, auquel elle était imposée, en commençant par le haut${NBSP}: ${tranches(e)}.${autres(x, e)} Total${NBSP}: ${e.total}, chaque montant étant arrondi au dollar pour que le compte soit juste.`,
    more: (x) => [
      `Coût réel${NBSP}: la cotisation moins l’impôt qu’elle fait économiser. `,
      { href: x.L('/rrsp-calculator/'), text: 'Calculez votre propre cotisation avec le calculateur REER' },
      ', ou voyez ',
      { href: x.L('/blog/rrsp-tax-refund/'), text: 'ce qu’une cotisation fait économiser dans chaque province' },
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
  example: {
    h: (x) => `Exemple détaillé${NBSP}: un salaire de ${x.n.money(x.example.salary)}`,
    intro: (x) => {
      const e = x.example;
      const n = x.n;
      const qc = x.quebec ? `, et de ${n.money(e.provTaxable)} pour l’impôt du Québec, après la déduction pour travailleur (${n.money(e.worker)})` : '';
      return `Un salaire de ${n.money(e.salary)} en ${x.year}, sans autre revenu ni déduction. Après la déduction pour les cotisations bonifiées au ${x.quebec ? 'RRQ' : 'RPC'}, le revenu imposable est de ${n.money(e.taxable)}${qc}. Les montants sont en dollars entiers, arrondis pour que les lignes donnent les totaux.`;
    },
    line: (x, key: ExampleLine['key']) => {
      const e = x.example;
      const n = x.n;
      switch (key) {
        case 'fedBasic': return `Impôt fédéral sur ${n.money(e.taxable)}`;
        case 'fedCredits': return 'Crédits fédéraux';
        case 'abatement': return `Abattement du Québec remboursable (${n.rate(e.abatement)} de l’impôt fédéral)`;
        case 'fed': return 'Impôt fédéral';
        case 'provBasic': return `Impôt ${de(x)} sur ${n.money(e.provTaxable)}`;
        case 'provCredits': return `Crédits ${de(x)}`;
        case 'surtax': return 'Surtaxe de l’Ontario';
        case 'reduction': return REDUCTION[x.code] ?? 'Réduction d’impôt pour les personnes à faible revenu';
        case 'healthPremium': return 'Contribution-santé de l’Ontario';
        case 'prov': return `Impôt ${de(x)}`;
        case 'total': return 'Impôt sur le revenu';
      }
    },
    credits: (x) => {
      const n = x.n;
      const fed = n.rate(x.compare.low.fed);
      const prov = n.rate(x.compare.low.prov);
      if (x.quebec) return `Les crédits fédéraux portent sur le montant personnel de base, le montant canadien pour emploi et les cotisations au RRQ, à l’assurance-emploi et au RQAP, à ${fed}. Le crédit du Québec porte sur le montant personnel de base, à ${prov}.`;
      if (x.code === 'YT') return `Les crédits portent sur le montant personnel de base, le montant canadien pour emploi et les cotisations au RPC et à l’assurance-emploi, au taux le plus bas de chaque gouvernement (${fed} pour l’impôt fédéral, ${prov} pour l’impôt du Yukon).`;
      return `Les crédits portent sur le montant personnel de base et les cotisations au RPC et à l’assurance-emploi, au taux le plus bas de chaque gouvernement (${fed} pour l’impôt fédéral, ${prov} pour l’impôt ${de(x)}). Les crédits fédéraux comptent aussi le montant canadien pour emploi.`;
    },
  },
  compare: {
    h: () => 'Comparaison avec les autres provinces et territoires',
    items: (x) => {
      const c = x.compare;
      const n = x.n;
      const parts = x.quebec
        ? `${n.rate(c.low.fed)} au fédéral, moins l’abattement du Québec, et ${n.rate(c.low.prov)} pour le Québec`
        : `${n.rate(c.low.fed)} au fédéral et ${n.rate(c.low.prov)} pour ${article(x.code)}`;
      return [
        `Impôt sur le revenu pour un salaire de ${n.money(c.salary)}${NBSP}: ${n.money(c.tax.value)}, ${rang(c.tax)} des ${c.count} provinces et territoires.`,
        `Taux combiné des premiers paliers${NBSP}: ${n.pct(c.low.value)} (${parts}), ${rang(c.low)}.`,
        `Taux combiné maximal${NBSP}: ${n.pct(c.top.value)}, ${rang(c.top)}.`,
      ];
    },
  },
  faq: (x, rows, s, h) => {
    const n = x.n;
    // Une tranche : « 5 000 $ × 29,65 % = 1 483 $ » ; plusieurs : chaque tranche et son taux
    const comment = s.parts.length === 1
      ? `la cotisation est déduite d’un revenu imposé au taux combiné de ${s.parts[0].rate} (${s.parts[0].amount} × ${s.parts[0].rate} = ${s.parts[0].saved})`
      : `la cotisation est déduite d’un revenu imposé à plus d’un taux combiné${NBSP}: ${tranches(s)}`;
    return [
      { q: `Quels sont les paliers d’imposition ${de(x)} pour ${x.year}${NBSP}?`, a: `<p>${rows.map((r, i) => `${i ? r.range.charAt(0).toLowerCase() + r.range.slice(1) : r.range}${NBSP}: ${r.rate}`).join(`${NBSP}; `)}. Ces taux s’ajoutent aux taux fédéraux, qui vont de ${n.rate(x.fed.low)} à ${n.rate(x.fed.top)}.</p>` },
      { q: `Quel est le taux marginal d’imposition à ${n.money(x.at.income)} ${dans(x)}${NBSP}?`, a: `<p>Avec un revenu d’emploi de ${n.money(x.at.income)} en ${x.year}, le taux marginal combiné (fédéral et ${palier(x)}) est de <strong>${n.pct(x.at.marginal)}</strong>. Au total, votre impôt sur le revenu est d’environ ${n.money(x.at.tax)}, soit un taux moyen de ${n.pct(x.at.avg, 1)}.</p>` },
      { q: `Combien une cotisation de ${n.money(x.save.amount)} à un REER fait-elle économiser ${dans(x)}${NBSP}?`, a: `<p>Avec un revenu d’emploi de ${n.money(x.at.income)}, elle réduit votre impôt de ${x.year} d’environ <strong>${n.money(x.save.saved)}</strong>${NBSP}: ${comment}.${autres(x, s)} Utilisez le calculateur ci-dessus avec votre propre revenu${NBSP}: l’économie dépend du palier dans lequel tombent les dollars déduits.</p>` },
      { q: `Quel est le taux marginal d’imposition le plus élevé ${dans(x)}${NBSP}?`, a: `<p>Le taux combiné le plus élevé pour ${x.year} est de <strong>${n.pct(x.top)}</strong> sur le revenu ordinaire, comme le salaire et les intérêts.</p>` },
      { q: `Puis-je ouvrir un CELIAPP ${dans(x)}${NBSP}?`, a: `<p>Oui. Le CELIAPP est un compte fédéral offert dans toutes les provinces et tous les territoires. Si vous êtes résident du Canada, que vous avez au moins ${x.fhsa.minAge}${NBSP}ans${x.fhsa.minAge === 19 ? ` (l’âge de la majorité ${dans(x)})` : ''} à l’ouverture du compte et ${x.fhsa.maxAge}${NBSP}ans ou moins au 31${NBSP}décembre de cette année-là, et que vous n’avez pas habité, cette année ou au cours des quatre années civiles précédentes, dans une habitation dont vous ou votre époux ou conjoint de fait actuel étiez propriétaire, vous pouvez cotiser ${n.money(x.fhsa.annual)} par année, jusqu’à ${n.money(x.fhsa.lifetime)} au total, et déduire ces cotisations de votre revenu.</p>` },
      { q: `Quel est le salaire net pour ${h.salary} par année ${dans(x)}${NBSP}?`, a: `<p>Environ <strong>${h.net}</strong> par année en ${x.year}, soit ${h.biweekly} aux deux semaines, pour un salarié qui n’a pas d’autre revenu${NBSP}: le salaire de ${h.salary}, moins ${h.tax} d’impôt fédéral et ${palier(x)}, et ${h.payroll} de cotisations ${x.quebec ? 'au RRQ, à l’assurance-emploi et au RQAP' : 'au RPC et à l’assurance-emploi'}. <a href="${x.L('/take-home-pay/')}">Le calculateur de salaire net</a> fait le calcul pour n’importe quel salaire, par mois et par paie.</p>` },
    ];
  },
  faqTitle: (x) => `Questions sur l’impôt ${dans(x)}`,
  faqMore: (x) => [
    { href: x.L('/take-home-pay/'), label: 'Salaire net après impôt' },
    { href: x.L(`/blog/tax-brackets-canada-${x.year}/`), label: `Paliers d’imposition ${x.year} de chaque province` },
    ...(x.ahead ? [{ href: x.ahead, label: `Les paliers de ${x.year + 1} publiés jusqu’ici` }] : []),
    { href: x.L('/rrsp-calculator/'), label: 'Calculateur de REER' },
    { href: x.L('/blog/rrsp-deadline/'), label: 'La date limite du REER, expliquée' },
    { href: x.L('/blog/rrsp-tax-refund/'), label: `Retour d’impôt REER${NBSP}: combien${NBSP}?` },
    { href: x.L('/fhsa-calculator/'), label: `Vous économisez pour une première propriété${NBSP}? Calculateur de CELIAPP` },
    { href: x.L('/tfsa-calculator/'), label: 'Calculateur de droits CELI' },
    { href: x.L('/blog/marginal-tax-rate-explained/'), label: 'Le taux marginal d’imposition, expliqué' },
  ],
  others: 'Autres provinces et territoires',
};
