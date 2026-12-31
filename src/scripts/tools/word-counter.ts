import { countParagraphs, countSentences, countWords, readingMinutes } from '../../lib/text';

const input = document.querySelector<HTMLTextAreaElement>('#wc-input');
const set = (id: string, value: string | number) => {
  const el = document.getElementById(id);
  if (el) el.textContent = String(value);
};

function update() {
  const text = input?.value ?? '';
  const words = countWords(text);
  set('wc-words', words);
  set('wc-chars', text.length);
  set('wc-chars-ns', text.replace(/\s/g, '').length);
  set('wc-sentences', countSentences(text));
  set('wc-paragraphs', countParagraphs(text));
  set('wc-lines', text ? text.split('\n').length : 0);
  set('wc-read', `${readingMinutes(words)} min`);
  set('wc-speak', `${readingMinutes(words, 130)} min`);
}

input?.addEventListener('input', update);
update();
