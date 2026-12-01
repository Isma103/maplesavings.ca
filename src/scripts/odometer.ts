/** Rolling-digit number (odometer): each digit is a 0-9 strip shifted into place. CSS in global.css (.odo-*). */
export function renderOdometer(el: HTMLElement, text: string) {
  const chars = [...text];
  if (el.children.length !== chars.length) {
    el.innerHTML = chars.map((c) => /\d/.test(c)
      ? '<span class="odo-col"><span class="odo-strip">' + '0123456789'.split('').map((d) => `<span>${d}</span>`).join('') + '</span></span>'
      : `<span class="odo-sep">${c}</span>`).join('');
    // Let the fresh strips paint at 0 before they roll to their digit
    void el.offsetWidth;
  }
  chars.forEach((c, i) => {
    const col = el.children[i] as HTMLElement;
    if (/\d/.test(c)) (col.firstElementChild as HTMLElement).style.transform = `translateY(-${Number(c)}em)`;
    else col.textContent = c;
  });
  el.setAttribute('data-value', text);
}
