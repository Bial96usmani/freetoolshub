import { describe, expect, it } from 'vitest';
import { convertTemperature } from './temperature';
import { convertCases, countWords } from './text';
import { diffJson, parseJson } from './json';
import { decodeBase64, encodeBase64 } from './base64';
import { contrastRatio, hexToRgb, wcagResult } from './color';
import { parsePageRanges } from './pdf-pages';
import { timestampToDate } from './timestamp';
import { isUuid, uuidv4, uuidv7 } from './uuid';
import { generatePassword } from './password';

describe('temperature', () => {
  it('converts freezing and boiling points', () => {
    expect(convertTemperature(0, 'C').F).toBeCloseTo(32);
    expect(convertTemperature(100, 'C').F).toBeCloseTo(212);
    expect(convertTemperature(32, 'F').C).toBeCloseTo(0);
  });
});

describe('text', () => {
  it('counts words and converts cases', () => {
    expect(countWords('Hello world from FreeToolsHub')).toBe(4);
    expect(convertCases('hello world').camel).toBe('helloWorld');
    expect(convertCases('hello world').snake).toBe('hello_world');
  });
});

describe('json', () => {
  it('parses and diffs JSON', () => {
    const parsed = parseJson('{"a":1,"b":2}');
    expect(parsed.ok).toBe(true);
    const diff = diffJson({ a: 1, b: 2 }, { a: 1, b: 3, c: 4 });
    expect(diff.some((entry) => entry.path === 'b' && entry.type === 'changed')).toBe(true);
    expect(diff.some((entry) => entry.path === 'c' && entry.type === 'added')).toBe(true);
  });
});

describe('base64', () => {
  it('round-trips UTF-8 text', () => {
    const encoded = encodeBase64('Privacy first ✓');
    expect(decodeBase64(encoded)).toBe('Privacy first ✓');
  });
});

describe('color', () => {
  it('computes contrast for black on white', () => {
    const ratio = contrastRatio(hexToRgb('#000000'), hexToRgb('#ffffff'));
    expect(ratio).toBeGreaterThan(20);
    expect(wcagResult(ratio).aaaNormal).toBe(true);
  });
});

describe('pdf ranges', () => {
  it('parses mixed ranges', () => {
    expect(parsePageRanges('1-3,5', 10)).toEqual([1, 2, 3, 5]);
  });
});

describe('timestamp', () => {
  it('detects seconds', () => {
    expect(timestampToDate(0, 's').toISOString()).toBe('1970-01-01T00:00:00.000Z');
  });
});

describe('uuid and passwords', () => {
  it('creates valid identifiers and passwords', () => {
    expect(isUuid(uuidv4())).toBe(true);
    expect(isUuid(uuidv7())).toBe(true);
    const password = generatePassword({
      length: 16,
      lower: true,
      upper: true,
      digits: true,
      symbols: true,
      excludeAmbiguous: true,
    });
    expect(password).toHaveLength(16);
  });
});
