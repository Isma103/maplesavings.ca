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
  quote: 'Si vous ouvrez et approvisionnez un compte Wealthsimple par notre lien, Wealthsimple peut nous verser une prime, et une à vous.',
  offer: {
    h: 'L’offre actuelle',
    lead: (x: X) => `D’après les conditions de Wealthsimple, vérifiées le ${x.checked}. Le nouveau client doit remplir ces conditions :`,
    rows: (x: X): [string, string][] => [
      ['Prime', `Au hasard, de ${x.F.money(x.bonusMin)} à ${x.F.money(x.bonusMax)} chacun`],
      ['Prime habituelle', `${x.F.money(x.bonusUsual[0])} ou ${x.F.money(x.bonusUsual[1])} (environ ${x.F.pct(x.bonusUsualShare)})`],
      ['Dépôt', `${x.F.money(x.minDeposit)} ou plus en ${x.fundingDays} jours`],
      ['Garantie', 'Non'],
    ],
    conditions: (x: X) => [
      `il est nouveau chez Wealthsimple, réside au Canada, a l’âge de la majorité et s’inscrit par le lien (ou entre notre code, <strong>${x.code}</strong>, dans l’application avant son premier dépôt ou dans les ${x.codeDays} jours qui suivent) ;`,
      `il dépose ou transfère au moins ${x.F.money(x.minDeposit)} provenant de l’extérieur de Wealthsimple dans un compte Wealthsimple Courtage (placement autogéré), Placements gérés, Crypto ou chèques dans les ${x.fundingDays} jours, moins ce qu’il retire pendant cette période ;`,
      `il révèle la prime dans l’application, avec un compte chèques Wealthsimple où la recevoir, dans les ${x.claimDays} jours suivant son émission. Elle doit ensuite rester chez Wealthsimple pendant ${x.holdDays} jours.`,
    ],
    accounts: 'Le compte d’épargne enregistré de Wealthsimple, l’option en espèces seulement pour un REER, un CELI ou un CELIAPP, ne figure pas sur cette liste.',
    transfer: (x: X) => `Si vous transférez un compte d’une autre institution, elle peut facturer des frais de transfert. Wealthsimple ne les rembourse que pour un seul transfert de ${x.F.money(x.transferFeeRefundMin)} ou plus.`,
    fees: (x: X) => `Ouvrir un compte est gratuit. Les portefeuilles gérés coûtent de ${x.F.pct(x.managedFeeMin)} à ${x.F.pct(x.managedFeeMax)} du solde par année, selon votre catégorie de clients, plus les frais propres aux fonds (${out(x.feesUrlFr, 'barème des frais')}, vérifié le ${x.F.longDate(x.feesCheckedOn)}). Dans un compte autogéré, acheter des titres cotés aux bourses américaines à partir d’un compte en dollars canadiens coûte ${x.F.pct(x.usTradeFxFee)} en frais de conversion (${out(x.tradeFeesUrlFr, 'barème des frais du placement autogéré')}, vérifié le ${x.F.longDate(x.tradeFeesCheckedOn)}).`,
    person: (x: X) => `La prime de la personne qui parraine va à Ismail, qui gère seul MapleSavings (voir <a href="${x.L('/about/')}">À propos</a>). Wealthsimple montre au nouveau client le nom de la personne qui l’a parrainé, et montre à la personne qui parraine le prénom de chaque personne qui s’inscrit avec son lien ou son code (voir la <a href="${x.L('/privacy/')}">politique de confidentialité</a>).`,
    tax: 'Selon les conditions de Wealthsimple, une telle prime a des incidences fiscales dans la plupart des cas. Aucun feuillet fiscal n’est émis pour une prime versée dans un compte non enregistré : il vous revient de la déclarer, s’il y a lieu.',
    permitted: 'Selon les conditions de Wealthsimple, les recommandations sont réservées aux amis et à la famille que la personne qui parraine connaît personnellement. Wealthsimple peut disqualifier une personne qui ne respecte pas ses règles et retenir ou reprendre la récompense. Ce lien est public : ne comptez donc pas sur une prime.',
    more: 'Qui gère le site, et qui voit quoi',
    feesH: 'Les frais de Wealthsimple',
    conditionsH: 'Toutes les conditions',
    change: (x: X) => `Wealthsimple peut modifier l’offre ou y mettre fin en tout temps. Ses propres conditions s’appliquent toujours : ${out(x.termsUrl, 'modalités de la Promotion de recommandation Wealthsimple (récompenses variables)')}.`,
  },
  unchanged: {
    h: 'Ce que le parrainage ne change pas',
    items: [
      'Nos calculs viennent de sources officielles. Wealthsimple ne les voit pas, ne les fournit pas et ne les révise pas.',
      'Vous n’avez jamais besoin d’un compte pour utiliser un calculateur, et l’économie d’impôt est la même partout.',
      'Nous ne transmettons à Wealthsimple rien de ce que vous tapez. Le lien ne contient que notre code de parrainage.',
    ],
  },
  independent: {
    h: 'Nous sommes indépendants',
    p: 'MapleSavings n’appartient pas à Wealthsimple, à l’Agence du revenu du Canada ni à Revenu Québec, n’y est pas affilié et n’est pas approuvé par eux. Il n’est inscrit comme courtier ou conseiller auprès d’aucun organisme de réglementation des valeurs mobilières. Les opinions exprimées ici sont les nôtres. Rien sur ce site ne constitue un conseil en placement, un conseil fiscal ou un avis juridique. Comparez les fournisseurs : les frais, les comptes offerts, la protection de votre argent (FCPI pour les comptes de placement, SADC pour les dépôts admissibles) et la facilité d’utilisation de leur application.',
    reason: (x: X) => `Nous recevons une prime quand vous ouvrez et approvisionnez un compte par notre lien : nous avons donc une raison de vous diriger vers Wealthsimple. Aucun chiffre d’impôt sur ce site ne dépend de l’endroit où vous ouvrez un compte. Wealthsimple publie sa propre ${out(x.arrangementUrl, 'divulgation de l’entente de recommandation')}.`,
    trademark: 'Wealthsimple est une marque déposée de Wealthsimple Technologies Inc.',
    sponsored: 'Les liens de parrainage de ce site portent l’attribut <code>rel="sponsored"</code> pour les moteurs de recherche.',
  },
};
