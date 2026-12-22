// Turns the markdown of a text cell into HTML, like Colab's text cells.
// Everything is escaped first and only the tags made here are let through, so a cell can't run
// scripts or load anything but web pictures. HTML typed in a cell shows as text.

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Web, mail and same-page links only: no javascript: or data: addresses. */
function safeUrl(url: string, picture = false): string | null {
  const address = url.trim().replace(/^<|>$/g, '');
  if (/^https?:\/\//i.test(address)) return address;
  if (!picture && /^mailto:/i.test(address)) return address;
  if (!picture && address.startsWith('#')) return address;
  return null;
}

const opening = (url: string) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">`;
const link = (url: string, inner: string) => `${opening(url)}${inner}</a>`;

function inline(raw: string): string {
  const kept: string[] = [];
  const keep = (html: string) => `\u0000${kept.push(html) - 1}\u0000`;
  let text = raw.replace(/\u0000/g, '');
  text = text.replace(/(`+)(.+?)\1(?!`)/g, (_, _ticks: string, code: string) => keep(`<code>${escape(code.trim())}</code>`));
  text = text.replace(/!\[([^\]]*)\]\(\s*(\S+?)(?:\s+"[^"]*")?\s*\)/g, (whole, alt: string, url: string) => {
    const address = safeUrl(url, true);
    return address ? keep(`<img src="${escape(address)}" alt="${escape(alt)}" loading="lazy">`) : whole;
  });
  text = text.replace(/\[([^\]]+)\]\(\s*(\S+?)(?:\s+"[^"]*")?\s*\)/g, (whole, words: string, url: string) => {
    const address = safeUrl(url);
    return address ? keep(opening(address)) + words + keep('</a>') : whole;
  });
  text = text.replace(/<(https?:\/\/[^\s>]+)>/g, (_, url: string) => keep(link(url, escape(url))));
  text = text.replace(/(^|[\s(])(https?:\/\/[^\s<]*[^\s<.,;:!?)'"])/g, (_, before: string, url: string) => before + keep(link(url, escape(url))));
  text = escape(text)
    .replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, '<strong>$2</strong>')
    .replace(/(^|[^*])\*(?=[^\s*])(.+?)(?<=[^\s*])\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/(^|[^\w])_(?=[^\s_])(.+?)(?<=[^\s_])_(?!\w)/g, '$1<em>$2</em>')
    .replace(/~~(?=\S)(.+?)(?<=\S)~~/g, '<del>$1</del>');
  return text.replace(/\u0000(\d+)\u0000/g, (_, index: string) => kept[Number(index)]);
}

const FENCE = /^\s{0,3}(`{3,}|~{3,})\s*([\w+#.-]*)/;
const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
const RULE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
const QUOTE = /^\s{0,3}>/;
const ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
const TABLE_LINE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

const indentOf = (line: string) => line.match(/^\s*/)![0].replace(/\t/g, '    ').length;
const isTable = (lines: string[], i: number) => lines[i].includes('|') && i + 1 < lines.length && lines[i + 1].includes('|') && lines[i + 1].includes('-') && TABLE_LINE.test(lines[i + 1]);
const startsBlock = (lines: string[], i: number) => FENCE.test(lines[i]) || HEADING.test(lines[i]) || RULE.test(lines[i]) || QUOTE.test(lines[i]) || ITEM.test(lines[i]) || isTable(lines, i);

function table(lines: string[], start: number): [string, number] {
  const cellsOf = (line: string) => line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map(cell => cell.trim().replace(/\\\|/g, '|'));
  const head = cellsOf(lines[start]);
  const aligns = cellsOf(lines[start + 1]).map(cell => cell.startsWith(':') && cell.endsWith(':') ? 'center' : cell.endsWith(':') ? 'right' : cell.startsWith(':') ? 'left' : '');
  const align = (column: number) => aligns[column] ? ` style="text-align:${aligns[column]}"` : '';
  let i = start + 2;
  const rows: string[][] = [];
  while (i < lines.length && lines[i].trim() && lines[i].includes('|')) rows.push(cellsOf(lines[i++]));
  const header = head.map((cell, column) => `<th${align(column)}>${inline(cell)}</th>`).join('');
  const body = rows.map(row => `<tr>${head.map((_, column) => `<td${align(column)}>${inline(row[column] ?? '')}</td>`).join('')}</tr>`).join('');
  return [`<div class="md-table"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>`, i];
}

function list(lines: string[], start: number): [string, number] {
  const first = lines[start].match(ITEM)!;
  const indent = indentOf(first[1]);
  const ordered = /\d/.test(first[2]);
  const items: string[][] = [];
  let i = start;
  while (i < lines.length) {
    const line = lines[i];
    const item = line.match(ITEM);
    if (item && indentOf(item[1]) === indent && /\d/.test(item[2]) === ordered) { items.push([item[3]]); i++; continue; }
    if (item && indentOf(item[1]) <= indent) break; // a list of the other kind, or one further out
    if (!line.trim()) {
      let next = i + 1;
      while (next < lines.length && !lines[next].trim()) next++;
      if (next < lines.length && indentOf(lines[next]) > indent) { items.at(-1)!.push(''); i = next; continue; }
      const again = lines[next]?.match(ITEM);
      if (again && indentOf(again[1]) === indent && /\d/.test(again[2]) === ordered) { i = next; continue; }
      break;
    }
    if (indentOf(line) <= indent && startsBlock(lines, i)) break;
    items.at(-1)!.push(line.replace(/^\s+/, whole => whole.slice(Math.min(whole.length, indent + 2))));
    i++;
  }
  const number = ordered ? Number.parseInt(first[2], 10) : 1;
  const tag = ordered ? 'ol' : 'ul';
  const html = items.map(([head, ...rest]) => {
    const task = head.match(/^\[([ xX])\]\s+(.*)$/);
    const box = task ? `<input type="checkbox" disabled${task[1] === ' ' ? '' : ' checked'}> ` : '';
    const words = task ? task[2] : head;
    const more = rest.some(line => line.trim()) ? blocks(rest) : '';
    return `<li${task ? ' class="md-task"' : ''}>${box}${inline(words)}${more}</li>`;
  }).join('');
  return [`<${tag}${ordered && number !== 1 ? ` start="${number}"` : ''}>${html}</${tag}>`, i];
}

function blocks(lines: string[]): string {
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const fence = line.match(FENCE);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) body.push(lines[i++]);
      i++;
      out.push(`<pre><code${fence[2] ? ` data-lang="${escape(fence[2])}"` : ''}>${escape(body.join('\n'))}</code></pre>`);
      continue;
    }
    const heading = line.match(HEADING);
    if (heading) { out.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`); i++; continue; }
    if (RULE.test(line)) { out.push('<hr>'); i++; continue; }
    if (QUOTE.test(line)) {
      const body: string[] = [];
      while (i < lines.length && QUOTE.test(lines[i])) body.push(lines[i++].replace(/^\s{0,3}>\s?/, ''));
      out.push(`<blockquote>${blocks(body)}</blockquote>`);
      continue;
    }
    if (ITEM.test(line)) { const [html, next] = list(lines, i); out.push(html); i = next; continue; }
    if (isTable(lines, i)) { const [html, next] = table(lines, i); out.push(html); i = next; continue; }
    const words: string[] = [];
    do words.push(lines[i++]); while (i < lines.length && lines[i].trim() && !startsBlock(lines, i));
    // A line ending in two spaces or a backslash breaks the line, as in Colab and GitHub.
    out.push(`<p>${words.map((part, k) => {
      const breaks = k < words.length - 1 && /( {2,}|\\)$/.test(part);
      return inline(part.trim().replace(/\\$/, '')) + (k < words.length - 1 ? (breaks ? '<br>' : ' ') : '');
    }).join('')}</p>`);
  }
  return out.join('');
}

export const renderMarkdown = (text: string): string => blocks(text.replace(/\r\n?/g, '\n').split('\n'));
