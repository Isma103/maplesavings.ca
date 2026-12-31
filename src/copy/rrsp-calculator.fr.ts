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
  get lede() { return `${RRSP_IS} Voyez l’impôt qu’une cotisation pourrait vous épargner.`; },
  chip: {
    before: (a) => `Cotisations pour ${a.y} : jusqu’au ${a.due}`,
    after: (a) => `Les dépôts faits maintenant comptent pour ${a.next}`,
  },
  band: {
    title: { before: (a) => `La date limite du REER pour ${a.y} est le ${a.due}`, after: 'Un REER peut s’ouvrir à tout moment de l’année' },
    body: {
      before: 'L’argent doit être arrivé dans le compte ce jour-là. Un CELI n’a pas de date limite.',
      next: (a) => `Ce qui est versé maintenant compte pour ${a.next}. En espèces ou investi, l’argent compte.`,
      later: 'Jusqu’à la fin de l’année de vos 71 ans. En espèces ou investi, l’argent compte.',
    },
  },
  faqTitle: 'Questions sur le REER',
  faq: (a) => [
    { q: `Quel est le plafond de cotisation REER pour ${a.y} ?`, a: `<p>${a.share} de votre revenu gagné en ${a.prev} (surtout la paie de votre travail), jusqu’à <strong>${a.max}</strong>, moins tout facteur d’équivalence d’un régime de retraite au travail (case 52 du T4), plus les droits inutilisés.</p><p>Votre maximum exact est sur votre dernier avis de cotisation ou dans <a href="${CRA_LINKS.fr.login}">Mon dossier de l’ARC</a>. Le plafond de ${a.nextMaxYear} est de ${a.nextMax}.</p>` },
    { q: `Quelle est la date limite du REER pour l’année d’imposition ${a.y} ?`, a: `<p><strong>Le ${a.due}.</strong> Les cotisations versées du ${a.yearStart} à ce jour-là, et pas déjà déduites pour ${a.prev}, peuvent être déduites pour ${a.y}, jusqu’à votre maximum. <a href="${a.L('/blog/rrsp-deadline/')}">La date limite, expliquée</a>.</p>` },
    { q: 'Quel retour d’impôt pour une cotisation REER ?', a: `<p>À peu près la cotisation multipliée par votre taux marginal (le taux d’imposition de vos derniers dollars de revenu) ; une grosse cotisation peut atteindre un palier inférieur et faire économiser moins par dollar.</p><p>C’est une économie d’impôt estimée, pas un montant de remboursement. <a href="${a.L('/blog/rrsp-tax-refund/')}">Le tableau ${a.y}, par revenu et par province</a>.</p>` },
    { q: 'Que se passe-t-il si je cotise trop à mon REER ?', a: `<ul><li><strong>Jusqu’à ${a.buffer} de trop</strong> (si vous aviez 18 ans ou plus à un moment de l’année précédente) : aucune pénalité, mais aucune déduction tant que de nouveaux droits ne couvrent pas ce montant.</li><li><strong>Au-delà :</strong> l’excédent est imposé à ${a.penalty} par mois jusqu’à ce que vous le retiriez ou que de nouveaux droits l’absorbent.</li></ul>` },
    { q: `Combien d’impôt une cotisation REER de ${a.big.k10} fait-elle économiser ?`, a: `<p>Pour un salaire de ${a.big.salary} en Ontario, environ ${a.big.on10} : une économie d’impôt estimée, pas un montant de remboursement. Les premiers ${a.big.k5} font économiser ${a.big.on5} ; les suivants, moins, parce qu’ils sont retranchés d’un revenu imposé à un taux plus bas. <a href="${a.L('/blog/rrsp-tax-refund/')}#drop">Voir le calcul</a>.</p>` },
    { q: 'Ce calculateur REER fonctionne-t-il au Québec ?', a: `<p>Oui. Il calcule les deux économies : l’impôt fédéral après l’abattement du Québec de ${a.abatement} (une réduction pour les résidents du Québec), et l’impôt du Québec aux taux du Québec. La déduction se demande dans les deux déclarations : ligne 20800 au fédéral, ligne 214 au Québec.</p>` },
    { q: 'Vaut-il mieux un REER ou un CELI ?', a: `<ul><li><strong>Votre taux d’imposition est plus élevé maintenant qu’à la retraite :</strong> un REER fait généralement économiser plus d’impôt.</li><li><strong>Votre taux est bas maintenant :</strong> ${TFSA_GLOSS} passe souvent en premier. Les droits REER que vous n’utilisez pas attendent les années où votre revenu sera plus élevé.</li></ul>` },
  ],
  more: (a) => [
    { href: a.L('/blog/rrsp-deadline/'), label: 'La date limite du REER, expliquée' },
    { href: a.L('/blog/rrsp-tax-refund/'), label: 'Combien d’impôt un REER vous fait récupérer' },
    { href: a.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Plafonds et dates limites du REER, du CELI et du CELIAPP' },
    { href: a.L('/fhsa-calculator/'), label: 'Vous épargnez pour une première habitation ? Calculateur de CELIAPP' },
  ],
};
