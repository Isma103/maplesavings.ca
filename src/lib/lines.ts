/** A paragraph as the reader can skim it: one sentence stays a paragraph, several become a list, one line each.
 *  Not a word changes. A sentence starts with a capital or <strong> after a plain space: "s. 4.1(2)" and "c. P-39.1"
 *  (written with a no-break space) stay whole. */
const open = (s: string): boolean => (s.match(/<(?:strong|a)\b/g) ?? []).length > (s.match(/<\/(?:strong|a)>/g) ?? []).length;
/** Two sentences inside one <strong> or one link stay together: a list item never closes a tag another one opened. */
export const sentences = (html: string): string[] =>
  html.split(/(?<=[.?](?:<\/strong>|<\/a>|\))?) +(?=<strong>|<a |[\p{Lu}“«])/u)
    .reduce<string[]>((out, s) => { if (out.length && open(out[out.length - 1])) out[out.length - 1] += ` ${s}`; else out.push(s); return out; }, []);
export const lines = (html: string): string => {
  const s = sentences(html);
  return s.length === 1 ? `<p>${html}</p>` : `<ul class="lines">${s.map((x) => `<li>${x}</li>`).join('')}</ul>`;
};
