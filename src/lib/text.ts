const SMALL_WORDS = new Set([
  'a',
  'an',
  'the',
  'and',
  'but',
  'or',
  'for',
  'nor',
  'on',
  'at',
  'to',
  'from',
  'by',
  'in',
  'of',
]);

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const matches = trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
  return matches ? matches.filter((part) => part.trim()).length : 0;
}

export function countParagraphs(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\n\s*\n/).filter((part) => part.trim()).length;
}

export function readingMinutes(words: number, wpm = 200): number {
  if (words <= 0) return 0;
  return Math.max(1, Math.ceil(words / wpm));
}

function wordsOf(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-./]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function toUpper(text: string): string {
  return text.toLocaleUpperCase('en');
}

export function toLower(text: string): string {
  return text.toLocaleLowerCase('en');
}

export function toTitleCase(text: string): string {
  return text.replace(/\S+/g, (word, offset: number) => {
    if (/^[A-Z0-9]{2,}$/.test(word)) return word;
    const lower = word.toLocaleLowerCase('en');
    if (offset !== 0 && SMALL_WORDS.has(lower)) return lower;
    return lower.charAt(0).toLocaleUpperCase('en') + lower.slice(1);
  });
}

export function toSentenceCase(text: string): string {
  const lower = text.toLocaleLowerCase('en');
  return lower.replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (chunk) =>
    chunk.toLocaleUpperCase('en'),
  );
}

export function toCamelCase(text: string): string {
  const parts = wordsOf(text);
  return parts
    .map((part, index) => {
      const lower = part.toLocaleLowerCase('en');
      if (index === 0) return lower;
      return lower.charAt(0).toLocaleUpperCase('en') + lower.slice(1);
    })
    .join('');
}

export function toPascalCase(text: string): string {
  return wordsOf(text)
    .map((part) => {
      const lower = part.toLocaleLowerCase('en');
      return lower.charAt(0).toLocaleUpperCase('en') + lower.slice(1);
    })
    .join('');
}

export function toSnakeCase(text: string): string {
  return wordsOf(text)
    .map((part) => part.toLocaleLowerCase('en'))
    .join('_');
}

export function toKebabCase(text: string): string {
  return wordsOf(text)
    .map((part) => part.toLocaleLowerCase('en'))
    .join('-');
}

export function toConstantCase(text: string): string {
  return toSnakeCase(text).toLocaleUpperCase('en');
}

export interface CaseResults {
  upper: string;
  lower: string;
  title: string;
  sentence: string;
  camel: string;
  pascal: string;
  snake: string;
  kebab: string;
  constant: string;
}

export function convertCases(text: string): CaseResults {
  return {
    upper: toUpper(text),
    lower: toLower(text),
    title: toTitleCase(text),
    sentence: toSentenceCase(text),
    camel: toCamelCase(text),
    pascal: toPascalCase(text),
    snake: toSnakeCase(text),
    kebab: toKebabCase(text),
    constant: toConstantCase(text),
  };
}
