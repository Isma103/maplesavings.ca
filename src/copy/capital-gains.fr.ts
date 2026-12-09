// Version française de ./capital-gains.en.ts (voir docs/FRENCH.md). Les montants, le taux d’inclusion
// et les dates arrivent déjà écrits à la française : aucun chiffre n’est tapé ici.
//   : espace insécable avant « : ; ? ! % $ ¢ ».
import type { Copy, ScriptCopy, CgArgs } from './capital-gains.en';
import { PROVINCE_IN } from './calc-province.fr';
type X = CgArgs;

export const fr: Copy = {
  title: (year) => `Calcul de l’impôt sur le gain en capital ${year}`,
  description: (x: X) => `Calculez l’impôt ${x.year} sur un gain en capital (actions, FNB, crypto, immeuble) par province, au taux d’inclusion de ${x.inclusion}, et l’effet d’une déduction REER.`,
  name: 'Calculateur d’impôt sur le gain en capital',
  h1: 'Calculateur d’impôt sur le gain en capital',
  lede: 'Quand vous vendez plus cher que ce que vous avez payé, la moitié du profit est imposée à votre taux.',
  answer: (e) => `Par exemple, en ${e.year}, un gain en capital de ${e.gain} réalisé en plus d’un salaire de ${e.income} ${PROVINCE_IN[e.code]} ajoute environ ${e.tax} d’impôt : il vous reste ${e.keep} du gain.`,
  form: {
    label: 'Votre gain',
    gain: 'Votre gain',
    gainHint: 'prix de vente moins le coût et les frais',
    income: 'Vos autres revenus cette année',
    incomeHint: 'y compris votre salaire',
    province: 'Province ou territoire',
    more: 'Plus d’options',
    moreEmpty: 'Une cotisation REER ou CELIAPP',
    rrsp: 'Cotisation à un REER ou à un CELIAPP',
    rrspHint: 'réduit l’impôt',
    rrspNote: (x: X) => `On suppose que vous avez les droits nécessaires. Un CELIAPP accepte ${x.fhsa.annual} par année (jusqu’à ${x.fhsa.withCarry} avec des droits de participation inutilisés), et votre maximum déductible au titre des REER figure sur votre avis de cotisation.`,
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
    rrspSave: 'Impôt économisé grâce à votre déduction REER ou CELIAPP',
    fine: (x: X) => `Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Calcul fait avec les taux ${x.year} de l’ARC et de Revenu Québec, vérifiés le ${x.ratesChecked}, pour une seule personne, sans tenir compte d’un conjoint, sur un gain réalisé hors d’un compte enregistré. Vos chiffres restent sur cet appareil.`,
    fineLink: 'Notre méthode de calcul',
  },
  next: {
    title: 'La prochaine fois, détenez vos placements là où les gains ne sont généralement pas imposés',
    button: 'Ouvrir un CELI chez Wealthsimple',
    more: 'Vérifiez d’abord vos droits de cotisation CELI',
    body: 'Un gain sur des placements détenus dans un CELI n’est généralement pas imposé au Canada, tant que vos cotisations respectent vos droits de cotisation. Ce calculateur porte sur les gains réalisés hors d’un compte enregistré.',
  },
  faqTitle: 'Questions sur le gain en capital',
  faq: (x: X) => [
    { q: 'Comment le gain en capital est-il imposé au Canada ?', a: `<p>La moitié d’un gain en capital est ajoutée à votre revenu (c’est le taux d’inclusion de ${x.inclusion}) et imposée à votre taux marginal. Ainsi, un gain de ${x.faq.exGain} ajoute ${x.faq.exTaxable} à votre revenu imposable. Un gain réalisé dans un CELI, un REER ou un CELIAPP n’est pas imposé au moment où il se produit.</p>` },
    { q: 'Le taux d’inclusion des gains en capital va-t-il augmenter ?', a: `<p>Non. Le gouvernement fédéral avait proposé de porter le taux d’inclusion aux deux tiers pour les gains de plus de ${x.faq.threshold}. Il a reporté la mesure en ${x.faq.deferred}, puis l’a annulée le ${x.faq.cancelled}. Le taux reste de ${x.inclusion} pour les particuliers.</p>` },
    { q: 'Une cotisation REER peut-elle réduire l’impôt sur un gain en capital ?', a: '<p>Oui. Une déduction REER ou CELIAPP réduit votre revenu imposable, y compris la moitié imposable du gain : elle vous fait donc économiser de l’impôt à votre taux marginal. Le calculateur en montre l’effet.</p>' },
    { q: 'La vente de ma maison est-elle imposée ?', a: '<p>Habituellement, non. L’exemption pour résidence principale met généralement à l’abri le gain sur une habitation où vous avez vécu pendant chaque année où vous en étiez propriétaire. Vous devez quand même déclarer la vente dans votre déclaration de revenus. Une exception : si vous vendez une habitation que vous avez possédée pendant moins de 365 jours consécutifs, tout le profit est généralement imposé comme un revenu d’entreprise, et l’exemption ne s’applique pas, sauf si la vente découle d’un événement de la vie comme un décès dans la famille, l’arrivée d’un enfant, une séparation, une maladie grave, la perte de votre emploi ou un déménagement pour le travail (<a href="https://www.canada.ca/fr/agence-revenu/programmes/a-propos-agence-revenu-canada-arc/budgets-gouvernement-federal/budget-2022-plan-faire-croitre-notre-economie-rendre-vie-plus-abordable/regle-reventes-precipitees-biens-immobiliers-residentiels.html">la règle de l’ARC sur les reventes précipitées</a>).</p>' },
  ],
  more: [
    { href: '/rrsp-calculator/', label: 'Compenser un gain avec une déduction REER' },
    { href: '/tfsa-calculator/', label: 'Les gains dans un CELI ne sont généralement pas imposés : vérifiez vos droits' },
    { href: '/blog/marginal-tax-rate-explained/', label: 'Le taux marginal d’imposition, expliqué' },
  ],
  cta: {
    title: 'Mettez votre prochain gain à l’abri',
    body: 'Les gains réalisés dans un CELI ne sont généralement pas imposés, et ceux réalisés dans un REER ou un CELIAPP ne le sont pas tant qu’ils y restent investis.',
  },
};

export const frScript: ScriptCopy = {
  filled: 'Votre revenu et votre province viennent de ce que vous avez entré plus tôt pendant cette visite. Ces données restent sur cet appareil.',
  example: (e) => `Un gain de ${e.gain} en plus d’un salaire de ${e.income} ${PROVINCE_IN[e.code]}, en ${e.year}.`,
  loss: (years) => `Une perte en capital n’est pas imposée. Inscrivez-la dans votre déclaration de revenus : une perte en capital nette peut être déduite des gains en capital imposables des ${years} années précédentes ou de toute année future. Une perte sur des biens à usage personnel, comme une voiture ou des meubles, ne peut pas être utilisée de cette façon.`,
  gain: (cents) => `L’impôt prend environ ${cents} ¢ par dollar de gain, à votre niveau de revenu. Dans un CELI, un REER ou un CELIAPP, le même gain ne serait pas imposé au moment où vous le réalisez.`,
  empty: 'Entrez un gain pour voir l’impôt.',
  announce: (tax, keep) => `Impôt sur votre gain : ${tax}. Il vous reste ${keep}.`,
  recap: (amount) => `REER ou CELIAPP ${amount}`,
};
