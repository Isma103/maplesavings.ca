// Version française de ./tfsa.en.ts : le calculateur de droits de cotisation au CELI (/fr/calculateur-celi/).
// Mêmes sens et mêmes réserves que l’anglais. Les montants, les années et le taux arrivent déjà formatés
// (« 7 000 $ », « 1 % »). Vocabulaire de l’ARC : droits de cotisation, droits inutilisés, excédent,
// Mon dossier de l’ARC, formulaire RC243. Espace insécable avant « : ; ? ! % $ ».
import type { Copy, TfsaArgs } from './tfsa.en';
import { TFSA_IS } from './accounts.fr';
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
    now: (x) => `Droits ${x.year} : ${x.limit}. Le 1er janvier : +${x.nextLimit}`,
    next: (x) => `${x.nextLimit} de nouveaux droits se sont ajoutés le 1er janvier ${x.next}`,
  },
  h1: 'Calculateur de droits CELI',
  h1After: ', selon l’année de naissance',
  lede: (x) => `${TFSA_IS} Ce calculateur montre combien vous pouvez verser dans un CELI cette année : ce sont vos droits de cotisation. Vous êtes né ou née en ${x.oldestBorn} ou avant, vous résidez au Canada depuis ${x.first} et n’avez jamais cotisé ? Vos droits sont de ${x.total} pour ${x.year}${x.nextTotal ? `, et de ${x.nextTotal} dès le 1er janvier ${x.next}` : ''}.`,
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
    fine: (x) => `Estimation seulement, faite à partir de ce que vous inscrivez ici. C’est le dossier de l’ARC qui compte : ${monDossier(x)} indique les droits qu’elle a au dossier, au 1er janvier. En début d’année, ils peuvent ne pas encore tenir compte des cotisations et des retraits de l’an dernier, que votre banque ou une autre institution financière déclare d’ici la fin février. Vos chiffres restent sur cet appareil.`,
  },
  nextStep: {
    button: 'Ouvrir un CELI chez Wealthsimple',
    // « en espèces » : le mot de Wealthsimple, et celui des autres phrases du site à côté d’un bouton
    body: 'Un CELI s’ouvre dans une banque ou une application de placement, souvent en ligne en quelques minutes. Il peut contenir de l’argent en espèces, et la décision d’investir peut attendre.',
  },
  byBirth: {
    h: 'Vos droits CELI selon votre année de naissance',
    lede: 'Si vous n’avez jamais cotisé à un CELI et que vous résidez au Canada depuis l’année de vos 18 ans, voici vos droits de cotisation. Les droits commencent l’année de vos 18 ans, même là où il faut avoir 19 ans pour ouvrir un compte.',
    table: 'Droits CELI selon l’année de naissance',
    born: 'Année de naissance',
    roomFor: (year) => `Droits pour ${year}`,
    orEarlier: (born) => `${born} ou avant`,
    note: (x) => `Vous avez déjà versé ou retiré de l’argent ? Le calculateur ci-dessus en tient compte. Sources : les <a href="${x.src.limits}" rel="noopener noreferrer" target="_blank">plafonds du CELI</a> et la page <a href="${x.src.opening}" rel="noopener noreferrer" target="_blank">Ouvrir un CELI</a> de l’ARC.`,
  },
  limits: {
    h: 'Le plafond du CELI, année par année',
    lede: 'Chaque année ajoute de nouveaux droits, et les droits inutilisés n’expirent jamais. Ils commencent l’année de vos 18 ans, pour les années où vous résidez au Canada.',
    table: 'Plafond du CELI par année',
    year: 'Année',
    added: 'Nouveaux droits cette année-là',
  },
  faqTitle: 'Questions sur le CELI',
  faq: (x: X) => [
    { q: `Quel est le plafond du CELI pour ${x.year} ?`, a: `<p><strong>${x.limit}</strong>. C’est le montant de nouveaux droits que reçoit pour ${x.year} toute personne de 18 ans ou plus qui réside au Canada. Le plafond pour ${x.next} est de ${x.nextLimit}.</p>` },
    { q: 'Combien de droits CELI ai-je si je n’ai jamais cotisé ?', a: `<p>Additionnez le plafond de chaque année depuis vos 18 ans, à partir de ${x.first} au plus tôt, pour les années où vous résidiez au Canada. Une personne qui avait 18 ans ou plus en ${x.first} et qui a toujours résidé au Canada a <strong>${x.total}</strong> de droits pour ${x.year}. <a href="#by-birth">Le tableau selon l’année de naissance</a> donne ceux des autres.</p>` },
    { q: `Combien de droits CELI ai-je si je suis né ou née en ${x.ex.born} ?`, a: `<p>Si vous êtes né ou née en ${x.ex.born}, que vous résidez au Canada depuis vos 18 ans, en ${x.ex.born + 18}, et que vous n’avez jamais cotisé à un CELI, vos droits sont de <strong>${x.ex.room}</strong> pour ${x.year}${x.ex.nextRoom ? `, et de ${x.ex.nextRoom} dès le 1er janvier ${x.next}` : ''}. <a href="#by-birth">Le tableau selon l’année de naissance</a> donne toutes les autres années, et le calculateur ci-dessus tient compte de ce que vous avez versé et retiré.</p>` },
    { q: 'Qu’arrive-t-il à mes droits quand je retire de l’argent ?', a: '<p>Vous les récupérez, mais pas tout de suite. Le montant retiré s’ajoute à vos droits le <strong>1er janvier de l’année suivante</strong>. Si vous remettez l’argent plus tôt sans avoir d’autres droits, vous dépasserez votre plafond.</p>' },
    { q: 'Et si je cotise trop ?', a: `<p>L’excédent est imposé à <strong>${x.excessTax} par mois</strong>, sur l’excédent le plus élevé de chaque mois, tant qu’il reste dans le compte. Le retirer dans le même mois n’évite pas l’impôt : ce mois compte quand même. L’impôt cesse une fois l’excédent retiré, ou une fois que les nouveaux droits du 1er janvier l’absorbent.</p><p>Vous devez aussi produire le formulaire RC243, Déclaration compte d’épargne libre d’impôt (CELI), au plus tard le 30 juin de l’année suivante, même si vous avez déjà retiré l’argent. S’il s’agit d’une erreur de bonne foi que vous avez vite corrigée, vous pouvez demander par écrit à l’ARC d’annuler l’impôt ou d’y renoncer.</p><p>Cela arrive surtout de deux façons : remettre de l’argent retiré plus tôt dans la même année, et déplacer soi-même un CELI au lieu de demander un transfert direct entre institutions financières. ${monDossier(x)} indique les droits que l’ARC a au dossier, mais en début d’année ils peuvent ne pas être à jour : les institutions déclarent les cotisations et les retraits de l’année passée seulement à la fin février.</p>` },
    { q: 'Faut-il investir dans un CELI ?', a: '<p>Non. Malgré son nom, un CELI peut contenir de l’argent en espèces, des CPG (certificats de placement garanti), des fonds ou des actions. Vous pouvez en ouvrir un, y garder l’argent en espèces et décider plus tard. Les intérêts, les dividendes et les gains dans un CELI ne sont généralement pas imposés au Canada, tant que vous respectez vos droits. (Les dividendes d’actions américaines peuvent tout de même subir une retenue d’impôt américaine.)</p>' },
    { q: 'CELI ou REER : lequel d’abord ?', a: `<p>Un REER réduit votre impôt aujourd’hui et est imposé quand vous retirez l’argent ; un CELI ne donne aucun avantage fiscal aujourd’hui et n’est pas imposé quand vous retirez l’argent. Une cotisation REER vous fait économiser de l’impôt à peu près à votre taux marginal (le taux d’imposition de votre prochain dollar de revenu) : elle vaut donc plus à mesure que votre revenu augmente. Si ce taux est inférieur à environ ${x.tfsaFirstBelow}, ou si vous pourriez avoir besoin de l’argent avant la retraite, le CELI passe généralement en premier. <a href="${x.L('/#plan')}">Votre plan</a> le détermine à partir de votre revenu et de votre province.</p>` },
  ],
  more: (x) => [
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Les plafonds du REER, du CELI et du CELIAPP par année' },
    { href: x.L('/investment-calculator/'), label: 'Voyez comment un CELI pourrait croître' },
    { href: x.L('/#plan'), label: 'CELI, REER ou CELIAPP d’abord ? Faire mon plan' },
  ],
  cta: {
    title: 'Où s’ouvre un CELI',
    body: 'Un CELI s’ouvre dans une banque ou une application de placement, souvent en ligne en quelques minutes. Il peut commencer avec de l’argent en espèces. Ce qu’il rapporte n’est généralement pas imposé au Canada, tant que vous n’y versez pas plus que vos droits de cotisation.',
  },
};
