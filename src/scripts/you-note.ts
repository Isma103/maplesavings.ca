// The line above a calculator that says where its starting numbers came from. When they came from
// earlier in the visit, it offers to forget them (session storage is cleared; see /privacy/).
// The words follow the page's language (src/copy/you-note.*.ts): English comes with the script; a French page's
// calculator fetches the French ones with noteWordsFr() before it starts (src/scripts/lazy-words.ts).
import { clearProfile } from '../lib/profile';
import { en, type Copy } from '../copy/you-note.en';

let said: Copy = en;
/** Fetches the note's French words (French pages only); the calculator waits for it with its own words. */
export const noteWordsFr = () => import('../copy/you-note.fr').then((m) => { said = m.fr; });

export function filledNote(note: HTMLElement, text: string, restoreExample: () => void) {
  const t = said;
  note.hidden = false;
  note.textContent = `${text} `;
  const forget = document.createElement('button');
  forget.type = 'button';
  forget.dataset.forget = '';
  forget.textContent = t.forget;
  forget.addEventListener('click', () => {
    clearProfile();
    restoreExample();
    note.hidden = false;
    note.textContent = t.forgotten;
  });
  note.appendChild(forget);
}
