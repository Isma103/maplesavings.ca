// Version française de ./privacy.en.ts : elle dit exactement ce que dit l’anglais, ni plus ni moins, et doit
// changer en même temps que lui. Vocabulaire de la Loi sur la protection des renseignements personnels dans
// le secteur privé (RLRQ, c. P-39.1) : « renseignements personnels », « personne responsable de la protection
// des renseignements personnels », « rectifier », « communiquer ». « Témoin » pour cookie. Le témoin
// cf_clearance de Cloudflare est décrit exactement comme en anglais. Les libellés entre « » sont ceux des
// boutons du site en français : s’ils changent, changez-les ici aussi.
//   : espace insécable avant « : ; ? ! % $ », dans les « » et entre un nombre et son unité.
import type { Copy, PrivacyArgs } from './privacy.en';
type X = PrivacyArgs;
const mail = (x: X) => `<a href="mailto:${x.email}">${x.email}</a>`;
const out = (href: string, text: string) => `<a href="${href}" rel="noopener noreferrer" target="_blank">${text}</a>`;

export const fr: Copy = {
  title: 'Politique de confidentialité',
  description: 'Vos calculs restent dans votre navigateur : nous ne recevons jamais vos chiffres. Aucune publicité et, en temps normal, aucun témoin (cookie).',
  h1: 'Politique de confidentialité',
  eyebrow: 'Confidentialité',
  short: 'Ce que vous tapez dans un calculateur reste sur votre appareil. Il n’y a ni publicité ni témoin (cookie) de notre part. Nous comptons les visites sans jamais noter votre nom, votre adresse IP ni ce que vous tapez.',
  alsoIn: (x) => `Cette politique existe aussi <a href="${x.other}" hreflang="en-CA" data-lang-switch>en anglais</a>.`,
  toc: 'Sur cette page',
  inputs: {
    h: 'Ce que vous entrez dans les calculateurs',
    p: 'Chaque calcul se fait dans votre navigateur. Votre revenu, vos cotisations et vos autres données ne sont jamais envoyés à notre serveur ni à un autre, et ne sont jamais enregistrés dans des témoins.',
  },
  session: {
    h: 'Les chiffres gardés d’une page à l’autre',
    p: 'Le site garde les quelques chiffres que vous entrez (comme votre revenu, votre province et le montant épargné) dans le stockage de session de votre navigateur, pour vous éviter de les retaper. Ils restent sur votre appareil, et nous ne pouvons pas les lire. Le navigateur les efface quand vous fermez l’onglet. « Recommencer » sur la page d’accueil ou « Oublier » dans un calculateur les efface plus tôt.',
  },
  share: {
    h: 'Les liens de scénario partagés',
    p: '« Copier un lien vers ce scénario » ou « Copier un lien vers ce plan » inscrit vos données dans le lien, après le signe <code>#</code>. Les navigateurs n’envoient jamais cette partie à un serveur Web : nous ne la recevons donc pas. Toute personne à qui vous donnez le lien peut voir ces chiffres.',
  },
  cookies: {
    h: 'Témoins (cookies)',
    p: 'MapleSavings ne dépose aucun témoin qui lui soit propre. Rien ici n’utilise de témoins à des fins publicitaires ou pour vous suivre d’un site à l’autre.',
    cloudflare: 'En temps normal, Cloudflare, le réseau par lequel le site est diffusé, ne dépose aucun témoin non plus. Si ses systèmes de sécurité demandent un jour à votre navigateur de passer une vérification (par exemple pendant une attaque contre le site), Cloudflare peut déposer un témoin de sécurité, <code>cf_clearance</code>, pour en retenir le résultat. Vous pouvez le bloquer ou le supprimer, et les calculateurs fonctionnent de la même façon.',
  },
  hosting: {
    h: 'Hébergement',
    p: 'Le site est hébergé par Vercel et diffusé par Cloudflare. Les deux traitent les données habituelles d’une requête (comme l’adresse IP et le type de navigateur) pour transmettre les pages et protéger le site. Si une page ou un fichier ne se charge pas, Chrome, Edge et les navigateurs semblables envoient un court rapport d’erreur à Cloudflare (à <code>a.nel.cloudflare.com</code>). Il contient l’adresse en cause (sans ce qui suit un <code>#</code>), la page d’où elle a été demandée, le type d’erreur et le temps écoulé. Cloudflare affirme ne pas enregistrer votre adresse IP à partir de ces rapports. Nous n’utilisons ni Google Analytics ni aucun traceur publicitaire.',
  },
  stats: {
    h: 'Statistiques de visite',
    p: 'Deux outils sans témoins comptent les visites et mesurent la vitesse, et notre propre journal des visites montre comment le site est utilisé. Aucun d’eux ne reçoit ce que vous tapez. Ce qui suit un <code>#</code> ou un <code>?</code> dans l’adresse d’une page est retiré, sauf les balises de campagne de nos propres liens (comme <code>utm_source=instagram</code>).',
    items: (x) => [
      `<strong>Vercel Web Analytics</strong> enregistre l’adresse de la page, le site d’où vous venez, votre navigateur, votre système d’exploitation, votre type d’appareil et votre pays. Il transforme votre adresse IP et les détails de votre navigateur en un identifiant temporaire, supprimé après ${x.vercelHours} heures : nous voyons des totaux, jamais des personnes. Avec un signal Do Not Track ou Global Privacy Control, nous ne le chargeons pas du tout.`,
      `<strong>Notre propre journal des visites</strong> montre quelles pages aident les gens et où ils bloquent. Il note le site d’où vous venez (son nom seulement, comme google.com) et les balises de campagne de nos propres liens. Il note votre type d’appareil, la taille de votre fenêtre, la famille de votre navigateur et de votre système d’exploitation, et votre langue. Il note votre pays et votre province ou État, que Cloudflare détermine pour nous (votre adresse IP n’est jamais conservée). Sur chaque page, il note le temps que vous y passez, jusqu’où vous la faites défiler, les parties que vous voyez, et les boutons, liens et champs de calculateur que vous utilisez, par leur nom, y compris si vous suivez un lien vers Wealthsimple. Il ignore les cases à cocher et les listes déroulantes. Il note la vitesse et la stabilité du chargement de la page, par catégories de rapide à lente. Il note si la page a reçu la moindre interaction, ce qui aide à écarter les visites automatisées. Quand un script échoue, il note le type d’erreur et l’endroit dans notre code, jamais le message d’erreur. Il ne lit jamais ce que vous tapez, les réponses que vous obtenez ni aucun autre chiffre de la page. Un code aléatoire, gardé dans le stockage de session de votre navigateur, regroupe les pages d’une même visite. Le navigateur l’efface quand vous fermez l’onglet : une visite ne peut donc être reliée à une autre, et nous ne cherchons jamais à relier une visite à une personne. Il ne dépose aucun témoin. Cloudflare nous indique de quel réseau provient une requête. Nous notons seulement s’il s’agit de celui d’un hébergeur, jamais le réseau. Les données sont conservées dans notre propre base de données chez Cloudflare, ne sont jamais vendues ni communiquées, et sont supprimées après ${x.retentionMonths} mois. Les totaux quotidiens, sans code de visite, sont conservés plus longtemps. Avec un signal Do Not Track ou Global Privacy Control, il n’envoie rien.`,
      '<strong>Cloudflare Web Analytics</strong> mesure la vitesse de chargement de la plupart des pages (pas les pages d’accueil, en français et en anglais). Pour chaque page vue, il envoie à Cloudflare l’adresse de la page et de la précédente (sans ce qui suit un <code>?</code> ou un <code>#</code>), les temps de chargement, les versions de votre navigateur et de votre système d’exploitation, et un code aléatoire qui ne sert que pour cette page vue. Cloudflare l’ajoute aux pages qui passent par son réseau : il ne tient donc pas compte de ces deux signaux du navigateur. Cloudflare affirme ne pas s’en servir pour suivre les gens d’un site à l’autre.',
    ],
    after: 'Nous utilisons ces données pour savoir quelles pages aident les gens et quoi améliorer. Pour désactiver Vercel Web Analytics et notre journal des visites, ouvrez une fois <code>maplesavings.ca/?analytics=off</code> (<code>?analytics=on</code> les réactive). Votre navigateur garde ce choix dans son stockage local, sur votre appareil. Vercel, Cloudflare et Google (qui héberge nos courriels) sont établies aux États-Unis : ces renseignements peuvent donc être traités ou conservés à l’extérieur du Québec et du Canada.',
  },
  fonts: {
    h: 'Polices de caractères',
    p: 'Nos polices viennent de notre propre domaine. Aucune demande de police n’est envoyée à Google ni à d’autres tiers.',
  },
  wealthsimple: {
    h: 'Liens vers Wealthsimple',
    p: (x) => `Quand vous suivez un lien de parrainage, c’est la politique de confidentialité de Wealthsimple qui s’applique. Le lien ne transmet que notre code de parrainage. Si vous vous inscrivez avec notre lien ou notre code, Wealthsimple montre votre prénom à la personne qui gère MapleSavings, dans son historique des invitations, comme à toute personne qui parraine. Il nous sert seulement à savoir qu’un parrainage a eu lieu. Nous ne vous contactons pas, nous ne le copions nulle part et nous ne rapprochons jamais un prénom d’une visite. Nous ne comparons que des totaux, comme les inscriptions créditées et les liens de parrainage suivis. Consultez la <a href="${x.L('/disclosure/')}">divulgation du parrainage</a>.`,
  },
  language: {
    h: 'Langue',
    p: 'La langue d’une page, c’est son adresse : l’anglais à <code>maplesavings.ca/</code>, le français à <code>maplesavings.ca/fr/</code>. Le site ne choisit pas la langue d’après les paramètres de votre navigateur, et rien ne garde votre choix.',
  },
  email: {
    h: 'Courriel',
    p: (x) => `Si vous écrivez à ${mail(x)}, le service de transfert de Cloudflare achemine le message vers notre boîte Gmail (Google). Nous le gardons seulement pour vous répondre, nous ne vous ajoutons jamais à une liste et nous ne communiquons jamais votre adresse.`,
  },
  responsible: {
    h: 'Qui est responsable de vos renseignements',
    p: (x) => `La personne responsable de la protection des renseignements personnels de MapleSavings est son propriétaire. Envoyez vos questions, demandes et plaintes à ${mail(x)}.`,
  },
  rights: {
    h: 'Vos droits',
    p: (x) => `Vous pouvez nous demander si nous détenons des renseignements personnels à votre sujet, en obtenir une copie, et nous demander de les rectifier ou de les supprimer. Vous pouvez aussi retirer votre consentement, par exemple en désactivant le journal des visites comme expliqué plus haut. En pratique, nous ne pourrions détenir qu’un courriel que vous nous avez envoyé ou le prénom que Wealthsimple nous montre si vous vous êtes inscrit avec notre lien ou notre code. Écrivez à l’adresse ci-dessus ; nous répondons par écrit dans un délai de ${x.replyDays} jours. Si notre réponse ne vous satisfait pas, vous pouvez porter plainte auprès de la ${out(x.caiUrl, 'Commission d’accès à l’information du Québec (CAI)')} ou du ${out(x.opcUrl, 'Commissariat à la protection de la vie privée du Canada')}. Ces droits viennent de la Loi sur la protection des renseignements personnels dans le secteur privé du Québec (RLRQ, c. P-39.1), modernisée par la Loi 25, et de la Loi sur la protection des renseignements personnels et les documents électroniques (LPRPDE) du Canada.`,
  },
};
