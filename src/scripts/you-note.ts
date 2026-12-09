// The line above a calculator that says where its starting numbers came from. When they came from
// earlier in the visit, it offers to forget them (session storage is cleared; see /privacy/).
// The words follow the page's language (src/copy/you-note.*.ts).
import { clearProfile } from '../lib/profile';
import { pageLang, pickLang } from '../lib/i18n';
import { en } from '../copy/you-note.en';
import { fr } from '../copy/you-note.fr';

export function filledNote(note: HTMLElement, text: string, restoreExample: () => void) {
  const t = pickLang(pageLang(), en, fr);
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
