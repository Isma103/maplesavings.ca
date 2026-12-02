// Small pieces every calculator shares (design review v6): the "Example" chip on the answer, and the
// summary line of a fold, which lists what was changed inside it or else what it holds, so a closed
// fold never hides a setting the answer rests on.

/** Hides the chip on the first edit of the form. Returns show/hide for "Forget it" and filled-in visits. */
export function exampleChip(form: HTMLElement, chip: HTMLElement | null) {
  const hide = () => { if (chip) chip.hidden = true; };
  const show = () => { if (chip) chip.hidden = false; };
  form.addEventListener('input', hide);
  form.addEventListener('change', hide);
  return { hide, show };
}

/** Writes a fold's summary line and returns how many changed settings it holds. */
export function recapFold(fold: HTMLDetailsElement | null, parts: string[]): number {
  const hint = fold?.querySelector<HTMLElement>('[data-recap]');
  if (hint) hint.textContent = parts.length ? parts.join(' · ') : (hint.dataset.empty ?? '');
  return parts.length;
}
