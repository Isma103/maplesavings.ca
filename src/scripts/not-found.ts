// The 404 page carries both languages (src/pages/404.astro). Vercel serves it for any unknown address,
// so under /fr/ it shows only the French block and says the page is French; elsewhere it shows only the
// English one. Without JavaScript both blocks show, English first.
const lang = location.pathname === '/fr' || location.pathname.startsWith('/fr/') ? 'fr' : 'en';
const blocks = document.querySelectorAll<HTMLElement>('[data-not-found]');
blocks.forEach((el) => { el.hidden = el.dataset.notFound !== lang; });
if (lang === 'fr') {
  const fr = [...blocks].find((el) => el.dataset.notFound === 'fr');
  document.documentElement.lang = 'fr-CA';
  if (fr?.dataset.title) document.title = fr.dataset.title;
  // The header, the footer and the skip link stay English (404.astro): marked so, a screen reader reads them in English
  document.querySelectorAll('.skip-link, .site-header, .site-footer').forEach((el) => el.setAttribute('lang', 'en-CA'));
}
