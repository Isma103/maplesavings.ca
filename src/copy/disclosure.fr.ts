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
  quote: 'Certains liens de MapleSavings sont des liens de parrainage Wealthsimple. Si vous ouvrez et approvisionnez un compte par l’un d’eux, Wealthsimple verse une prime à MapleSavings et vous en verse une aussi. C’est ainsi que ce site gratuit est financé.',
  offer: {
    h: 'L’offre actuelle',
    lead: (x: X) => `Selon les conditions de la promotion de parrainage de Wealthsimple (vérifiées le ${x.checked}), la personne qui parraine et le nouveau client reçoivent chacun une <strong>prime en argent de ${x.F.money(x.bonus)}</strong> lorsque le nouveau client :`,
    conditions: (x: X) => [
      `est nouveau chez Wealthsimple, s’inscrit par le lien de parrainage (ou entre notre code de parrainage, <strong>${x.code}</strong>, dans l’application Wealthsimple avant son premier dépôt ou dans les ${x.codeDays} jours qui suivent), réside au Canada et a atteint l’âge de la majorité,`,
      `dépose ou transfère au moins ${x.F.money(x.minDeposit)} provenant de l’extérieur de Wealthsimple dans les ${x.fundingDays} jours, en tenant compte de ce qu’il retire pendant cette période, et`,
      `a un compte chèques Wealthsimple pour recevoir la prime, ou en ouvre un dans les ${x.chequingDays} jours suivant l’avis de Wealthsimple (après ce délai, la prime est perdue). La prime doit rester chez Wealthsimple pendant ${x.holdDays} jours.`,
    ],
    person: (x: X) => `Selon ces conditions, la personne qui parraine est un particulier, et non une entreprise. MapleSavings est géré par une seule personne, Ismail (voir <a href="${x.L('/about/')}">À propos</a>), qui reçoit la prime versée à la personne qui parraine. Wealthsimple montre au nouveau client le nom de la personne qui l’a parrainé.`,
    tax: 'Les conditions de Wealthsimple précisent aussi qu’une prime comme celle-ci a des incidences fiscales dans la plupart des cas et que Wealthsimple n’émet aucun feuillet fiscal pour une prime versée dans un compte non enregistré : il vous revient donc de la déclarer, s’il y a lieu.',
    change: (x: X) => `Wealthsimple peut modifier l’offre ou y mettre fin en tout temps. Ses propres conditions s’appliquent toujours : ${out(x.termsUrl, 'modalités de la promotion « Invitez des ami·es à Wealthsimple »')}.`,
  },
  unchanged: {
    h: 'Ce que le parrainage ne change pas',
    items: [
      'Les calculs sont produits par notre propre moteur, à partir des données de l’ARC et de Revenu Québec. Wealthsimple ne les voit pas, ne les fournit pas et ne les révise pas.',
      'Vous n’avez jamais besoin d’un compte pour utiliser un calculateur. Les économies d’impôt que nous montrons s’appliquent chez tout fournisseur qui offre le REER et le CELIAPP.',
      'Nous ne transmettons à Wealthsimple rien de ce que vous tapez. Le lien ne contient que notre code de parrainage.',
    ],
  },
  independent: {
    h: 'Nous sommes indépendants',
    p: 'MapleSavings n’appartient pas à Wealthsimple, à l’Agence du revenu du Canada ni à Revenu Québec, n’y est pas affilié et n’est pas approuvé par eux, et n’est inscrit comme courtier ou conseiller auprès d’aucun organisme de réglementation des valeurs mobilières. Les opinions exprimées sur ce site sont les nôtres, et non celles de Wealthsimple. Comparez les fournisseurs et choisissez ce qui vous convient. Rien sur ce site ne constitue un conseil en placement, un conseil fiscal ou un avis juridique.',
    reason: (x: X) => `Comme nous recevons une prime quand vous ouvrez un compte par notre lien, nous avons une raison de vous diriger vers Wealthsimple. C’est pourquoi aucun chiffre d’impôt sur ce site ne dépend de l’endroit où vous ouvrez un compte. Wealthsimple publie sa propre ${out(x.arrangementUrl, 'divulgation de l’entente de recommandation')}.`,
    trademark: 'Wealthsimple est une marque déposée de Wealthsimple Technologies Inc.',
    sponsored: 'Les liens de parrainage de ce site portent l’attribut <code>rel="sponsored"</code> pour les moteurs de recherche.',
  },
};
