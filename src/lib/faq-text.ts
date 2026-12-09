// An FAQ answer written in HTML, as plain text for FAQPage JSON-LD (audit 2026-12-08, TS-07).
// Stripping the tags alone glued paragraphs and list items together ("...income.The exact figure"). A closing
// paragraph, list item or heading becomes a space, then runs of ordinary spaces, tabs and line breaks collapse
// to one. The non-breaking spaces French typography puts before « : ; ? ! % $ » are left as they are.
export function faqText(html: string): string {
  return html
    .replace(/<\/(p|li|h\d)>\s*/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/[ \t\r\n]+/g, ' ')
    .trim();
}
