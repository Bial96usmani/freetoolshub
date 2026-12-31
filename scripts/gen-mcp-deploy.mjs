import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const b64 = fs.readFileSync(path.join(root, '.pages-manifest.b64'), 'utf8');
const headers = fs.readFileSync(path.join(root, 'dist', '_headers'), 'utf8');
const redirects = fs.readFileSync(path.join(root, 'dist', '_redirects'), 'utf8');

const raw = JSON.parse(fs.readFileSync(path.join(root, '.pages-manifest.json'), 'utf8'));
const deployManifest = {};
for (const [k, v] of Object.entries(raw)) {
  deployManifest[k] = typeof v === 'string' ? v : v.hash;
}
const deployB64 = Buffer.from(JSON.stringify(deployManifest), 'utf8').toString('base64');

const code = `async () => {
  const manifest = atob(${JSON.stringify(deployB64)});
  const form = new FormData();
  form.append('manifest', manifest);
  form.append('_headers', new Blob([${JSON.stringify(headers)}], { type: 'text/plain' }), '_headers');
  form.append('_redirects', new Blob([${JSON.stringify(redirects)}], { type: 'text/plain' }), '_redirects');
  const dep = await cloudflare.request({
    method: 'POST',
    path: \`/accounts/\${accountId}/pages/projects/freetoolshub/deployments\`,
    body: form,
  });
  return { url: dep.result?.url, aliases: dep.result?.aliases, stage: dep.result?.latest_stage };
}`;

fs.writeFileSync(path.join(root, 'scripts', 'mcp-deploy-code.js'), code);
console.log('Wrote scripts/mcp-deploy-code.js', code.length, 'chars');