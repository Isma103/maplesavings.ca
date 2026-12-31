// Version française de ./province.en.ts : les pages des provinces et territoires (/fr/<slug>/), avec les
// mêmes chiffres, calculés par src/lib/provinces.ts à partir du moteur de calcul. Le nom d’une province
// prend sa préposition et son article : « au Québec », « en Ontario », « dans les Territoires du Nord-Ouest »
// (PROVINCE_IN) et « du Québec », « de l’Ontario » (PROVINCE_OF). On ne les reconstruit jamais à partir du nom.
// NBSP ( ) : espace insécable avant « : ; ? ! % $ ¢ » et à l’intérieur des guillemets. Dans ce fichier, il
// s’écrit toujours ${NBSP}, jamais comme un caractère invisible.
//
// Écrit pour une personne qui n’a jamais entendu parler de ces choses (révision en langage simple du 2026-12-14) :
// la réponse d’abord, des phrases courtes, et chaque mot difficile dit simplement la première fois que la page
// l’emploie. Le REER et le CELIAPP reçoivent leur phrase de ./accounts.fr.ts là où la page en parle pour la première
// fois, le CELI sa glose courte. Les titres, les descriptions, le grand titre et les questions sont réglés pour la
// recherche et restent tels quels jusqu’au 1er février 2027.
import type { Province } from '../lib/tax/engine';
import { fr as ACCOUNTS } from './accounts.fr';
import type { Copy, PageArgs, NoteFn, Bracket, Rank, ExampleLine, SlicesWords, Rule } from './province.en';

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
const NBSP = ' ';
const MOTS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
const liste = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`);
const top = (b: readonly Bracket[]) => b[b.length - 1];
const dans = (x: X) => PROVINCE_IN[x.code];
const de = (x: X) => PROVINCE_OF[x.code];
const palier = (x: X) => (x.territory ? 'territorial' : 'provincial');
/** Le régime de retraite auquel cotise un salarié de la province : le RRQ au Québec, le RPC ailleurs. */
const regime = (x: X) => (x.quebec ? 'RRQ' : 'RPC');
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

/** Les règles propres à chaque province que le calculateur applique, pour l’année d’imposition de la page. Des faits
 *  seulement, tirés des données du moteur et de ses sources (docs/TAX-SOURCES.md) : la révision en langage simple les
 *  a reformulés sans changer un chiffre ni une condition. */
const notes: Record<Province, NoteFn> = {
  AB: ({ bpa, year, brackets: b }, n) => ({
    intro: `L’Alberta a le montant personnel de base le plus élevé de toutes les provinces (${n.money(bpa)} pour ${year}). Depuis 2025, elle a aussi un palier à ${n.rate(b[0][1])} sur les premiers ${n.money(b[1][0])} de revenu.`,
    notes: [
      `Le taux de ${n.rate(b[0][1])} s’applique au revenu imposable jusqu’à ${n.money(b[1][0])}. Le palier suivant est imposé à ${n.rate(b[1][1])}.`,
      `L’Alberta calcule ses crédits, y compris le montant personnel de base, à${NBSP}${n.rate(b[0][1])}, son taux le plus bas.`,
    ],
  }),
  BC: ({ year, brackets: b, prev, bc }, n) => ({
    intro: `Le taux le plus bas de la Colombie-Britannique est passé de ${n.pct(prev[0][1])} à ${n.pct(b[0][1])} pour ${year}. Son taux le plus élevé, ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`,
    rules: [{
      name: 'Réduction d’impôt de la Colombie-Britannique', amount: `Jusqu’à ${n.money(bc.max)} pour ${year}, moins ${n.rate(bc.rate)} du revenu net au-delà de ${n.money(bc.threshold)}`,
      who: `Revenus modestes. Tant qu’elle diminue, chaque dollar versé dans un REER fait économiser ${n.cents(bc.rate)} de plus.`,
    }],
    notes: [
      `La Colombie-Britannique compte ${MOTS[b.length]} paliers${NBSP}; parmi les provinces, seule Terre-Neuve-et-Labrador en compte davantage.`,
    ],
  }),
  MB: ({ bpa, year, brackets: b, mb }, n) => ({
    intro: `Les seuils des paliers du Manitoba (${n.money(b[1][0])} et ${n.money(b[2][0])}) et son montant personnel de base (${n.money(bpa)}) sont les mêmes pour ${year} que pour ${mb.since}${NBSP}: le Manitoba ne les augmente plus selon l’inflation.`,
    notes: [
      `Depuis 2025, le montant personnel de base du Manitoba (${n.money(bpa)}) diminue à mesure que le revenu net passe de ${n.money(mb.phaseOut[0])} à ${n.money(mb.phaseOut[1])}. Le taux marginal est donc plus élevé dans cette tranche.`,
      `La page des taux de ${year} de l’ARC indique d’autres seuils${NBSP}: ${n.money(mb.craPage[0])} et ${n.money(mb.craPage[1])}. La loi du Manitoba, les formules de paie de l’ARC (T4127, ${year}) et le formulaire MB428 de ${mb.formYear} utilisent ${n.money(b[1][0])} et ${n.money(b[2][0])}, comme nous.`,
    ],
  }),
  NB: ({ bpa, year, brackets: b }, n) => ({
    intro: `Le Nouveau-Brunswick impose le revenu selon ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])} pour ${year}, avec un montant personnel de base de ${n.money(bpa)}.`,
    rules: [faibleRevenu('du Nouveau-Brunswick')],
    notes: [
      `Le Nouveau-Brunswick calcule ses crédits à ${n.rate(b[0][1])}, son taux le plus bas.`,
    ],
  }),
  NL: ({ bpa, year, brackets: b }, n) => ({
    intro: `Terre-Neuve-et-Labrador compte ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} jusqu’à ${n.rate(top(b)[1])} sur le revenu au-delà de ${n.money(top(b)[0])}.`,
    rules: [faibleRevenu('de Terre-Neuve-et-Labrador')],
    notes: [
      `Le montant personnel de base est de ${n.money(bpa)} pour ${year}.`,
    ],
  }),
  NS: ({ year, brackets: b }, n) => ({
    intro: `La Nouvelle-Écosse a commencé en 2025 à augmenter ses paliers et son montant personnel de base selon l’inflation. Pour ${year}, le premier palier se termine à ${n.money(b[1][0])}, et le taux le plus élevé, ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`,
    rules: [faibleRevenu('de la Nouvelle-Écosse')],
    notes: [
      `Le deuxième taux de la Nouvelle-Écosse, ${n.rate(b[1][1])}, commence à un revenu plus bas que dans la plupart des provinces. Les revenus moyens y atteignent donc plus tôt un taux marginal élevé.`,
    ],
  }),
  NT: ({ bpa, year, prevYear, brackets: b, prev, index }, n) => ({
    intro: `Les Territoires du Nord-Ouest comptent ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])} pour${NBSP}${year}, avec un montant personnel de base de${NBSP}${n.money(bpa)}.`,
    notes: [
      `Les crédits sont calculés à ${n.rate(b[0][1])}, le taux le plus bas des Territoires du Nord-Ouest.`,
      `Pour ${year}, le territoire a relevé de ${n.rate(index)} les seuils de ses paliers et son montant personnel de base. Le premier palier se termine maintenant à ${n.money(b[1][0])} (${n.money(prev[1][0])} pour ${prevYear}), et le taux le plus élevé, ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`,
      nordique(),
    ],
  }),
  NU: ({ bpa, year, prevYear, brackets: b, prev, index }, n) => ({
    intro: `Le Nunavut a les taux territoriaux les plus bas au Canada pour ${year}${NBSP}: de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [
      `Les taux du Nunavut sont bas${NBSP}: la plus grande partie de l’impôt qu’une cotisation à un REER ou à un CELIAPP fait économiser au Nunavut est donc de l’impôt fédéral.`,
      `Pour ${year}, le Nunavut a relevé de ${n.rate(index)} les seuils de ses paliers et son montant personnel de base. Le palier à ${n.rate(b[1][1])} commence à ${n.money(b[1][0])} (${n.money(prev[1][0])} pour ${prevYear}), et le plus élevé, à ${n.rate(top(b)[1])}, au-delà de ${n.money(top(b)[0])}.`,
      nordique(),
    ],
  }),
  ON: ({ year, brackets: b, on }, n) => ({
    intro: `Les taux de l’Ontario vont de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])}. Trois autres règles changent l’impôt sur chaque dollar de plus${NBSP}:`,
    rules: [
      { name: 'Surtaxe de l’Ontario (un impôt sur l’impôt)', amount: `${n.rate(on.surtaxRates[0])} de l’impôt de base de l’Ontario au-delà de ${n.money(on.surtax[0])}, plus ${n.rate(on.surtaxRates[1])} de cet impôt au-delà de ${n.money(on.surtax[1])} (${year})`, who: `Revenus élevés. Avec les deux, le taux le plus élevé, ${n.rate(top(b)[1])}, passe à ${n.pct(on.topWithSurtax)}.` },
      { name: 'Contribution-santé de l’Ontario', amount: `Jusqu’à ${n.money(on.healthPremiumMax)}, par étapes selon le revenu imposable`, who: `Revenu imposable de plus de ${n.money(on.healthPremiumFrom)}. Une cotisation qui le fait baisser d’une étape économise une partie de la contribution.` },
      { name: 'CIPFR (crédit d’impôt pour les personnes et les familles à faible revenu)', amount: `Jusqu’à ${n.money(on.lift.max)}, moins ${n.rate(on.lift.reduction)} du revenu net au-delà de ${n.money(on.lift.threshold)}`, who: `Revenu net de moins d’environ ${n.money(on.lift.end)}. À partir de ${n.money(on.lift.threshold)}, chaque dollar versé dans un REER fait économiser ${n.cents(on.lift.reduction)} de plus.` },
    ],
    notes: [
    ],
  }),
  PE: ({ bpa, year, brackets: b, pe }, n) => ({
    intro: `L’Île-du-Prince-Édouard impose le revenu selon ${MOTS[b.length]} paliers, de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])} pour ${year}, avec un montant personnel de base de ${n.money(bpa)}.`,
    rules: [{
      name: 'Réduction d’impôt de l’Île-du-Prince-Édouard pour les personnes à faible revenu', amount: `Jusqu’à ${n.money(pe.base)} pour une personne seule, moins ${n.rate(pe.rate)} du revenu net au-delà de ${n.money(pe.threshold)}`,
      who: `Revenu net de moins de ${n.money(pe.end)}. À partir de ${n.money(pe.threshold)}, chaque dollar versé dans un REER fait économiser ${n.cents(pe.rate)} de plus.`,
    }],
    notes: [
      // L’avant-dernier palier, puis le dernier
      `À l’Î.-P.-É., le palier à ${n.rate(b[b.length - 2][1])} commence à ${n.money(b[b.length - 2][0])}, et le palier le plus élevé, à ${n.rate(top(b)[1])}, au-delà de ${n.money(top(b)[0])}.`,
    ],
  }),
  QC: ({ year, brackets: b, qc }, n) => ({
    intro: `Les résidents du Québec produisent deux déclarations de revenus${NBSP}: la T1 fédérale (Agence du revenu du Canada, ou ARC) et la TP-1 (Revenu Québec). Pour ${year}, les taux du Québec vont de ${n.rate(b[0][1])} à ${n.rate(top(b)[1])}. L’abattement du Québec remboursable réduit leur impôt fédéral de ${n.rate(qc.abatement)}.`,
    notes: [
      `Les salariés du Québec cotisent au RRQ (${n.pct(qc.qpp)} pour ${year}) plutôt qu’au Régime de pensions du Canada (RPC), à l’assurance-emploi à un taux plus bas (${n.pct(qc.ei)}) et au Régime québécois d’assurance parentale (RQAP, ${n.pct(qc.qpip, 3)}).`,
      `La déduction pour travailleur (${n.rate(qc.workerRate)} de vos revenus d’emploi et de vos revenus nets de travail autonome, jusqu’à ${n.money(qc.workerMax)} pour ${year}) compte pour l’impôt du Québec seulement.`,
      'Une déduction pour un REER ou un CELIAPP compte à la fois pour l’impôt fédéral et pour l’impôt du Québec.',
    ],
  }),
  SK: ({ bpa, prevBpa, year, brackets: b, index, sk }, n) => ({
    intro: `La Saskatchewan compte ${MOTS[b.length]} paliers pour ${year}${NBSP}: ${liste(b.map(([, r]) => n.rate(r)))}, avec un montant personnel de base de ${n.money(bpa)}.`,
    notes: [
      `En Saskatchewan, le palier à ${n.rate(b[1][1])} commence à ${n.money(b[1][0])}, et le taux le plus élevé, ${n.rate(top(b)[1])}, s’applique au-delà de ${n.money(top(b)[0])}.`,
      `Pour ${year}, la Saskatchewan a relevé ses paliers de ${n.rate(index)}, et son montant personnel de base de ${n.money(prevBpa)} à ${n.money(bpa)}${NBSP}: sa loi sur l’abordabilité (Saskatchewan Affordability Act) y ajoute ${n.money(sk.step)} par année, en plus de l’inflation, pour chacune des années ${sk.from} à ${sk.to}.`,
      `Le montant personnel de base donne un crédit à ${n.rate(b[0][1])}, le taux le plus bas de la Saskatchewan.`,
    ],
  }),
  YT: ({ bpa, year, brackets: b }, n) => ({
    intro: `Les quatre premiers paliers du Yukon utilisent les seuils fédéraux. Son montant personnel de base (${n.money(bpa)} pour ${year}) diminue pour les revenus élevés, exactement comme le montant fédéral.`,
    notes: [
      `Le Yukon accorde aussi un crédit pour le montant canadien pour emploi, calculé à ${n.rate(b[0][1])}.`,
      // L’avant-dernier palier, puis le dernier
      `Au Yukon, le revenu entre ${n.money(b[b.length - 2][0])} et ${n.money(top(b)[0])} est imposé à ${n.rate(b[b.length - 2][1])}, et le revenu au-delà de ${n.money(top(b)[0])}, à ${n.rate(top(b)[1])}.`,
      nordique(),
    ],
  }),
};

/** Les déductions pour les habitants de régions éloignées, que le moteur ne compte pas : tous les lieux des trois
 *  territoires sont dans la zone nordique visée par règlement (ARC, « Ligne 25500 – Déductions pour les habitants de
 *  régions éloignées », lue le 2026-12-09). `de` : « du Yukon », « des Territoires du Nord-Ouest ». */
function nordique() {
  return `Si vous avez habité ce territoire de façon permanente au moins six mois de suite, vous pouvez demander les déductions pour les habitants de régions éloignées (ligne 25500). Elles ne sont pas comptées ici${NBSP}: votre impôt peut être plus bas que celui indiqué.`;
}

/** Une réduction d’impôt pour faible revenu que le moteur ne compte pas (Nouveau-Brunswick, Terre-Neuve-et-Labrador,
 *  Nouvelle-Écosse ; audit S2-T08) : elle ne fait que réduire l’impôt provincial, donc l’impôt indiqué ne peut être
 *  que trop élevé. `de` : « du Nouveau-Brunswick », « de la Nouvelle-Écosse ». */
function faibleRevenu(de: string): Rule {
  return { name: `Réduction d’impôt ${de} pour les personnes à faible revenu (non comptée ici)`, amount: 'Réduit davantage l’impôt provincial, parfois jusqu’à zéro', who: `Revenus plus bas${NBSP}: votre impôt peut être plus bas que celui indiqué.` };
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
    if (x.code === 'QC') return `Impôt Québec ${x.year}${NBSP}: calcul et taux combinés`;
    const full = `Calculateur d’impôt ${dans(x)} ${x.year}`;
    if (full.length <= 45) return full;
    const mid = `Calcul d’impôt ${dans(x)} ${x.year}`;
    return mid.length <= 46 ? mid : `Impôt${NBSP}${x.year} ${dans(x)}`;
  },
  description: (x) => {
    const base = `Calculez votre impôt ${x.year} ${dans(x)}${NBSP}: taux marginal (${x.n.pct(x.at.marginal, 1)} à ${x.n.short(x.at.income)}) et économie d’impôt estimée d’un REER ou d’un CELIAPP.`;
    const checked = ` Paliers officiels ${x.year}.`;
    return (base + checked).length <= 158 ? base + checked : base;
  },
  h1: (x) => `Calculateur d’impôt ${dans(x)}`,
  // Ce que la page calcule, en une phrase, avec le taux marginal dit simplement dès sa première mention
    lede: (x) => `Voyez votre impôt sur le revenu de ${x.year}, et la part de votre prochain dollar qui va à cet impôt.`,
  // « à » reste avec le montant qui suit : une colonne étroite ne le laisse jamais seul sur sa ligne
  range: (from, to) => `${from} à${NBSP}${to}`,
  over: (from) => `Plus de ${from}`,
  rates: {
    h: (x) => `Taux d’imposition ${de(x)} pour ${x.year}`,
    // Au-dessus du tableau : comment le lire. Le palier et le revenu imposable y sont dits simplement, à leur première mention.
    intro: 'Chaque taux s’applique seulement au revenu imposable (le revenu sur lequel vous payez de l’impôt) compris dans son palier. L’impôt fédéral s’y ajoute.',
    // Sous le tableau. Le montant personnel de base donne un crédit au taux le plus bas : en pratique, cette part du
    // revenu n’est pas imposée par la province ; « généralement », parce que celui du Manitoba et celui du Yukon
    // diminuent pour les revenus élevés (voir leurs notes).
    source: (x) => {
      const mpb = `Montant personnel de base${NBSP}: ${x.n.money(x.bpa)}, généralement sans impôt ${palier(x)}. `;
      if (x.quebec) return [`${mpb}Source${NBSP}: `, { href: x.src.rq, text: 'Revenu Québec' }, `, ${x.year}.`];
      if (x.code === 'MB') return [`${mpb}Sources${NBSP}: `, { href: x.src.mbAct, text: 'Loi de l’impôt sur le revenu du Manitoba' }, `, formules de paie de l’ARC (T4127), ${x.year}.`];
      return [`${mpb}Source${NBSP}: Agence du revenu du Canada (ARC), `, { href: x.src.craYear, text: `taux de ${x.year}` }, '.'];
    },
    income: 'Revenu imposable',
    rate: 'Taux',
  },
  combined: {
    h: (x) => `Taux d’imposition combinés fédéral et Québec ${x.year}`,
    intro: (_x, abatement) => `Les taux fédéraux tiennent compte de l’abattement du Québec remboursable de ${abatement} (ligne 44000).`,
    caption: (x) => `Taux d’imposition marginaux combinés, fédéral et Québec, ${x.year}`,
    income: 'Revenu imposable',
    fed: 'Fédéral',
    prov: 'Québec',
    total: 'Combiné',
    // Sous le tableau : d’où viennent les deux séries de taux
    sources: (x) => [`Sources${NBSP}: `, { href: x.src.craYear, text: `ARC, ${x.year}` }, ' et ', { href: x.src.rq, text: 'Revenu Québec' }, '.'],
    // Ce que les taux des paliers ne comptent pas, dans un volet sous les sources : le titre du tableau et sa
    // première phrase restent vrais sans lui
    left: {
      h: 'Ce que ces taux ne comptent pas',
      items: (x, w) => [
        `Entre ${w.from} et ${w.to}, le montant personnel de base fédéral diminue à mesure que le revenu augmente, ce qui ajoute environ ${w.extra}${NBSP}point de pourcentage. Le tableau de l’impôt selon le revenu en tient compte.`,
        'Les prestations et les crédits qui dépendent de votre revenu, comme l’Allocation canadienne pour l’épicerie et les besoins essentiels (l’ancien crédit pour la TPS/TVH), l’Allocation canadienne pour enfants, le crédit d’impôt pour solidarité et la prime au travail.',
        `La déduction pour travailleur du Québec (${w.rate} du revenu de travail, jusqu’à ${w.max} en ${x.year})${NBSP}: pour un salarié, chaque palier québécois commence jusqu’à ${w.max} plus haut.`,
      ],
    },
  },
  byIncome: {
    h: 'Impôt et taux marginal selon le revenu',
    // Au-dessus du tableau : de quel impôt il s’agit, et la colonne qu’on peut ne pas connaître
    intro: (x) => `Impôt fédéral et ${palier(x)} réunis, pour un revenu de salaire seulement. Taux marginal${NBSP}: l’impôt sur votre prochain dollar.`,
    income: 'Revenu',
    tax: 'Impôt sur le revenu',
    marginal: 'Taux marginal',
    saves: colonne,
    // Sous le tableau : ce qu’est sa dernière colonne. La carte plus haut dit ce qu’est un REER ; le CELIAPP a sa glose ici.
    fhsa: (x) => [
      `Dernière colonne${NBSP}: impôt économisé (estimation) avec ${x.n.money(x.column)} versés dans un REER ou ${ACCOUNTS.gloss.fhsa}. `,
      { href: x.L('/fhsa-calculator/'), text: 'Calculateur de CELIAPP' },
    ],
  },
  rrsp: {
    h: (x) => `Ce qu’une cotisation REER fait économiser ${dans(x)}`,
    // Au-dessus du tableau : ce qu’il montre, et que ses chiffres sont des économies estimées, jamais des remboursements
    intro: 'Impôt économisé (estimation), pas des montants de remboursement, pour un revenu de salaire seulement.',
    // Sous le tableau : les droits que chaque ligne suppose, et ce qu’est la dernière colonne. La phrase de la date limite suit.
    after: 'On suppose assez de droits de cotisation REER (le maximum que vous pouvez verser et déduire).',
    deadline: (r) => `Pour votre déclaration de revenus de ${r.year}, les cotisations versées au plus tard le ${r.due} comptent.`,
    caption: (x, year) => `Économie d’impôt estimée d’une cotisation REER ${dans(x)}, année d’imposition ${year}`,
    deposit: 'Cotisation REER',
    saved: 'Impôt économisé',
    cost: 'Coût réel',
    group: (salary) => `Salaire de ${salary}`,
    // Dans un volet sous le tableau : une ligne calculée comme une somme, tranche par tranche. `h` est le libellé du volet.
    explain: {
      h: (e) => `Comment se calcule l’économie de ${e.deposit} versés, pour un salaire de ${e.salary}`,
      note: (x, e) => `La cotisation fait passer le revenu imposable de ${e.from} (le salaire moins la déduction des cotisations bonifiées au ${x.quebec ? 'RRQ, le Régime de rentes du Québec' : 'RPC, le Régime de pensions du Canada'}) à ${e.to}. Taux fédéral et ${palier(x)} réunis ; lignes arrondies.${e.shift ? ` La déduction pour travailleur relève chaque palier québécois de ${e.shift}.` : ''}`,
      slice: (amount, rate) => `${amount} à ${rate}`,
      extra: (x, key) => (key === 'healthPremium' ? 'Contribution-santé de l’Ontario, une étape plus bas' : REDUCTION[x.code] ?? 'Réduction d’impôt pour les personnes à faible revenu'),
    },
  },
  specific: {
    h: 'Règles et exemple',
    amount: 'Combien',
    who: 'Pour qui',
    // Les autres calculateurs
    more: (x) => [
      `Voir aussi${NBSP}: `,
      { href: x.L('/take-home-pay/'), text: 'calculateur de salaire net' },
      ', ',
      { href: x.L('/tax-refund/'), text: 'estimateur de remboursement d’impôt' },
      ' et ',
      { href: x.L('/capital-gains/'), text: 'calculateur de gain en capital' },
      '.',
    ],
  },
  notes,
  example: {
    h: (x) => `Exemple détaillé${NBSP}: un salaire de ${x.n.money(x.example.salary)}`,
    intro: (x) => {
      const e = x.example;
      const n = x.n;
      const qc = x.quebec ? ` Pour l’impôt du Québec${NBSP}: ${n.money(e.provTaxable)}, après la déduction pour travailleur (${n.money(e.worker)}).` : '';
      return `Pour ${x.year}, sans autre revenu ni déduction. Le revenu imposable est de ${n.money(e.taxable)}${NBSP}: le salaire moins la déduction pour les cotisations bonifiées au ${regime(x)}.${qc} Montants arrondis pour que les lignes donnent les totaux.`;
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
      if (x.quebec) return `Crédits fédéraux${NBSP}: le montant personnel de base, le montant canadien pour emploi et les cotisations au RRQ, à l’assurance-emploi et au RQAP, à ${fed}. Crédit du Québec${NBSP}: le montant personnel de base, à ${prov}.`;
      if (x.code === 'YT') return `Crédits${NBSP}: le montant personnel de base, le montant canadien pour emploi et les cotisations au RPC et à l’assurance-emploi, au taux le plus bas de chaque gouvernement (${fed} au fédéral, ${prov} au Yukon).`;
      return `Crédits${NBSP}: le montant personnel de base, les cotisations au RPC et à l’assurance-emploi et, au fédéral, le montant canadien pour emploi, au taux le plus bas de chaque gouvernement (${fed} pour l’impôt fédéral, ${prov} pour l’impôt ${de(x)}).`;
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
    const reunis = `impôt fédéral et impôt ${palier(x)} réunis`;
    // Une tranche : « 5 000 $ × 29,65 % = 1 483 $ » ; plusieurs : chaque tranche et son taux
    const comment = s.parts.length === 1
      ? `Elle est déduite d’un revenu imposé à ${s.parts[0].rate}, ${reunis} (${s.parts[0].amount} × ${s.parts[0].rate} = ${s.parts[0].saved})`
      : `Elle est déduite d’un revenu imposé à plus d’un taux, ${reunis}${NBSP}: ${tranches(s)}`;
    // L’âge minimal pour ouvrir un CELIAPP : 18 ans, ou 19 ans là où c’est l’âge de la majorité
    const age = `${x.fhsa.minAge}${NBSP}ans${x.fhsa.minAge === 19 ? ` (l’âge de la majorité ${dans(x)})` : ''}`;
    // Chaque réponse commence par la réponse. Les questions sont réglées pour la recherche : elles restent telles quelles.
    return [
      { q: `Quels sont les paliers d’imposition ${de(x)} pour ${x.year}${NBSP}?`, a: `<p>${MOTS[rows.length][0].toUpperCase()}${MOTS[rows.length].slice(1)} paliers${NBSP}: de <strong>${rows[0].rate}</strong> (${rows[0].range}) à <strong>${rows[rows.length - 1].rate}</strong> (${rows[rows.length - 1].range.toLowerCase()} de revenu imposable). Le tableau ci-dessus les donne tous. L’impôt fédéral s’y ajoute, de ${n.rate(x.fed.low)} à ${n.rate(x.fed.top)}.</p>` },
      { q: `Quel est le taux marginal d’imposition à ${n.money(x.at.income)} ${dans(x)}${NBSP}?`, a: `<p><strong>${n.pct(x.at.marginal)}</strong> en ${x.year}, ${reunis}, pour une personne dont le seul revenu est un salaire de ${n.money(x.at.income)}. C’est le taux d’imposition des derniers dollars. Sur tout le salaire, l’impôt est d’environ${NBSP}${n.money(x.at.tax)}, soit un taux moyen de ${n.pct(x.at.avg, 1)}.</p>` },
      { q: `Combien une cotisation de ${n.money(x.save.amount)} à un REER fait-elle économiser ${dans(x)}${NBSP}?`, a: `<p>Environ <strong>${n.money(x.save.saved)}</strong> d’impôt pour ${x.year}, pour une personne dont le seul revenu est un salaire de ${n.money(x.save.income)} et qui a les droits de cotisation REER nécessaires.</p><p>${comment}.${autres(x, s)}</p>` },
      { q: `Quel est le taux marginal d’imposition le plus élevé ${dans(x)}${NBSP}?`, a: `<p><strong>${n.pct(x.top)}</strong> en ${x.year}, ${reunis}, sur le revenu ordinaire, comme le salaire et les intérêts. Il s’applique seulement à la tranche la plus haute d’un revenu élevé.</p>` },
      { q: `Puis-je ouvrir un CELIAPP ${dans(x)}${NBSP}?`, a: `<p>Oui, si vous y êtes admissible. Le CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) est un compte fédéral, offert dans toutes les provinces et tous les territoires. Vous pouvez en ouvrir un si${NBSP}:</p><ul><li>vous êtes résident du Canada${NBSP};</li><li>vous avez au moins ${age} à l’ouverture du compte et ${x.fhsa.maxAge}${NBSP}ans ou moins au 31${NBSP}décembre de cette année-là${NBSP};</li><li>vous n’avez pas habité, cette année ou au cours des quatre années civiles précédentes, dans une habitation dont vous ou votre époux ou conjoint de fait actuel étiez propriétaire.</li></ul><p>Vous pouvez y verser ${n.money(x.fhsa.annual)} par année, jusqu’à ${n.money(x.fhsa.lifetime)} au total, et le déduire de votre revenu.</p>` },
      { q: `Quel est le salaire net pour ${h.salary} par année ${dans(x)}${NBSP}?`, a: `<p>Environ <strong>${h.net}</strong> en ${x.year}, soit ${h.biweekly} aux deux semaines, pour un salarié qui n’a pas d’autre revenu. C’est après l’impôt et les cotisations ${x.quebec ? 'au RRQ, à l’assurance-emploi et au RQAP' : 'au RPC et à l’assurance-emploi'}. <a href="${x.L('/take-home-pay/')}">Le salaire net pour n’importe quel salaire</a>.</p>` },
    ];
  },
  faqTitle: 'Questions sur l’impôt',
  faqMore: (x) => [
    { href: x.L('/take-home-pay/'), label: 'Calculateur de salaire net' },
    { href: x.L(`/blog/tax-brackets-canada-${x.year}/`), label: `Paliers ${x.year}, chaque province` },
    ...(x.ahead ? [{ href: x.ahead, label: `Paliers ${x.year + 1} publiés jusqu’ici` }] : []),
    { href: x.L('/blog/rrsp-deadline/'), label: 'La date limite du REER' },
    { href: x.L('/blog/rrsp-tax-refund/'), label: `Retour d’impôt REER${NBSP}: combien${NBSP}?` },
    { href: x.L('/tfsa-calculator/'), label: 'Calculateur de droits CELI' },
  ],
  others: 'Autres provinces et territoires',
};
