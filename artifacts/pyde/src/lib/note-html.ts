import { apiOrigin } from '@/lib/api-origin';

const allowedTags = new Set([
  'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'STRIKE', 'DEL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'UL', 'OL', 'LI', 'PRE', 'CODE', 'BLOCKQUOTE', 'A', 'INPUT', 'SPAN', 'IMG',
]);
const blockTags = 'p,h1,h2,h3,h4,h5,h6,ul,ol,pre,blockquote';
const listStyles = ['decimal', 'lower-alpha', 'upper-alpha', 'lower-roman', 'upper-roman'];
const imageSizes = ['small', 'medium', 'large'];
// Pictures may only come from the note's own attachments.
const imagePath = /^\/api\/notes\/items\/[0-9a-f-]{36}\/attachments\/[0-9a-f-]{36}\/file$/i;

// Text colours: [name, shade on the dark theme, shade on the light theme]. Notes store the
// first; noteInkCss swaps in the second on the light and pink themes, so all stay easy to read.
export const textColors: [string, string, string][] = [
  ['Rose', '240, 168, 207', '#8a1456'], ['Red', '255, 154, 141', '#a3221a'], ['Orange', '246, 178, 122', '#8a3d00'],
  ['Gold', '244, 218, 146', '#6e4a00'], ['Green', '191, 220, 156', '#2c5410'], ['Teal', '159, 224, 208', '#0a524d'],
  ['Sky', '165, 208, 240', '#0c437a'], ['Blue', '169, 184, 255', '#2a3a9a'], ['Purple', '216, 184, 245', '#552590'],
  ['Pink', '255, 179, 199', '#a01a4c'], ['Brown', '216, 176, 138', '#6b3d1c'], ['Grey', '201, 192, 181', '#54483c'],
];
// See-through, so the text on top stays readable in both themes.
export const highlightColors: [string, string][] = [
  ['Yellow', 'rgba(250, 210, 80, 0.35)'], ['Peach', 'rgba(250, 160, 90, 0.35)'], ['Rose', 'rgba(240, 110, 150, 0.33)'],
  ['Lilac', 'rgba(180, 130, 240, 0.33)'], ['Sky', 'rgba(90, 165, 240, 0.33)'], ['Mint', 'rgba(80, 200, 160, 0.33)'],
  ['Leaf', 'rgba(150, 190, 70, 0.35)'], ['Sand', 'rgba(170, 125, 80, 0.35)'],
];
const hex = (rgb: string) => `#${rgb.split(',').map(part => Number(part).toString(16).padStart(2, '0')).join('')}`;
export const noteInkCss = textColors.map(([, dark, light]) =>
  `:is([data-theme="autumn-light"],[data-theme="blossom"]) .note-ink :is([style*="color: rgb(${dark})"],font[color="${hex(dark)}"]){color:${light}!important}`).join('');

export function safeHref(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

/** Cleans a note for saving. Pasted text also loses outside colours, which are often unreadable on our themes. */
export function sanitizeHtml(html: string, pasted = false): string {
  if (typeof DOMParser === 'undefined') return html.replace(/<[^>]*>/g, '');
  const document = new DOMParser().parseFromString(html, 'text/html');
  // Picking a colour or typeface and then typing makes Chrome write <font>. Keep it as a styled span.
  document.querySelectorAll('font').forEach(font => {
    const span = document.createElement('span');
    span.style.color = font.getAttribute('color') ?? '';
    span.style.fontFamily = font.getAttribute('face') ?? '';
    span.append(...font.childNodes);
    if (span.getAttribute('style')) font.replaceWith(span); else font.replaceWith(...span.childNodes);
  });
  const ours = (color: string) => textColors.some(([, dark]) => color === `rgb(${dark})`) || highlightColors.some(([, value]) => color === value);
  const cleanNode = (node: Node) => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const element = child as HTMLElement;
        if (!allowedTags.has(element.tagName)) {
          if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'SVG', 'MATH'].includes(element.tagName)) {
            element.remove();
          } else {
            cleanNode(element);
            // Browsers put typed or pasted lines in <div>s. Keep each line as a paragraph so they don't run together.
            if (element.tagName === 'DIV' && !element.querySelector(blockTags)) {
              const paragraph = document.createElement('p');
              paragraph.append(...element.childNodes);
              element.replaceWith(paragraph);
            } else element.replaceWith(...Array.from(element.childNodes));
          }
          return;
        }
        if (element.tagName === 'IMG') {
          const given = element.getAttribute('src') ?? '';
          const src = apiOrigin && given.startsWith(apiOrigin) ? given.slice(apiOrigin.length) : given;
          const size = element.getAttribute('data-size') ?? '';
          const alt = element.getAttribute('alt') ?? '';
          if (!imagePath.test(src)) { element.remove(); return; }
          [...element.attributes].forEach(attribute => element.removeAttribute(attribute.name));
          element.setAttribute('src', src);
          element.setAttribute('alt', alt);
          if (imageSizes.includes(size)) element.setAttribute('data-size', size);
          return;
        }
        [...element.attributes].forEach(attribute => {
          const name = attribute.name.toLowerCase();
          if (element.tagName === 'A' && name === 'href') {
            const href = safeHref(attribute.value);
            if (href) element.setAttribute('href', href);
            else element.removeAttribute('href');
          } else if (element.tagName === 'OL' && name === 'start' && /^\d{1,4}$/.test(attribute.value)) {
            // keep where the numbering starts
          } else if (name === 'style') {
            const style = element.style;
            const color = style.getPropertyValue('color').trim();
            const backgroundColor = style.getPropertyValue('background-color').trim();
            const fontFamily = style.getPropertyValue('font-family').trim();
            const listStyle = style.getPropertyValue('list-style-type').trim();
            element.removeAttribute('style');
            if (color && CSS.supports('color', color) && (!pasted || ours(color))) element.style.color = color;
            if (backgroundColor && CSS.supports('color', backgroundColor) && (!pasted || ours(backgroundColor))) element.style.backgroundColor = backgroundColor;
            if (fontFamily && !pasted && /^[a-zA-Z0-9 _"',.-]{1,100}$/.test(fontFamily) && !/url|expression/i.test(fontFamily) && CSS.supports('font-family', fontFamily)) element.style.fontFamily = fontFamily;
            if (element.tagName === 'OL' && listStyles.includes(listStyle)) element.style.listStyleType = listStyle;
          } else if (element.tagName === 'INPUT' && name === 'type' && attribute.value === 'checkbox') {
            element.setAttribute('type', 'checkbox');
          } else if (!(element.tagName === 'INPUT' && ['checked', 'disabled'].includes(name))) {
            element.removeAttribute(attribute.name);
          }
        });
        if (element.tagName === 'A') {
          element.setAttribute('target', '_blank');
          element.setAttribute('rel', 'noopener noreferrer');
        }
        cleanNode(element);
      } else if (child.nodeType !== Node.TEXT_NODE) child.remove();
    });
  };
  cleanNode(document.body);
  return document.body.innerHTML;
}

/** Saved notes hold short picture addresses; the editor needs the full ones. */
export function toEditorHtml(clean: string): string {
  return apiOrigin ? clean.replaceAll('<img src="/api/', `<img src="${apiOrigin}/api/`) : clean;
}

/** Makes big photos smaller before uploading, and turns other picture types into WebP. */
export async function shrinkImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1_500_000 && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.86));
  if (!blob) throw new Error('This picture could not be read.');
  const name = file.name.replace(/\.[^.]*$/, '') || 'picture';
  return new File([blob], `${name}.${blob.type === 'image/webp' ? 'webp' : 'png'}`, { type: blob.type });
}
