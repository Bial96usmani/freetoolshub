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
  if (!html.includes('rel="canonical"')) {
    console.error('NO CANONICAL', slug);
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
  if (!robots.includes('Sitemap: https://freetoolshub-442.pages.dev/sitemap-index.xml')) {
    console.error('robots.txt sitemap host mismatch');
    errors++;
  }
}
if (!fs.existsSync(path.join(root, 'sitemap-index.xml'))) {
  console.error('MISSING sitemap-index.xml');
  errors++;
}

if (errors) {
  console.error(`${errors} dist check error(s)`);
  process.exit(1);
}
console.log('OK dist structure + SEO shell for', slugs.length, 'tools');