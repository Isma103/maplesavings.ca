// Version française de ./rrsp-calculator.en.ts (voir docs/FRENCH.md), pour /fr/calculateur-reer/.
// Titre et description écrits pour les recherches du Québec (« calculateur REER », « REER 2026 »,
// « plafond REER »). « Maximum déductible au titre des REER » et « facteur d’équivalence » sont les
// termes de l’ARC ; « Mon dossier » est le nom français de CRA My Account.
// Espace insécable (U+00A0) avant « : ; ? ! % $ ».
import type { Copy } from './rrsp-calculator.en';
import { CRA_LINKS } from './cra-links';

export const fr: Copy = {
  title: (a) => `Calculateur REER ${a.y} : impôt économisé et plafond`,
  description: (a) => `Calculateur REER ${a.y} gratuit : l’impôt économisé dans chaque province, ce que la cotisation vous coûte vraiment et votre plafond. Date limite : ${a.due}.`,
  name: 'Calculateur de REER',
  h1: 'Calculateur de REER',
  lede: 'Voyez ce qu’un régime enregistré d’épargne-retraite (REER) retranche de votre impôt cette année.',
  chip: {
    before: (a) => `Cotisations pour ${a.y} : jusqu’au ${a.due}`,
    after: (a) => `Les dépôts faits maintenant comptent pour ${a.next}`,
  },
  band: {
    title: { before: (a) => `Cotisez au plus tard le ${a.due}`, after: 'Ouvrez un REER au moment qui vous convient' },
    body: {
      before: (a) => `Ouvrez le compte vers lequel le calculateur vous oriente. Pour un REER, commencez dès maintenant pour que votre virement ait le temps d’arriver avant le ${a.due} ; un CELI n’a pas de date limite. Vous pouvez garder l’argent en espèces ou l’investir dans l’un comme dans l’autre, et la déduction REER compte dans les deux cas.`,
      next: (a) => `Ce que vous versez maintenant se déduit dans votre déclaration de ${a.next}, ou d’une année suivante si vous le choisissez. Vous pouvez y garder l’argent en espèces ou l’investir, et la déduction compte dans les deux cas.`,
      later: 'Dans un REER, vous pouvez garder l’argent en espèces ou l’investir, et la déduction compte dans les deux cas.',
    },
  },
  faqTitle: 'Questions sur le REER',
  faq: (a) => [
    { q: `Quel est le plafond de cotisation REER pour ${a.y} ?`, a: `<p>${a.share} de votre revenu gagné en ${a.prev} (surtout la paie de votre travail), jusqu’à <strong>${a.max}</strong>, moins votre facteur d’équivalence s’il y a lieu, plus les droits inutilisés des années précédentes. Le montant exact figure sur votre dernier avis de cotisation (que l’ARC vous envoie après avoir traité votre déclaration) ou dans <a href="${CRA_LINKS.fr.login}">Mon dossier de l’ARC</a>. Le plafond en dollars de ${a.nextMaxYear} est de ${a.nextMax}.</p>` },
    { q: `Quelle est la date limite du REER pour l’année d’imposition ${a.y} ?`, a: `<p><strong>Le ${a.due}.</strong> Les cotisations versées du ${a.yearStart} au ${a.due} que vous n’avez pas déduites dans votre déclaration de ${a.prev} peuvent être déduites dans votre déclaration de ${a.y}, jusqu’à concurrence de votre maximum déductible. Ce qui compte d’ici là, et quoi faire si vous la ratez : <a href="${a.L('/blog/rrsp-deadline/')}">la date limite du REER, expliquée</a>.</p>` },
    { q: 'Combien d’impôt ma cotisation REER va-t-elle me faire récupérer ?', a: `<p>Votre économie d’impôt correspond à peu près à la cotisation multipliée par votre taux marginal, mais une grosse cotisation peut vous faire passer à un palier inférieur : les derniers dollars font alors économiser moins. Le calculateur ci-dessus fait ce calcul palier par palier. Que vous voyiez cette économie sous forme de remboursement dépend de l’impôt déjà retenu sur votre paie. <a href="${a.L('/blog/rrsp-tax-refund/')}">Voyez le tableau ${a.y} par revenu et par province</a>.</p>` },
    { q: 'Que se passe-t-il si je cotise trop à mon REER ?', a: `<p>Si vous aviez 18 ans ou plus à un moment de l’année précédente, vous pouvez verser jusqu’à ${a.buffer} de plus que votre maximum sans pénalité, mais cette partie ne peut pas être déduite tant que de nouveaux droits ne la couvrent pas. Au-delà, l’excédent est imposé à ${a.penalty} par mois jusqu’à ce que vous le retiriez ou que de nouveaux droits l’absorbent.</p>` },
    { q: 'Vaut-il mieux un REER ou un CELI ?', a: '<p>Si votre taux marginal aujourd’hui est plus élevé que celui que vous prévoyez avoir à la retraite, le REER l’emporte généralement : vous déduisez à un taux élevé et retirez à un taux plus bas. Si votre taux est bas maintenant, un CELI est souvent préférable, et vous pouvez garder vos droits REER pour des années où votre revenu sera plus élevé.</p>' },
  ],
  more: (a) => [
    { href: a.L('/blog/rrsp-deadline/'), label: 'La date limite du REER, expliquée' },
    { href: a.L('/blog/rrsp-tax-refund/'), label: 'Combien d’impôt un REER vous fait récupérer' },
    { href: a.L('/blog/rrsp-tfsa-fhsa-limits/'), label: 'Plafonds et dates limites du REER, du CELI et du CELIAPP' },
    { href: a.L('/fhsa-calculator/'), label: 'Vous épargnez pour une première habitation ? Calculateur de CELIAPP' },
    { href: a.L('/tax-refund/'), label: 'Estimez votre remboursement d’impôt complet' },
  ],
};
