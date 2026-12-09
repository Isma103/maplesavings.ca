// Version française de ./site.en.ts (voir docs/FRENCH.md). Les montants, les délais et le code viennent
// de REFERRAL (src/lib/site.ts) et sont écrits par `F` (formatter('fr')) : « 25 $ », « 100 $ ».
// Le vocabulaire de la prime suit les pages françaises de Wealthsimple (wealthsimple.com/fr-ca/referrals :
// « approvisionner son compte », « compte chèques Wealthsimple », « code d’invitation », « conditions »).
//   : espace insécable avant « : ; ? ! % $ » (docs/FRENCH.md).
import type { Copy, ReferralFigures } from './site.en';
import type { Formatter } from '../lib/i18n/format';
type R = ReferralFigures;

export const fr: Copy = {
  description: (year) => `Calculateurs d’impôt gratuits pour l’année d’imposition ${year} : ce qu’une cotisation REER ou CELIAPP vous fait économiser, votre salaire net, votre remboursement et votre taux marginal, dans chaque province.`,
  calculators: {
    '/': { name: 'Votre plan d’épargne', short: 'Plan d’épargne', blurb: 'Une phrase sur vous : quel compte utiliser en premier, et ce qu’il change à votre impôt.' },
    '/fhsa-calculator/': { name: 'Calculateur de CELIAPP', short: 'CELIAPP', blurb: 'Vos droits de participation au CELIAPP, avec le report, et l’impôt que votre cotisation vous fait économiser.' },
    '/rrsp-calculator/': { name: 'Calculateur de REER', short: 'REER', blurb: 'Ce qu’une cotisation REER retranche de votre impôt, et vos droits de cotisation.' },
    '/tfsa-calculator/': { name: 'Calculateur de droits CELI', short: 'CELI', blurb: 'Vos droits accumulés depuis vos 18 ans, et ce qu’un retrait vous redonne.' },
    '/take-home-pay/': { name: 'Salaire net', short: 'Salaire net', blurb: 'Ce qui arrive dans votre compte après l’impôt, le RPC ou le RRQ, et l’assurance-emploi.' },
    '/tax-refund/': { name: 'Estimateur de remboursement d’impôt', short: 'Remboursement d’impôt', blurb: 'Si on vous rembourse ou si vous devez de l’argent, d’après vos feuillets.' },
    '/capital-gains/': { name: 'Impôt sur le gain en capital', short: 'Gain en capital', blurb: 'L’impôt sur un gain tiré d’actions, de FNB, de cryptomonnaies ou d’un immeuble.' },
    '/investment-calculator/': { name: 'Croissance d’un placement', short: 'Croissance d’un placement', blurb: 'Ce que des épargnes régulières pourraient devenir, ou ce qu’un objectif demande.' },
  },
  nav: { accounts: 'Les trois comptes', guides: 'Guides', method: 'Notre méthode' },
  referral: {
    before: 'Ceci est notre lien de parrainage : MapleSavings reçoit une prime si vous ouvrez et approvisionnez un compte par ce lien.',
    finePrint: (r: R, F: Formatter) => `Si vous êtes nouveau client de Wealthsimple, vous et MapleSavings recevez chacun ${F.money(r.bonus)} une fois que vous avez déposé ${F.money(r.minDeposit)} ou plus provenant de l’extérieur de Wealthsimple dans les ${r.fundingDays} jours, et que vous les y laissez. La prime est versée dans un compte chèques Wealthsimple (si vous n’en avez pas, vous avez ${r.chequingDays} jours à partir de l’avis de Wealthsimple pour en ouvrir un) et doit rester chez Wealthsimple ${r.holdDays} jours. L’ouverture est gratuite ; les portefeuilles gérés comportent des frais annuels.`,
    lead: (r: R, F: Formatter) => `Si vous êtes nouveau client de Wealthsimple et que vous déposez ${F.money(r.minDeposit)} ou plus provenant de l’extérieur de Wealthsimple dans les ${r.fundingDays} jours, vous et MapleSavings recevez chacun ${F.money(r.bonus)}.`,
    conditions: (r: R, F: Formatter) => [
      'Vous devez être nouveau client de Wealthsimple, résider au Canada et avoir atteint l’âge de la majorité dans votre province.',
      `Les ${r.fundingDays} jours commencent quand vous vous inscrivez par le lien, ou quand vous entrez le code dans l’application (les dépôts faits dans les ${r.codeDays} jours avant que vous l’entriez comptent aussi). L’argent que vous retirez pendant cette période est soustrait des ${F.money(r.minDeposit)}.`,
      `Les ${F.money(r.bonus)} sont versés dans un compte chèques Wealthsimple et doivent rester chez Wealthsimple pendant ${r.holdDays} jours. Si vous n’avez pas de compte chèques, vous avez ${r.chequingDays} jours à partir de l’avis de Wealthsimple pour en ouvrir un, sinon vous perdez la prime.`,
      'L’ouverture d’un compte est gratuite. Les portefeuilles gérés comportent des frais de gestion annuels.',
      'La prime ne change pas votre économie d’impôt, qui est la même dans n’importe quelle banque ou application de placement.',
      'Selon les conditions de Wealthsimple, une prime comme celle-ci a des incidences fiscales dans la plupart des cas, et Wealthsimple n’émet aucun feuillet fiscal pour une prime versée dans un compte non enregistré : il vous revient donc de la déclarer, s’il y a lieu.',
    ],
    disclosureShort: 'MapleSavings reçoit une prime de parrainage si vous ouvrez un compte Wealthsimple par notre lien. Cela ne vous coûte rien et ne change jamais un calcul.',
    faq: (r: R, F: Formatter) => [
      { q: 'Qu’est-ce que Wealthsimple ?', a: 'Une entreprise canadienne de placement en ligne, avec une application et un site Web. Vous pouvez y ouvrir un REER, un CELIAPP ou un CELI sans vous rendre en succursale.' },
      { q: 'Mon argent est-il protégé ?', a: `Les comptes de placement sont détenus par Wealthsimple Investments Inc., membre de l’Organisme canadien de réglementation des investissements (OCRI), et sont protégés par le Fonds canadien de protection des investisseurs (FCPI), dans certaines limites, si la société fait faillite. L’argent d’un compte d’épargne enregistré de Wealthsimple est plutôt couvert par la SADC, jusqu’à ${F.money(r.cdicLimit)}, par l’intermédiaire de banques partenaires. Ni l’un ni l’autre ne couvre les pertes de placement, et la cryptomonnaie n’est pas couverte.` },
      { q: 'Faut-il beaucoup d’argent ou d’expérience en placement ?', a: 'Non. Ouvrir un compte ne coûte rien, vous choisissez combien y mettre, et vous pouvez garder l’argent en espèces pendant que vous apprenez. Si vous voulez de l’aide, un portefeuille géré choisit et gère les placements pour vous, moyennant des frais de gestion annuels.' },
      { q: `Comment fonctionne la prime de ${F.money(r.bonus)} ?`, a: `Si vous êtes nouveau client de Wealthsimple, inscrivez-vous par notre lien et déposez ou transférez au moins ${F.money(r.minDeposit)} provenant de l’extérieur de Wealthsimple dans les ${r.fundingDays} jours, sans les retirer : vous et MapleSavings recevez chacun ${F.money(r.bonus)}. La prime est versée dans un compte chèques Wealthsimple (vous avez ${r.chequingDays} jours pour en ouvrir un si vous n’en avez pas) et doit rester chez Wealthsimple pendant ${r.holdDays} jours. Les conditions de Wealthsimple s’appliquent et peuvent changer.` },
      { q: 'Puis-je plutôt m’inscrire dans l’application Wealthsimple ?', a: `Oui. Dans l’application, touchez l’icône du cadeau, choisissez d’entrer un code d’invitation et tapez notre code, ${r.code}. Entrez-le avant votre premier dépôt ou dans les ${r.codeDays} jours qui suivent. Après ce délai, il faudrait demander au service à la clientèle de Wealthsimple d’ajouter le parrainage, ce qu’il ne peut plus promettre une fois que ${r.supportDays} jours se sont écoulés depuis votre premier dépôt. Les mêmes conditions s’appliquent.` },
      { q: 'Dois-je absolument passer par Wealthsimple ?', a: 'Non. La plupart des banques et des applications de placement offrent le REER, le CELIAPP et le CELI, et les règles fiscales sont les mêmes partout. Nous vous dirigeons vers Wealthsimple parce qu’il est simple d’y commencer en ligne, et nous disons clairement que nous recevons une prime de parrainage.' },
    ],
  },
};
