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
  short: 'Des estimations d’impôt gratuites, à titre informatif seulement. Ce ne sont pas des conseils fiscaux, financiers ou juridiques. Les résultats peuvent différer de votre avis de cotisation officiel. Utiliser ce site signifie que vous acceptez les présentes conditions.',
  alsoIn: (x) => `Ces conditions existent aussi <a href="${x.other}" hreflang="en-CA" data-lang-switch>en anglais</a>.`,
  clauses: (x: X) => [
    {
      h: 'Acceptation des présentes conditions',
      p: `En utilisant MapleSavings.ca (« MapleSavings », « nous », « notre »), vous acceptez les présentes conditions. Si vous ne les acceptez pas, veuillez ne pas utiliser le site. Questions : ${mail(x)}.`,
    },
    {
      h: 'Aucun conseil professionnel',
      p: 'Ce site est fourni <strong>uniquement à des fins d’information générale et d’éducation</strong>. Rien ici ne constitue un conseil fiscal, financier, de placement, comptable ou juridique, ni ne remplace un professionnel qualifié qui connaît votre situation personnelle. Avant toute décision sur des cotisations à un REER (régime enregistré d’épargne-retraite) ou à un CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété), sur votre déclaration de revenus ou sur vos placements, consultez un fiscaliste qualifié ou un conseiller financier.',
    },
    {
      h: 'Estimations seulement : limites de l’exactitude',
      p: `<strong>Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation.</strong> Nos calculateurs utilisent les taux fédéraux et provinciaux publiés (voir notre <a href="${x.L('/methodology/')}">page Méthodologie</a>), mais ils simplifient les situations fiscales réelles. Ils ne tiennent pas compte de tous les crédits, déductions ou sources de revenus qui pourraient s’appliquer à vous. Nous ne garantissons pas qu’un résultat soit complet, exact ou applicable à votre situation.`,
    },
    {
      h: 'Aucun lien avec l’ARC',
      p: 'Nous <strong>ne sommes ni affiliés à l’Agence du revenu du Canada (ARC), ni approuvés par elle, ni liés à elle</strong>, ni à Revenu Québec, ni à aucun autre organisme gouvernemental. Nos résultats ne sont pas des avis de cotisation officiels et n’ont aucune valeur juridique.',
    },
    {
      h: 'Liens de parrainage',
      p: `Nous pouvons recevoir une prime si vous ouvrez et approvisionnez un compte par certains liens (voir notre <a href="${x.L('/disclosure/')}">page Divulgation</a>). Tout compte ouvert auprès d’un tiers comme Wealthsimple est régi par les conditions de ce tiers. MapleSavings n’est ni affilié à Wealthsimple ni approuvé par elle, et n’est pas un courtier ni un conseiller inscrit.`,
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
      p: 'Nous ne sommes pas responsables du contenu, de l’exactitude ou des pratiques des sites de tiers vers lesquels nous menons (comme l’ARC et Wealthsimple). À part les liens de parrainage décrits plus haut, les liens sont fournis par commodité et n’impliquent aucune approbation de notre part.',
    },
    {
      h: 'Modifications du site et des présentes conditions',
      p: 'Nous pouvons mettre à jour, modifier ou cesser d’offrir toute partie du site en tout temps, sans préavis. Si nous apportons des modifications importantes aux présentes conditions, nous mettrons à jour la date en haut de cette page. Utiliser le site après des modifications signifie que vous acceptez les conditions mises à jour.',
    },
    {
      h: 'Loi applicable',
      p: 'Les présentes conditions sont régies par les lois applicables au Canada. Si une disposition des présentes conditions est jugée inexécutoire, les autres dispositions demeurent en vigueur.',
    },
  ],
};
