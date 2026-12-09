// Version française de ./invest.en.ts : le calculateur de croissance des placements (/fr/calculateur-placement/).
// Mêmes sens et mêmes réserves que l’anglais (le rendement est une hypothèse, rien n’est garanti). Les
// hypothèses de rendement citées sont les « Normes d’hypothèses de projection » de l’Institut de
// planification financière et de FP Canada, avec les mêmes chiffres. Espace insécable avant « : ; ? ! % $ ».
import type { Copy } from './invest.en';

export const fr: Copy = {
  // « | MapleSavings » compris, un titre de plus de 60 caractères est coupé dans les résultats de recherche
  title: 'Calculateur de placement à intérêts composés',
  // 160 caractères au plus : au-delà, un résultat de recherche coupe la description
  description: 'Calculateur d’intérêts composés : projetez un solde, ou trouvez l’épargne mensuelle, le rendement, la mise de départ ou le délai pour atteindre un objectif.',
  name: 'Calculateur de croissance des placements',
  h1: 'Calculateur de croissance des placements',
  lede: 'Ce que pourrait devenir une épargne régulière. Le rendement est une hypothèse, pas une promesse.',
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
    comp: 'Capitalisation',
    compOptions: { annually: 'Annuelle', semiannually: 'Semestrielle', quarterly: 'Trimestrielle', monthly: 'Mensuelle', daily: 'Quotidienne', continuously: 'Continue' },
    timing: 'Vous ajoutez l’argent',
    timingOptions: { end: 'À la fin de chaque période', beginning: 'Au début de chaque période' },
  },
  out: {
    label: 'Résultat',
    example: 'Exemple',
    yours: 'Vos chiffres',
    fine: 'Estimations seulement. Il s’agit d’une illustration à rendement constant. Les vrais placements montent et descendent, peuvent perdre de la valeur et ne sont jamais garantis. Ce calculateur ne vérifie pas vos droits de cotisation au CELI ou au REER, ni vos droits de participation au CELIAPP ; [votre plan], lui, les vérifie. Vos chiffres restent sur cet appareil.',
  },
  schedule: { summary: 'Tableau année par année', table: 'Solde année par année', year: 'Année', added: 'Ajouts', growth: 'Croissance', balance: 'Solde' },
  nextStep: {
    title: 'Le choix du compte a son importance',
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Quel compte d’abord ? Faire mon plan',
    body: 'Dans un CELI, une croissance comme celle-ci n’est généralement pas imposée au Canada, tant que ce que vous y versez respecte vos droits de cotisation. Un REER ou un CELIAPP vous donne plutôt une déduction à l’entrée : les retraits d’un REER sont imposables, et ceux d’un CELIAPP ne sont libres d’impôt que pour l’achat d’une première habitation.',
  },
  faqTitle: 'Questions sur le placement',
  faq: (x) => [
    { q: 'Comment fonctionnent les intérêts composés ?', a: `<p>Vos rendements produisent à leur tour des rendements. Avec un rendement de ${x.ex.rate} par année, ${x.ex.start} deviennent environ ${x.ex.at1} en ${x.ex.y1} ans et ${x.ex.at2} en ${x.ex.y2} ans, sans rien ajouter. Des versements réguliers accélèrent les choses : chacun commence à rapporter dès qu’il est dans le compte.</p><p>Le rendement que vous indiquez est un taux annuel. À l’ouverture du calculateur, l’argent placé pendant toute une année croît exactement de ce taux, et l’argent ajouté en cours d’année en reçoit une part pour les mois où il est placé. Sous « Plus d’options », vous pouvez capitaliser plus souvent : un rendement de ${x.ex.rate} capitalisé mensuellement donne ${x.ex.monthlyStep} par mois, soit environ ${x.ex.monthlyYear} par année.</p>` },
    { q: 'Quel rendement supposer ?', a: `<p>Aucun rendement n’est garanti. Pour les projections à long terme, les <a href="${x.pag.href}" rel="noopener noreferrer" target="_blank">Normes d’hypothèses de projection ${x.pag.year}</a> que l’Institut de planification financière et FP Canada publient à l’intention des planificateurs financiers prévoient ${x.pag.bonds} par année pour les obligations et ${x.pag.shares} pour les actions canadiennes, avant les frais. Un portefeuille qui combine les deux se situe entre ces deux taux, avec plus de hauts et de bas s’il contient plus d’actions, et les frais réduisent ce que vous gardez. Essayez quelques taux pour voir l’écart ; ce calculateur ne prédit pas les marchés.</p>` },
    { q: 'Est-ce que l’impôt est pris en compte ?', a: '<p>Non. Dans un CELI, la croissance n’est généralement pas imposée au Canada. Dans un REER ou un CELIAPP, elle est à l’abri de l’impôt tant qu’elle reste investie. Dans un compte ordinaire (non enregistré), vous pourriez devoir payer de l’impôt chaque année sur les intérêts, les dividendes et les gains en capital, ce qui réduirait le résultat.</p>' },
    { q: 'Puis-je verser autant dans un CELI, un REER ou un CELIAPP ?', a: `<p>Seulement jusqu’à concurrence de vos droits, et ce calculateur ne les vérifie pas. Un CELI reçoit ${x.tfsa} de nouveaux droits pour ${x.year}, plus les droits inutilisés depuis ${x.tfsaFirst} ou depuis l’année de vos 18 ans, selon la plus tardive des deux, pour les années où vous résidiez au Canada. Un CELIAPP accepte ${x.fhsaAnnual} par année et ${x.fhsaLifetime} à vie. Un REER accepte ${x.rrspRate} de votre revenu gagné l’année précédente, jusqu’à ${x.rrspDollar} pour ${x.year}, plus les droits inutilisés. <a href="${x.L('/#plan')}">Votre plan</a> ne compte que ce qui respecte vos droits, et les calculateurs <a href="${x.L('/tfsa-calculator/')}">CELI</a>, <a href="${x.L('/fhsa-calculator/')}">CELIAPP</a> et <a href="${x.L('/rrsp-calculator/')}">REER</a> calculent vos droits.</p>` },
  ],
  more: (x) => [
    { href: x.L('/tfsa-calculator/'), label: 'Vérifiez vos droits CELI' },
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Plafonds du REER, du CELI et du CELIAPP' },
    { href: x.L('/#plan'), label: 'Quel compte d’abord ? Faire mon plan' },
    { href: x.L('/capital-gains/'), label: 'Impôt sur le gain en capital hors CELI ou REER' },
  ],
  cta: {
    title: 'Faites fructifier votre argent dans un CELI',
    body: 'Dans un CELI, une croissance comme celle-ci n’est généralement pas imposée au Canada, tant que ce que vous y versez respecte vos droits de cotisation. Ouvrir un compte se fait en ligne en quelques minutes.',
  },
};
