/**
 * Emit a standard /sitemap.xml urlset after Astro generates sitemap-index.xml.
 * Google Search Console and many default submissions request /sitemap.xml, which
 * @astrojs/sitemap does not create.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const site = 'https://freetoolshub-442.pages.dev';
const childPath = path.join(distDir, 'sitemap-0.xml');
const indexPath = path.join(distDir, 'sitemap-index.xml');
const outPath = path.join(distDir, 'sitemap.xml');
const expectedCount = 34;

if (!fs.existsSync(childPath) || !fs.existsSync(indexPath)) {
  console.error('Missing generated sitemap-index.xml or sitemap-0.xml');
  process.exit(1);
}

const child = fs.readFileSync(childPath, 'utf8');
const locs = [...child.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());

if (locs.length !== expectedCount) {
  console.error(`Expected ${expectedCount} sitemap URLs, found ${locs.length}`);
  process.exit(1);
}

for (const loc of locs) {
  if (!loc.startsWith(`${site}/`) && loc !== `${site}/`) {
    console.error('Unexpected sitemap host', loc);
    process.exit(1);
  }
  if (loc !== `${site}/` && !loc.endsWith('/')) {
    console.error('Sitemap URL missing trailing slash', loc);
    process.exit(1);
  }
}

function xmlEscape(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...locs.map((loc) => `  <url><loc>${xmlEscape(loc)}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(outPath, xml);
console.log('Wrote', outPath, 'with', locs.length, 'URLs');
