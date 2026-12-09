// Small pieces every calculator shares (design review v6): the "Example" chip on the answer, and the
// summary line of a fold, which lists what was changed inside it or else what it holds, so a closed
// fold never hides a setting the answer rests on.

/**
 * The label on the answer's first line: "Example" while the figures are the page's own example, "Your figures"
 * once the visitor has changed one (on the first edit of the form). The line keeps its place and at least its
 * height, and the page's script goes on writing what the figures are for beside the label, so the answer under it
 * never jumps up while someone types (production QA of wave 2, QA-W2-01: it moved 42 to 109px). `chip` is the
 * "Example" label (`[data-example]`); its line (`[data-example-line]`) holds the "Your figures" label
 * (`[data-yours]`). Returns show/hide for "Forget it", filled-in visits and shared links, and `isExample()`.
 */
export function exampleChip(form: HTMLElement, chip: HTMLElement | null) {
  const line = chip?.closest<HTMLElement>('[data-example-line]') ?? null;
  const yours = line?.querySelector<HTMLElement>('[data-yours]') ?? null;
  const set = (example: boolean, hold: boolean) => {
    if (!chip || chip.hidden === !example) return;
    // Hold the line's height from before the change: a shorter sentence beside a different label never pulls the
    // answer up (it can still grow when the visitor's figures need more words). Not when the page opens on a
    // visitor's figures: nothing has been seen to move then.
    if (line && !example && hold && !line.style.minHeight) line.style.minHeight = `${line.getBoundingClientRect().height}px`;
    chip.hidden = !example;
    if (yours) yours.hidden = example;
  };
  // A new width lays the line out again: the height it held no longer applies. Only the width: a phone's keyboard
  // or address bar changes the height while someone types, and the line must hold then.
  let width = innerWidth;
  if (line) addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; line.style.minHeight = ''; } }, { passive: true });
  /** `hold`: false when the page opens on figures the visitor gave earlier (nothing on screen moves then). */
  const hide = (hold = true) => set(false, hold);
  const show = () => set(true, false);
  form.addEventListener('input', () => hide());
  form.addEventListener('change', () => hide());
  return { hide, show, isExample: () => !!chip && !chip.hidden };
}

/** Writes a fold's summary line and returns how many changed settings it holds. */
export function recapFold(fold: HTMLDetailsElement | null, parts: string[]): number {
  const hint = fold?.querySelector<HTMLElement>('[data-recap]');
  if (hint) hint.textContent = parts.length ? parts.join(' · ') : (hint.dataset.empty ?? '');
  return parts.length;
}
