/**
 * Direct Upload dist/ to an existing Cloudflare Pages project.
 * Usage:
 *   node scripts/pages-direct-upload.mjs --jwt "<upload-jwt-from-api>"
 * Or set CF_PAGES_UPLOAD_JWT in the environment.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '37d146266b5f4e2de8d65cb313d75828';
const project = process.env.CF_PAGES_PROJECT || 'freetoolshub';

function argJwt() {
  const i = process.argv.indexOf('--jwt');
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return process.env.CF_PAGES_UPLOAD_JWT || '';
}

function hashFile(buf, relativePath) {
  const ext = path.extname(relativePath).slice(1);
  return crypto.createHash('sha256').update(buf.toString('base64') + ext).digest('hex').slice(0, 32);
}

function walk(dir, base = distDir) {
  /** @type {Array<{rel:string, abs:string, buf:Buffer}>} */
  const files = [];
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    const st = fs.statSync(abs);
    if (st.isDirectory()) files.push(...walk(abs, base));
    else if (st.isFile()) {
      const rel = path.relative(base, abs).replace(/\\/g, '/');
      files.push({ rel, abs, buf: fs.readFileSync(abs) });
    }
  }
  return files;
}

function contentType(rel) {
  const ext = path.extname(rel).toLowerCase();
  const map = {
    '.html': 'text/html;charset=utf-8',
    '.css': 'text/css;charset=utf-8',
    '.js': 'application/javascript;charset=utf-8',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.xml': 'application/xml',
    '.txt': 'text/plain',
    '.pdf': 'application/pdf',
  };
  return map[ext] || 'application/octet-stream';
}

async function api(pathname, { jwt, method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${pathname}`, {
    method,
    headers: {
      ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
      ...headers,
    },
    body,
  });
  const json = await res.json();
  if (!json.success) {
    throw new Error(`${method} ${pathname}: ${JSON.stringify(json.errors || json)}`);
  }
  return json;
}

const jwt = argJwt();
if (!jwt) {
  console.error('Missing upload JWT. Pass --jwt or set CF_PAGES_UPLOAD_JWT.');
  process.exit(1);
}

if (!fs.existsSync(distDir)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(1);
}

const files = walk(distDir);
const manifest = {};
const byHash = new Map();
for (const f of files) {
  const key = `/${f.rel}`;
  const hash = hashFile(f.buf, f.rel);
  manifest[key] = { hash, size: f.buf.length };
  if (!byHash.has(hash)) byHash.set(hash, { ...f, hash });
}

console.log(`Manifest: ${files.length} files`);

const missing = await api('/pages/assets/check-missing', {
  jwt,
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ hashes: [...byHash.keys()] }),
});
const need = missing.result?.missing || missing.result || [];
const toUpload = Array.isArray(need) ? need : [];
const uploadHashes = toUpload.length ? toUpload : [...byHash.keys()];

const batchSize = 15;
let uploaded = 0;
for (let i = 0; i < uploadHashes.length; i += batchSize) {
  const slice = uploadHashes.slice(i, i + batchSize);
  const payload = slice.map((hash) => {
    const file = byHash.get(hash);
    if (!file) throw new Error(`missing file for hash ${hash}`);
    return {
      key: hash,
      value: file.buf.toString('base64'),
      base64: true,
      metadata: { contentType: contentType(file.rel) },
    };
  });
  await api('/pages/assets/upload?base64=true', {
    jwt,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  uploaded += slice.length;
  console.log(`Uploaded batch ${i / batchSize + 1} (${uploaded}/${uploadHashes.length})`);
}
console.log(`Uploaded ${uploaded} asset blob(s)`);

const manifestPath = path.join(distDir, '..', '.pages-manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify(manifest));
console.log('Wrote', manifestPath);

if (process.argv.includes('--deploy')) {
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  if (!apiToken) {
    console.error('--deploy requires CLOUDFLARE_API_TOKEN');
    process.exit(1);
  }
  const form = new FormData();
  form.append('manifest', JSON.stringify(manifest));
  const dep = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${project}/deployments`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiToken}` },
      body: form,
    },
  ).then((r) => r.json());
  if (!dep.success) {
    console.error('Deployment failed', dep.errors);
    process.exit(1);
  }
  console.log('DEPLOY_URL', dep.result?.url);
  console.log('ALIASES', dep.result?.aliases);
}