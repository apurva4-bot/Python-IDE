// Small helps while writing a note: spelling fixes, symbols, and typing "1. " or "- " to start a list.

const typos: Record<string, string> = {
  teh: 'the', hte: 'the', adn: 'and', nad: 'and', taht: 'that', thta: 'that', waht: 'what', wiht: 'with', whit: 'with', thsi: 'this',
  tihs: 'this', becuase: 'because', becasue: 'because', beacuse: 'because', bcoz: 'because', recieve: 'receive', recieved: 'received',
  beleive: 'believe', acheive: 'achieve', freind: 'friend', wierd: 'weird', thier: 'their', seperate: 'separate', seperated: 'separated',
  definately: 'definitely', defiantely: 'definitely', occured: 'occurred', occurence: 'occurrence', untill: 'until', wich: 'which', whcih: 'which',
  tommorow: 'tomorrow', tommorrow: 'tomorrow', tomorow: 'tomorrow', begining: 'beginning', comming: 'coming', writting: 'writing',
  grammer: 'grammar', arguement: 'argument', calender: 'calendar', enviroment: 'environment', goverment: 'government', neccessary: 'necessary',
  necesary: 'necessary', publically: 'publicly', realy: 'really', succesful: 'successful', succesfully: 'successfully', successfull: 'successful',
  truely: 'truly', usefull: 'useful', helpfull: 'helpful', alot: 'a lot', aswell: 'as well', infact: 'in fact', knowlege: 'knowledge',
  langauge: 'language', languge: 'language', libary: 'library', libarary: 'library', liabrary: 'library', lenght: 'length', widht: 'width',
  heigth: 'height', hieght: 'height', heighest: 'highest', funtion: 'function', fucntion: 'function', funciton: 'function', pyhton: 'python',
  pytohn: 'python', varaible: 'variable', vairable: 'variable', varible: 'variable', retrun: 'return', retunr: 'return', improt: 'import',
  pritn: 'print', stirng: 'string', strign: 'string', calss: 'class', dictonary: 'dictionary', paramter: 'parameter', paremeter: 'parameter',
  algoritm: 'algorithm', algorithim: 'algorithm', databse: 'database', exmaple: 'example', exapmle: 'example', peice: 'piece', peopel: 'people',
  poeple: 'people', probelm: 'problem', problme: 'problem', quesiton: 'question', remeber: 'remember', rember: 'remember', similiar: 'similar',
  somthing: 'something', somethign: 'something', studing: 'studying', suprise: 'surprise', diffrent: 'different', diferent: 'different',
  basicly: 'basically', accross: 'across', adress: 'address', allready: 'already', alwasy: 'always', anohter: 'another', avaliable: 'available',
  availible: 'available', buisness: 'business', collegue: 'colleague', commited: 'committed', completly: 'completely', concious: 'conscious',
  embarass: 'embarrass', existance: 'existence', familar: 'familiar', finaly: 'finally', foriegn: 'foreign', gaurd: 'guard', happend: 'happened',
  immediatly: 'immediately', independant: 'independent', intresting: 'interesting', intrested: 'interested', maintainance: 'maintenance',
  mispell: 'misspell', noticable: 'noticeable', ocassion: 'occasion', performace: 'performance', persistant: 'persistent', posible: 'possible',
  prefered: 'preferred', programing: 'programming', recomend: 'recommend', refered: 'referred', responce: 'response', shoudl: 'should',
  woudl: 'would', coudl: 'could', tecnology: 'technology', techonology: 'technology', togather: 'together', transfered: 'transferred',
  visualisaton: 'visualisation', analisys: 'analysis', anaylsis: 'analysis', yuo: 'you', yoru: 'your', plese: 'please', pls: 'please',
  dont: 'don’t', cant: 'can’t', wont: 'won’t', didnt: 'didn’t', doesnt: 'doesn’t', isnt: 'isn’t', arent: 'aren’t', wasnt: 'wasn’t',
  werent: 'weren’t', couldnt: 'couldn’t', shouldnt: 'shouldn’t', wouldnt: 'wouldn’t', hasnt: 'hasn’t', havent: 'haven’t', hadnt: 'hadn’t',
  youre: 'you’re', theyre: 'they’re', thats: 'that’s', whats: 'what’s', im: 'I’m', ive: 'I’ve', i: 'I',
};
const symbols: Record<string, string> = {
  ':)': '🙂', ':-)': '🙂', ':(': '🙁', ':-(': '🙁', ':D': '😄', ';)': '😉', ':P': '😛', ":'(": '😢', '<3': '❤️', '</3': '💔',
  '1/2': '½', '1/4': '¼', '3/4': '¾', '--': '—', '+/-': '±',
};
const endings: [string, string][] = [['->', '→'], ['...', '…'], ['(c)', '©'], ['(r)', '®'], ['(tm)', '™']];
const codeWords = new Set(['import', 'def', 'elif', 'pip', 'return', 'lambda', 'npm', 'git']); // never capitalised

const parentOf = (node: Node | null) => (node instanceof Element ? node : node?.parentElement) ?? null;

export function blockAt(editor: HTMLElement, node: Node | null): HTMLElement {
  const block = parentOf(node)?.closest<HTMLElement>('li,p,h1,h2,h3,h4,h5,h6,blockquote,pre,div');
  return block && block !== editor && editor.contains(block) ? block : editor;
}

/** Looks at what was just typed and fixes it. Returns true when something changed. Ctrl+Z puts it back. */
export function correctTyping(editor: HTMLElement): boolean {
  const selection = window.getSelection();
  const node = selection?.anchorNode;
  if (!selection?.isCollapsed || !(node instanceof Text) || !editor.contains(node) || node.parentElement?.closest('pre,code,a')) return false;
  const caret = selection.anchorOffset;
  const before = node.data.slice(0, caret).replaceAll(' ', ' ');
  const replace = (length: number, text: string) => {
    selection.setBaseAndExtent(node, caret - length, node, caret);
    document.execCommand('insertText', false, text);
    return true;
  };
  const ending = endings.find(([typed]) => before.toLowerCase().endsWith(typed));
  if (ending) return replace(ending[0].length, ending[1]);

  const match = /(^|\s|["“(])(\S+)([\s.,!?;:])$/.exec(before);
  if (!match) return false;
  const [, , word, after] = match;
  if (after === ' ' && Object.hasOwn(symbols, word)) return replace(word.length + 1, symbols[word] + after);
  if (!/^[A-Za-z]+$/.test(word)) return false;
  const lower = word.toLowerCase();
  let fixed = Object.hasOwn(typos, lower) && (word === lower || word === lower[0].toUpperCase() + lower.slice(1)) ? typos[lower] : word;
  const start = caret - word.length - 1;
  const lead = node.data.slice(0, start);
  const block = blockAt(editor, node);
  const range = document.createRange();
  range.selectNodeContents(block);
  range.setEnd(node, start);
  // A new line inside one block (Shift+Enter, or the first line of a fresh note) also starts a sentence.
  const opening = !range.toString().trim() || (!lead.trim() && node.previousSibling instanceof HTMLBRElement);
  const newSentence = opening || (/[.!?]\s+$/.test(lead) && !/\b(e\.g|i\.e|etc|vs|approx|no|fig)\.\s+$/i.test(lead));
  if (word[0] !== lower[0] || (newSentence && !codeWords.has(lower))) fixed = fixed[0].toUpperCase() + fixed.slice(1);
  return fixed !== word && replace(word.length + 1, fixed + after);
}

export type Shortcut =
  | { kind: 'numbers'; style: string; start: number } | { kind: 'bullets' } | { kind: 'checklist' } | { kind: 'block'; tag: string };

/** "1. ", "a) ", "- ", "[] ", "# " or "> " at the start of a line. Removes those characters and says what they ask for. */
export function takeShortcut(editor: HTMLElement): Shortcut | null {
  const selection = window.getSelection();
  const node = selection?.anchorNode;
  if (!selection?.isCollapsed || !(node instanceof Text) || !editor.contains(node)) return null;
  const block = blockAt(editor, node);
  if (['PRE', 'LI'].includes(block.tagName) || block.closest('li') || /^H[1-6]$/.test(block.tagName)) return null;
  if (block === editor ? node.previousSibling && !(node.previousSibling instanceof HTMLBRElement) : block.textContent?.indexOf(node.data) !== 0) return null;
  const typed = node.data.slice(0, selection.anchorOffset).replaceAll(' ', ' ');
  let found: Shortcut | null = null;
  const number = /^(\d{1,3})[.)] $/.exec(typed);
  const letter = /^([aAiI])[.)] $/.exec(typed);
  if (number) found = { kind: 'numbers', style: 'decimal', start: Number(number[1]) };
  else if (letter) found = { kind: 'numbers', style: { a: 'lower-alpha', A: 'upper-alpha', i: 'lower-roman', I: 'upper-roman' }[letter[1]]!, start: 1 };
  else if (/^[-*•] $/.test(typed)) found = { kind: 'bullets' };
  else if (/^\[ ?\] $/.test(typed)) found = { kind: 'checklist' };
  else if (/^#{1,6} $/.test(typed)) found = { kind: 'block', tag: `h${typed.length - 1}` };
  else if (typed === '> ') found = { kind: 'block', tag: 'blockquote' };
  if (!found) return null;
  selection.setBaseAndExtent(node, 0, node, selection.anchorOffset);
  document.execCommand('delete');
  return found;
}

export const emojis: [string, string][] = [
  ['Faces', '😀 😄 😁 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😎 🤓 🤩 🥳 🤔 🤨 😐 😴 😢 😭 😤 😡 😱 🤯 😅 🙃 🥺'],
  ['Hands & hearts', '👍 👎 👌 ✌️ 🤞 👏 🙌 🙏 💪 👀 🫶 👋 ❤️ 🧡 💛 💚 💙 💜 🤎 🖤 💔 💯'],
  ['Study & code', '💡 📌 📎 📝 📚 📖 ✏️ 🎓 🧠 💻 ⌨️ 🐍 🐞 🔧 ⚙️ 🔍 📊 📈 📉 🧪 🤖 🗂️ 🗓️ ⏰ 🔑 🔒'],
  ['Marks', '✅ ☑️ ❌ ❗ ❓ ⚠️ ⭐ 🌟 ✨ 🔥 🎯 🚀 🎉 🏆 ➡️ ⬅️ ⬆️ ⬇️ 🔁 🟢 🟡 🔴'],
  ['Cosy', '🐱 🐈 🐾 🐶 🦊 🍂 🍁 🌻 🌸 🌿 🌙 ☀️ 🌈 ☕ 🍵 🍪 🍕 🎧 🎵 🏡'],
];
