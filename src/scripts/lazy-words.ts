// A browser script's words, in the page's language, without making English pages download French (docs/FRENCH.md).
// English words come with the script; French ones are fetched with import() on French pages only, so a French
// page makes one more request and an English page carries no French at all (check-dist reports JS per page).
import { pageLang, type Lang } from '../lib/i18n';

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const isField = (el: EventTarget | null): el is Field =>
  el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement;
const valueOf = (el: Field) => (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio') ? String(el.checked) : el.value);

/**
 * Runs `start` with the page's words: at once on an English page; on a French page once `loadFr` has fetched them.
 * Whatever a visitor types into `root` while the French words are on their way is put back after `start` has run
 * (which writes the example or the visit's figures into the fields) and announced to the script with `input` and
 * `change` events, so nothing typed early is lost. If the words can't be fetched (offline, a deploy between the
 * page and its scripts), the server-rendered French stays on screen and `couldNotLoad` says so in the page.
 */
export function startWithWords<T>(root: HTMLElement, en: T, loadFr: () => Promise<T>, start: (words: T, lang: Lang) => void): Promise<void> {
  const lang = pageLang();
  if (lang !== 'fr') { start(en, lang); return Promise.resolve(); }
  const typed = new Map<Field, string>();
  const keep = (e: Event) => { if (isField(e.target)) typed.set(e.target, valueOf(e.target)); };
  root.addEventListener('input', keep);
  root.addEventListener('change', keep);
  const stop = () => { root.removeEventListener('input', keep); root.removeEventListener('change', keep); };
  return loadFr().then(
    (words) => {
      stop();
      start(words, lang);
      for (const [el, v] of typed) {
        if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) el.checked = v === 'true';
        else el.value = v;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    },
    () => { stop(); couldNotLoad(root); },
  );
}

/**
 * Says, at the top of `root`, that the calculator could not load and to reload the page. The sentence is the
 * page's own (French pages carry it in `<template data-load-failed>`, src/layouts/Base.astro), so no script holds
 * French words. `root` gets `data-load-failed`, which tests read.
 */
export function couldNotLoad(root: HTMLElement) {
  root.dataset.loadFailed = '';
  const tpl = document.querySelector<HTMLTemplateElement>('template[data-load-failed]');
  if (tpl && !root.querySelector('[data-load-failed-note]')) root.prepend(tpl.content.cloneNode(true));
}
