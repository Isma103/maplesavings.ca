// Version française de ./disclosure.en.ts. Chaque condition de la prime vient de REFERRAL, comme en
// anglais; le vocabulaire suit les pages françaises de Wealthsimple (« approvisionner », « compte chèques »).
// Aucun partenariat n’est affirmé : MapleSavings est indépendant.   : espace insécable avant « : ; ? ! % $ ».
import type { Copy, DisclosureArgs } from './disclosure.en';
type X = DisclosureArgs;
const out = (href: string, text: string) => `<a href="${href}" rel="noopener noreferrer" target="_blank">${text}</a>`;

export const fr: Copy = {
  title: 'Divulgation du parrainage Wealthsimple',
  description: 'Comment MapleSavings est financé : un lien de parrainage Wealthsimple. Ce qu’il rapporte, ses conditions, et pourquoi il ne change jamais nos calculs.',
  h1: 'Divulgation du parrainage',
  eyebrow: 'Divulgation',
  quote: 'Certains liens de MapleSavings sont des liens de parrainage Wealthsimple. Si vous ouvrez et approvisionnez un compte par l’un d’eux et remplissez les conditions de Wealthsimple, Wealthsimple peut verser une prime à la personne qui gère MapleSavings (voir plus bas) et une à vous. C’est ainsi que ce site gratuit est financé.',
  offer: {
    h: 'L’offre actuelle',
    lead: (x: X) => `Selon les conditions de la promotion de parrainage de Wealthsimple (vérifiées le ${x.checked}), la personne qui parraine et le nouveau client peuvent chacun recevoir une <strong>prime en argent d’un montant déterminé au hasard, de ${x.F.money(x.bonusMin)} à ${x.F.money(x.bonusMax)}</strong>. Environ ${x.F.pct(x.bonusUsualShare)} des primes sont de ${x.F.money(x.bonusUsual[0])} ou de ${x.F.money(x.bonusUsual[1])}. Pour y être admissible, le nouveau client :`,
    conditions: (x: X) => [
      `est nouveau chez Wealthsimple, s’inscrit par le lien de parrainage (ou entre notre code de parrainage, <strong>${x.code}</strong>, dans l’application Wealthsimple avant son premier dépôt ou dans les ${x.codeDays} jours qui suivent), réside au Canada et a atteint l’âge de la majorité,`,
      `dépose ou transfère au moins ${x.F.money(x.minDeposit)} provenant de l’extérieur de Wealthsimple dans un compte Wealthsimple Courtage (placement autogéré), Placements gérés, Crypto ou chèques dans les ${x.fundingDays} jours, moins ce qu’il retire pendant cette période, et`,
      `révèle la prime dans l’application Wealthsimple et a un compte chèques Wealthsimple où la recevoir dans les ${x.claimDays} jours suivant son émission (après ce délai, elle expire). La prime doit rester chez Wealthsimple pendant ${x.holdDays} jours.`,
    ],
    accounts: 'Courtage, Placements gérés, Crypto et chèques sont les quatre types de compte que nomment les conditions de Wealthsimple. Le compte d’épargne enregistré de Wealthsimple, l’option en espèces seulement pour un REER, un CELI ou un CELIAPP, ne figure pas sur cette liste.',
    transfer: (x: X) => `Si vous transférez un REER, un CELI ou un CELIAPP existant d’une autre banque ou d’un autre courtier, cette institution peut vous facturer des frais de transfert. Wealthsimple ne les rembourse que si le transfert atteint ${x.F.money(x.transferFeeRefundMin)} ou plus et qu’il est effectué en un seul transfert.`,
    fees: (x: X) => `L’ouverture d’un compte est gratuite. Les portefeuilles gérés comportent des frais de gestion annuels de ${x.F.pct(x.managedFeeMin)} à ${x.F.pct(x.managedFeeMax)} du solde, selon votre catégorie de clients chez Wealthsimple, en plus des frais propres aux fonds (voir le ${out(x.feesUrlFr, 'barème des frais de Wealthsimple')}, vérifié le ${x.F.longDate(x.feesCheckedOn)}). Dans un compte autogéré, acheter des titres cotés aux bourses américaines à partir d’un compte en dollars canadiens entraîne des frais de conversion de ${x.F.pct(x.usTradeFxFee)} (voir le ${out(x.tradeFeesUrlFr, 'barème des frais du placement autogéré de Wealthsimple')}, vérifié le ${x.F.longDate(x.tradeFeesCheckedOn)}).`,
    person: (x: X) => `Selon ces conditions, la personne qui parraine est un particulier, et non une entreprise. MapleSavings est géré par une seule personne, Ismail (voir <a href="${x.L('/about/')}">À propos</a>), qui reçoit la prime versée à la personne qui parraine. Wealthsimple montre au nouveau client le nom de la personne qui l’a parrainé et, de la même façon, montre à la personne qui parraine le prénom de chaque personne qui s’inscrit avec son lien ou son code (voir la <a href="${x.L('/privacy/')}">politique de confidentialité</a>).`,
    tax: 'Les conditions de Wealthsimple précisent aussi qu’une prime comme celle-ci a des incidences fiscales dans la plupart des cas et que Wealthsimple n’émet aucun feuillet fiscal pour une prime versée dans un compte non enregistré : il vous revient donc de la déclarer, s’il y a lieu.',
    permitted: 'Selon les conditions de Wealthsimple, les recommandations sont réservées aux amis et aux membres de la famille que la personne qui parraine connaît personnellement, et Wealthsimple peut disqualifier une personne qui ne respecte pas ses règles et retenir ou reprendre la récompense. Ce lien est public : ne comptez donc pas sur une prime pour décider d’ouvrir un compte.',
    change: (x: X) => `Wealthsimple peut modifier l’offre ou y mettre fin en tout temps. Ses propres conditions s’appliquent toujours : ${out(x.termsUrl, 'modalités de la Promotion de recommandation Wealthsimple (récompenses variables)')}.`,
  },
  unchanged: {
    h: 'Ce que le parrainage ne change pas',
    items: [
      'Les calculs sont produits par notre propre moteur, à partir de sources officielles (l’ARC, Revenu Québec et les gouvernements provinciaux). Wealthsimple ne les voit pas, ne les fournit pas et ne les révise pas.',
      'Vous n’avez jamais besoin d’un compte pour utiliser un calculateur. Les économies d’impôt que nous montrons s’appliquent chez tout fournisseur qui offre le REER et le CELIAPP.',
      'Nous ne transmettons à Wealthsimple rien de ce que vous tapez. Le lien ne contient que notre code de parrainage.',
    ],
  },
  independent: {
    h: 'Nous sommes indépendants',
    p: 'MapleSavings n’appartient pas à Wealthsimple, à l’Agence du revenu du Canada ni à Revenu Québec, n’y est pas affilié et n’est pas approuvé par eux, et n’est inscrit comme courtier ou conseiller auprès d’aucun organisme de réglementation des valeurs mobilières. Les opinions exprimées sur ce site sont les nôtres, et non celles de Wealthsimple. Comparez les fournisseurs et choisissez ce qui vous convient. Ce qui change de l’un à l’autre, ce sont surtout les frais (pour ouvrir un compte, pour faire des opérations, pour transférer un compte ailleurs, et les frais annuels des portefeuilles gérés), les comptes offerts, la possibilité de garder de l’argent en espèces, la protection de votre argent (le Fonds canadien de protection des investisseurs, ou FCPI, pour les comptes de placement ; la Société d’assurance-dépôts du Canada, ou SADC, pour les dépôts admissibles) et la facilité d’utilisation de leur application. L’économie d’impôt est la même partout. Rien sur ce site ne constitue un conseil en placement, un conseil fiscal ou un avis juridique.',
    reason: (x: X) => `Comme nous recevons une prime quand vous ouvrez et approvisionnez un compte par notre lien, nous avons une raison de vous diriger vers Wealthsimple. C’est pourquoi aucun chiffre d’impôt sur ce site ne dépend de l’endroit où vous ouvrez un compte. Wealthsimple publie sa propre ${out(x.arrangementUrl, 'divulgation de l’entente de recommandation')}.`,
    trademark: 'Wealthsimple est une marque déposée de Wealthsimple Technologies Inc.',
    sponsored: 'Les liens de parrainage de ce site portent l’attribut <code>rel="sponsored"</code> pour les moteurs de recherche.',
  },
};
