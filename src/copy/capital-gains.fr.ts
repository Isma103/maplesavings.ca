// Version française de ./capital-gains.en.ts (voir docs/FRENCH.md). Les montants, le taux d’inclusion
// et les dates arrivent déjà écrits à la française : aucun chiffre n’est tapé ici.
//  : espace insécable avant « : ; ? ! % $ ¢ ».
import type { Copy, ScriptCopy, CgArgs } from './capital-gains.en';
import { fr as ACCOUNTS } from './accounts.fr';
import { PROVINCE_IN } from './calc-province.fr';
type X = CgArgs;

export const fr: Copy = {
  title: (year) => `Calcul de l’impôt sur le gain en capital ${year}`,
  description: (x: X) => `Calculez l’impôt ${x.year} sur un gain en capital (actions, FNB, crypto, immeuble) par province, au taux d’inclusion de ${x.inclusion}, et l’effet d’une déduction REER.`,
  name: 'Calculateur d’impôt sur le gain en capital',
  h1: 'Calculateur d’impôt sur le gain en capital',
  // Ce que le calculateur estime et ce qu’est un gain en capital, puis la règle (passe de simplification, 2026-12-14).
  lede: 'Ce calculateur estime l’impôt sur un gain en capital : le profit que vous faites quand vous vendez un bien, par exemple des actions ou un immeuble, plus cher que vous l’avez payé. La moitié du gain est ajoutée à votre revenu de l’année et imposée avec lui.',
  answer: (e) => `Par exemple, en ${e.year}, un gain en capital de ${e.gain} réalisé en plus d’un salaire de ${e.income} ${PROVINCE_IN[e.code]} ajoute environ ${e.tax} d’impôt : il vous reste ${e.keep} du gain.`,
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
    get rrspAbout() { return ACCOUNTS.pair; },
    rrspNote: (x: X) => `On suppose que vous avez les droits nécessaires. Un CELIAPP accepte ${x.fhsa.annual} par année (jusqu’à ${x.fhsa.withCarry} avec des droits de participation inutilisés des années précédentes). Votre maximum déductible au titre des REER figure sur votre avis de cotisation, le résumé que l’ARC envoie après votre déclaration.`,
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
    fine: (x: X) => `Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Le calcul vaut pour une seule personne, sans tenir compte d’un conjoint, et pour un gain réalisé hors d’un compte enregistré (les trois principaux sont décrits plus bas). Il utilise les taux ${x.year} de l’ARC (Agence du revenu du Canada) et de Revenu Québec, vérifiés le ${x.ratesChecked}. Vos chiffres restent sur cet appareil.`,
    fineLink: 'Notre méthode de calcul',
  },
  // La carte sous la réponse, à côté du bouton de parrainage : ce que sont les trois comptes et leur effet sur un gain,
  // dits comme une information, jamais comme une consigne. Un court paragraphe par entrée ; les phrases des comptes
  // sont celles du site (./accounts.fr.ts).
  next: {
    title: 'L’impôt sur un gain dépend du compte où il est réalisé',
    button: 'Ouvrir un CELI chez Wealthsimple',
    more: 'Voir vos droits de cotisation CELI',
    // Une fonction, comme en anglais (./capital-gains.en.ts, next.body).
    body: () => [
      ACCOUNTS.tfsa,
      ACCOUNTS.rrsp,
      ACCOUNTS.fhsa,
      'Un gain réalisé dans l’un de ces comptes n’est généralement pas imposé au moment où vous le réalisez, tant que ce que vous y versez respecte vos droits (le plafond de chaque compte). Ce calculateur porte sur les gains réalisés hors de ces comptes.',
    ],
  },
  faqTitle: 'Questions sur le gain en capital',
  faq: (x: X) => [
    { q: 'Comment le gain en capital est-il imposé au Canada ?', a: `<p>La moitié d’un gain en capital est ajoutée à votre revenu de l’année : cette part est le taux d’inclusion de ${x.inclusion}. Elle est imposée à votre taux marginal (le taux d’imposition de vos derniers dollars de revenu). Ainsi, un gain de ${x.faq.exGain} ajoute ${x.faq.exTaxable} à votre revenu imposable. Un gain réalisé dans un CELI, un REER ou un CELIAPP n’est pas imposé au moment où il se produit.</p>` },
    { q: 'Le taux d’inclusion des gains en capital va-t-il augmenter ?', a: `<p>Non. Le gouvernement fédéral avait proposé de porter le taux d’inclusion (la part d’un gain qui est imposée) aux deux tiers pour les gains de plus de ${x.faq.threshold}. Il a reporté la mesure en ${x.faq.deferred}, puis l’a annulée le ${x.faq.cancelled}. Le taux reste de ${x.inclusion} pour les particuliers.</p>` },
    { q: 'Une cotisation REER peut-elle réduire l’impôt sur un gain en capital ?', a: '<p>Oui, si vous avez les droits nécessaires. Ce que vous versez dans un REER ou un CELIAPP est soustrait de votre revenu, qui comprend la moitié imposable du gain. Vous économisez donc de l’impôt à votre taux marginal (le taux d’imposition de vos derniers dollars de revenu). Le calculateur en montre l’effet.</p>' },
    { q: 'La vente de ma maison est-elle imposée ?', a: '<p>Habituellement, non. Grâce à l’exemption pour résidence principale, le gain sur une habitation où vous avez vécu pendant chaque année où vous en étiez propriétaire n’est généralement pas imposé. Vous devez quand même déclarer la vente dans votre déclaration de revenus.</p><p>Une exception : si vous vendez une habitation que vous avez possédée pendant moins de 365 jours consécutifs, tout le profit est généralement imposé comme un revenu d’entreprise, et l’exemption ne s’applique pas. Cette règle est écartée si la vente découle d’un événement de la vie comme un décès dans la famille, l’arrivée d’un enfant, une séparation, une maladie grave, la perte de votre emploi ou un déménagement pour le travail (<a href="https://www.canada.ca/fr/agence-revenu/programmes/a-propos-agence-revenu-canada-arc/budgets-gouvernement-federal/budget-2022-plan-faire-croitre-notre-economie-rendre-vie-plus-abordable/regle-reventes-precipitees-biens-immobiliers-residentiels.html">la règle de l’ARC sur les reventes précipitées</a>).</p>' },
  ],
  more: [
    { href: '/rrsp-calculator/', label: 'Ce qu’une déduction REER retranche de votre impôt' },
    { href: '/tfsa-calculator/', label: 'Les gains dans un CELI ne sont généralement pas imposés : voyez vos droits' },
    { href: '/blog/marginal-tax-rate-explained/', label: 'Le taux marginal d’imposition, expliqué' },
  ],
  // La bande de fin, à côté du bouton de parrainage : un fait, pas une consigne.
  cta: {
    title: 'Là où les gains ne sont généralement pas imposés',
    body: 'Les gains réalisés dans un CELI ne sont généralement pas imposés, et ceux réalisés dans un REER ou un CELIAPP ne le sont pas tant qu’ils y restent investis.',
  },
};

export const frScript: ScriptCopy = {
  filled: 'Votre revenu et votre province viennent de ce que vous avez entré plus tôt pendant cette visite. Ces données restent sur cet appareil.',
  example: (e) => `Un gain de ${e.gain} en plus d’un salaire de ${e.income} ${PROVINCE_IN[e.code]}, en ${e.year}.`,
  loss: (years) => `Une perte en capital n’est pas imposée. Inscrivez-la dans votre déclaration de revenus : une perte en capital nette peut être déduite des gains en capital imposables des ${years} années précédentes ou de toute année future. Une perte sur des biens à usage personnel, comme une voiture ou des meubles, ne peut pas être utilisée de cette façon.`,
  // Sous le montant, pour un gain : ce qu’est ce montant, puis ce que l’impôt prend par dollar de gain.
  gain: (cents) => `C’est l’impôt supplémentaire que ce gain ajoute pour l’année. L’impôt prend environ ${cents} ¢ par dollar de gain, à votre niveau de revenu.`,
  empty: 'Entrez un gain pour voir l’impôt.',
  announce: (tax, keep) => `Impôt sur votre gain : ${tax}. Il vous reste ${keep}.`,
  recap: (amount) => `REER ou CELIAPP ${amount}`,
};
