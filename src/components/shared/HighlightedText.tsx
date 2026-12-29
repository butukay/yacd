import type { ReactNode } from 'react';

// Search terms are plain text. Match the same way as the page filters, including punctuation.
export function HighlightedText({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return text;
  const lower = text.toLowerCase();
  const result: ReactNode[] = [];
  let from = 0;
  while (from < text.length) {
    let start = -1;
    let length = 0;
    for (const term of terms) {
      if (!term) continue;
      const at = lower.indexOf(term, from);
      if (at >= 0 && (start < 0 || at < start || (at === start && term.length > length))) {
        start = at;
        length = term.length;
      }
    }
    if (start === -1) break;
    result.push(
      text.slice(from, start),
      <mark key={start}>{text.slice(start, start + length)}</mark>,
    );
    from = start + length;
  }
  return (
    <>
      {result}
      {text.slice(from)}
    </>
  );
}
