import { describe, expect, it } from 'vitest';
import Papa from 'papaparse';
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { PDFDocument } from 'pdf-lib';
import { encodeBase64, decodeBase64, bytesToBase64, base64ToBytes } from './base64';
import { parseColor, rgbToHex, rgbToHsl, hslToRgb, formatRgb } from './color';
import { formatJson, minifyJson, parseJson, renderJsonTree, diffJson } from './json';
import { generatePassphrase, generatePassword, estimatePasswordEntropy, strengthLabel } from './password';
import { parsePageRanges } from './pdf-pages';
import { convertTemperature, formatTemp } from './temperature';
import {
  countParagraphs,
  countSentences,
  convertCases,
  readingMinutes,
} from './text';
import { dateToTimestamp, detectUnit, formatTimestampReport, timestampToDate } from './timestamp';
import { generateUuids, isUuid } from './uuid';

describe('yaml-json libraries', () => {
  it('round-trips YAML and JSON values', () => {
    const yaml = 'name: FreeToolsHub\ncount: 20\nflags:\n  - private\n  - local\n';
    const value = parseYaml(yaml);
    expect(value).toMatchObject({ name: 'FreeToolsHub', count: 20 });
    const json = formatJson(value);
    expect(parseJson(json).ok).toBe(true);
    const back = parseYaml(stringifyYaml(JSON.parse(json)));
    expect(back).toMatchObject({ name: 'FreeToolsHub', count: 20 });
  });
});

describe('csv-json libraries', () => {
  it('converts CSV to JSON and JSON to CSV', () => {
    const csv = 'name,count\nJSON,12\nYAML,3\n';
    const parsed = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true });
    expect(parsed.errors).toHaveLength(0);
    expect(parsed.data[0]).toEqual({ name: 'JSON', count: '12' });
    const out = Papa.unparse(parsed.data);
    expect(out).toContain('name,count');
    expect(out).toContain('JSON,12');
  });
});

describe('json formatter helpers', () => {
  it('formats, minifies, and reports invalid JSON', () => {
    const parsed = parseJson('{"b":2,"a":1}');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(formatJson(parsed.value, 2)).toContain('\n');
    expect(minifyJson(parsed.value)).toBe('{"b":2,"a":1}');
    expect(renderJsonTree(parsed.value)).toContain('"a"');
    const bad = parseJson('{');
    expect(bad.ok).toBe(false);
  });

  it('diffs nested objects', () => {
    const diff = diffJson({ user: { id: 1 } }, { user: { id: 2 } });
    expect(diff.some((entry) => entry.path === 'user.id' && entry.type === 'changed')).toBe(true);
  });
});

describe('base64 file bytes', () => {
  it('round-trips binary and URL-safe text', () => {
    const bytes = new Uint8Array([0, 1, 2, 250, 255]);
    const encoded = bytesToBase64(bytes, true);
    expect(encoded.includes('+') || encoded.includes('/')).toBe(false);
    expect([...base64ToBytes(encoded)]).toEqual([...bytes]);
    expect(decodeBase64(encodeBase64('tools'))).toBe('tools');
  });
});

describe('timestamp extras', () => {
  it('detects milliseconds and formats reports', () => {
    expect(detectUnit(1_700_000_000_000)).toBe('ms');
    const date = timestampToDate(1_700_000_000, 's');
    const report = formatTimestampReport(date);
    expect(report.iso).toBe('2023-11-14T22:13:20.000Z');
    expect(dateToTimestamp(date).seconds).toBe(1_700_000_000);
  });
});

describe('text extras', () => {
  it('counts sentences, paragraphs, and reading time', () => {
    const text = 'Hello world. Another sentence!\n\nSecond paragraph.';
    expect(countSentences(text)).toBeGreaterThanOrEqual(2);
    expect(countParagraphs(text)).toBe(2);
    expect(readingMinutes(400)).toBe(2);
    expect(convertCases('Free Tools Hub').kebab).toBe('free-tools-hub');
    expect(convertCases('Free Tools Hub').pascal).toBe('FreeToolsHub');
  });
});

describe('temperature extras', () => {
  it('converts kelvin and rankine', () => {
    expect(convertTemperature(273.15, 'K').C).toBeCloseTo(0);
    expect(convertTemperature(491.67, 'R').C).toBeCloseTo(0);
    expect(formatTemp(32)).toBe('32');
  });
});

describe('color extras', () => {
  it('parses rgb and hsl input', () => {
    expect(rgbToHex(parseColor('rgb(15, 110, 107)'))).toBe('#0F6E6B');
    const rgb = parseColor('#336699');
    const hsl = rgbToHsl(rgb);
    expect(rgbToHex(hslToRgb(hsl))).toBe('#336699');
    expect(formatRgb(rgb)).toContain('51');
  });
});

describe('uuid extras', () => {
  it('generates unique batches', () => {
    const ids = generateUuids(8, 4);
    expect(ids).toHaveLength(8);
    expect(new Set(ids).size).toBe(8);
    expect(ids.every(isUuid)).toBe(true);
  });
});

describe('password extras', () => {
  it('generates passphrases and labels entropy', () => {
    const phrase = generatePassphrase(5, '-');
    expect(phrase.split('-')).toHaveLength(5);
    const password = generatePassword({
      length: 20,
      lower: true,
      upper: true,
      digits: true,
      symbols: true,
      excludeAmbiguous: false,
    });
    expect(password).toHaveLength(20);
    expect(strengthLabel(estimatePasswordEntropy(password, 70))).toMatch(/Strong|Very strong|Fair/);
  });
});

describe('pdf page ranges extras', () => {
  it('parses reverse ranges and rejects empty input', () => {
    expect(parsePageRanges('3-1', 5)).toEqual([3, 2, 1]);
    expect(() => parsePageRanges('', 3)).toThrow();
  });
});

describe('pdf-lib fixtures', () => {
  it('creates, merges, and splits documents', async () => {
    const a = await PDFDocument.create();
    a.addPage([200, 200]);
    a.addPage([200, 200]);
    const b = await PDFDocument.create();
    b.addPage([200, 200]);
    const merged = await PDFDocument.create();
    for (const src of [a, b]) {
      const pages = await merged.copyPages(src, src.getPageIndices());
      pages.forEach((page) => merged.addPage(page));
    }
    expect(merged.getPageCount()).toBe(3);
    const split = await PDFDocument.create();
    const [page] = await split.copyPages(merged, [1]);
    split.addPage(page!);
    expect(split.getPageCount()).toBe(1);
  });
});
