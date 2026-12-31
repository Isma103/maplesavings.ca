// Version française de ./capital-gains.en.ts (voir docs/FRENCH.md). Les montants, le taux d’inclusion
// et les dates arrivent déjà écrits à la française : aucun chiffre n’est tapé ici.
//  : espace insécable avant « : ; ? ! % $ ¢ ».
import type { Copy, ScriptCopy, CgArgs } from './capital-gains.en';
import { PAIR } from './accounts.fr';
import { PROVINCE_IN } from './calc-province.fr';
type X = CgArgs;

export const fr: Copy = {
  title: (year) => `Calcul de l’impôt sur le gain en capital ${year}`,
  description: (x: X) => `Calculez l’impôt ${x.year} sur un gain en capital (actions, FNB, crypto, immeuble) par province, au taux d’inclusion de ${x.inclusion}, et l’effet d’une déduction REER.`,
  name: 'Calculateur d’impôt sur le gain en capital',
  h1: 'Calculateur d’impôt sur le gain en capital',
  // Ce qu’est un gain en capital, puis la règle.
  lede: 'Un gain en capital est le profit fait en vendant des actions, un immeuble ou un autre bien plus cher que vous l’avez payé. La moitié est imposée.',
  form: {
    label: 'Votre gain',
    gain: 'Votre gain',
    gainHint: 'prix de vente moins ce que vous avez payé et les frais',
    income: 'Vos autres revenus cette année',
    incomeHint: 'avant impôt : votre salaire et tout le reste',
    province: 'Province ou territoire',
    more: 'Plus d’options',
    moreEmpty: 'Une cotisation REER ou CELIAPP',
    rrsp: 'Ce que vous versez dans un REER ou un CELIAPP cette année',
    rrspHint: 'réduit l’impôt',
    get rrspAbout() { return PAIR; },
    rrspNote: (x: X) => `On suppose que vous avez les droits nécessaires. CELIAPP : ${x.fhsa.annual} par année, jusqu’à ${x.fhsa.withCarry} avec des droits inutilisés des années précédentes. REER : votre maximum figure sur votre dernier avis de cotisation de l’ARC.`,
  },
  out: {
    label: 'Impôt sur votre gain',
    example: 'Exemple',
    yours: 'Vos chiffres',
    slipLabel: 'Impôt sur votre gain',
    gain: 'Votre gain',
    tax: 'Impôt sur ce gain (la moitié du gain est imposée)',
    keep: 'Il vous reste',
    how: 'Le détail du calcul',
    taxable: 'La moitié ajoutée à votre revenu',
    rrspSave: 'Impôt économisé grâce à votre cotisation REER ou CELIAPP',
    fine: (x: X) => `Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Une seule personne, sans conjoint. Taux vérifiés le ${x.ratesChecked}.`,
    fineLink: 'Notre méthode',
  },
  // La carte sous la réponse, à côté du bouton de parrainage : ce que sont les trois comptes et leur effet sur un gain,
  // dits comme une information, jamais comme une consigne. Un court paragraphe par entrée ; les phrases des comptes
  // sont celles du site (./accounts.fr.ts).
  next: {
    title: 'L’impôt sur un gain dépend du compte où il est réalisé',
    button: 'Ouvrir un CELI chez Wealthsimple',
    more: 'Voir vos droits de cotisation CELI',
    body: 'L’impôt ci-dessus vaut pour un compte ordinaire. Dans un CELI (compte d’épargne libre d’impôt), un gain n’est généralement pas imposé, dans les limites de votre plafond.',
  },
  faqTitle: 'Questions sur le gain en capital',
  faq: (x: X) => [
    { q: 'Comment le gain en capital est-il imposé au Canada ?', a: `<ul><li>La moitié du gain s’ajoute à votre revenu de l’année : c’est le taux d’inclusion de ${x.inclusion}.</li><li>Elle est imposée à votre taux marginal (le taux d’imposition de vos derniers dollars de revenu).</li><li>Un gain de ${x.faq.exGain} ajoute donc ${x.faq.exTaxable} à votre revenu imposable.</li></ul><p>Dans un CELI, un REER (un compte pour la retraite) ou un CELIAPP (un compte pour une première habitation), un gain n’est pas imposé au moment où il se produit.</p>` },
    { q: 'Le taux d’inclusion des gains en capital va-t-il augmenter ?', a: `<p>Non. Il reste de ${x.inclusion} pour les particuliers. Le gouvernement fédéral avait proposé deux tiers pour les gains de plus de ${x.faq.threshold}. Il a reporté la mesure en ${x.faq.deferred}, puis l’a annulée le ${x.faq.cancelled}.</p>` },
    { q: 'Une cotisation REER peut-elle réduire l’impôt sur un gain en capital ?', a: '<p>Oui, si vous avez les droits nécessaires. L’argent versé dans un REER ou un CELIAPP est soustrait de votre revenu, qui comprend la moitié imposable du gain : vous économisez de l’impôt à votre taux marginal. Le calculateur en montre l’effet.</p>' },
    { q: 'La vente de ma maison est-elle imposée ?', a: '<p>Habituellement, non. Le gain sur une habitation où vous avez vécu chaque année où vous en étiez propriétaire n’est généralement pas imposé (l’exemption pour résidence principale). Vous devez quand même déclarer la vente.</p><p>Si vous l’avez possédée pendant moins de 365 jours consécutifs, tout le profit est généralement imposé comme un revenu d’entreprise (<a href="https://www.canada.ca/fr/agence-revenu/programmes/a-propos-agence-revenu-canada-arc/budgets-gouvernement-federal/budget-2022-plan-faire-croitre-notre-economie-rendre-vie-plus-abordable/regle-reventes-precipitees-biens-immobiliers-residentiels.html">la règle de l’ARC sur les reventes précipitées</a>).</p><p>Sauf si un événement de la vie a causé la vente, comme un décès, l’arrivée d’un enfant, une séparation, une maladie grave, la perte d’un emploi ou un déménagement pour le travail.</p>' },
  ],
  more: [
    { href: '/rrsp-calculator/', label: 'Ce qu’une déduction REER retranche de votre impôt' },
    { href: '/tfsa-calculator/', label: 'Calculateur de droits CELI' },
    { href: '/blog/marginal-tax-rate-explained/', label: 'Le taux marginal d’imposition, expliqué' },
  ],
};

export const frScript: ScriptCopy = {
  filled: 'Votre revenu et votre province viennent de ce que vous avez entré plus tôt pendant cette visite. Ces données restent sur cet appareil.',
  example: (e) => `Un gain de ${e.gain} en plus d’un salaire de ${e.income} ${PROVINCE_IN[e.code]}, en ${e.year}.`,
  loss: (years) => `Une perte en capital n’est pas imposée. Déclarez-la : une perte en capital nette peut être déduite des gains en capital imposables des ${years} années précédentes ou de toute année future. Une perte sur des biens à usage personnel, comme une voiture ou des meubles, ne compte pas.`,
  // Sous le montant, pour un gain : ce qu’est ce montant, puis ce que l’impôt prend par dollar de gain.
  gain: (cents) => `L’impôt que ce gain ajoute pour l’année : environ ${cents} ¢ par dollar de gain.`,
  empty: 'Entrez un gain pour voir l’impôt.',
  peek: 'Impôt sur votre gain',
  announce: (tax, keep) => `Impôt sur votre gain : ${tax}. Il vous reste ${keep}.`,
  recap: (amount) => `REER ou CELIAPP ${amount}`,
};
