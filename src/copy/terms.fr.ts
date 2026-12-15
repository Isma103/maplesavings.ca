// Version française de ./terms.en.ts : une traduction fidèle, clause par clause, dans le même ordre. Aucune
// clause ajoutée ni retirée; la limitation de responsabilité et la loi applicable disent exactement ce que
// dit l’anglais. La phrase sur les estimations est celle de tous les calculateurs (docs/FRENCH.md).
//   : espace insécable avant « : ; ? ! % $ » et dans les « ».
import type { Copy, TermsArgs } from './terms.en';
type X = TermsArgs;
const mail = (x: X) => `<a href="mailto:${x.email}">${x.email}</a>`;

export const fr: Copy = {
  title: 'Conditions d’utilisation',
  description: 'Conditions d’utilisation de MapleSavings : des estimations d’impôt gratuites, à titre informatif, et non des conseils fiscaux, financiers ou juridiques.',
  h1: 'Conditions d’utilisation',
  eyebrow: 'Conditions',
  short: 'En bref : MapleSavings fournit gratuitement des estimations d’impôt, à titre informatif seulement. Ce ne sont pas des conseils fiscaux, financiers ou juridiques, et les résultats peuvent différer de votre avis de cotisation officiel. Utiliser ce site signifie que vous acceptez les présentes conditions.',
  alsoIn: (x) => `Ces conditions existent aussi <a href="${x.other}" hreflang="en-CA" data-lang-switch>en anglais</a>.`,
  clauses: (x: X) => [
    {
      h: 'Acceptation des présentes conditions',
      p: `En accédant à MapleSavings.ca (« MapleSavings », « nous », « notre ») ou en l’utilisant, vous acceptez les présentes conditions d’utilisation. Si vous ne les acceptez pas, veuillez ne pas utiliser le site. Pour toute question sur ces conditions, écrivez-nous à ${mail(x)}.`,
    },
    {
      h: 'Aucun conseil professionnel',
      p: 'Les calculateurs et le contenu de ce site sont fournis <strong>uniquement à des fins d’information générale et d’éducation</strong>. Rien sur ce site ne constitue un conseil fiscal, financier, de placement, comptable ou juridique, et rien sur ce site ne devrait remplacer les conseils d’un professionnel qualifié qui connaît votre situation personnelle. Avant de prendre des décisions sur des cotisations à un REER (régime enregistré d’épargne-retraite) ou à un CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété), sur la production de votre déclaration de revenus ou sur vos placements, consultez un fiscaliste qualifié ou un conseiller financier.',
    },
    {
      h: 'Estimations seulement : limites de l’exactitude',
      p: `<strong>Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation.</strong> Nos calculateurs utilisent les paliers et les taux d’imposition fédéraux et provinciaux publiés (les sources sont indiquées sur notre <a href="${x.L('/methodology/')}">page Méthodologie</a>), mais ils simplifient les situations fiscales réelles. Entre autres limites, les calculateurs ne tiennent pas compte de tous les crédits, déductions ou sources de revenus qui pourraient s’appliquer à vous. Même si nous travaillons à garder les données fiscales exactes et à jour, nous ne garantissons pas qu’un résultat soit complet, exact ou applicable à votre situation.`,
    },
    {
      h: 'Aucun lien avec l’ARC',
      p: 'MapleSavings est un site Web indépendant. Nous <strong>ne sommes ni affiliés à l’Agence du revenu du Canada (ARC), ni approuvés par elle, ni liés à elle</strong>, et il en va de même pour Revenu Québec et pour tout autre organisme gouvernemental. Les résultats de nos calculateurs ne sont pas des avis de cotisation officiels et n’ont aucune valeur juridique.',
    },
    {
      h: 'Liens de parrainage',
      p: `Certains liens de ce site sont des liens de parrainage : nous pouvons recevoir une prime si vous ouvrez et approvisionnez un compte par l’un d’eux. C’est expliqué en détail sur notre <a href="${x.L('/disclosure/')}">page Divulgation</a>. Tout compte que vous ouvrez auprès d’un tiers comme Wealthsimple est régi par les conditions de ce tiers, et non par les nôtres. MapleSavings n’est ni affilié à Wealthsimple ni approuvé par elle, et n’est pas un courtier ni un conseiller inscrit.`,
    },
    {
      h: 'Limitation de responsabilité',
      p: 'Dans toute la mesure permise par la loi applicable, MapleSavings et son exploitant ne pourront être tenus responsables d’aucune perte ni d’aucun dommage (y compris la perte de profits, les pénalités fiscales, les frais d’intérêts ou les pertes de placement) découlant de votre utilisation de ce site ou de ses calculateurs, ou du fait que vous vous y êtes fié. Vous utilisez le site à vos propres risques et vous êtes seul responsable des décisions que vous prenez en vous fondant sur ses résultats.',
    },
    {
      h: 'Propriété intellectuelle',
      p: 'Sauf indication contraire, le contenu, la conception et le code de MapleSavings.ca appartiennent à l’exploitant du site. Vous pouvez utiliser les calculateurs à des fins personnelles et non commerciales. Vous ne pouvez pas extraire de façon automatisée, republier ni redistribuer le contenu ou le code du site sans autorisation.',
    },
    {
      h: 'Liens vers des sites de tiers',
      p: 'Ce site contient des liens vers des sites Web de tiers (comme la documentation de l’ARC et Wealthsimple). Nous ne sommes pas responsables du contenu, de l’exactitude ou des pratiques d’aucun site de tiers. À part les liens de parrainage Wealthsimple décrits plus haut, les liens sont fournis par commodité et n’impliquent aucune approbation de notre part.',
    },
    {
      h: 'Modifications du site et des présentes conditions',
      p: 'Nous pouvons mettre à jour, modifier ou cesser d’offrir toute partie du site en tout temps, sans préavis. Si nous apportons des modifications importantes aux présentes conditions, nous mettrons à jour la date indiquée en haut de cette page. Le fait de continuer à utiliser le site après des modifications vaut acceptation des conditions mises à jour.',
    },
    {
      h: 'Loi applicable',
      p: 'Les présentes conditions sont régies par les lois applicables au Canada. Si une disposition des présentes conditions est jugée inexécutoire, les autres dispositions demeurent en vigueur.',
    },
  ],
};
