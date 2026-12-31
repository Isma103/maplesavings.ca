// Version française de ./site.en.ts (voir docs/FRENCH.md). Les montants, les délais et le code viennent
// de REFERRAL (src/lib/site.ts) et sont écrits par `F` (formatter('fr')) : « 10 $ », « 100 $ ».
// Le vocabulaire de la prime suit les pages françaises de Wealthsimple (wealthsimple.com/fr-ca/referrals :
// « approvisionner son compte », « compte chèques Wealthsimple », « code d’invitation », « conditions »).
//   : espace insécable avant « : ; ? ! % $ » (docs/FRENCH.md).
import type { Copy, ReferralFigures } from './site.en';
import type { Formatter } from '../lib/i18n/format';
type R = ReferralFigures;

export const fr: Copy = {
  description: (year) => `Calculateurs d’impôt gratuits pour l’année d’imposition ${year} : ce qu’une cotisation REER ou CELIAPP vous fait économiser, votre salaire net, votre remboursement et votre taux marginal, dans chaque province.`,
  calculators: {
    '/': { name: 'Votre plan d’épargne', short: 'Plan d’épargne', blurb: 'Une phrase sur vous : par quel compte votre plan commence, et ce qu’il change à votre impôt.' },
    '/fhsa-calculator/': { name: 'Calculateur de CELIAPP', short: 'CELIAPP', blurb: 'Combien vous pouvez verser dans un CELIAPP, le compte pour une première habitation, et l’impôt économisé.' },
    '/rrsp-calculator/': { name: 'Calculateur de REER', short: 'REER', blurb: 'Ce que l’argent versé dans un REER, le compte de la retraite, retranche de votre impôt.' },
    '/tfsa-calculator/': { name: 'Calculateur de droits CELI', short: 'CELI', blurb: 'Combien vous pouvez verser dans un CELI, le compte d’épargne libre d’impôt.' },
    '/take-home-pay/': { name: 'Salaire net', short: 'Salaire net', blurb: 'Votre paie après l’impôt, les cotisations au RPC ou au RRQ et l’assurance-emploi.' },
    '/tax-refund/': { name: 'Calculateur de retour d’impôt', short: 'Retour d’impôt', blurb: 'Si on vous rembourse ou si vous devez de l’argent, d’après vos feuillets.' },
    '/capital-gains/': { name: 'Impôt sur le gain en capital', short: 'Gain en capital', blurb: 'L’impôt sur un gain tiré d’actions, de FNB, de cryptomonnaies ou d’un immeuble.' },
    '/investment-calculator/': { name: 'Croissance d’un placement', short: 'Croissance d’un placement', blurb: 'Ce que des épargnes régulières pourraient devenir, ou ce qu’un objectif demande.' },
  },
  nav: { accounts: 'Les trois comptes', guides: 'Guides', method: 'Notre méthode' },
  referral: {
    before: 'Lien de parrainage : MapleSavings reçoit une prime si vous ouvrez et approvisionnez un compte.',
    lead: (r: R, F: Formatter) => `Nouveaux clients : déposez ${F.money(r.minDeposit)} ou plus dans les ${r.fundingDays} jours, et nous pouvons chacun recevoir une prime, souvent de ${F.money(r.bonusUsual[0])} ou ${F.money(r.bonusUsual[1])}. Non garantie.`,
    conditions: (r: R, F: Formatter) => [
      'Être nouveau client de Wealthsimple, résider au Canada et avoir l’âge de la majorité dans votre province.',
      `Les ${r.fundingDays} jours commencent quand vous vous inscrivez par le lien ou entrez le code (les dépôts des ${r.codeDays} jours précédents comptent aussi). L’argent retiré pendant cette période est soustrait.`,
      // Conditions (fr-ca) : un « compte promotionnel » est un compte Wealthsimple Courtage, Crypto, Placements gérés ou chèques.
      // Wealthsimple n’a pas dit que le compte d’épargne enregistré est exclu, seulement qu’il n’est pas sur la liste : ne pas en dire plus.
      `Les ${F.money(r.minDeposit)} vont dans un compte autogéré, géré, Crypto ou chèques. Les conditions de Wealthsimple ne nomment pas son compte d’épargne enregistré, en espèces seulement.`,
      `Chaque prime est un montant déterminé au hasard, de ${F.money(r.bonusMin)} à ${F.money(r.bonusMax)}. Environ ${F.pct(r.bonusUsualShare)} des primes sont de ${F.money(r.bonusUsual[0])} ou de ${F.money(r.bonusUsual[1])}, et la vôtre peut être différente de la nôtre.`,
      `Révélez-la dans l’application dans les ${r.claimDays} jours, avec un compte chèques Wealthsimple où la recevoir, sinon elle expire. Elle doit ensuite rester chez Wealthsimple pendant ${r.holdDays} jours.`,
      'Selon les conditions de Wealthsimple, les recommandations sont réservées aux amis et à la famille que la personne qui parraine connaît personnellement. Ce lien est public : Wealthsimple peut donc refuser ou reprendre une prime. N’y comptez pas.',
      `Ouvrir un compte est gratuit. Un portefeuille géré coûte de ${F.pct(r.managedFeeMin)} à ${F.pct(r.managedFeeMax)} par année, plus les frais propres aux fonds. Acheter des titres cotés aux États-Unis à partir d’un compte en dollars canadiens coûte ${F.pct(r.usTradeFxFee)} en frais de conversion.`,
      `Vous transférez un compte existant ? L’autre institution peut facturer des frais. Wealthsimple ne les rembourse que pour un seul transfert de ${F.money(r.transferFeeRefundMin)} ou plus.`,
      'Votre économie d’impôt est la même dans toute banque ou application de placement.',
      'Selon les conditions de Wealthsimple, une telle prime a des incidences fiscales dans la plupart des cas. Aucun feuillet fiscal n’est émis pour une prime versée dans un compte non enregistré.',
    ],
    disclosureShort: 'Nous recevons une prime si vous ouvrez et approvisionnez un compte Wealthsimple par notre lien. Cela ne change jamais un calcul.',
    faq: (r: R, F: Formatter) => [
      { q: 'Qu’est-ce que Wealthsimple ?', a: 'Une entreprise canadienne de placement en ligne, avec une application et un site Web. Elle offre le REER, le CELIAPP et le CELI, sans succursale à visiter.' },
      { q: 'Mon argent est-il protégé ?', a: `Les comptes de placement sont protégés par le Fonds canadien de protection des investisseurs (FCPI), dans certaines limites, si la société fait faillite. L’argent des comptes d’épargne enregistrés est couvert par la SADC, jusqu’à ${F.money(r.cdicLimit)} au total, par l’entremise d’institutions membres (Wealthsimple n’en est pas une). Ni l’un ni l’autre ne couvre les pertes de placement, et la cryptomonnaie n’est pas couverte.` },
      { q: 'Faut-il beaucoup d’argent ou d’expérience en placement ?', a: `Non. Ouvrir un compte est gratuit, et vous choisissez combien y mettre. Vous pouvez garder des espèces pendant que vous apprenez, ou faire gérer un portefeuille pour vous, de ${F.pct(r.managedFeeMin)} à ${F.pct(r.managedFeeMax)} par année, plus les frais propres aux fonds.` },
      { q: 'Dois-je absolument passer par Wealthsimple ?', a: 'Non. La plupart des banques et des applications de placement offrent le REER, le CELIAPP et le CELI, et les règles fiscales sont les mêmes partout.' },
    ],
  },
};
