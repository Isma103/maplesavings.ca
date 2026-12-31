// Version française de ./invest.en.ts : le calculateur de croissance des placements (/fr/calculateur-placement/).
// Mêmes sens et mêmes réserves que l’anglais (le rendement est un exemple, rien n’est garanti). Les
// hypothèses de rendement citées sont les « Normes d’hypothèses de projection » de l’Institut de
// planification financière et de FP Canada, avec les mêmes chiffres. Espace insécable avant « : ; ? ! % $ ».
import type { Copy } from './invest.en';

export const fr: Copy = {
  // « | MapleSavings » compris, un titre de plus de 60 caractères est coupé dans les résultats de recherche
  title: 'Calculateur de placement à intérêts composés',
  // 160 caractères au plus : au-delà, un résultat de recherche coupe la description
  description: 'Calculateur d’intérêts composés : projetez un solde, ou trouvez l’épargne mensuelle, le rendement, la mise de départ ou le délai pour atteindre un objectif.',
  name: 'Calculateur de croissance des placements',
  h1: 'Calculateur de croissance des placements',
  // Ce que le calculateur montre, puis le fait que le rendement est un exemple choisi par le visiteur.
  lede: 'Voyez ce que pourrait devenir l’argent épargné régulièrement. Vous choisissez le rendement annuel (ce que l’argent rapporte en un an) : un exemple, pas une prévision.',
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
    fine: 'Estimations seulement. Un placement peut perdre de la valeur ; aucun rendement n’est garanti. Non comptés : frais, impôt, inflation et plafonds des comptes ([votre plan] les compte). Vos chiffres restent sur cet appareil.',
  },
  schedule: { summary: 'Tableau année par année', table: 'Solde année par année', year: 'Année', added: 'Ajouts', growth: 'Croissance', balance: 'Solde' },
  // La carte sous la réponse, à côté du bouton de parrainage : ce que sont les trois comptes, dits comme une information,
  // jamais comme une consigne d’ouvrir un compte ni comme une promesse de rendement. Un court paragraphe par entrée.
  nextStep: {
    title: 'L’impôt dépend du compte où l’argent est placé',
    button: 'Ouvrir un compte Wealthsimple',
    more: 'Quel compte d’abord ? Faire mon plan',
    body: 'Dans un CELI (compte d’épargne libre d’impôt), la croissance n’est généralement pas imposée au Canada, tant que vos cotisations ne dépassent pas votre plafond.',
  },
  faqTitle: 'Questions sur le placement',
  faq: (x) => [
    { q: 'Comment fonctionnent les intérêts composés ?', a: `<p>Ce que votre argent rapporte s’ajoute à lui, puis rapporte à son tour. À un rendement constant de ${x.ex.rate} par année, ${x.ex.start} deviendraient environ ${x.ex.at1} en ${x.ex.y1} ans et ${x.ex.at2} en ${x.ex.y2} ans, sans rien ajouter.</p><p>Le rendement est un taux annuel ; l’argent ajouté en cours d’année en reçoit sa part. Sous « Plus d’options », vous pouvez capitaliser plus souvent : ${x.ex.rate} capitalisés mensuellement donnent ${x.ex.monthlyStep} par mois, soit environ ${x.ex.monthlyYear} par année.</p>` },
    { q: 'Quel rendement supposer ?', a: `<p>Aucun rendement n’est garanti. À long terme, les <a href="${x.pag.href}" rel="noopener noreferrer" target="_blank">Normes d’hypothèses de projection ${x.pag.year}</a> de l’Institut de planification financière et de FP Canada supposent, avant les frais :</p><ul><li><strong>Obligations :</strong> ${x.pag.bonds} par année.</li><li><strong>Actions canadiennes :</strong> ${x.pag.shares} par année, avec plus de hauts et de bas.</li></ul><p>Une combinaison des deux se situe entre ces taux. Les frais réduisent ce que vous gardez.</p>` },
    { q: 'Est-ce que l’impôt est pris en compte ?', a: '<p>Non. L’impôt dépend du compte :</p><ul><li><strong>CELI :</strong> la croissance n’est généralement pas imposée au Canada.</li><li><strong>REER (régime enregistré d’épargne-retraite) ou CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) :</strong> pas d’impôt tant qu’elle reste dans le compte.</li><li><strong>Compte ordinaire :</strong> vous pourriez devoir de l’impôt chaque année sur les intérêts, les dividendes et les gains en capital.</li></ul>' },
    { q: 'Puis-je verser autant dans un CELI, un REER ou un CELIAPP ?', a: `<p>Seulement jusqu’à concurrence de vos droits (le plafond de chaque compte), que ce calculateur ne vérifie pas :</p><ul><li><strong><a href="${x.L('/tfsa-calculator/')}">CELI</a> :</strong> ${x.tfsa} pour ${x.year}, plus les droits inutilisés depuis ${x.tfsaFirst} ou l’année de vos 18 ans, selon la plus tardive des deux, pour les années où vous résidiez au Canada.</li><li><strong><a href="${x.L('/fhsa-calculator/')}">CELIAPP</a> :</strong> ${x.fhsaAnnual} par année, ${x.fhsaLifetime} à vie.</li><li><strong><a href="${x.L('/rrsp-calculator/')}">REER</a> :</strong> ${x.rrspRate} de votre revenu gagné l’année précédente, jusqu’à ${x.rrspDollar} pour ${x.year}, plus les droits inutilisés.</li></ul><p><a href="${x.L('/#plan')}">Votre plan</a> ne compte que ce qui ne dépasse pas vos droits.</p>` },
  ],
  more: (x) => [
    { href: x.L('/tfsa-calculator/'), label: 'Vérifiez vos droits CELI' },
    { href: x.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Plafonds du REER, du CELI et du CELIAPP' },
    { href: x.L('/#plan'), label: 'Quel compte d’abord ? Faire mon plan' },
    { href: x.L('/capital-gains/'), label: 'Impôt sur le gain en capital hors CELI ou REER' },
  ],
};
