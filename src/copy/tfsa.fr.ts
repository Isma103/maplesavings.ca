// Version française de ./tfsa.en.ts : le calculateur de droits de cotisation au CELI (/fr/calculateur-celi/).
// Mêmes sens et mêmes réserves que l’anglais. Les montants, les années et le taux arrivent déjà formatés
// (« 7 000 $ », « 1 % »). Vocabulaire de l’ARC : droits de cotisation, droits inutilisés, excédent,
// Mon dossier de l’ARC, formulaire RC243. Espace insécable avant « : ; ? ! % $ ».
import type { Copy, TfsaArgs } from './tfsa.en';
type X = TfsaArgs;

export const fr: Copy = {
  title: (x, nextPublished) => `Calculateur de droits CELI ${x.year}${nextPublished ? ` et ${x.next}` : ''}`,
  description: (x, nextPublished) => nextPublished
    ? `Combien pouvez-vous cotiser à votre CELI ? Calculez vos droits depuis vos 18 ans, retraits passés compris. Pour ${x.year}, et pour ${x.next} dès le 1er janvier.`
    : `Combien pouvez-vous cotiser à votre CELI ? Calculez vos droits pour ${x.year} depuis vos 18 ans, retraits passés compris. Vos chiffres restent sur votre appareil.`,
  name: 'Calculateur de droits CELI',
  chip: {
    now: (x) => `Droits ${x.year} : ${x.limit}. Le 1er janvier : ${x.nextLimit} de plus`,
    next: (x) => `${x.nextLimit} de nouveaux droits sont arrivés le 1er janvier ${x.next}`,
  },
  h1: 'Calculateur de droits CELI',
  lede: 'Voyez combien vous pouvez verser cette année dans un compte d’épargne libre d’impôt (CELI).',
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
    fine: 'Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Ce calcul part de ce que vous inscrivez ici, et c’est le dossier de l’ARC qui compte : Mon dossier de l’ARC indique les droits qu’elle a au dossier, au 1er janvier. En début d’année, ils peuvent ne pas encore tenir compte des cotisations et des retraits de l’an dernier, que votre banque ou autre institution déclare d’ici la fin février. Vos chiffres restent sur cet appareil.',
  },
  nextStep: {
    button: 'Ouvrir un CELI chez Wealthsimple',
    body: 'Des droits ne rapportent rien tant que l’argent n’est pas dans le compte. Un CELI s’ouvre en ligne en quelques minutes. Vous pouvez commencer avec des liquidités et décider plus tard comment investir.',
  },
  limits: {
    h: 'Le plafond du CELI, année par année',
    lede: 'Chaque année ajoute de nouveaux droits, et les droits inutilisés n’expirent jamais. Ils commencent l’année de vos 18 ans, pour les années où vous résidez au Canada.',
    table: 'Tableau à faire défiler',
    year: 'Année',
    added: 'Nouveaux droits cette année-là',
    total: (first) => `Total depuis ${first}`,
  },
  faqTitle: 'Questions sur le CELI',
  faq: (x: X) => [
    { q: `Quel est le plafond du CELI pour ${x.year} ?`, a: `<p><strong>${x.limit}</strong>. C’est le montant de nouveaux droits que reçoit pour ${x.year} toute personne de 18 ans ou plus qui réside au Canada. Le plafond pour ${x.next} est de ${x.nextLimit}.</p>` },
    { q: 'Combien de droits CELI ai-je si je n’ai jamais cotisé ?', a: `<p>Additionnez le plafond de chaque année depuis vos 18 ans, à partir de ${x.first} au plus tôt, pour les années où vous résidiez au Canada. Une personne qui avait 18 ans ou plus en ${x.first} et qui a toujours résidé au Canada a <strong>${x.total}</strong> de droits pour ${x.year}.</p>` },
    { q: 'Qu’arrive-t-il à mes droits quand je retire de l’argent ?', a: '<p>Vous les récupérez, mais pas tout de suite. Le montant retiré s’ajoute à vos droits le <strong>1er janvier de l’année suivante</strong>. Si vous remettez l’argent plus tôt sans avoir d’autres droits, vous dépasserez votre plafond.</p>' },
    { q: 'Et si je cotise trop ?', a: `<p>L’excédent est imposé à <strong>${x.excessTax} par mois</strong>, sur l’excédent le plus élevé de chaque mois, tant qu’il reste dans le compte. Le retirer dans le même mois n’évite pas l’impôt : ce mois compte quand même. Retirez donc l’excédent dès que vous le remarquez, ou attendez que les nouveaux droits du 1er janvier l’absorbent.</p><p>Vous devez aussi produire le formulaire RC243, Déclaration du compte d’épargne libre d’impôt (CELI), au plus tard le 30 juin de l’année suivante, même si vous avez déjà retiré l’argent. S’il s’agit d’une erreur de bonne foi que vous avez vite corrigée, vous pouvez demander par écrit à l’ARC d’annuler l’impôt ou d’y renoncer.</p><p>Cela arrive surtout de deux façons : remettre de l’argent retiré plus tôt dans la même année, et déplacer soi-même un CELI au lieu de demander un transfert direct entre institutions financières. Mon dossier de l’ARC indique les droits que l’ARC a au dossier, mais en début d’année ils peuvent ne pas être à jour : les institutions déclarent les cotisations et les retraits de l’année passée seulement à la fin février.</p>` },
    { q: 'Faut-il investir dans un CELI ?', a: '<p>Non. Malgré son nom, un CELI peut contenir de l’argent comptant, des CPG (certificats de placement garanti), des fonds ou des actions. Vous pouvez en ouvrir un, y garder des liquidités et décider plus tard. Les intérêts, les dividendes et les gains dans un CELI ne sont pas imposés au Canada, tant que vous respectez vos droits. (Les dividendes d’actions américaines peuvent tout de même subir une retenue d’impôt américaine.)</p>' },
    { q: 'CELI ou REER : lequel d’abord ?', a: `<p>Un REER réduit votre impôt aujourd’hui et est imposé quand vous retirez l’argent ; un CELI ne donne aucun avantage fiscal aujourd’hui et n’est jamais imposé au retrait. Si votre revenu est faible ou si vous pourriez avoir besoin de l’argent avant la retraite, le CELI passe généralement en premier. <a href="${x.L('/#plan')}">Votre plan</a> le détermine à partir de vos chiffres.</p>` },
  ],
  more: (x) => [
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Les plafonds de cette année et de l’an prochain' },
    { href: x.L('/investment-calculator/'), label: 'Voyez comment un CELI pourrait croître' },
    { href: x.L('/#plan'), label: 'CELI, REER ou CELIAPP d’abord ? Faites un plan' },
  ],
  cta: {
    title: 'Mettez vos droits à profit',
    body: 'Un CELI s’ouvre en ligne en quelques minutes. Vous pouvez commencer avec des liquidités et décider plus tard comment investir, et ce qu’il rapporte n’est pas imposé au Canada.',
  },
};
