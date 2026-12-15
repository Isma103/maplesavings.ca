// Version française de ./rrsp-calculator.en.ts (voir docs/FRENCH.md), pour /fr/calculateur-reer/.
// Titre et description écrits pour les recherches du Québec (« calculateur REER », « REER 2026 »,
// « plafond REER »). « Maximum déductible au titre des REER » et « facteur d’équivalence » sont les
// termes de l’ARC ; « Mon dossier » est le nom français de CRA My Account.
// Espace insécable (U+00A0) avant « : ; ? ! % $ ».
import type { Copy } from './rrsp-calculator.en';
import { CRA_LINKS } from './cra-links';
import { PROVINCE_IN } from './calc-province.fr';
import { RRSP_IS, TFSA_GLOSS } from './accounts.fr';

export const fr: Copy = {
  title: (a) => `Calculateur REER ${a.y} : impôt économisé`,
  // « retour d’impôt » ici et dans une question, pas dans le titre : la page calcule l’impôt économisé, et le guide
  // /fr/guides/remboursement-impot-reer/ porte cette recherche (PLAN-CRITIQUE, section 4).
  description: (a) => `Calculateur REER ${a.y} : l’impôt qu’une cotisation fait économiser, son effet sur votre retour d’impôt et votre plafond. Date limite : ${a.due}.`,
  name: 'Calculateur de REER',
  h1: 'Calculateur de REER',
  get lede() { return `${RRSP_IS} Ce calculateur estime ce qu’une cotisation retranche de votre impôt cette année, sans compter l’impôt à payer au retrait.`; },
  answer: (e) => `Par exemple, pour un salaire de ${e.income} ${PROVINCE_IN[e.code]}, une cotisation REER de ${e.deposit} déduite pour ${e.year} fait économiser environ ${e.saved} d’impôt.`,
  chip: {
    before: (a) => `Cotisations pour ${a.y} : jusqu’au ${a.due}`,
    after: (a) => `Les dépôts faits maintenant comptent pour ${a.next}`,
  },
  band: {
    title: { before: (a) => `La date limite du REER pour ${a.y} est le ${a.due}`, after: 'Un REER peut s’ouvrir à tout moment de l’année' },
    body: {
      before: (a) => `Une cotisation REER compte pour ${a.y} si elle arrive dans le compte au plus tard le ${a.due} : un virement a besoin de temps pour arriver. Un CELI n’a pas de date limite. Dans l’un comme dans l’autre, l’argent peut rester en espèces ou être investi, et la déduction REER compte dans les deux cas.`,
      next: (a) => `Un REER peut s’ouvrir jusqu’à la fin de l’année de vos 71 ans. Ce que vous versez maintenant se déduit dans votre déclaration de ${a.next}, ou d’une année suivante si vous le choisissez. Vous pouvez y garder l’argent en espèces ou l’investir, et la déduction compte dans les deux cas.`,
      later: 'Un REER peut s’ouvrir jusqu’à la fin de l’année de vos 71 ans. Vous pouvez y garder l’argent en espèces ou l’investir, et la déduction compte dans les deux cas.',
    },
  },
  faqTitle: 'Questions sur le REER',
  faq: (a) => [
    { q: `Quel est le plafond de cotisation REER pour ${a.y} ?`, a: `<p>${a.share} de votre revenu gagné en ${a.prev} (surtout la paie de votre travail), jusqu’à <strong>${a.max}</strong>, moins votre facteur d’équivalence (la valeur de ce que vous avez accumulé cette année-là dans un régime de retraite de votre employeur, inscrite à la case 52 de votre feuillet T4), plus les droits inutilisés des années précédentes. Le montant exact figure sur votre dernier avis de cotisation (que l’ARC vous envoie après avoir traité votre déclaration) ou dans <a href="${CRA_LINKS.fr.login}">Mon dossier de l’ARC</a>. Le plafond en dollars de ${a.nextMaxYear} est de ${a.nextMax}.</p>` },
    { q: `Quelle est la date limite du REER pour l’année d’imposition ${a.y} ?`, a: `<p><strong>Le ${a.due}.</strong> Les cotisations versées du ${a.yearStart} au ${a.due} que vous n’avez pas déduites dans votre déclaration de ${a.prev} peuvent être déduites dans votre déclaration de ${a.y}, jusqu’à concurrence de votre maximum déductible. Ce qui compte d’ici là, et quoi faire si vous la ratez : <a href="${a.L('/blog/rrsp-deadline/')}">la date limite du REER, expliquée</a>.</p>` },
    { q: 'Quel retour d’impôt pour une cotisation REER ?', a: `<p>Une cotisation REER vous donne une économie d’impôt estimée, pas un montant de remboursement. Elle vaut à peu près la cotisation multipliée par votre taux marginal (le taux d’imposition de vos derniers dollars de revenu). Une grosse cotisation peut toutefois atteindre un palier inférieur, où chaque dollar fait économiser moins. Le calculateur ci-dessus fait ce calcul. Cette économie réduit l’impôt que vous devez pour l’année ; elle se traduit par un remboursement plus élevé ou un solde à payer plus petit, selon l’impôt déjà retenu sur votre paie. <a href="${a.L('/blog/rrsp-tax-refund/')}">Le retour d’impôt REER ${a.y}, par revenu et par province</a>.</p>` },
    { q: 'Que se passe-t-il si je cotise trop à mon REER ?', a: `<p>Si vous aviez 18 ans ou plus à un moment de l’année précédente, vous pouvez verser jusqu’à ${a.buffer} de plus que votre maximum sans pénalité, mais cette partie ne peut pas être déduite tant que de nouveaux droits ne la couvrent pas. Au-delà, l’excédent est imposé à ${a.penalty} par mois jusqu’à ce que vous le retiriez ou que de nouveaux droits l’absorbent.</p>` },
    { q: `Combien d’impôt une cotisation REER de ${a.big.k10} fait-elle économiser ?`, a: `<p>Pour un salaire de ${a.big.salary} en Ontario, environ ${a.big.on10} : c’est une économie d’impôt estimée, pas un montant de remboursement. C’est moins que le double des ${a.big.on5} que font économiser ${a.big.k5}, parce que les ${a.big.k5} de plus sont retranchés d’un revenu imposé à un taux plus bas. <a href="${a.L('/blog/rrsp-tax-refund/')}#drop">Le calcul, tranche par tranche</a>.</p>` },
    { q: 'Ce calculateur REER fonctionne-t-il au Québec ?', a: `<p>Oui. Au Québec, vous produisez deux déclarations, fédérale et du Québec (TP-1), et une déduction REER réduit l’impôt dans les deux. Le calculateur calcule chaque économie séparément : la fédérale après l’abattement du Québec de ${a.abatement} (une réduction de l’impôt fédéral pour les résidents du Québec), et celle du Québec aux taux du Québec. Vous demandez la déduction à la ligne 20800 de votre déclaration fédérale et à la ligne 214 de votre déclaration du Québec.</p>` },
    { q: 'Vaut-il mieux un REER ou un CELI ?', a: `<p>Tout dépend de votre taux d’imposition aujourd’hui et plus tard. Si votre taux aujourd’hui est plus élevé que celui que vous prévoyez avoir à la retraite, un REER fait généralement économiser plus d’impôt : vous déduisez à un taux élevé et retirez à un taux plus bas. Si votre taux est bas maintenant, ${TFSA_GLOSS} passe souvent en premier, et les droits REER que vous n’utilisez pas restent disponibles pour des années où votre revenu sera plus élevé.</p>` },
  ],
  more: (a) => [
    { href: a.L('/blog/rrsp-deadline/'), label: 'La date limite du REER, expliquée' },
    { href: a.L('/blog/rrsp-tax-refund/'), label: 'Combien d’impôt un REER vous fait récupérer' },
    { href: a.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Plafonds et dates limites du REER, du CELI et du CELIAPP' },
    { href: a.L('/fhsa-calculator/'), label: 'Vous épargnez pour une première habitation ? Calculateur de CELIAPP' },
    { href: a.L('/blog/rrsp-vs-fhsa/'), label: 'REER ou CELIAPP : lequel remplir en premier' },
    { href: a.L('/blog/how-to-reduce-taxes-canada/'), label: 'D’autres façons de payer moins d’impôt' },
    { href: a.L('/tax-refund/'), label: 'Estimez votre retour d’impôt complet' },
  ],
};
