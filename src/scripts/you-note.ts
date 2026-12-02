// The line above a calculator that says where its starting numbers came from. When they came from
// earlier in the visit, it offers to forget them (session storage is cleared; see /privacy/).
import { clearProfile } from '../lib/profile';

export function filledNote(note: HTMLElement, text: string, restoreExample: () => void) {
  note.hidden = false;
  note.textContent = `${text} `;
  const forget = document.createElement('button');
  forget.type = 'button';
  forget.dataset.forget = '';
  forget.textContent = 'Forget it';
  forget.addEventListener('click', () => {
    clearProfile();
    restoreExample();
    note.hidden = false;
    note.textContent = 'Forgotten. This is the example again; change the numbers to make it yours.';
  });
  note.appendChild(forget);
}
