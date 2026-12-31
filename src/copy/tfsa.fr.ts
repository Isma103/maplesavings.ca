// Version française de ./tfsa.en.ts : le calculateur de droits de cotisation au CELI (/fr/calculateur-celi/).
// Mêmes sens et mêmes réserves que l’anglais. Les montants, les années et le taux arrivent déjà formatés
// (« 7 000 $ », « 1 % »). Vocabulaire de l’ARC : droits de cotisation, droits inutilisés, excédent,
// Mon dossier de l’ARC, formulaire RC243. Espace insécable avant « : ; ? ! % $ ».
import type { Copy, TfsaArgs } from './tfsa.en';
import { RRSP_GLOSS, TFSA_IS } from './accounts.fr';
type X = TfsaArgs;
/** Le compte de l’ARC, avec un lien là où le texte le nomme. */
const monDossier = (x: X) => `<a href="${x.src.account}" rel="noopener noreferrer" target="_blank">Mon dossier de l’ARC</a>`;

export const fr: Copy = {
  // « droits de cotisation CELI » : ce que l’on cherche au Québec. Avec les deux années, « Calculateur de… »
  // dépasserait ce qu’un résultat de recherche affiche en entier (60 caractères avec « | MapleSavings »).
  title: (x, nextPublished) => (nextPublished ? `Droits de cotisation CELI ${x.year} et ${x.next}` : `Calculateur de droits de cotisation CELI ${x.year}`),
  description: (x, nextPublished) => nextPublished
    ? `Droits de cotisation CELI par année de naissance : ${x.total} en ${x.year} si né ou née en ${x.oldestBorn} ou avant, au Canada depuis ${x.first}, jamais cotisé ; ${x.nextTotal} en ${x.next}.`
    : `Droits de cotisation CELI par année de naissance : ${x.total} en ${x.year} si né ou née en ${x.oldestBorn} ou avant, au Canada depuis ${x.first}, jamais cotisé. Retraits compris.`,
  name: 'Calculateur de droits CELI',
  chip: {
    now: (x) => `Droits ${x.year} : +${x.limit}. 1er janvier : +${x.nextLimit}`,
    next: (x) => `${x.nextLimit} de nouveaux droits se sont ajoutés le 1er janvier ${x.next}`,
  },
  h1: 'Calculateur de droits CELI',
  h1After: ', selon l’année de naissance',
  get lede() { return `${TFSA_IS} Voyez combien vous pouvez verser dans un CELI cette année.`; },
  form: {
    label: 'Votre CELI jusqu’ici',
    born: 'Votre année de naissance',
    bornPlaceholder: 'Par exemple 1998',
    since: 'Vous résidez au Canada',
    sinceBefore: 'Depuis avant vos 18 ans',
    used: 'Vous avez déjà eu un CELI ?',
    usedEmpty: 'Ce que vous avez versé et retiré',
    put: 'Tout ce que vous avez versé jusqu’ici',
    putHint: 'y compris l’argent remis',
    outBefore: 'Retiré les années précédentes',
    outBeforeHint: 'avant {year}',
    outNow: 'Retiré jusqu’ici en {year}',
    outNowHint: 'vous revient le 1er janvier',
  },
  out: {
    label: 'Vos droits de cotisation au CELI',
    fine: (x) => `Estimation seulement. Vos droits officiels sont dans ${monDossier(x)}, qui peut avoir du retard en début d’année. Vos chiffres restent sur cet appareil.`,
  },
  nextStep: {
    button: 'Ouvrir un CELI chez Wealthsimple',
    // « en espèces » : le mot de Wealthsimple, et celui des autres phrases du site à côté d’un bouton
    body: 'Un CELI s’ouvre dans une banque ou une application de placement, souvent en ligne en quelques minutes. Il peut contenir de l’argent en espèces.',
  },
  byBirth: {
    h: 'Vos droits CELI selon votre année de naissance',
    lede: 'Jamais cotisé, et au Canada depuis l’année de vos 18 ans ? Voici vos droits, même là où il faut avoir 19 ans pour ouvrir un compte.',
    table: 'Droits CELI selon l’année de naissance',
    born: 'Année de naissance',
    roomFor: (year) => `Droits pour ${year}`,
    orEarlier: (born) => `${born} ou avant`,
    note: (x) => `Sources : les <a href="${x.src.limits}" rel="noopener noreferrer" target="_blank">plafonds du CELI</a> et la page <a href="${x.src.opening}" rel="noopener noreferrer" target="_blank">Ouvrir un CELI</a> de l’ARC.`,
  },
  limits: {
    h: 'Le plafond du CELI, année par année',
    lede: 'De nouveaux droits chaque année, dès l’année de vos 18 ans, pour les années où vous résidez au Canada. Les droits inutilisés n’expirent jamais.',
    table: 'Plafond du CELI par année',
    year: 'Année',
    added: 'Nouveaux droits cette année-là',
  },
  faqTitle: 'Questions sur le CELI',
  faq: (x: X) => [
    { q: `Quel est le plafond du CELI pour ${x.year} ?`, a: `<p><strong>${x.limit}</strong> de nouveaux droits pour toute personne de 18 ans ou plus qui réside au Canada. Pour ${x.next} : ${x.nextLimit}.</p>` },
    { q: 'Combien de droits CELI ai-je si je n’ai jamais cotisé ?', a: `<p>Additionnez les plafonds des années où vous résidiez au Canada, depuis l’année de vos 18 ans (${x.first} au plus tôt). Déjà 18 ans en ${x.first} et toujours au Canada : <strong>${x.total}</strong> pour ${x.year}. <a href="#by-birth">Droits selon l’année de naissance</a>.</p>` },
    { q: `Combien de droits CELI ai-je si je suis né ou née en ${x.ex.born} ?`, a: `<p><strong>${x.ex.room}</strong> pour ${x.year}${x.ex.nextRoom ? `, et ${x.ex.nextRoom} dès le 1er janvier ${x.next}` : ''}, si vous résidez au Canada depuis vos 18 ans, en ${x.ex.born + 18}, et n’avez jamais cotisé. <a href="#by-birth">Les autres années de naissance</a>.</p>` },
    { q: 'Qu’arrive-t-il à mes droits quand je retire de l’argent ?', a: '<p>Ils vous reviennent le <strong>1er janvier de l’année suivante</strong>. Si vous remettez l’argent plus tôt, sans autres droits, vous dépassez votre plafond.</p>' },
    { q: 'Et si je cotise trop ?', a: `<ul><li><strong>L’impôt :</strong> ${x.excessTax} par mois sur l’excédent le plus élevé du mois, jusqu’à ce que vous le retiriez ou que les nouveaux droits du 1er janvier l’absorbent. Le mois du retrait compte quand même.</li><li><strong>Le formulaire :</strong> la déclaration CELI (RC243), au plus tard le 30 juin de l’année suivante, même si l’argent est déjà retiré.</li><li><strong>Une erreur de bonne foi, vite corrigée :</strong> vous pouvez demander par écrit à l’ARC d’annuler l’impôt ou d’y renoncer.</li><li><strong>Causes fréquentes :</strong> remettre de l’argent retiré la même année, ou déplacer soi-même un CELI au lieu de demander un transfert direct.</li></ul>` },
    { q: 'Faut-il investir dans un CELI ?', a: '<p>Non. Il peut contenir de l’argent en espèces, des CPG (certificats de placement garanti), des fonds ou des actions. Ce qu’il rapporte n’est généralement pas imposé au Canada, tant que vous respectez vos droits ; les dividendes d’actions américaines peuvent subir une retenue d’impôt américaine.</p>' },
    { q: 'CELI ou REER : lequel d’abord ?', a: `<ul><li><strong>${RRSP_GLOSS.replace(/^un/, 'Un')} :</strong> réduit votre impôt aujourd’hui, à peu près à votre taux marginal (le taux d’imposition de votre prochain dollar de revenu). Imposé au retrait.</li><li><strong>Un CELI :</strong> aucun avantage fiscal aujourd’hui, aucun impôt au retrait.</li><li><strong>Le CELI passe généralement en premier</strong> si ce taux est inférieur à environ ${x.tfsaFirstBelow}, ou si vous pourriez avoir besoin de l’argent avant la retraite.</li></ul><p><a href="${x.L('/#plan')}">Voyez-le pour votre revenu</a>.</p>` },
  ],
  more: (x) => [
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Les plafonds du REER, du CELI et du CELIAPP par année' },
    { href: x.L('/investment-calculator/'), label: 'Voyez comment un CELI pourrait croître' },
    { href: x.L('/#plan'), label: 'CELI, REER ou CELIAPP d’abord ? Faire mon plan' },
  ],
};
