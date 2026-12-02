// Keeps dated wording right after the day the site was built (see src/lib/dated.ts).
// An element with data-dated carries every version of its text with the days each holds for.
// Today's version is shown; when none applies the element is hidden, and so is a
// [data-dated-group] whose dated parts are all hidden.
import { pick, type DatedText } from '../lib/dated';

const now = new Date();
document.querySelectorAll<HTMLElement>('[data-dated]').forEach((el) => {
  let entries: DatedText[];
  try { entries = JSON.parse(el.dataset.dated ?? '[]'); } catch { return; }
  const hit = pick(entries, now);
  el.hidden = !hit;
  if (!hit) return;
  if (el.textContent !== hit.text) el.textContent = hit.text;
  el.closest('.chip')?.classList.toggle('chip-maple', !!hit.urgent);
});
document.querySelectorAll<HTMLElement>('[data-dated-group]').forEach((group) => {
  const parts = [...group.querySelectorAll<HTMLElement>('[data-dated]')];
  group.hidden = parts.length > 0 && parts.every((p) => p.hidden);
});
