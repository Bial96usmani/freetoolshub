/**
 * Create Pages production deployment after assets uploaded.
 * Uses Cloudflare MCP session is NOT available here — run via:
 *   node scripts/pages-create-deployment.mjs
 * after setting CLOUDFLARE_API_TOKEN, OR invoke deployment through Cursor Cloudflare plugin execute.
 *
 * This script is a thin wrapper when API token exists.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '37d146266b5f4e2de8d65cb313d75828';
const project = process.env.CF_PAGES_PROJECT || 'freetoolshub';
const token = process.env.CLOUDFLARE_API_TOKEN;
const manifestPath = path.join(root, '.pages-manifest.json');
const headersPath = path.join(root, 'dist', '_headers');
const redirectsPath = path.join(root, 'dist', '_redirects');

if (!token) {
  console.error('Set CLOUDFLARE_API_TOKEN with Pages Write permission.');
  process.exit(1);
}
if (!fs.existsSync(manifestPath)) {
  console.error('Missing .pages-manifest.json — run pages-direct-upload.mjs first.');
  process.exit(1);
}

const manifest = fs.readFileSync(manifestPath, 'utf8');
const form = new FormData();
form.append('manifest', manifest);
if (fs.existsSync(headersPath)) {
  form.append('_headers', new Blob([fs.readFileSync(headersPath)]), '_headers');
}
if (fs.existsSync(redirectsPath)) {
  form.append('_redirects', new Blob([fs.readFileSync(redirectsPath)]), '_redirects');
}

const res = await fetch(
  `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${project}/deployments`,
  { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form },
);
const json = await res.json();
if (!json.success) {
  console.error(JSON.stringify(json.errors, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ url: json.result?.url, aliases: json.result?.aliases, id: json.result?.id }, null, 2));