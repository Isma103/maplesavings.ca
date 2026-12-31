// Version française de ./plan-view.en.ts (voir docs/FRENCH.md) : le plan de la page d’accueil.
// Les montants, taux et dates arrivent déjà écrits à la française (formatter('fr') : « 2 400 $ »,
// « 18 % », « 1er janvier 2027 ») ; chaque phrase est construite en entier, jamais par morceaux.
// Vocabulaire de l’ARC : droits de cotisation (REER, CELI), droits de participation (CELIAPP),
// maximum déductible au titre des REER, annexe 7, annexe 15, ligne 20800, ligne 20805.
//   : espace insécable (U+00A0) avant « : ; ? ! % $ ».
import type { Province } from '../lib/tax/engine';
import type { Acct, FhsaWhen, PlanCopy } from './plan-view.en';
import { RRSP, FHSA, TFSA } from './accounts.fr';

const NAME: Record<Acct, string> = { fhsa: 'CELIAPP', rrsp: 'REER', tfsa: 'CELI' };

/** « en Ontario », « au Québec » : la préposition dépend de la province ou du territoire. */
export const PROV_IN: Record<Province, string> = {
  AB: 'en Alberta', BC: 'en Colombie-Britannique', MB: 'au Manitoba', NB: 'au Nouveau-Brunswick', NL: 'à Terre-Neuve-et-Labrador',
  NS: 'en Nouvelle-Écosse', NT: 'dans les Territoires du Nord-Ouest', NU: 'au Nunavut', ON: 'en Ontario', PE: 'à l’Île-du-Prince-Édouard',
  QC: 'au Québec', SK: 'en Saskatchewan', YT: 'au Yukon',
};
/** « de l’Ontario », « du Québec ». */
export const PROV_OF: Record<Province, string> = {
  AB: 'de l’Alberta', BC: 'de la Colombie-Britannique', MB: 'du Manitoba', NB: 'du Nouveau-Brunswick', NL: 'de Terre-Neuve-et-Labrador',
  NS: 'de la Nouvelle-Écosse', NT: 'des Territoires du Nord-Ouest', NU: 'du Nunavut', ON: 'de l’Ontario', PE: 'de l’Île-du-Prince-Édouard',
  QC: 'du Québec', SK: 'de la Saskatchewan', YT: 'du Yukon',
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** « 1re », « 5e » (année). */
const nth = (n: number) => (n === 1 ? '1re' : `${n}e`);
const fhsaWhen = (w: FhsaWhen) => ('byYear' in w ? `d’ici la ${nth(w.byYear)} année` : `sur ${w.over} ans${w.most ? ', soit le maximum qu’un CELIAPP accepte au cours d’une vie' : ''}`);
const PIECE = 'votre numéro d’assurance sociale et d’une pièce d’identité avec photo';

export const fr: PlanCopy = {
  name: NAME,
  full: { fhsa: 'Compte d’épargne libre d’impôt pour l’achat d’une première propriété', rrsp: 'Régime enregistré d’épargne-retraite', tfsa: 'Compte d’épargne libre d’impôt' },
  // Le nom court et à quoi sert le compte (le nom officiel du CELIAPP ne tient pas sur une ligne) : la carte tient ainsi
  // dans le premier écran d’un téléphone ; la phrase complète est sous le titre du plan et dans la section des comptes.
  tag: (name) => `${name} · ${name === NAME.fhsa ? 'première habitation' : name === NAME.rrsp ? 'épargne-retraite' : 'épargne libre d’impôt'}`,
  each: (amount, monthly) => (monthly ? `${amount} par mois` : `${amount} par année`),
  // Ce que fait le plan, et non un conseil : « Ce plan commence par… » (audit du 2026-12-14)
  startWith: (acct) => `Ce plan commence par un ${NAME[acct]}`,
  putIn: (monthly) => (monthly ? `Vous versez (${monthly} par mois)` : 'Vous versez'),
  tfsaRoomToo: (newRoom, year) => ` Un CELI n’accepte que ce que vos droits de cotisation permettent : ${newRoom} de nouveaux droits pour ${year}, plus les droits que vous n’avez pas utilisés.`,

  // Des accesseurs (get) et non des valeurs : lire une constante importée dès le chargement du module empêcherait
  // l’outil d’assemblage de retirer ce fichier du script des pages anglaises, qui le téléchargeraient en entier
  // (constaté le 2026-12-14 : le script du plan passait de 46 à 75 Ko). Dans une fonction, la lecture est sans effet.
  why: {
    get fhsaNoTax() { return `${FHSA} La déduction peut attendre une année future, où elle réduira votre impôt.`; },
    get fhsa() { return FHSA; },
    rrsp: (cents) => `${RRSP} À votre niveau de revenu, chaque dollar que vous y versez retranche environ ${cents} de votre impôt, et le taux d’imposition à la retraite est souvent plus bas.`,
  },
  bigLabel: {
    monthly: 'Impôt que vous ne paieriez plus chaque année',
    forYear: (year) => `Impôt que vous ne paieriez plus pour ${year}`,
    inAYear: 'Impôt que vous ne paieriez plus sur une année',
    keep: 'Une déduction à garder pour une année future',
  },
  bigNote: {
    askAmount: 'Entrez un montant que vous pourriez mettre de côté pour voir ce qu’il retranche de votre impôt.',
    noTax: (a) => `Vous ne payez pas d’impôt sur le revenu pour ${a.year} : il n’y a donc rien à réduire pour l’instant. Produisez quand même votre déclaration de revenus de ${a.fileYear}, avec l’${a.acct === 'fhsa' ? 'annexe 15' : 'annexe 7'}, et demandez la déduction dans une année future.`,
    monthly: (a) => `Estimation aux taux d’imposition de ${a.year} pour ${a.amount} par année${a.known ? '' : ', si vous avez autant de droits de cotisation REER'}.`,
    open: (a) => `Estimation, si l’argent est versé ${a.acct === 'fhsa' ? 'dans votre CELIAPP ' : ''}au plus tard le ${a.deadline}${a.known ? '' : ' et que vous avez les droits de cotisation REER'}.`,
    late: (a) => `Estimation aux taux d’imposition de ${a.year}. Les cotisations faites maintenant comptent dans votre déclaration de ${a.nextYear}${a.known ? '' : ', si vous avez les droits de cotisation REER'}.`,
  },
  sum: {
    into: (acct) => `Versé dans votre ${NAME[acct]} cette année`,
    noLonger: 'Impôt que vous ne payez plus',
    cost: 'Ce qu’il vous en coûte après impôt',
  },
  timing: {
    askAmount: 'Ajoutez un montant pour voir ce qu’il retranche de votre impôt.',
    noTax: (a) => `À ${a.income} par année ${PROV_IN[a.p]}, vous ne payez pas d’impôt sur le revenu pour ${a.year}. Vous n’êtes pas obligé de déduire une cotisation au CELIAPP l’année où vous la versez : la déduction peut attendre une année où elle réduira votre impôt.`,
    tooSmall: 'Un montant aussi petit ne change pas votre impôt d’un dollar entier.',
    monthly: (known) => `Vous versez quand même le montant complet au fil de l’année. L’économie vous revient quand vous produisez votre déclaration pour cette année-là, sous forme d’un remboursement plus gros ou d’un solde à payer plus petit${known ? '' : ', si vous avez les droits de cotisation'}.`,
    yearly: (known) => `Vous versez quand même le montant complet. L’économie vous revient quand vous produisez votre déclaration de revenus, sous forme d’un remboursement plus gros ou d’un solde à payer plus petit${known ? '' : ', si vous avez les droits de cotisation'}.`,
  },
  split: {
    you: (amount) => `${amount} de votre poche`,
    back: (amount) => `${amount} d’impôt en moins`,
  },
  work: {
    without: (acct) => `Sans le ${NAME[acct]}`,
    income: 'Votre revenu',
    taxBoth: (p) => `Impôt fédéral et impôt ${PROV_OF[p]}`,
    with: (amount, acct) => `Avec ${amount} dans le ${NAME[acct]}`,
    less: (amount) => `Votre revenu, moins les ${amount}`,
    tax: 'Impôt sur le revenu',
    diff: 'La différence',
    note: (a) => `Votre économie de ${a.save} se répartit ainsi : ${a.fed} d’impôt fédéral et ${a.provSave} d’impôt ${PROV_OF[a.p]}. Vous récupérez donc environ ${a.cents} pour chaque dollar que vous versez. Le calcul suppose que votre revenu vient d’un emploi et ne tient pas compte d’un conjoint.`,
  },
  other: {
    title: (amount) => `Les ${amount} qui restent`,
    roomNew: (annual) => `Un nouveau CELIAPP a ${annual} de droits de participation par année`,
    roomYours: (amount) => `Il reste ${amount} de droits de participation dans votre CELIAPP`,
    alsoZero: ' Votre impôt sur le revenu tomberait alors à zéro et il vous resterait une partie de la déduction, que vous pourriez demander dans une année future.',
    fhsaNoRrsp: (roomSaid, tail) => `${roomSaid}. Sans droits de cotisation REER, le reste peut aller dans un CELI : pas d’avantage fiscal, mais vous pouvez retirer l’argent en tout temps.${tail}`,
    fhsaRrspNothing: (roomSaid, tail) => `${roomSaid}. Le reste peut aller dans un CELI, qui n’offre pas d’avantage fiscal mais reste flexible.${tail}`,
    fhsaSplit: (a) => `${a.roomSaid}. Votre maximum déductible au titre des REER couvre ${a.rrsp} du reste, ce qui retrancherait environ ${a.rrspSave} de plus de votre impôt.${a.alsoZero} Les ${a.tfsa} restants peuvent aller dans un CELI, qui n’offre pas d’avantage fiscal mais reste flexible.${a.tail}`,
    fhsaEither: (a) => `${a.roomSaid}. Le reste peut aller dans un REER${a.known ? '' : ' si vous avez les droits de cotisation'}, ce qui retrancherait environ ${a.rrspSave} de plus de votre impôt, ou dans un CELI, qui n’offre pas d’avantage fiscal mais reste flexible.${a.alsoZero}${a.tail}`,
    rrsp: (limit, tail) => `Votre maximum déductible au titre des REER couvre ${limit}. Le reste peut aller dans un CELI : pas d’avantage fiscal, mais vous pouvez retirer l’argent en tout temps.${tail}`,
  },
  flexible: {
    title: 'Vous voulez garder l’argent accessible ?',
    text: 'Un CELI n’offre pas de déduction à garder pour plus tard, mais vous pouvez retirer l’argent en tout temps, pour n’importe quoi. Le CELIAPP est conçu pour une première propriété : il peut rester ouvert jusqu’à 15 ans et, si vous n’achetez pas, l’argent peut être transféré dans un REER sans utiliser vos droits de cotisation REER.',
  },
  unused: {
    title: 'Plus de déduction que vous ne pouvez en utiliser cette année',
    text: (acct) => `La déduction pour votre ${NAME[acct]} ramène votre impôt sur le revenu à zéro, et il en reste. Vous ne perdez pas ce surplus : vous pouvez le déduire dans une année future.`,
  },

  tfsaWhy: {
    blocked: (since) => `Vous avez habité depuis le ${since} un logement qui vous appartenait ou qui appartenait à votre conjoint : le CELIAPP (un compte d’épargne pour les acheteurs d’une première habitation) ne vous est donc pas accessible pour le moment. ${TFSA}`,
    fhsaFull: (a) => `Votre CELIAPP (un compte d’épargne pour une première habitation) n’a plus de droits de participation pour ${a.year}. À moins que vous ayez atteint le plafond à vie de ${a.lifetime}, ${a.annual} de nouveaux droits s’ajoutent le ${a.nextJan1}. D’ici là, un CELI peut recevoir votre mise de fonds. ${TFSA}`,
    noTax: (a) => `À ${a.income} par année ${PROV_IN[a.p]}, vous ne payez pas d’impôt sur le revenu pour ${a.year} : la déduction d’un REER (un compte d’épargne-retraite) n’aurait donc rien à réduire. ${TFSA}`,
    rrspFull: (a) => `Vous n’avez plus de droits de cotisation à un REER (un compte d’épargne-retraite) pour ${a.year}. Les nouveaux droits viennent de ce que vous gagnez cette année (${a.rate}, jusqu’au maximum annuel) : en attendant, ce plan utilise un CELI. ${TFSA}`,
    compare: (cents) => `${TFSA} À votre niveau de revenu, un REER (un compte d’épargne-retraite) retrancherait environ ${cents} de votre impôt pour chaque dollar versé. Les droits REER que vous n’utilisez pas sont reportés aux années suivantes, où votre revenu, et l’économie, pourraient être plus élevés.`,
    get flex() { return TFSA; },
  },
  hbp: {
    title: 'Et le REER ?',
    text: (max) => `Le Régime d’accession à la propriété (RAP) vous permet de retirer jusqu’à ${max} d’un REER pour une première habitation et de les rembourser sur 15 ans. Il fonctionne avec l’argent déjà dans votre REER : ce que vous y versez doit y rester au moins 90 jours avant d’être retiré dans le cadre du RAP, sinon il pourrait ne pas être déductible. Plus le revenu est élevé, plus une cotisation REER fait économiser d’impôt.`,
  },
  compareTitle: 'Ce plan commence par un CELI et garde vos droits REER pour plus tard',
  under18Title: 'Ce plan commence par un CELI à vos 18 ans',
  tfsaBig: {
    label: { under18: 'Vos droits CELI commencent en', held: 'Versé dans votre CELI cette année', monthly: 'Versé dans votre CELI chaque année', plain: 'Versé dans votre CELI' },
    note: {
      under18: 'L’année de vos 18 ans. D’ici là, un compte d’épargne ordinaire peut garder ce que vous épargnez.',
      plain: 'Pas d’avantage fiscal aujourd’hui. Ce qu’il rapporte n’est généralement pas imposé au Canada, pendant qu’il fructifie ou quand vous le retirez, tant que vous respectez vos droits de cotisation.',
    },
  },
  tfsaSum: { held: 'Versé dans votre CELI cette année', breakToday: 'Avantage fiscal aujourd’hui', onEarnings: 'Impôt canadien sur ce qu’il rapporte', onWithdrawal: 'Impôt au retrait', none: 'Aucun' },
  tfsaTiming: 'Un CELI ne réduit pas votre impôt aujourd’hui. Son avantage vient plus tard : ce que votre épargne y rapporte n’est généralement pas imposé au Canada.',
  rrspInstead: {
    title: { compare: 'Ce que ferait un REER à la place', flex: 'Un REER pourrait-il réduire mon impôt ?', other: 'Vous préférez un avantage fiscal dès aujourd’hui ?' },
    text: (a) => `${a.how === 'limit' ? `Verser ${a.amount} de cette somme dans un REER (votre maximum déductible)` : a.how === 'all' ? `Verser plutôt les ${a.amount} au complet dans un REER` : `Verser le même montant de ${a.amount} dans un REER`} retrancherait environ ${a.save} de votre impôt de cette année${a.known ? '' : ', si vous avez les droits de cotisation'}. En contrepartie, cet argent est destiné à la retraite et il est imposé quand vous le retirez.`,
  },
  turning18: {
    title19: (p) => `${cap(PROV_IN[p])}, un CELI s’ouvre à 19 ans`,
    title18: 'Vous pouvez l’ouvrir dès vos 18 ans',
    text19: (a) => `Vos droits commencent en ${a.year}, l’année de vos 18 ans, mais ${PROV_IN[a.p]}, vous ne pouvez ouvrir un CELI qu’à partir de 19 ans. Les ${a.newRoom} ne sont pas perdus : ils s’ajoutent aux droits de l’année suivante. D’ici là, un compte d’épargne ordinaire peut garder ce que vous épargnez.`,
    text18: (year) => `Vos droits commencent en ${year}, l’année de vos 18 ans, et vous pouvez ouvrir un CELI dès votre 18e anniversaire. D’ici là, un compte d’épargne ordinaire peut garder ce que vous épargnez.`,
  },
  notYet: {
    title: 'Pas encore 18 ans',
    text: (since) => `Les droits de cotisation au CELI commencent l’année de vos 18 ans, soit ${since} dans votre cas. D’ici là, un compte d’épargne ordinaire peut garder ce que vous épargnez. Dans certaines provinces, on ne peut ouvrir un CELI qu’à 19 ans ; les droits accumulés depuis vos 18 ans vous attendent.`,
  },
  tfsaRest: {
    known: (a) => `Si vous habitez au Canada depuis ${a.since} et n’avez jamais cotisé à un CELI, vous avez environ ${a.room} de droits pour ${a.year}. ${a.then === 'unknown'
      ? `Vous pourrez cotiser davantage quand de nouveaux droits s’ajouteront le ${a.jan1} ; le reste peut aller dans un autre compte dès maintenant.`
      : a.then === 'part'
      ? `Jusqu’à ${a.next} du reste pourront être versés le ${a.jan1}, quand de nouveaux droits s’ajouteront. Ce qui restera devra aller dans un autre compte.`
      : `Le reste pourra être versé le ${a.jan1}, quand ${a.next} de nouveaux droits s’ajouteront, ou aller dans un autre compte dès maintenant.`} Toute somme versée au-delà de vos droits est imposée à ${a.overTax} par mois.`,
    unknown: (a) => `Un CELI reçoit ${a.newRoom} de nouveaux droits pour ${a.year}. Vous pouvez y verser davantage seulement si vous avez des droits inutilisés des années passées, qui s’accumulent depuis ${a.first} ou depuis l’année de vos 18 ans, selon la plus tardive des deux. Ajoutez votre année de naissance sous « Vos droits » et le plan en tiendra compte. Toute somme versée au-delà de vos droits est imposée à ${a.overTax} par mois.`,
  },

  room: {
    fhsaNew: (annual, year) => `On suppose un nouveau CELIAPP, qui a ${annual} de droits de participation pour ${year}.`,
    fhsaMax: (max) => `Calcul fait avec ${max}, le maximum de droits de participation qu’un CELIAPP peut avoir en une année.`,
    fhsaYours: (amount) => `Calcul fait avec les ${amount} de droits de participation au CELIAPP que vous avez entrés.`,
    rrspKnown: 'Calcul fait avec le maximum déductible au titre des REER que vous avez entré.',
    rrspBig: (amount, yearMax) => `On suppose que vous avez ${amount} de droits de cotisation REER. Une année en ajoute au plus ${yearMax} : un tel montant n’entre donc que si vous avez des droits inutilisés des années passées.`,
    rrspAssume: (amount) => `On suppose que vous avez ${amount} de droits de cotisation REER. Si vous en êtes à votre premier emploi, vous n’en avez peut-être pas encore.`,
    tfsaUnder18: (since) => `Vos droits de cotisation au CELI commencent en ${since}, l’année de vos 18 ans.`,
    tfsa: (a) => `Vous pouvez verser ${a.newRoom} pour ${a.year}, plus les droits inutilisés accumulés depuis ${a.first} ou depuis l’année de vos 18 ans, selon la plus tardive des deux.`,
  },

  route: {
    quebec: ' Au Québec, vous demandez aussi la déduction dans votre déclaration de revenus du Québec.',
    arrives: { saving: 'C’est à ce moment que l’économie se concrétise.', keep: 'Vous pouvez demander la déduction à ce moment-là, ou la garder pour une année future où elle réduira votre impôt.' },
    first: 'D’abord',
    thisYear: 'Cette année',
    atTaxTime: 'À la période des impôts',
    by: (date) => `D’ici le ${date}`,
    // Les étapes disent ce qui se passe, sans donner d’ordre : le plan décrit, le lecteur décide (demande du 2026-12-14)
    putIn: (amount) => `Vos ${amount} sont versés`,
    putMonthly: (amount) => `Vos ${amount} par mois sont versés`,
    report: 'La cotisation dans votre déclaration',
    claim: 'La déduction dans votre déclaration',
    out: 'L’argent sort sans impôt',
    fhsa: {
      open: 'Le compte : un CELIAPP',
      openText: `Pour les résidents du Canada qui ont au moins 18 ans (19 ans dans certaines provinces) et au plus 71 ans à la fin de l’année où ils l’ouvrent. Généralement gratuit, souvent en ligne en quelques minutes ; il faut votre numéro d’assurance sociale et une pièce d’identité avec photo. Vos droits (ce que vous pouvez y verser) commencent l’année où vous l’ouvrez, même sans dépôt.`,
      putUpTo: (amount, year) => `Jusqu’à ${amount} sont versés pour ${year}`,
      putWhatYouCan: (year) => `Vos cotisations pour ${year}`,
      onlyBy: (a) => `Seul ce qui est versé au plus tard le ${a.deadline} compte dans votre déclaration de ${a.year}. Le CELIAPP n’a pas de délai supplémentaire au début de la nouvelle année${a.monthly ? ' ; les cotisations plus tardives comptent pour l’année suivante' : ''}.`,
      calendar: 'Les cotisations comptent pour l’année civile où elles sont faites. Le CELIAPP n’a pas de délai supplémentaire au début de la nouvelle année.',
      reportText: (quebec) => `Vous l’inscrivez à l’annexe 15 quand vous produisez votre déclaration, même sans revenu, et vous la déduisez à la ligne 20805 une année où elle réduit votre impôt.${quebec}`,
      claimText: (arrives, quebec) => `La déduction est le montant soustrait de votre revenu avant le calcul de l’impôt. Elle s’inscrit à la ligne 20805 de votre déclaration ; les logiciels d’impôt vous la demandent. ${arrives}${quebec}`,
      whenBuy: 'À l’achat',
      outText: 'Pour votre première habitation, l’argent et tout ce qu’il a rapporté sortent sans impôt et sans rien à rembourser, si le retrait est admissible.',
      outMore: {
        summary: 'Ce qui rend un retrait admissible',
        text: 'Vous êtes encore un acheteur d’une première habitation. Vous avez conclu une entente écrite pour acheter ou construire au Canada une habitation dont la date d’acquisition ou de fin de construction est avant le 1er octobre de l’année qui suit le retrait. Vous n’êtes pas propriétaire de cette habitation depuis plus de 30 jours. Vous résidez au Canada jusqu’à l’achat. Vous comptez l’habiter dans l’année qui suit l’achat ou la construction. Vous en faites la demande à votre institution avec le formulaire RC725.',
      },
    },
    rrsp: {
      open: 'Le compte : un REER, une fois vos droits connus',
      openText: 'Votre maximum déductible figure sur votre dernier avis de cotisation (le résumé que l’ARC envoie après votre déclaration) et dans Mon dossier de l’ARC. Ouvrir un REER est généralement gratuit et se fait souvent en ligne en quelques minutes.',
      canClaim: (deadline, year) => `Les cotisations faites jusqu’au ${deadline} peuvent être déduites dans votre déclaration de ${year}.`,
      sixty: 'Les cotisations faites dans les 60 premiers jours d’une année peuvent être déduites dans la déclaration de l’année précédente.',
      reportText: (quebec) => `Vous l’inscrivez à l’annexe 7 quand vous produisez votre déclaration, même sans revenu, et vous la déduisez à la ligne 20800 une année où elle réduit votre impôt.${quebec}`,
      claimText: (arrives, quebec) => `La déduction est le montant soustrait de votre revenu avant le calcul de l’impôt. Elle s’inscrit à la ligne 20800 de votre déclaration. ${arrives}${quebec}`,
      inRetirement: 'À la retraite',
      out: 'L’argent retiré est imposé comme un revenu',
      outText: 'Les retraits sont alors imposés comme un revenu, souvent à un taux plus bas que votre taux d’imposition d’aujourd’hui.',
    },
    tfsa: {
      inYear: (year) => `En ${year}`,
      open: 'Le compte : un CELI',
      under18Text: `Un CELI peut s’ouvrir dès 18 ans (19 ans dans certaines provinces). C’est généralement gratuit dans une banque ou une application de placement, et vous aurez besoin de ${PIECE}.`,
      once19: 'Dès vos 19 ans',
      once18: 'Dès vos 18 ans',
      turningText: (a) => `${a.at19 ? `${cap(PROV_IN[a.p])}, un CELI peut s’ouvrir à 19 ans ; les droits accumulés depuis vos 18 ans vous attendent.` : 'Un CELI peut s’ouvrir dès votre 18e anniversaire.'} C’est généralement gratuit dans une banque ou une application de placement, et vous aurez besoin de ${PIECE}.`,
      openText: `Pour les résidents du Canada qui ont au moins 18 ans (19 ans dans certaines provinces). Généralement gratuit, souvent en ligne en quelques minutes ; il faut votre numéro d’assurance sociale et une pièce d’identité avec photo.`,
      from: (year) => `À partir de ${year}`,
      addOnce: 'L’argent est versé dès que vous avez des droits',
      addOnceText: 'Les droits arrivent le 1er janvier de l’année de vos 18 ans, et chaque année suivante ajoute son propre plafond. Il n’y a pas de date limite.',
      anyTime: 'En tout temps',
      putUpTo: (amount) => `Jusqu’à ${amount} sont versés cette année`,
      addWhen: 'L’argent est versé quand vous le pouvez',
      limitText: (a) => `Il n’y a pas de date limite. Le plafond est de ${a.newRoom} pour ${a.year}, plus vos droits inutilisés, et ${a.next === undefined ? 'de nouveaux droits s’ajoutent' : `${a.next} de plus s’ajoutent`} le ${a.jan1}.`,
      whenNeed: 'Quand vous en avez besoin',
      outText: 'Sans impôt ni pénalité. Ce que vous retirez s’ajoute de nouveau à vos droits le 1er janvier de l’année suivante.',
    },
  },
  fhsaMaybe: {
    title: 'Pourriez-vous acheter votre première propriété un jour ?',
    text: (a) => `${FHSA} Les droits de participation au CELIAPP sont de ${a.annual} par année et de ${a.lifetime} au total. Ils ne commencent que l’année où le compte est ouvert, même s’il est vide, et jusqu’à ${a.carry} de droits inutilisés sont reportés à l’année suivante. ${a.open ? `Un compte ouvert au plus tard le ${a.deadline} donne les droits de ${a.year}.` : `Un compte ouvert en ${a.openYear} donne les droits de ${a.openYear}.`} Si vous n’achetez jamais, l’argent peut être transféré dans votre REER sans utiliser vos droits de cotisation REER, dans les 15 ans suivant l’ouverture du compte et au plus tard à la fin de l’année de vos 71 ans. Le CELIAPP s’adresse aux résidents du Canada qui achètent leur première habitation, qui ont au moins 18 ans à l’ouverture (19 ans dans certaines provinces) et au plus 71 ans le 31 décembre de cette année-là : vous ne devez pas avoir habité, depuis le ${a.since}, un logement qui vous appartenait ou qui appartenait à votre conjoint. <a href="${a.href}">Voir vos droits et votre économie avec le CELIAPP</a>`,
  },
  routeNote: 'Dans le compte, vous pouvez détenir de l’argent en espèces ou des placements, et vous pouvez commencer avec des espèces et décider plus tard.',

  growth: {
    title: (years) => `Si vous continuez pendant ${years} ans`,
    caveat: (a) => `Ces taux sont des exemples, avant frais et inflation, et non une prévision. Les placements peuvent perdre de la valeur, et les rendements ne sont jamais garantis.${a.home ? ' L’argent dont vous aurez besoin d’ici quelques années est souvent gardé dans un placement plus stable, comme un compte d’épargne ou un CPG, qui rapporte moins.' : ''}${a.note}`,
    add: 'Ajoutez un montant pour voir ce qu’il pourrait devenir.',
    plain: (a) => `${a.each} pendant ${a.years} ans, c’est ${a.total} de votre poche${a.most ? ', soit le maximum qu’un CELIAPP accepte au cours d’une vie' : ''}.`,
    fhsa: {
      prior: (life) => `Un CELIAPP accepte ${life} au cours d’une vie, en comptant ce que vous y avez déjà versé.`,
      priorSooner: (life) => `Un CELIAPP accepte ${life} au cours d’une vie, en comptant ce que vous y avez déjà versé : vous pourriez donc atteindre le plafond plus tôt.`,
      when: fhsaWhen,
      lead: (a) => {
        const when = fhsaWhen(a.when);
        if (a.pattern === 'counting') return `En comptant seulement ce que les droits d’un CELIAPP permettent chaque année, vous y versez ${a.sum} ${when}.`;
        if (a.pattern === 'each') return `${a.each}, c’est ${a.sum} de votre poche ${when}.`;
        if (a.pattern === 'takes') return `Sur vos ${a.each}, un CELIAPP accepte ${a.c} par année : ${a.sum} de votre poche ${when}.`;
        return `Ce scénario verse ${a.first} dans votre CELIAPP cette année${a.entered ? ' (les droits que vous avez entrés)' : ''}, puis ${a.c} par année : ${a.sum} de votre poche ${when}.`;
      },
      yearly: (annual, carry) => `Un CELIAPP reçoit ${annual} de nouveaux droits par année, plus jusqu’à ${carry} de droits inutilisés de l’année précédente. `,
      stops: (a) => `${a.named ? `${a.life}, c’est` : 'C’est'} le plafond à vie du CELIAPP : les cotisations s’arrêtent donc là${a.grows ? ', et l’argent continue de fructifier' : ''}.`,
      sooner: ' Ce que vous y avez déjà versé compte aussi dans ce plafond : vous pourriez donc l’atteindre plus tôt.',
      after: (year) => ` Ce que vous épargnerez après la ${nth(year)} année devrait aller dans un autre compte.`,
    },
    leans: (since) => `Ce calcul compte les droits que vous avez si vous habitez au Canada depuis ${since} et n’avez jamais cotisé à un CELI.`,
    rule: {
      rrsp: (rate, room) => `Chaque année, les nouveaux droits REER sont de ${rate} de ce que vous avez gagné l’année précédente, jusqu’à un maximum annuel : environ ${room} à votre niveau de revenu.`,
      under18: (since) => `Les droits de cotisation au CELI commencent l’année de vos 18 ans, soit ${since} dans votre cas.`,
      known: (a) => `Si vous habitez au Canada depuis ${a.since} et n’avez jamais cotisé à un CELI, vous avez environ ${a.room} de droits pour ${a.year}, et ${a.next === undefined ? 'de nouveaux droits s’ajoutent' : `${a.next} de plus s’ajoutent`} le ${a.jan1}.`,
      unknown: (a) => `Un CELI reçoit ${a.newRoom} de nouveaux droits pour ${a.year}${a.next === undefined ? '' : ` et ${a.next} pour ${a.nextYear}`}. Vos droits inutilisés des années passées comptent aussi, mais le plan ne peut pas en tenir compte sans votre année de naissance.`,
    },
    note: {
      rrsp: (nextYear, max) => ` Ce calcul suppose que votre salaire reste le même, sans régime de retraite au travail, et compte chaque année suivante au maximum de ${max} prévu pour ${nextYear}.`,
      tfsa: (lastYear, limit) => ` Les années après ${lastYear} sont comptées au plafond de ${lastYear}, soit ${limit}.`,
    },
    nothing: (years) => `Rien n’est versé pendant ces ${years} ans.`,
    thenEven: (a) => `Ce scénario verse ${a.first} cette année${a.mark === 'room' ? ', si vous avez les droits' : a.mark === 'limit' ? ' (votre maximum déductible)' : ''}, puis ${a.c} par année : ${a.total} de votre poche sur ${a.years} ans.`,
    fitsFirst: (a) => `Vos ${a.each} entrent au complet ${a.full === 1 ? 'la première année' : `les ${a.full} premières années`}, puis seulement ce que vos droits permettent : ${a.total} de votre poche sur ${a.years} ans.`,
    under18: (a) => `Ce scénario ne verse rien avant ${a.since}, puis ce qui entre chaque année : ${a.total} de votre poche sur ${a.years} ans.`,
    counting: (total, years) => `En comptant seulement ce qui entre chaque année, vous y versez ${total} sur ${years} ans.`,
  },
  detail: { tfsaRoom: 'Calculez vos droits CELI', tryOther: 'Essayez d’autres montants et rendements', full: 'Voir le calcul détaillé' },
  planTitle: (acct) => `Votre plan ${NAME[acct]}, étape par étape`,
  sumTitle: { tfsa: 'Comment un CELI est imposé', other: 'Ce qu’il vous en coûte' },
  cta: {
    button: (acct) => `Ouvrir un ${NAME[acct]} chez Wealthsimple`,
    under18: { title: 'Rien à ouvrir pour l’instant', lead: (since) => `Vous pouvez ouvrir un CELI dès 18 ans (19 ans dans certaines provinces), et vos droits commencent en ${since}. D’ici là, un compte d’épargne ordinaire peut garder ce que vous épargnez.` },
    open: { title: 'L’ouverture du compte', lead: 'Toute banque ou application de placement qui offre ces comptes suit les mêmes règles fiscales. Ce bouton ouvre la page d’inscription de Wealthsimple, où vous choisissez le compte.' },
  },
  announce: {
    tfsa: (title, why) => `${title}. ${why}`,
    noTax: (title) => `${title}. Vous ne payez pas d’impôt sur le revenu cette année : la déduction peut donc attendre une année future.`,
    saving: (a) => `${a.title}. Impôt sur le revenu que vous ne paieriez plus, selon notre estimation : ${a.save}${a.ifRoom ? ', si vous avez les droits de cotisation REER' : ''}.`,
  },

  script: {
    tfsaNote: (a) => `Si vous habitez au Canada depuis ${a.since} et n’avez jamais cotisé à un CELI, vous avez environ ${a.room} de droits pour ${a.year}. Mon dossier de l’ARC indique votre montant exact.`,
    tfsaStarts: (since) => `Les droits de cotisation au CELI commencent l’année de vos 18 ans, soit ${since} dans votre cas.`,
    years: (n) => `${n} ans`,
    range: (low, high) => `${low} à ${high}`,
    peek: (acct, saving) => (saving ? `${NAME[acct]} d’abord, moins d’impôt` : `${NAME[acct]} d’abord`),
    switched: (acct) => `Votre plan change : il commence maintenant par un ${NAME[acct]}. <a href="#plan">Voir le nouveau plan</a>`,
    copied: 'Lien copié. Les chiffres sont dans le lien, pas sur un serveur.',
    inBar: 'Le lien est maintenant dans votre barre d’adresse',
    copy: 'Copier un lien vers ce plan',
    change: 'Modifier',
  },
};
