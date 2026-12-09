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
  short: 'En bref : ce que vous tapez dans un calculateur reste sur votre appareil. Il n’y a ni publicité, ni pixel de suivi, ni témoin (cookie) de notre part. Nous tenons un registre de l’utilisation des pages qui ne contient jamais votre nom, votre adresse IP ni rien de ce que vous tapez. En temps normal, Cloudflare, le réseau qui diffuse le site, ne dépose aucun témoin non plus ; il ne peut en déposer un que si ses systèmes de sécurité demandent à votre navigateur de passer une vérification.',
  alsoIn: (x) => `Cette politique existe aussi <a href="${x.other}" hreflang="en-CA" data-lang-switch>en anglais</a>.`,
  toc: 'Sur cette page',
  inputs: {
    h: 'Ce que vous entrez dans les calculateurs',
    p: 'Chaque calcul s’effectue en JavaScript dans votre navigateur. Votre revenu, vos cotisations et vos autres données ne sont jamais envoyés à notre serveur ni à celui de qui que ce soit, et ne sont jamais enregistrés dans des témoins.',
  },
  session: {
    h: 'Les chiffres qui vous suivent d’une page à l’autre',
    p: 'Pour que vous n’ayez pas à retaper votre revenu dans chaque calculateur, le site garde les quelques chiffres que vous entrez (comme votre revenu, votre province et le montant que vous épargnez) dans le stockage de session de votre navigateur. Ce stockage appartient à l’onglet du navigateur que vous utilisez : il se trouve uniquement sur votre appareil, nous ne pouvons pas le lire, et le navigateur l’efface quand vous fermez l’onglet. Vous pouvez l’effacer plus tôt avec « Recommencer » sur la page d’accueil ou « Oublier » dans un calculateur.',
  },
  share: {
    h: 'Les liens de scénario partagés',
    p: 'Si vous choisissez « Copier un lien vers ce scénario » dans un calculateur, ou « Copier un lien vers ce plan » sur la page d’accueil, vos données sont inscrites dans le lien, après le signe <code>#</code>. Les navigateurs n’envoient jamais cette partie d’un lien à un serveur Web : nous ne la recevons donc pas. Toute personne à qui vous donnez le lien peut voir ces chiffres ; ne le partagez qu’avec des personnes en qui vous avez confiance.',
  },
  cookies: {
    h: 'Témoins (cookies)',
    p: 'MapleSavings ne dépose aucun témoin qui lui soit propre, et rien ici n’utilise de témoins à des fins publicitaires ou pour vous suivre d’un site à l’autre.',
    cloudflare: 'En temps normal, Cloudflare, le réseau par lequel le site est diffusé, ne dépose aucun témoin non plus. Si ses systèmes de sécurité demandent un jour à votre navigateur de passer une vérification (par exemple pendant une attaque contre le site), Cloudflare peut déposer un témoin de sécurité, <code>cf_clearance</code>, pour en retenir le résultat. Nos pages n’y écrivent jamais rien. Vous pouvez le bloquer ou le supprimer dans les paramètres de votre navigateur, et les calculateurs fonctionnent de la même façon.',
  },
  hosting: {
    h: 'Hébergement',
    p: 'Le site est hébergé par Vercel et diffusé par Cloudflare, qui traitent les données habituelles d’une requête (comme l’adresse IP et le type de navigateur) pour transmettre les pages et protéger le site. Si une page ou un fichier de ce site ne se charge pas, Chrome, Edge et les autres navigateurs basés sur Chromium envoient un court rapport d’erreur à Cloudflare (à <code>a.nel.cloudflare.com</code>) : l’adresse qui n’a pas pu être chargée (sans ce qui suit un <code>#</code>), la page d’où elle a été demandée, le type d’erreur et le temps écoulé. Cloudflare se sert de ces rapports pour repérer les problèmes de réseau et affirme ne pas enregistrer votre adresse IP. Nous n’utilisons ni Google Analytics ni aucun traceur publicitaire.',
  },
  stats: {
    h: 'Statistiques de visite',
    p: 'Deux outils sans témoins comptent les visites et mesurent la vitesse, et notre propre journal des visites nous montre comment le site est utilisé. Aucun d’eux ne reçoit ce que vous tapez dans un calculateur. Ce qui suit un <code>#</code> dans l’adresse d’une page est retiré, tout comme ce qui suit un <code>?</code>, sauf les balises de campagne que nous ajoutons à nos propres liens (comme <code>utm_source=instagram</code>) : les chiffres de vos scénarios ne sont donc jamais inclus.',
    items: (x) => [
      `<strong>Vercel Web Analytics</strong> enregistre l’adresse de la page, le site d’où vous venez, ainsi que votre navigateur, votre système d’exploitation, votre type d’appareil et votre pays. Vercel transforme votre adresse IP et les détails de votre navigateur en un identifiant temporaire qui est supprimé après ${x.vercelHours} heures : nous voyons des totaux, jamais des personnes. Si votre navigateur envoie un signal Do Not Track ou Global Privacy Control, nous ne le chargeons pas du tout.`,
      `<strong>Notre propre journal des visites</strong> nous montre quelles pages aident les gens et à quel endroit ils bloquent. Un petit script sur chaque page note le site d’où vous venez (son nom seulement, comme google.com) et les balises de campagne de nos propres liens ; votre type d’appareil, la taille de votre fenêtre, la famille de votre navigateur et de votre système d’exploitation, et votre langue ; votre pays et votre province ou État, que Cloudflare détermine pour nous (votre adresse IP n’est jamais conservée) ; et, sur chaque page, le temps que vous y passez, jusqu’où vous la faites défiler, les parties que vous voyez, et les boutons, liens et champs de calculateur que vous utilisez, désignés par leur nom, y compris si vous suivez un lien vers Wealthsimple. Il ignore complètement les cases à cocher et les listes déroulantes. Il note à quelle vitesse la page s’est affichée et a réagi, et à quel point elle est restée stable pendant son chargement, chaque fois sous la forme d’une catégorie parmi quelques-unes, de rapide à lente ; si la page a reçu la moindre interaction (un pointeur, une touche du clavier ou un toucher à l’écran), ce qui nous aide à écarter les visites automatisées ; et, quand un script de la page échoue, le type d’erreur et l’endroit où elle s’est produite dans notre code, jamais le message d’erreur. Il ne lit jamais ce que vous tapez, les réponses que vous obtenez ni aucun autre chiffre de la page. Un code aléatoire, gardé dans le stockage de session de votre navigateur, regroupe les pages d’une même visite ; le navigateur l’efface quand vous fermez l’onglet : une visite ne peut donc être reliée à une autre, et nous ne cherchons jamais à relier une visite à une personne. Il ne dépose aucun témoin. Pour exclure le trafic automatisé de nos décomptes, Cloudflare nous indique de quel réseau provient une requête ; nous nous en servons une seule fois, pour noter s’il s’agit du réseau d’un hébergeur, et nous ne gardons que ce oui ou ce non, jamais le réseau. Les données sont conservées dans notre propre base de données chez Cloudflare, ne sont jamais vendues ni communiquées à qui que ce soit, et sont supprimées après ${x.retentionMonths} mois. Les totaux quotidiens qui ne contiennent aucun code de visite, comme le nombre de visites d’une page ce jour-là, sont conservés plus longtemps. Si votre navigateur envoie un signal Do Not Track ou Global Privacy Control, il n’envoie rien.`,
      '<strong>Cloudflare Web Analytics</strong> mesure la vitesse de chargement de la plupart des pages (les pages d’accueil, en français et en anglais, n’en ont pas). Pour chaque page vue, il envoie à Cloudflare l’adresse de la page et celle de la page précédente (sans ce qui suit un <code>?</code> ou un <code>#</code>), les temps de chargement et les versions de votre navigateur et de votre système d’exploitation, avec un code aléatoire qui ne sert que pour cette page vue. Cloudflare l’ajoute aux pages au moment où elles passent par son réseau : il ne tient donc pas compte de ces deux signaux du navigateur. Cloudflare affirme ne pas s’en servir pour suivre les gens d’un site Web à l’autre.',
    ],
    after: 'Nous utilisons ces données pour savoir quelles pages aident les gens et ce qu’il faut améliorer. Pour désactiver Vercel Web Analytics et notre journal des visites dans votre navigateur, ouvrez une fois <code>maplesavings.ca/?analytics=off</code> (<code>?analytics=on</code> les réactive) ; votre navigateur garde ce choix dans son stockage local, sur votre appareil. Vercel, Cloudflare et Google (qui héberge nos courriels) sont des entreprises établies aux États-Unis : les renseignements décrits sur cette page peuvent donc être traités ou conservés à l’extérieur du Québec et du Canada.',
  },
  fonts: {
    h: 'Polices de caractères',
    p: 'Nos polices (Bricolage Grotesque et Inter) sont servies à partir de notre propre domaine. Aucune demande de police n’est envoyée à Google ni à d’autres tiers.',
  },
  wealthsimple: {
    h: 'Liens vers Wealthsimple',
    p: (x) => `Quand vous suivez un lien de parrainage, vous quittez MapleSavings, et c’est la politique de confidentialité de Wealthsimple qui s’applique. Le lien ne transmet que notre code de parrainage. Si vous vous inscrivez avec notre lien ou notre code, Wealthsimple inscrit votre prénom dans l’historique des invitations qu’elle montre à la personne qui gère MapleSavings, comme elle le fait pour toute personne qui parraine. Nous nous en servons seulement pour savoir qu’un parrainage a eu lieu : nous ne vous contactons pas, nous ne le copions nulle part et nous ne rapprochons jamais un prénom d’une visite. Nous ne comparons que des totaux, comme le nombre d’inscriptions créditées et le nombre de liens de parrainage suivis. Consultez la <a href="${x.L('/disclosure/')}">divulgation du parrainage</a>.`,
  },
  language: {
    h: 'Langue',
    p: 'La langue d’une page, c’est son adresse : les pages en anglais sont à <code>maplesavings.ca/</code> et les pages en français, à <code>maplesavings.ca/fr/</code>. Le site ne choisit pas la langue d’après les paramètres de votre navigateur, et aucun témoin ni aucun stockage du navigateur ne garde votre choix. Le lien de langue, en haut de chaque page, ouvre la même page dans l’autre langue, quand elle existe.',
  },
  email: {
    h: 'Courriel',
    p: (x) => `Si vous nous écrivez à ${mail(x)}, le service de transfert de courriels de Cloudflare achemine le message vers notre boîte de réception Gmail (Google). Nous le gardons seulement pour vous répondre, nous ne vous ajoutons jamais à une liste et nous ne communiquons jamais votre adresse.`,
  },
  responsible: {
    h: 'Qui est responsable de vos renseignements personnels',
    p: (x) => `La personne responsable de la protection des renseignements personnels de MapleSavings est son propriétaire. Pour la joindre : ${mail(x)}. Écrivez à cette adresse pour toute question, demande ou plainte concernant la protection de vos renseignements personnels.`,
  },
  rights: {
    h: 'Vos droits',
    p: (x) => `En vertu de la Loi sur la protection des renseignements personnels dans le secteur privé du Québec (RLRQ, c. P-39.1), modernisée par la Loi 25, et de la Loi sur la protection des renseignements personnels et les documents électroniques (LPRPDE) du Canada, vous pouvez nous demander si nous détenons des renseignements personnels à votre sujet, en obtenir une copie, et nous demander de les rectifier ou de les supprimer. Vous pouvez aussi retirer votre consentement, par exemple en désactivant le journal des visites comme expliqué plus haut. En pratique, le seul renseignement personnel que nous pourrions détenir est un courriel que vous nous avez envoyé ou, si vous vous êtes inscrit chez Wealthsimple avec notre lien ou notre code, le prénom que Wealthsimple nous montre dans l’historique des invitations. Écrivez à l’adresse ci-dessus ; nous répondons par écrit dans un délai de ${x.replyDays} jours. Si notre réponse ne vous satisfait pas, vous pouvez porter plainte auprès de la ${out(x.caiUrl, 'Commission d’accès à l’information du Québec (CAI)')} ou du ${out(x.opcUrl, 'Commissariat à la protection de la vie privée du Canada')}.`,
  },
};
