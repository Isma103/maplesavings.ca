// Version française de ./savings-calculator.en.ts (voir docs/FRENCH.md). Les montants, les taux et les
// dates arrivent déjà écrits par formatter('fr') : « 8 000 $ », « 29,7 % », « 31 décembre 2026 ».
// La même phrase, le même sens et les mêmes réserves que l’anglais (« environ », « probablement »,
// « si vous avez les droits ») ; une économie d’impôt estimée n’est jamais appelée un remboursement.
// Espace insécable (U+00A0) avant « : ; ? ! % $ ¢ » et entre un nombre et son unité (« 60 jours »).
import type { Copy, FhsaFigures } from './savings-calculator.en';
import type { Province } from '../lib/tax/engine';
import { CRA_LINKS } from './cra-links';
import { PROVINCE_IN } from './calc-province.fr';
import { RRSP } from './accounts.fr';

/** « de l’Ontario », « du Québec », « de la Colombie-Britannique » : l’article qui va devant chaque nom. */
const OF: Record<Province, string> = {
  AB: 'de l’', BC: 'de la ', MB: 'du ', NB: 'du ', NL: 'de ', NS: 'de la ', NT: 'des ',
  NU: 'du ', ON: 'de l’', PE: 'de l’', QC: 'du ', SK: 'de la ', YT: 'du ',
};

const needs = (amt: string) => `${RRSP} Vous n’avez pas entré de cotisation, alors ce calcul prend ${amt} comme exemple. Il faut ${amt} de droits de cotisation REER (votre maximum figure sur votre avis de cotisation, que l’ARC vous envoie après avoir traité votre déclaration) : un régime de retraite au travail, ou un faible revenu l’an dernier, peut vous en laisser moins.`;

export const fr: Copy = {
  fields: {
    income: { label: 'Ce que vous gagnez par année', hint: 'avant impôt', placeholder: (n) => `Par exemple ${n}`, slider: 'Curseur du revenu' },
    rrsp: { label: 'Dans votre REER', labelAlso: 'Aussi dans un REER', hint: 'jusqu’à votre maximum', hintAlso: 'facultatif', slider: 'Curseur de la cotisation REER' },
    room: { label: 'Votre maximum déductible REER', hint: 'si vous le connaissez', placeholder: 'Sur votre avis de cotisation' },
    fhsa: {
      toggle: 'J’épargne pour une première habitation (CELIAPP)',
      toggleAlso: 'J’épargne aussi pour une première habitation (CELIAPP)',
      label: 'Dans votre CELIAPP',
      hint: (f: FhsaFigures) => `jusqu’à ${f.annual} par année`,
      slider: 'Curseur de la cotisation CELIAPP',
      note: (f: FhsaFigures) => `Verser plus de ${f.annual} n’est possible que si votre CELIAPP était déjà ouvert avant cette année et qu’il a des droits de participation inutilisés reportés. Un nouveau CELIAPP a ${f.annual} de droits.`,
      warn: (f: FhsaFigures) => `Le maximum que vous pouvez verser dans un CELIAPP en une année est de ${f.max} (${f.annual} plus jusqu’à ${f.carry} de droits reportés). Nous avons utilisé ${f.max}.`,
    },
    province: { label: 'Province ou territoire', opensOn: (name) => `par défaut : ${name}` },
    year: 'Année d’imposition',
    other: { label: 'Autres revenus imposables', hint: 'intérêts, loyers, travail d’appoint' },
    withheld: { label: 'Impôt déjà retenu sur votre paie', hint: 'case 22 du feuillet T4', hintQc: 'case 22 du T4 et case E du relevé 1', placeholder: 'Facultatif' },
  },

  form: 'Votre situation',
  lowerFold: 'Un REER ou un CELIAPP peut réduire cet impôt',
  moreFold: 'Plus d’options',
  moreHint: {
    fhsa: 'Année d’imposition, un REER en plus, autres revenus, votre remboursement',
    tax: 'Province, année d’imposition, autres revenus, votre remboursement',
    rrsp: 'Année d’imposition, votre maximum REER, un CELIAPP, autres revenus, votre remboursement',
  },
  result: 'Votre estimation',
  example: 'Exemple',
  yours: 'Vos chiffres',
  saveLabel: ['Impôt sur le revenu que vous n’aurez plus à payer pour ', ''],
  sum: { fhsaIn: 'Dans votre CELIAPP', rrspIn: 'Dans votre REER', saved: 'Impôt sur le revenu que vous ne payez plus', netCost: 'Ce qu’il vous en coûte après impôt' },
  taxLabel: ['Votre impôt sur le revenu estimé pour ', ''],
  taxSub: ['L’impôt fédéral et l’impôt ', 'provincial', ' pour toute l’année, avant toute cotisation. Ce n’est pas une facture : si vous êtes salarié, la plus grande partie a déjà été retenue sur votre paie.'],
  pairs: { mNow: 'Impôt sur votre prochain dollar', avgNow: 'Part de votre revenu' },
  howWorked: 'Le détail du calcul',
  detail: {
    fhsa: 'Économisé grâce au CELIAPP',
    rrsp: 'Économisé grâce au REER',
    fed: 'Économie sur l’impôt fédéral',
    prov: ['Économie sur l’impôt ', 'provincial', ''],
    taxAfter: 'Impôt sur le revenu après vos cotisations',
    avgRate: 'Part de votre revenu qui va à l’impôt sur le revenu',
    marginal: 'Impôt sur votre prochain dollar (taux marginal)',
    fallsTo: ' passe à ',
    refund: 'Remboursement estimé',
  },
  share: 'Copier un lien vers ce scénario',
  fine: {
    before: 'Estimations seulement. Vos résultats peuvent différer de votre avis de cotisation. Calcul fait avec les taux ',
    after: (checked) => ` de l’ARC et de Revenu Québec, vérifiés le ${checked}. Vos chiffres restent sur cet appareil. `,
    link: 'Notre méthode de calcul',
  },
  cta: {
    title: 'Pour que la déduction compte',
    body: 'La déduction est le montant soustrait de votre revenu avant le calcul de l’impôt. Elle ne compte que si l’argent est dans le compte lui-même (un CELIAPP ou un REER), pas dans un compte d’épargne ordinaire.',
    button: 'Ouvrir un compte Wealthsimple',
    sameSaving: 'Toute banque ou application de placement qui offre ces comptes suit les mêmes règles fiscales.',
    howReferral: 'Comment fonctionne le parrainage',
    newTab: 'S’ouvre dans un nouvel onglet.',
  },
  ladder: {
    question: 'D’où vient l’économie sur chaque dollar',
    lede: 'Chaque barre est un palier d’imposition : une tranche de revenu imposée à un même taux. Votre revenu les remplit à partir de la gauche, et une cotisation retire des dollars à droite, là où ils sont le plus imposés.',
    label: 'Graphique des paliers d’imposition',
    fed: 'Taux fédéral',
    prov: ['Taux ', 'provincial', ''],
    cut: 'Retiré par vos cotisations',
    empty: 'Revenu que vous n’avez pas',
  },
  peek: { label: 'Moins d’impôt', go: 'Étape suivante' },

  script: {
    filled: 'Vos chiffres viennent de ce que vous avez entré plus tôt pendant cette visite. Ils restent sur cet appareil.',
    example: {
      fhsa: (e) => `${e.fhsa} dans un CELIAPP, pour un salaire de ${e.income} ${PROVINCE_IN[e.code]}, en ${e.year}.`,
      rrsp: (e) => `${e.rrsp} dans un REER, pour un salaire de ${e.income} ${PROVINCE_IN[e.code]}, en ${e.year}.`,
      tax: (e) => `Un salaire de ${e.income} ${PROVINCE_IN[e.code]}, en ${e.year}.`,
    },
    provOf: (code, name) => `${OF[code]}${name}`,
    rrspNote: {
      over: (amt, limit) => `Ce calcul suppose que vous avez ${amt} de droits de cotisation REER. Une année en ajoute au plus ${limit} : un tel montant n’est donc possible qu’avec des droits inutilisés des années précédentes.`,
      within: (amt) => `Ce calcul suppose que vous avez ${amt} de droits de cotisation REER (le montant que vous pouvez y verser et déduire). Si vous n’avez rien gagné l’an dernier, vous n’avez pas de nouveaux droits.`,
    },
    rrspWarn: (w) =>
      `${w.deductible ? `Seuls ${w.deductible} peuvent être déduits pour ${w.year}. Vous pourrez déduire les ${w.later} restants` : `Aucune partie de ce montant ne peut être déduite pour ${w.year}. Vous pourrez le déduire`} au cours d’une année suivante, une fois que vous aurez des droits, mais la partie qui dépasse votre maximum de plus de ${w.buffer} est imposée à ${w.penalty} par mois.`,
    peek: { saving: 'Moins d’impôt', tax: 'Impôt sur le revenu' },
    savingsLine: {
      empty: 'Entrez votre revenu pour voir l’impôt économisé.',
      zero: (zero, year) => `Avec un revenu de ${zero}, vous ne paieriez pas d’impôt sur le revenu pour ${year} : un dépôt n’a donc rien à réduire pour l’instant. Une déduction CELIAPP ou REER que vous ne demandez pas maintenant peut être demandée une année suivante.`,
      none: (fhsaOn) => `Entrez un montant pour votre ${fhsaOn ? 'CELIAPP ou votre REER' : 'REER'} pour voir ce qu’il retranche de votre impôt.`,
      noTax: (year) => `À ce revenu, vous ne paieriez pas d’impôt sur le revenu pour ${year} : ce dépôt n’a donc rien à réduire cette année. Une déduction que vous ne demandez pas maintenant peut être demandée une année suivante, quand elle fera économiser davantage.`,
      noRoom: (w) => `Sans droits de cotisation REER, aucune partie de ces ${w.amt} ne peut être déduite pour ${w.year}, et la partie qui dépasse votre maximum de plus de ${w.buffer} est imposée à ${w.penalty} par mois.`,
      over: 'Vous versez plus que ce que vous gagnez : une partie de la déduction n’a donc rien à réduire. Vous pourrez déduire la partie inutilisée au cours d’une année suivante.',
      back: (cents, ifRoom, contrib) => `Vous récupérez environ <b>${cents} ¢</b> pour chaque dollar versé${ifRoom ? ', si vous avez assez de droits de cotisation REER (votre maximum figure sur le dernier avis de cotisation de l’ARC, reçu après votre déclaration)' : ''}. Vous versez quand même les ${contrib} au complet. En général, l’économie augmente votre remboursement ou réduit votre solde à payer lors de votre déclaration. C’est une économie d’impôt estimée, pas un montant de remboursement.`,
    },
    ladderQuestion: {
      nothing: 'Pourquoi une déduction ne fait rien économiser à ce revenu',
      each: (cents) => `Pourquoi chaque dollar fait économiser environ ${cents} ¢`,
      next: (cents) => `Pourquoi votre prochain dollar est imposé à environ ${cents} ¢`,
    },
    youLabel: (amt) => `${amt} de votre poche`,
    backLabel: (amt) => `${amt} d’impôt en moins`,
    refund: 'Remboursement estimé',
    owing: 'Solde à payer estimé',
    announce: {
      saving: (year, amt) => `Impôt sur le revenu que vous n’aurez plus à payer pour ${year} : ${amt}.`,
      tax: (year, amt) => `Votre impôt sur le revenu estimé pour ${year} : ${amt}.`,
    },
    lowIncome: (of) => `Si votre revenu est faible, la réduction d’impôt pour les personnes à faible revenu ${of} peut réduire encore l’impôt provincial, parfois jusqu’à zéro. Cette estimation n’en tient pas compte.`,
    ladderNote: {
      above: (bracket, marginal, ontario) => `Le taux de votre palier est de ${bracket}, mais votre taux marginal est de ${marginal} : à votre revenu, un revenu imposable plus bas ${ontario ? 'vous donne aussi droit à une plus grande partie du crédit d’impôt de l’Ontario pour les personnes et les familles à faible revenu, ou réduit la contribution-santé de l’Ontario' : 'vous donne aussi droit à une plus grande partie d’un crédit qui diminue quand le revenu augmente, ou réduit une surtaxe ou une contribution'}, donc chaque dollar fait économiser plus que le palier seul.`,
      below: (bracket, marginal) => `Le taux de votre palier est de ${bracket}, mais des crédits liés à votre revenu portent votre taux marginal à ${marginal}.`,
      quebec: 'La déduction pour travailleur réduit votre revenu imposable au Québec : votre taux change donc plus tard que le palier publié.',
    },
    recap: {
      year: (y) => `Année d’imposition ${y}`,
      rrsp: (amt) => `REER : ${amt}`,
      room: (amt) => `Maximum REER : ${amt}`,
      fhsa: (amt) => `CELIAPP : ${amt}`,
      other: (amt) => `Autres revenus : ${amt}`,
      withheld: (amt) => `Impôt retenu : ${amt}`,
    },
    marker: (amt) => `Votre revenu imposable : ${amt}`,
    chartLabel: (taxable, rate, cut) => `Graphique des paliers d’imposition : un revenu imposable de ${taxable} atteint un taux combiné de ${rate} ; les cotisations retirent les ${cut} du haut.`,
    insights: {
      band: {
        title: (room, cents) => `Vos prochains ${room} de déductions font encore économiser environ ${cents} ¢ par dollar`,
        body: (cents) => `Ensuite, vous passez à un palier inférieur, et chaque dollar de plus fait économiser environ ${cents} ¢. Le reste peut attendre une année où votre revenu sera plus élevé : une déduction REER ou CELIAPP que vous n’utilisez pas peut être demandée une année suivante.`,
      },
      fhsaFirst: { title: 'Pour une première habitation, le CELIAPP passe généralement avant le REER', body: 'Les deux sont déductibles, mais un retrait admissible du CELIAPP pour une première habitation est libre d’impôt et n’a jamais à être remboursé. Les retraits d’un REER au titre du Régime d’accession à la propriété (RAP) doivent être remboursés sur 15 ans.' },
      firstHome: {
        title: 'Vous achetez une première habitation ? Un CELIAPP (compte d’épargne libre d’impôt pour l’achat d’une première propriété) donne la même déduction, et un retrait admissible pour l’habitation est libre d’impôt',
        body: (annual, lifetime) => `Si, cette année et au cours des quatre années civiles précédentes, vous n’avez pas habité un logement dont vous ou votre époux ou conjoint de fait actuel étiez propriétaire, vous pouvez probablement ouvrir un CELIAPP : ${annual} par année, ${lifetime} au total.`,
        act: 'Voir ce qu’un CELIAPP vous ferait économiser',
      },
      later: {
        title: 'Vous pourriez obtenir plus en demandant la déduction plus tard',
        fhsa: (pct) => `Avec ces chiffres, votre prochain dollar de revenu serait imposé à moins de ${pct} %. Une déduction fait économiser plus quand ce taux est plus élevé. Un CELIAPP vous permet de verser l’argent maintenant et de demander la déduction une année suivante, quand votre revenu sera plus élevé.`,
        rrsp: (pct) => `Avec ces chiffres, votre prochain dollar de revenu serait imposé à moins de ${pct} %. Une déduction fait économiser plus quand ce taux est plus élevé. Une cotisation versée maintenant peut être déduite une année où votre revenu sera plus élevé. Le CELI est une autre option cette année.`,
      },
      limit: {
        title: 'L’économie REER dépend de votre maximum déductible',
        body: (share, limit, year) => `Les nouveaux droits correspondent à ${share} du revenu gagné l’an dernier (surtout la paie de votre travail), jusqu’à ${limit} pour ${year}, plus les droits inutilisés. Votre maximum exact figure sur votre avis de cotisation (que l’ARC vous envoie après avoir traité votre déclaration) ou dans <a href="${CRA_LINKS.fr.login}">Mon dossier de l’ARC</a>. Ajoutez-le au calculateur pour voir ce que vous pouvez déduire cette année.`,
      },
      stillRates: (x) => `Les chiffres affichés sont encore calculés avec les taux de ${x.y} : ils montrent ce qu’un dépôt de ${x.y} a fait économiser, et à peu près ce que le même dépôt ferait économiser pour ${x.next}.`,
      fhsaThis: {
        title: (x, left) => `CELIAPP : ${left} pour que vos cotisations comptent pour ${x.y}`,
        body: (x) => `Les cotisations au CELIAPP comptent pour ${x.y} seulement si elles sont versées au plus tard le ${x.fhsaDue} ; il n’y a pas de délai de grâce de 60 jours. Les cotisations au REER comptent jusqu’au ${x.rrspDue}.`,
      },
      fhsaNext: {
        title: (x) => `CELIAPP : les dépôts faits maintenant comptent pour ${x.next}`,
        body: (x, still) => `La date limite pour ${x.y} était le ${x.fhsaDue}, et le CELIAPP n’a pas de délai de grâce. ${still}`,
      },
      rrspThis: {
        title: (x, left) => `REER : ${left} pour que vos cotisations comptent pour ${x.y}`,
        body: (x) => `Les cotisations au REER versées au plus tard le ${x.rrspDue} peuvent être déduites dans votre déclaration de ${x.y}, à produire au plus tard le ${x.filingDue}.`,
      },
      rrspNext: {
        title: (x) => `REER : les dépôts faits maintenant comptent pour ${x.next}`,
        body: (x, still) => `La date limite pour ${x.y} était le ${x.rrspDue}. ${still}`,
      },
    },
    cta: {
      button: { any: 'Ouvrir un compte Wealthsimple', tfsa: 'Ouvrir un CELI chez Wealthsimple', fhsa: 'Ouvrir un CELIAPP chez Wealthsimple', rrsp: 'Ouvrir un REER chez Wealthsimple' },
      claim: (quebec, year) => {
        const y = year ? ` de ${year}` : '';
        return quebec
          ? `Les déclarations : ligne 20800 de votre déclaration fédérale${y} et ligne 214 de votre déclaration du Québec`
          : `La déclaration : ligne 20800 de votre déclaration${y}`;
      },
      claimFhsa: (year) => `La déclaration : ligne 20805 de votre déclaration de ${year}`,
      claimFhsaLow: (year) => `La déclaration : ligne 20805 de votre déclaration de ${year}, ou d’une année suivante si votre revenu doit augmenter`,
      claimFhsaPart: (year) => `La déclaration : à la ligne 20805 de votre déclaration de ${year}, seulement ce qui réduit votre impôt ; le reste peut attendre une année suivante`,
      claimFhsaLater: (year) => `La déclaration : l’annexe 15 de votre déclaration de ${year} maintenant, et la ligne 20805 une année où la déduction réduit votre impôt`,
      who: 'Qui peut en ouvrir un : les résidents du Canada qui ont au moins 18 ans (19 ans dans certaines provinces) et au plus 71 ans à la fin de l’année où ils l’ouvrent, et qui n’ont pas habité, cette année ou au cours des quatre années civiles précédentes, un logement dont eux-mêmes ou leur époux ou conjoint de fait actuel étaient propriétaires.',
      noRoom: {
        title: 'Plus de droits REER ? Un CELI a ses propres droits',
        body: (x, limit) => `Votre maximum déductible REER est de ${limit} : un dépôt dans un REER ne réduirait donc pas votre impôt de ${x.y}. Un CELI (compte d’épargne libre d’impôt) ne donne aucune déduction, mais ce qu’il rapporte n’est généralement pas imposé au Canada, et ses droits de cotisation sont distincts de ceux du REER.`,
        wait: 'Nouveaux droits REER : votre prochain avis de cotisation les indiquera',
      },
      pastYear: {
        title: (latest, y) => `Vous planifiez d’avance ? Passez à ${y} pour voir ${latest ? 'les économies les plus récentes' : 'les économies de cette année'}`,
        body: (x, year, ahead) => `Les dates limites de cotisation pour ${year} sont passées.` + (ahead === 'both'
          ? ` Les mêmes comptes fonctionnent pour ${x.y} : le CELIAPP au plus tard le ${x.fhsaDue}, le REER au plus tard le ${x.rrspDue}.`
          : ahead === 'rrsp' ? ` Pour ${x.y}, une cotisation REER compte encore jusqu’au ${x.rrspDue}.` : ''),
      },
      tfsa: {
        title: 'Un CELI garde vos droits REER pour une année où votre revenu sera plus élevé',
        body: (pct) => `Avec ces chiffres, votre prochain dollar de revenu serait imposé à moins de ${pct} %. Une déduction fait économiser plus quand ce taux est plus élevé. Un CELI (compte d’épargne libre d’impôt) ne donne aucune déduction : une cotisation ne réduit donc pas votre impôt de cette année. Ce qu’il rapporte n’est généralement pas imposé au Canada, et en utiliser un vous permet de garder vos droits REER pour une année où votre revenu sera plus élevé, quand la déduction vaudra plus.`,
        open: 'Le compte : un CELI (souvent quelques minutes en ligne)',
        before: (limit, y, more, from) => `La cotisation : jusqu’à ${limit} pour ${y}, plus vos droits inutilisés (${more} de plus à compter du ${from})`,
        arrived: (more, on) => `La cotisation : jusqu’à concurrence de vos droits (${more} de nouveaux droits se sont ajoutés le ${on})`,
        room: 'La cotisation : jusqu’à concurrence de vos droits',
        keep: 'Vos droits REER : gardés pour une année suivante',
      },
      fhsaOpen: { existing: 'Le compte : un CELIAPP, un nouveau ou celui que vous avez', fresh: 'Le compte : un CELIAPP (souvent quelques minutes en ligne)' },
      fhsaPutSome: (by) => `La cotisation : n’importe quel montant au plus tard le ${by}, ou rien pour l’instant`,
      fhsaPut: (amt, by, newRoom) => newRoom
        ? `La cotisation : ${amt} au plus tard le ${by}, si vous avez assez de droits de participation (un nouveau CELIAPP en donne ${newRoom})`
        : `La cotisation : ${amt} au plus tard le ${by}`,
      fhsaNext: {
        title: (x) => `Un dépôt fait maintenant dans un CELIAPP compte pour ${x.next}`,
        body: (x, amt, save) => `La date limite pour ${x.y} était le ${x.fhsaDue}. Ouvrir le compte fait quand même démarrer vos droits, et ce que vous versez en ${x.next} est déduit de votre revenu de ${x.next}. Aux taux de ${x.y}, ${amt} ferait économiser environ ${save}.`,
        bodyNoTax: (x) => `La date limite pour ${x.y} était le ${x.fhsaDue}. Ouvrir le compte fait quand même démarrer vos droits pour ${x.next}. À ce revenu, un dépôt ne fait économiser aucun impôt aux taux de ${x.y}, et une déduction que vous ne demandez pas maintenant peut être demandée une année suivante, quand elle fera économiser davantage.`,
      },
      fhsaThis: {
        example: (x, amt, save) => `Exemple : ${amt} dans un CELIAPP d’ici le ${x.fhsaDue} réduit l’impôt de ${x.y} d’environ ${save}`,
        contribute: (x, save) => `Versée au plus tard le ${x.fhsaDay}, cette cotisation ferait économiser environ ${save} d’impôt`,
        open: (x, save) => `Versée dans un CELIAPP au plus tard le ${x.fhsaDay}, cette cotisation ferait économiser environ ${save} d’impôt`,
        noTax: (x) => `Un CELIAPP ouvert au plus tard le ${x.fhsaDay} fait démarrer vos droits`,
        noTaxBody: (x, annual) => `À ce revenu, un dépôt ne fait économiser aucun impôt pour ${x.y}. Ouvrir votre premier CELIAPP au plus tard le ${x.fhsaDue} vous donne quand même ${annual} de droits de participation pour ${x.y}, et une déduction que vous ne demandez pas maintenant peut être demandée une année suivante, quand elle fera économiser davantage.`,
        withRrsp: (x, left, rrspSave) => `${left} pour que vos cotisations comptent pour ${x.y}, sans délai de grâce de 60 jours. C’est la part de votre économie qui vient du CELIAPP ; les ${rrspSave} restants viennent de votre REER, que vous pouvez alimenter jusqu’au ${x.rrspDue}.`,
        alone: (x, left, example, amt) => `${left} pour que vos cotisations comptent pour ${x.y}. ${example ? 'Ces' : 'Vos'} ${amt} ne réduisent ${example ? 'l’' : 'votre '}impôt de ${x.y} que s’ils sont dans le CELIAPP au plus tard le ${x.fhsaDue} : il n’y a pas de délai de grâce de 60 jours.`,
      },
      rrspOpen: 'Le compte : un REER (souvent quelques minutes en ligne)',
      rrspNext: {
        title: (x) => `Un dépôt fait maintenant dans un REER compte pour ${x.next}`,
        body: (x, amt, save) => `La date limite pour ${x.y} était le ${x.rrspDue}. Ce que vous versez maintenant se déduit dans votre déclaration de ${x.next}, ou d’une année suivante si vous le choisissez. Aux taux de ${x.y}, ${amt} ferait économiser environ ${save}.`,
        put: (amt) => `La cotisation : ${amt}, à tout moment`,
      },
      rrspThis: {
        example: (x, amt, save) => `Exemple : ${amt} dans un REER d’ici le ${x.rrspDue} réduit l’impôt de ${x.y} d’environ ${save}`,
        title: (x, save) => `Versée au plus tard le ${x.rrspDue}, cette cotisation ferait économiser environ ${save} d’impôt`,
        body: (x, left) => `${left} pour que vos cotisations comptent pour ${x.y}. Une cotisation versée dans les 60 premiers jours de ${x.next} réduit quand même votre impôt de ${x.y}, et un virement a besoin de temps pour arriver.`,
        put: (x, amt) => `La cotisation : ${amt} au plus tard le ${x.rrspDue}`,
      },
      sample: {
        tryIt: 'Essayez votre propre montant',
        thisTitle: (amt, save) => `Exemple : ${amt} dans un REER retrancherait environ ${save} de cet impôt`,
        thisBody: (x, amt) => `${needs(amt)} C’est de l’impôt que vous n’auriez plus à payer pour ${x.y}, pas un montant de remboursement.`,
        put: (x) => `La cotisation : au plus tard le ${x.rrspDue}`,
        nextTitle: (x, amt, save) => `Exemple : ${amt} dans un REER ferait économiser environ ${save} d’impôt, aux taux de ${x.y}`,
        nextBody: (x, amt) => `${needs(amt)} La date limite pour ${x.y} était le ${x.rrspDue} : un dépôt fait maintenant se déduit dans votre déclaration de ${x.next} ou d’une année suivante.`,
        putLater: 'La cotisation : à tout moment',
      },
    },
    shared: { copied: 'Lien copié. Vos chiffres restent dans le lien, pas sur notre serveur.', updated: 'Lien mis à jour dans votre barre d’adresse' },
  },
};
