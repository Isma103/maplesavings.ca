// Version française de ./brackets-2027.en.ts : le guide des paliers de 2027 (/fr/guides/paliers-imposition-canada-2027/).
// Les chiffres, les dates et les liens arrivent par `x` (src/lib/guide-2027.ts), écrits à la française. Espace insécable
// avant « : ; ? ! % $ ».
import type { Copy, Band } from './brackets-2027.en';
import type { Jurisdiction2027 } from '../lib/tax/brackets-2027';
import { PROVINCE_IN, PROVINCE_OF } from './calc-province.fr';

const NB = ' ';
/** « 14 % sur les premiers 60 044 $ de revenu imposable, 20,5 % jusqu’à 120 088 $, … et 33 % au-delà » */
const bands = (b: Band[]) => b.map((s, i) => (i === 0 ? `${s.rate} sur les premiers ${s.to} de revenu imposable` : s.to ? `${s.rate} jusqu’à ${s.to}` : `et ${s.rate} au-delà`)).join(', ').replace(', et', ' et');
const list = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} et ${a[a.length - 1]}`);

export const fr: Copy = {
  page: {
    title: (x) => `Taux et paliers d’imposition ${x.year} au Canada`,
    eyebrow: (x) => `Paliers d’imposition ${x.year}`,
    description: (x) => `Paliers et tranches d’imposition ${x.year}${NB}: taux fédéraux, montant personnel de base et paliers de ${x.count} provinces et territoires, comparés à ${x.prev}. Québec à venir.`,
    h1: (x) => `Paliers d’imposition ${x.year} au Canada${NB}: fédéral et provinces`,
  },
  short: {
    label: `En bref${NB}:`,
    text: (x) => `En ${x.year}, les taux fédéraux vont de ${x.fedBands[0].rate} sur les premiers ${x.fedBands[0].to} de revenu imposable à ${x.fedBands[x.fedBands.length - 1].rate} au-delà de ${x.fedBands[x.fedBands.length - 2].to}.`,
    quebec: (x) => `Le Québec n’a pas encore publié ses paliers de ${x.year} (vérifié le ${x.checked}).`,
  },
  table: {
    income: 'Revenu imposable',
    rate: 'Taux',
    change: 'Hausse du seuil',
    first: (to) => `Jusqu’à ${to}`,
    range: (from, to) => `De ${from} à ${to}`,
    over: (from) => `Plus de ${from}`,
    up: (amount) => `+${amount}`,
    none: 'aucune',
  },
  fed: {
    h: (x) => `Paliers d’imposition fédéraux de ${x.year}`,
    caption: (x) => `Paliers fédéraux de ${x.year} et variation de chaque seuil depuis ${x.prev}`,
    how: 'Le revenu imposable est votre revenu après les déductions. Chaque taux s’applique seulement à la partie comprise dans son palier.',
    moved: (x) => `Depuis ${x.prev}, les seuils (les revenus où commence chaque taux) ont augmenté de ${x.fedIndex}${x.fedRatesSame ? ' et les taux n’ont pas changé' : ''}.`,
    moreH: 'Montant personnel de base et taux marginal',
    more: (x) => [
      ['Montant personnel de base', `Le montant personnel de base fédéral (un crédit d’impôt que tout résident du Canada peut demander) est de ${x.bpa} en ${x.year}, soit ${x.bpaChange} de plus qu’en ${x.prev}.`],
      ['Ce qu’il fait', `Il réduit votre impôt au taux le plus bas${NB}: en pratique, les premiers ${x.bpa} de votre revenu ne sont pas imposés au fédéral.`],
      ['Revenus élevés', `Au-delà d’un revenu net de ${x.bpaFrom}, il diminue, jusqu’à ${x.bpaMin} à partir de ${x.bpaTo}.`],
      ['Taux marginal', `Le taux sur vos derniers dollars de revenu. Passer au palier suivant augmente l’impôt sur les dollars au-delà du seuil, pas sur tout votre revenu${NB}: <a href="${x.links.marginal}">comment il fonctionne</a>.`],
    ],
  },
  glance: {
    h: (x) => `Montants personnels de base de ${x.year}, par province et territoire`,
    intro: (x) => [
      ['Ce qu’une province ajoute', 'Son propre impôt, en plus de l’impôt fédéral, selon ses propres paliers et son propre montant personnel de base.'],
      ['D’où viennent ces chiffres', `Des formules de l’ARC (Agence du revenu du Canada) pour les retenues sur la paie au ${x.jan1}, que suivent les employeurs. Ces formules tiennent compte de certaines modifications annoncées récemment, que l’ARC applique si elles sont adoptées comme proposé.`],
      ['Ce qui a bougé', `${x.allRatesSame ? `Tous les taux sont les mêmes qu’en ${x.prev}. Les seuils et les montants` : 'Les seuils et les montants'} ont bougé, chacun selon sa propre indexation (le rajustement annuel selon l’inflation). Ceux ${list(x.unmoved.map((u) => PROVINCE_OF[u.code]))} n’ont pas bougé du tout.`],
    ],
    caption: (x) => `Indexation et montant personnel de base de ${x.year} dans chaque province et territoire, et variation depuis ${x.prev}`,
    place: 'Province ou territoire',
    indexed: (how) => `indexation${NB}: ${how}`,
    bpa: (x) => `Montant personnel de base ${x.year}`,
    paused: 'suspendue',
    fixed: 'fixée par la loi',
    since: (change, x) => (change ? `${change} depuis ${x.prev}` : `comme en ${x.prev}`),
    notIndexed: 'aucune',
    quebec: (x) => `pas encore publié (vérifié le ${x.checked})`,
  },
  prov: {
    h2: (x) => `Les paliers de ${x.year} de chaque province et territoire`,
    h: (code, _name, x) => `Paliers d’imposition ${PROVINCE_OF[code]} pour ${x.year}`,
    caption: (code, _name, x) => `Paliers d’imposition ${PROVINCE_OF[code]} pour ${x.year} et variation de chaque seuil depuis ${x.prev}`,
    bpa: (_name, amount, change, x) => `Montant personnel de base de ${x.year}${NB}: ${amount}${change ? ` (${change} depuis ${x.prev})` : `, le même qu’en ${x.prev}`}.`,
    calcPre: (x) => `Calculez votre impôt de ${x.calcYear} avec le`,
    calc: (code) => `calculateur d’impôt ${PROVINCE_IN[code]}`,
    note: (code, x) => ({
      AB: `L’Alberta indexe ses montants selon l’inflation, sans dépasser ${x.indexOf.AB}.`,
      BC: `La Colombie-Britannique a suspendu l’indexation de ses paliers et de ses crédits d’impôt non remboursables pour les années ${x.bcFrom} à ${x.bcTo}${NB}: ses chiffres de ${x.year} sont donc ceux de ${x.prev}. La mesure a été annoncée le ${x.bcAnnounced} et adoptée dans sa loi budgétaire de ${x.bcActYear}, la <i lang="en">${x.bcAct}</i>.`,
      MB: `Les seuils du Manitoba sont fixés par sa Loi de l’impôt sur le revenu à ${x.mb[0]} et ${x.mb[1]} pour ${x.mbSince} et les années suivantes${NB}: ils ne bougent donc pas. La page des taux de ${x.prev} de l’ARC indique des chiffres indexés, que ni la loi ni les formules de paie de l’ARC n’utilisent. Son montant personnel de base de ${x.bpaOf.MB} diminue aussi entre ${x.mbPhase[0]} et ${x.mbPhase[1]} de revenu net, jusqu’à zéro à partir de ${x.mbPhase[1]}.`,
      NL: `Terre-Neuve-et-Labrador a annoncé un montant personnel de base de ${x.nlBase} plus l’indexation pour ${x.year}. Les formules de paie de l’ARC, qui l’appliquent s’il est adopté comme proposé, le fixent à ${x.bpaOf.NL}.`,
      ON: `L’Ontario ajoute aussi une surtaxe${NB}: ${x.onSurtax[0].rate} de son impôt de base au-delà de ${x.onSurtax[0].from}, et ${x.onSurtax[1].rate} de plus au-delà de ${x.onSurtax[1].from}.`,
      PE: `L’Île-du-Prince-Édouard n’a pas indexé ses paliers ni son montant personnel de base pour ${x.year}.`,
      SK: `Le montant personnel de base de la Saskatchewan comprend une hausse de ${x.skStep} en plus de l’indexation, prévue par la loi provinciale <i lang="en">Saskatchewan Affordability Act</i>.`,
      YT: `Le montant personnel de base du Yukon est celui du fédéral${NB}: il diminue donc lui aussi au-delà d’un revenu net de ${x.bpaFrom}.`,
    } as Partial<Record<Jurisdiction2027, string>>)[code],
  },
  quebec: {
    h: (x) => `Québec${NB}: paliers de ${x.year} pas encore publiés`,
    p: (x) => [
      ['Pas encore publiés', `Revenu Québec et le ministère des Finances du Québec n’ont pas encore publié les paliers, les taux ni le montant personnel de base de ${x.year}. Ce guide ajoutera le Québec dès leur publication.`],
      [`Vérifié le ${x.checked}`, `La page <a href="${x.links.rqRates}">Taux d’imposition</a> de Revenu Québec présentait seulement ${x.prev} et ${x.prev - 1}. Sa page des <a href="${x.links.rqChanges}">principaux changements pour ${x.year}</a> indiquait que le contenu serait bientôt disponible.`],
      ['La partie fédérale', `Connue${NB}: les paliers fédéraux ci-dessus, moins l’abattement du Québec remboursable, une réduction de ${x.abatement} de l’impôt fédéral de base.`],
      [`Le Québec en ${x.prev}`, `Dans le <a href="${x.links.guide2026}">guide ${x.prev}</a> et sur la <a href="${x.links.quebec}">page du Québec</a>.`],
    ],
  },
  final: {
    h: `Ces chiffres sont-ils définitifs${NB}?`,
    p: (x) => [
      ['Fédéral', `Définitif. La page de l’ARC sur l’indexation, mise à jour le ${x.fedPage}, présente ces chiffres, indexés de ${x.fedIndex} comme l’exige chaque année la Loi de l’impôt sur le revenu.`],
      ['Provinces et territoires', `Formules de l’ARC pour les retenues sur la paie, en vigueur le ${x.jan1} (mises à jour le ${x.payrollPage}). Elles tiennent compte de certaines modifications annoncées récemment, que l’ARC applique si elles sont adoptées comme proposé.`],
      ['Manitoba', 'Ses seuils sont fixés par sa Loi de l’impôt sur le revenu.'],
      ['La page des taux de l’ARC', `Elle ne présentait pas encore ${x.year} le ${x.checked}.`],
    ],
  },
  toPrev: (x) => `Vous produisez votre déclaration de ${x.prev}${NB}? Consultez les <a href="${x.links.guide2026}">paliers d’imposition ${x.prev}</a>.`,
  more: (x) => [
    { href: x.links.guide2026, label: `Paliers d’imposition ${x.prev}` },
    { href: x.links.deadline, label: 'Date limite d’impôt' },
    { href: x.links.marginal, label: 'Le taux marginal, expliqué' },
  ],
  faq: (x) => [
    { q: `Quels sont les paliers d’imposition fédéraux de ${x.year}${NB}?`, a: `<p>L’impôt fédéral est de ${bands(x.fedBands)}.</p><p>Les seuils sont ${x.fedIndex} plus élevés qu’en ${x.prev}${x.fedRatesSame ? ', et les taux sont les mêmes' : ''}.</p>` },
    { q: `Quel est le montant personnel de base en ${x.year}${NB}?`, a: `<p>${x.bpa} au fédéral, contre ${x.bpaBefore} en ${x.prev}. C’est un crédit d’impôt que tout résident du Canada peut demander.</p><p>Chaque province et territoire a le sien${NB}: par exemple ${x.bpaOf.ON} en Ontario, ${x.bpaOf.AB} en Alberta et ${x.bpaOf.BC} en Colombie-Britannique.</p>` },
    { q: `Quels sont les taux et paliers d’imposition du Québec pour ${x.year}${NB}?`, a: `<p>Ils ne sont pas encore publiés${NB}: le ${x.checked}, Revenu Québec présentait ${x.prev} et les années précédentes seulement. Le taux combiné fédéral et Québec de ${x.year} ne pourra être calculé qu’après leur publication.</p>` },
    { q: `Quels sont les paliers d’imposition de l’Ontario pour ${x.year}${NB}?`, a: `<p>Les taux de l’Ontario sont de ${bands(x.bandsOf.ON)}, avec un montant personnel de base de ${x.bpaOf.ON}.</p><p>L’Ontario ajoute aussi une surtaxe de ${x.onSurtax[0].rate} de son impôt de base au-delà de ${x.onSurtax[0].from} et de ${x.onSurtax[1].rate} de plus au-delà de ${x.onSurtax[1].from}.</p>` },
    { q: `Qu’est-ce qui change entre ${x.prev} et ${x.year}${NB}?`, a: `<p>${x.allRatesSame ? 'Les taux sont les mêmes. ' : ''}Les seuils fédéraux augmentent de ${x.fedIndex}, et ceux de chaque province selon sa propre indexation${NB}; ceux ${list(x.unmoved.map((u) => PROVINCE_OF[u.code]))} n’ont pas bougé. Les tableaux ci-dessus montrent la variation de chaque seuil.</p>` },
    { q: `Dois-je utiliser les paliers de ${x.year} dans ma déclaration de ${x.taxYear}${NB}?`, a: `<p>Non. La déclaration de ${x.taxYear}, à produire d’ici le ${x.filingDue}, utilise les paliers de ${x.taxYear}.</p><p>Les paliers de ${x.year} s’appliquent au revenu gagné en ${x.year}. Les employeurs s’en servent pour l’impôt retenu sur la paie dès janvier, et vous déclarerez ce revenu en ${x.returnYear}.</p>` },
  ],
};
