/**
 * Local integration checks for file-based tools (no browser).
 * Run: node scripts/qa-integration.mjs
 * Requires tmp-a.pdf, tmp-b.pdf, tmp.png in project root (auto-created if missing).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
/** @param {string} input @param {number} total */
function parsePageRanges(input, total) {
  const out = new Set();
  const parts = input.split(',').map((p) => p.trim()).filter(Boolean);
  if (!parts.length) throw new Error('Enter a page range.');
  for (const part of parts) {
    const [a, b] = part.split('-').map((n) => Number(n.trim()));
    if (Number.isNaN(a)) throw new Error(`Invalid range: ${part}`);
    const start = b === undefined || Number.isNaN(b) ? a : Math.min(a, b);
    const end = b === undefined || Number.isNaN(b) ? a : Math.max(a, b);
    for (let p = start; p <= end; p += 1) {
      if (p < 1 || p > total) throw new Error(`Page ${p} is out of range (1–${total}).`);
      out.add(p);
    }
  }
  return [...out].sort((x, y) => x - y);
}

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

async function ensureFixtures() {
  const a = path.join(root, 'tmp-a.pdf');
  const b = path.join(root, 'tmp-b.pdf');
  if (fs.existsSync(a) && fs.existsSync(b)) return;
  const one = await PDFDocument.create();
  one.addPage([200, 200]);
  one.addPage([200, 200]);
  const two = await PDFDocument.create();
  two.addPage([200, 200]);
  fs.writeFileSync(a, await one.save());
  fs.writeFileSync(b, await two.save());
}

async function testMergePdf() {
  const merged = await PDFDocument.create();
  for (const name of ['tmp-a.pdf', 'tmp-b.pdf']) {
    const src = await PDFDocument.load(fs.readFileSync(path.join(root, name)));
    const pages = await merged.copyPages(src, src.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
  }
  const pages = merged.getPageCount();
  if (pages !== 3) throw new Error(`merge expected 3 pages, got ${pages}`);
}

async function testSplitPdf() {
  const buf = fs.readFileSync(path.join(root, 'tmp-a.pdf'));
  const src = await PDFDocument.load(buf);
  const n = src.getPageCount();
  const pages = parsePageRanges('1', n);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(
    src,
    pages.map((p) => p - 1),
  );
  copied.forEach((p) => out.addPage(p));
  if (out.getPageCount() !== 1) throw new Error('extract expected 1 page');

  const zip = new JSZip();
  for (let i = 0; i < n; i += 1) {
    const single = await PDFDocument.create();
    const [page] = await single.copyPages(src, [i]);
    single.addPage(page);
    zip.file(`page-${i + 1}.pdf`, await single.save());
  }
  const zipBuf = await zip.generateAsync({ type: 'nodebuffer' });
  if (zipBuf.length < 100) throw new Error('zip too small');
}

async function testPngReadable() {
  const png = path.join(root, 'tmp.png');
  if (!fs.existsSync(png)) {
    // 1x1 PNG
    const b = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      'base64',
    );
    fs.writeFileSync(png, b);
  }
  const { createCanvas, loadImage } = await import('canvas').catch(() => ({ createCanvas: null }));
  if (createCanvas) {
    const img = await loadImage(png);
    const canvas = createCanvas(img.width, img.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const jpeg = canvas.toBuffer('image/jpeg');
    if (jpeg.length < 50) throw new Error('jpeg conversion failed');
  } else {
    // Node without canvas: verify PNG magic bytes only (browser handles conversion)
    const buf = fs.readFileSync(png);
    if (buf[0] !== 0x89 || buf.toString('ascii', 1, 4) !== 'PNG') {
      throw new Error('invalid PNG fixture');
    }
  }
}

const tests = [
  ['ensure fixtures', ensureFixtures],
  ['merge PDF logic', testMergePdf],
  ['split PDF logic', testSplitPdf],
  ['PNG fixture / convert', testPngReadable],
];

let failed = 0;
for (const [name, fn] of tests) {
  try {
    await fn();
    console.log('OK', name);
  } catch (e) {
    failed += 1;
    console.error('FAIL', name, e instanceof Error ? e.message : e);
  }
}
process.exit(failed ? 1 : 0);