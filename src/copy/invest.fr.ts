// Version française de ./invest.en.ts : le calculateur de croissance des placements (/fr/calculateur-placement/).
// Mêmes sens et mêmes réserves que l’anglais (le rendement est un exemple, rien n’est garanti). Les
// hypothèses de rendement citées sont les « Normes d’hypothèses de projection » de l’Institut de
// planification financière et de FP Canada, avec les mêmes chiffres. Espace insécable avant « : ; ? ! % $ ».
import type { Copy } from './invest.en';
import { fr as ACCOUNTS } from './accounts.fr';

export const fr: Copy = {
  // « | MapleSavings » compris, un titre de plus de 60 caractères est coupé dans les résultats de recherche
  title: 'Calculateur de placement à intérêts composés',
  // 160 caractères au plus : au-delà, un résultat de recherche coupe la description
  description: 'Calculateur d’intérêts composés : projetez un solde, ou trouvez l’épargne mensuelle, le rendement, la mise de départ ou le délai pour atteindre un objectif.',
  name: 'Calculateur de croissance des placements',
  h1: 'Calculateur de croissance des placements',
  // Ce que le calculateur montre, puis le fait que le rendement est un exemple choisi par le visiteur.
  lede: 'Ce calculateur montre ce que pourrait devenir l’argent que vous épargnez régulièrement. Vous choisissez le rendement annuel (ce que l’argent rapporte en un an) : c’est un exemple, pas une prévision ni une promesse.',
  answer: (e) => `Par exemple, ${e.start} au départ et ${e.add} par mois donnent environ ${e.end} après ${e.years} ans, si le placement rapporte ${e.rate} par année.`,
  exampleLine: (e) => `${e.start} au départ, ${e.add} par mois, ${e.rate} par année pendant ${e.years} ans.`,
  form: {
    label: 'Votre plan',
    target: 'Votre objectif',
    start: 'Votre montant de départ',
    add: 'Ce que vous ajoutez',
    rate: 'Rendement annuel supposé',
    years: 'Pendant combien d’années',
    goal: 'Partir d’un objectif',
    goalEmpty: 'Combien ajouter, ou combien de temps il faut',
    modes: 'Ce qu’il faut calculer',
    modeButtons: {
      contributeamount: 'Combien verser', investlength: 'Combien de temps il faut', returnrate: 'Le rendement qu’il me faudrait',
      startingamount: 'Avec quoi commencer', endamount: 'Revenir au solde final',
    },
    more: 'Plus d’options',
    moreEmpty: 'Fréquence et moment des ajouts, capitalisation',
    freq: 'Vous ajoutez de l’argent chaque',
    freqOptions: { monthly: 'Mois', annually: 'Année' },
    comp: 'Capitalisation (la fréquence à laquelle la croissance s’ajoute)',
    compOptions: { annually: 'Annuelle', semiannually: 'Semestrielle', quarterly: 'Trimestrielle', monthly: 'Mensuelle', daily: 'Quotidienne', continuously: 'Continue' },
    timing: 'Vous ajoutez l’argent',
    timingOptions: { end: 'À la fin de chaque période', beginning: 'Au début de chaque période' },
  },
  out: {
    label: 'Résultat',
    example: 'Exemple',
    yours: 'Vos chiffres',
    // Sous le montant, quelle que soit la question posée : le montant est une illustration, dit avant la somme.
    sub: 'Une illustration, pas une prévision : elle suppose le même rendement chaque année.',
    fine: 'Estimations seulement. Les vrais placements montent et descendent, peuvent perdre de la valeur et ne sont jamais garantis. Ce calculateur ne déduit ni frais, ni impôt, ni inflation. Il ne vérifie pas le maximum que vous pouvez verser dans un compte enregistré (les trois principaux sont décrits plus bas) ; [votre plan], lui, le vérifie. Vos chiffres restent sur cet appareil.',
  },
  schedule: { summary: 'Tableau année par année', table: 'Solde année par année', year: 'Année', added: 'Ajouts', growth: 'Croissance', balance: 'Solde' },
  // La carte sous la réponse, à côté du bouton de parrainage : ce que sont les trois comptes, dits comme une information,
  // jamais comme une consigne d’ouvrir un compte ni comme une promesse de rendement. Un court paragraphe par entrée.
  nextStep: {
    title: 'L’impôt dépend du compte où l’argent est placé',
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Quel compte d’abord ? Faire mon plan',
    body: () => [
      ACCOUNTS.tfsa,
      ACCOUNTS.rrsp,
      ACCOUNTS.fhsa,
      'Dans chacun de ces comptes, vous pouvez verser jusqu’à un maximum : ce sont vos droits de cotisation. Verser plus que ce maximum peut entraîner un impôt sur l’excédent.',
    ],
  },
  faqTitle: 'Questions sur le placement',
  faq: (x) => [
    { q: 'Comment fonctionnent les intérêts composés ?', a: `<p>Ce que votre argent rapporte s’ajoute à lui, puis rapporte à son tour. À un rendement constant de ${x.ex.rate} par année, ${x.ex.start} deviendraient environ ${x.ex.at1} en ${x.ex.y1} ans et ${x.ex.at2} en ${x.ex.y2} ans, sans rien ajouter. L’argent que vous ajoutez régulièrement accélère les choses : chaque montant commence à rapporter dès qu’il est dans le compte.</p><p>Le rendement que vous indiquez est un taux annuel. À l’ouverture du calculateur, l’argent placé pendant toute une année croît exactement de ce taux. L’argent ajouté en cours d’année en reçoit une part, pour les mois où il est placé. Sous « Plus d’options », vous pouvez capitaliser plus souvent : un rendement de ${x.ex.rate} capitalisé mensuellement donne ${x.ex.monthlyStep} par mois, soit environ ${x.ex.monthlyYear} par année.</p>` },
    { q: 'Quel rendement supposer ?', a: `<p>Aucun rendement n’est garanti, et ce calculateur ne prédit pas les marchés. L’Institut de planification financière et FP Canada publient les <a href="${x.pag.href}" rel="noopener noreferrer" target="_blank">Normes d’hypothèses de projection ${x.pag.year}</a> à l’intention des planificateurs financiers. Pour les projections à long terme, elles supposent un rendement de ${x.pag.bonds} par année pour les obligations et de ${x.pag.shares} pour les actions canadiennes, avant les frais. Un portefeuille qui combine les deux se situe entre ces deux taux, avec plus de hauts et de bas s’il contient plus d’actions. Les frais réduisent ce que vous gardez. Essayer quelques taux montre l’écart.</p>` },
    { q: 'Est-ce que l’impôt est pris en compte ?', a: '<p>Non. Dans un CELI, la croissance n’est généralement pas imposée au Canada. Dans un REER ou un CELIAPP, elle n’est pas imposée tant qu’elle reste dans le compte. Dans un compte ordinaire (non enregistré), vous pourriez devoir payer de l’impôt chaque année sur les intérêts, les dividendes et les gains en capital, ce qui réduirait le résultat.</p>' },
    { q: 'Puis-je verser autant dans un CELI, un REER ou un CELIAPP ?', a: `<p>Seulement jusqu’à concurrence de vos droits (le plafond de chaque compte), et ce calculateur ne les vérifie pas. Un CELI reçoit ${x.tfsa} de nouveaux droits pour ${x.year}, plus les droits inutilisés depuis ${x.tfsaFirst} ou depuis l’année de vos 18 ans, selon la plus tardive des deux, pour les années où vous résidiez au Canada. Un CELIAPP accepte ${x.fhsaAnnual} par année et ${x.fhsaLifetime} à vie. Un REER accepte ${x.rrspRate} de votre revenu gagné l’année précédente, jusqu’à ${x.rrspDollar} pour ${x.year}, plus les droits inutilisés. <a href="${x.L('/#plan')}">Votre plan</a> ne compte que ce qui ne dépasse pas vos droits, et les calculateurs <a href="${x.L('/tfsa-calculator/')}">CELI</a>, <a href="${x.L('/fhsa-calculator/')}">CELIAPP</a> et <a href="${x.L('/rrsp-calculator/')}">REER</a> calculent vos droits.</p>` },
  ],
  more: (x) => [
    { href: x.L('/tfsa-calculator/'), label: 'Vérifiez vos droits CELI' },
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Plafonds du REER, du CELI et du CELIAPP' },
    { href: x.L('/#plan'), label: 'Quel compte d’abord ? Faire mon plan' },
    { href: x.L('/capital-gains/'), label: 'Impôt sur le gain en capital hors CELI ou REER' },
  ],
  // La bande de fin, à côté du bouton de parrainage : un fait sur le compte, avec sa condition, et la réserve.
  cta: {
    title: 'Dans un CELI, les gains ne sont généralement pas imposés au Canada',
    body: 'Cela vaut tant que vous n’y versez pas plus que vos droits de cotisation. Un placement peut perdre de la valeur, quel que soit le compte.',
  },
};
