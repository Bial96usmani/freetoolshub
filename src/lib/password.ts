const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?';
const AMBIGUOUS = 'lI1O0o';

export const PASSPHRASE_WORDS = [
  'amber', 'anchor', 'apple', 'april', 'atlas', 'autumn', 'bamboo', 'beacon',
  'berry', 'breeze', 'canyon', 'cedar', 'cinder', 'cobalt', 'comet', 'coral',
  'cotton', 'crystal', 'dawn', 'delta', 'ember', 'falcon', 'fern', 'flint',
  'forest', 'frost', 'garden', 'glacier', 'harbor', 'hazel', 'horizon', 'ivory',
  'jade', 'juniper', 'kernel', 'lagoon', 'lantern', 'linen', 'lotus', 'maple',
  'marble', 'meadow', 'meteor', 'mist', 'nebula', 'nickel', 'oasis', 'olive',
  'onyx', 'orchid', 'pebble', 'pepper', 'pine', 'pioneer', 'plaza', 'quartz',
  'rain', 'raven', 'reef', 'ridge', 'river', 'saffron', 'sage', 'sierra',
  'silver', 'solar', 'sparrow', 'spruce', 'stone', 'storm', 'summit', 'thunder',
  'timber', 'topaz', 'valley', 'velvet', 'violet', 'willow', 'winter', 'zephyr',
];

function randomIndex(max: number, random: Crypto): number {
  if (max <= 0) throw new Error('Invalid charset');
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let value = 0;
  do {
    random.getRandomValues(buf);
    value = buf[0]!;
  } while (value >= limit);
  return value % max;
}

function pick(charset: string, random: Crypto): string {
  return charset[randomIndex(charset.length, random)]!;
}

export interface PasswordOptions {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export function buildCharset(options: PasswordOptions): string {
  let charset = '';
  if (options.lower) charset += LOWER + (options.excludeAmbiguous ? '' : 'lo');
  if (options.upper) charset += UPPER + (options.excludeAmbiguous ? '' : 'IO');
  if (options.digits) charset += DIGITS + (options.excludeAmbiguous ? '' : '10');
  if (options.symbols) charset += SYMBOLS;
  if (options.excludeAmbiguous) {
    charset = [...charset].filter((ch) => !AMBIGUOUS.includes(ch)).join('');
  }
  return [...new Set(charset.split(''))].join('');
}

export function generatePassword(
  options: PasswordOptions,
  random: Crypto = crypto,
): string {
  const length = Math.min(128, Math.max(4, Math.floor(options.length)));
  const required: string[] = [];
  const pools: string[] = [];
  const add = (enabled: boolean, chars: string) => {
    if (!enabled) return;
    const pool = options.excludeAmbiguous
      ? [...chars].filter((ch) => !AMBIGUOUS.includes(ch)).join('')
      : chars;
    if (!pool) return;
    pools.push(pool);
    required.push(pick(pool, random));
  };
  add(options.lower, LOWER + 'lo');
  add(options.upper, UPPER + 'IO');
  add(options.digits, DIGITS + '10');
  add(options.symbols, SYMBOLS);
  const charset = buildCharset(options);
  if (!charset) throw new Error('Select at least one character set.');
  const chars = [...required];
  while (chars.length < length) chars.push(pick(charset, random));
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1, random);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  return chars.slice(0, length).join('');
}

export function generatePassphrase(
  wordCount: number,
  separator = '-',
  random: Crypto = crypto,
): string {
  const count = Math.min(12, Math.max(3, Math.floor(wordCount)));
  return Array.from({ length: count }, () =>
    PASSPHRASE_WORDS[randomIndex(PASSPHRASE_WORDS.length, random)]!,
  ).join(separator);
}

export function estimatePasswordEntropy(password: string, charsetSize: number): number {
  if (!password || charsetSize <= 1) return 0;
  return password.length * Math.log2(charsetSize);
}

export function estimatePassphraseEntropy(wordCount: number): number {
  return wordCount * Math.log2(PASSPHRASE_WORDS.length);
}

export function strengthLabel(bits: number): string {
  if (bits < 40) return 'Weak';
  if (bits < 60) return 'Fair';
  if (bits < 80) return 'Strong';
  return 'Very strong';
}
