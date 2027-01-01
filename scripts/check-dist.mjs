import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const slugs = [
  'heic-to-jpg', 'temperature-converter', 'yaml-json', 'csv-json', 'unix-timestamp',
  'base64', 'json-diff', 'xml-formatter', 'case-converter', 'uuid-generator',
  'word-counter', 'json-formatter', 'image-compressor', 'image-resizer',
  'image-format-converter', 'merge-pdf', 'split-pdf', 'password-generator',
  'color-converter', 'exif-viewer',
];
const staticPages = ['', 'about', 'contact', 'privacy', 'terms', 'cookies', 'tools', '404.html'];
const categories = ['image', 'pdf', 'text', 'developer', 'converters', 'design', 'security'];

let errors = 0;
for (const slug of slugs) {
  const file = path.join(root, 'tools', slug, 'index.html');
  if (!fs.existsSync(file)) {
    console.error('MISSING', file);
    errors++;
    continue;
  }
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes('<h1')) {
    console.error('NO H1', slug);
    errors++;
  }
  const canonical = `rel="canonical" href="https://freetoolshub-442.pages.dev/tools/${slug}/"`;
  if (!html.includes(canonical)) {
    console.error('NO CANONICAL', slug);
    errors++;
  }
  if (!html.includes('<title>')) {
    console.error('NO TITLE', slug);
    errors++;
  }
  if (/noindex/i.test(html)) {
    console.error('NOINDEX', slug);
    errors++;
  }
  if (!html.includes('application/ld+json')) {
    console.error('NO JSON-LD', slug);
    errors++;
  }
}
for (const p of staticPages) {
  const file = p === '' ? path.join(root, 'index.html') : path.join(root, p, p.endsWith('.html') ? '' : 'index.html');
  const resolved = p === '404.html' ? path.join(root, '404.html') : p === '' ? path.join(root, 'index.html') : path.join(root, p, 'index.html');
  if (!fs.existsSync(resolved)) {
    console.error('MISSING', resolved);
    errors++;
  }
}
for (const c of categories) {
  if (!fs.existsSync(path.join(root, 'category', c, 'index.html'))) {
    console.error('MISSING category', c);
    errors++;
  }
}
if (!fs.existsSync(path.join(root, 'robots.txt'))) {
  console.error('MISSING robots.txt');
  errors++;
} else {
  const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
  const sitemapLines = robots
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^Sitemap:/i.test(line));
  if (sitemapLines.length !== 1 || sitemapLines[0] !== 'Sitemap: https://freetoolshub-442.pages.dev/sitemap.xml') {
    console.error('robots.txt must advertise only sitemap.xml', sitemapLines);
    errors++;
  }
}
if (!fs.existsSync(path.join(root, 'sitemap-index.xml'))) {
  console.error('MISSING sitemap-index.xml');
  errors++;
}
if (!fs.existsSync(path.join(root, 'sitemap-0.xml'))) {
  console.error('MISSING sitemap-0.xml');
  errors++;
}
const sitemapXmlPath = path.join(root, 'sitemap.xml');
if (!fs.existsSync(sitemapXmlPath)) {
  console.error('MISSING sitemap.xml');
  errors++;
} else {
  const sitemapXml = fs.readFileSync(sitemapXmlPath, 'utf8');
  if (!sitemapXml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')) {
    console.error('sitemap.xml missing sitemap namespace');
    errors++;
  }
  if (sitemapXml.includes('<sitemapindex')) {
    console.error('sitemap.xml must be a urlset, not a sitemap index');
    errors++;
  }
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (locs.length !== 34) {
    console.error('sitemap.xml URL count', locs.length);
    errors++;
  }
  for (const loc of locs) {
    if (!loc.startsWith('https://freetoolshub-442.pages.dev')) {
      console.error('sitemap.xml unexpected host', loc);
      errors++;
    }
  }
}

const notFound = path.join(root, '404.html');
if (!fs.existsSync(notFound)) {
  console.error('MISSING 404.html');
  errors++;
} else {
  const html = fs.readFileSync(notFound, 'utf8');
  if (!/name="robots" content="noindex, follow"/.test(html)) {
    console.error('404 missing noindex');
    errors++;
  }
}

const titles = new Map();
function walkHtml(dir) {
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    if (fs.statSync(abs).isDirectory()) {
      if (name === '_astro') continue;
      walkHtml(abs);
      continue;
    }
    if (!name.endsWith('.html')) continue;
    const html = fs.readFileSync(abs, 'utf8');
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    if (!title) continue;
    const rel = path.relative(root, abs);
    if (titles.has(title)) {
      console.error('DUPLICATE TITLE', title, titles.get(title), rel);
      errors++;
    } else {
      titles.set(title, rel);
    }
  }
}
walkHtml(root);

if (errors) {
  console.error(`${errors} dist check error(s)`);
  process.exit(1);
}
console.log('OK dist structure + SEO shell for', slugs.length, 'tools');