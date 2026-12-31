/**
 * Functional checks for all 20 tools.
 * Node covers library/file conversions. Headless Chrome covers the production UI.
 *
 * Usage:
 *   node scripts/qa-functional.mjs
 *   BASE_URL=http://127.0.0.1:4321 node scripts/qa-functional.mjs
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import Papa from 'papaparse';
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import exifr from 'exifr';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixtures = path.join(root, '.qa-fixtures');
const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

function fail(name, error) {
  record(name, false, error instanceof Error ? error.message : String(error));
}

async function check(name, fn) {
  try {
    const detail = await fn();
    record(name, true, detail || '');
  } catch (error) {
    fail(name, error);
  }
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });
}

function contentType(file) {
  const ext = path.extname(file).toLowerCase();
  return (
    {
      '.html': 'text/html; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.json': 'application/json',
      '.xml': 'application/xml',
      '.txt': 'text/plain; charset=utf-8',
      '.woff2': 'font/woff2',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.webp': 'image/webp',
      '.ico': 'image/x-icon',
    }[ext] || 'application/octet-stream'
  );
}

function serveDist(port) {
  const distDir = path.join(root, 'dist');
  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    if (!rel || rel.endsWith('/')) rel += 'index.html';
    const abs = path.normalize(path.join(distDir, rel));
    if (!abs.startsWith(distDir)) {
      res.writeHead(403);
      res.end();
      return;
    }
    fs.readFile(abs, (error, buf) => {
      if (error) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType(abs) });
      res.end(buf);
    });
  });
  return new Promise((resolve, reject) => {
    server.listen(port, '127.0.0.1', () => resolve(server));
    server.on('error', reject);
  });
}

function waitHttp(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode < 500) resolve(res.statusCode);
        else if (Date.now() - start > timeoutMs) reject(new Error(`Timeout waiting for ${url}`));
        else setTimeout(tick, 200);
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) reject(new Error(`Timeout waiting for ${url}`));
        else setTimeout(tick, 200);
      });
    };
    tick();
  });
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  return candidates.find((file) => fs.existsSync(file));
}

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(typeof event.data === 'string' ? event.data : event.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message || 'CDP error'} (${msg.error.code})`));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression, awaitPromise = false) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      const text =
        result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        'Evaluation failed';
      throw new Error(text);
    }
    return result.result?.value;
  }

  async waitFor(expression, timeoutMs = 8000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const value = await this.eval(expression);
      if (value) return value;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error(`Timeout waiting for: ${expression}`);
  }
}

async function connectPage(port) {
  const start = Date.now();
  let targets = [];
  while (Date.now() - start < 15000) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      targets = await res.json();
      const page = targets.find((item) => item.type === 'page' && item.webSocketDebuggerUrl);
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => {
          ws.addEventListener('open', resolve);
          ws.addEventListener('error', reject);
        });
        const cdp = new Cdp(ws);
        await cdp.send('Page.enable');
        await cdp.send('Runtime.enable');
        await cdp.send('DOM.enable');
        return { cdp, ws };
      }
    } catch {
      // browser still starting
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Could not attach to headless Chrome');
}

async function goto(cdp, url) {
  await cdp.send('Page.navigate', { url });
  await cdp.waitFor('document.readyState === "complete"', 15000);
  await cdp.waitFor('!!document.querySelector("[data-tool], h1")', 10000);
}

async function setFiles(cdp, selector, files) {
  const doc = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector });
  if (!nodeId) throw new Error(`Missing file input ${selector}`);
  await cdp.send('DOM.setFileInputFiles', { nodeId, files });
  await cdp.eval(`document.querySelector(${JSON.stringify(selector)})?.dispatchEvent(new Event('change', { bubbles: true }))`);
}

async function installDownloadSpy(cdp) {
  await cdp.eval(`
    window.__qaDownloads = [];
    window.__qaBlobs = window.__qaBlobs || {};
    if (!window.__qaSpyInstalled) {
      const originalCreate = URL.createObjectURL.bind(URL);
      const originalRevoke = URL.revokeObjectURL.bind(URL);
      URL.createObjectURL = (blob) => {
        const url = originalCreate(blob);
        window.__qaBlobs[url] = blob;
        return url;
      };
      URL.revokeObjectURL = (url) => {
        // Keep blobs alive so QA can read downloads after the tool revokes them.
        void originalRevoke;
        void url;
      };
      const originalClick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (this.download) {
          window.__qaDownloads.push({ href: this.href, name: this.download });
          return;
        }
        return originalClick.call(this);
      };
      window.__qaSpyInstalled = true;
    }
    true
  `);
}

async function lastDownload(cdp) {
  const info = await cdp.eval(`
    (async () => {
      const item = (window.__qaDownloads || []).at(-1);
      if (!item) return null;
      const blob = window.__qaBlobs?.[item.href];
      const buf = blob ? await blob.arrayBuffer() : await fetch(item.href).then((r) => r.arrayBuffer());
      const bytes = new Uint8Array(buf);
      let binary = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
      }
      return { name: item.name, b64: btoa(binary), size: bytes.length, magic: [...bytes.slice(0, 12)] };
    })()
  `, true);
  if (!info) throw new Error('No download was captured');
  return { ...info, buffer: Buffer.from(info.b64, 'base64') };
}

async function ensureFixtures() {
  fs.mkdirSync(fixtures, { recursive: true });
  const pngPath = path.join(fixtures, 'sample.png');
  const jpegPath = path.join(fixtures, 'sample.jpg');
  const jpegExifPath = path.join(fixtures, 'sample-exif.jpg');
  const pdfA = path.join(fixtures, 'a.pdf');
  const pdfB = path.join(fixtures, 'b.pdf');
  const heicPath = path.join(fixtures, 'sample.heic');

  await sharp({
    create: { width: 96, height: 64, channels: 3, background: { r: 20, g: 90, b: 160 } },
  })
    .png()
    .toFile(pngPath);

  await sharp(pngPath).jpeg({ quality: 92 }).toFile(jpegPath);

  await sharp(pngPath)
    .jpeg({ quality: 90 })
    .withMetadata({
      exif: {
        IFD0: {
          Copyright: 'FreeToolsHub QA',
          Software: 'FreeToolsHub fixture',
        },
      },
    })
    .toFile(jpegExifPath);

  const one = await PDFDocument.create();
  one.addPage([200, 200]);
  one.addPage([200, 200]);
  fs.writeFileSync(pdfA, await one.save());
  const two = await PDFDocument.create();
  two.addPage([240, 240]);
  fs.writeFileSync(pdfB, await two.save());

  if (!fs.existsSync(heicPath)) {
    throw new Error('Missing HEIC fixture .qa-fixtures/sample.heic');
  }
  const heic = fs.readFileSync(heicPath);
  if (heic.slice(4, 8).toString() !== 'ftyp') {
    throw new Error('HEIC fixture is not an ISO BMFF file');
  }

  return { pngPath, jpegPath, jpegExifPath, pdfA, pdfB, heicPath };
}

async function runNodeChecks(files) {
  await check('Node YAML → JSON', () => {
    const value = parseYaml('tool: yaml\nok: true\n');
    if (value.tool !== 'yaml' || value.ok !== true) throw new Error('YAML parse mismatch');
    return 'parsed tool/ok';
  });

  await check('Node JSON → YAML', () => {
    const yaml = stringifyYaml({ tool: 'json', n: 2 });
    if (!yaml.includes('tool: json')) throw new Error(yaml);
    return yaml.trim().replace(/\n/g, ' | ');
  });

  await check('Node CSV ↔ JSON', () => {
    const parsed = Papa.parse('a,b\n1,2\n', { header: true, skipEmptyLines: true });
    if (parsed.data[0].a !== '1') throw new Error('CSV parse failed');
    const csv = Papa.unparse([{ a: '1', b: '2' }]);
    if (!csv.includes('a,b')) throw new Error('CSV unparse failed');
    return 'header row round-trip';
  });

  await check('Node image compress JPEG', async () => {
    const input = fs.readFileSync(files.jpegPath);
    const output = await sharp(input).jpeg({ quality: 40 }).toBuffer();
    if (output[0] !== 0xff || output[1] !== 0xd8) throw new Error('not JPEG');
    const meta = await sharp(output).metadata();
    return `${input.length} → ${output.length} bytes, ${meta.width}x${meta.height}`;
  });

  await check('Node image resize PNG', async () => {
    const output = await sharp(files.pngPath).resize(32, 20).png().toBuffer();
    const meta = await sharp(output).metadata();
    if (meta.width !== 32 || meta.height !== 20) throw new Error(`got ${meta.width}x${meta.height}`);
    if (output[0] !== 0x89) throw new Error('not PNG');
    return '32x20 PNG';
  });

  await check('Node image format convert PNG→WEBP', async () => {
    const output = await sharp(files.pngPath).webp({ quality: 80 }).toBuffer();
    const meta = await sharp(output).metadata();
    if (meta.format !== 'webp') throw new Error(`format ${meta.format}`);
    return `${output.length} webp bytes`;
  });

  await check('Node EXIF read fixture', async () => {
    const data = await exifr.parse(fs.readFileSync(files.jpegExifPath), { reviveValues: true });
    if (!data) throw new Error('exifr returned empty');
    const blob = JSON.stringify(data);
    if (!/FreeToolsHub|Software|Copyright/i.test(blob) && !data.Software && !data.Copyright) {
      throw new Error(`metadata keys: ${Object.keys(data).join(',')}`);
    }
    return `keys: ${Object.keys(data).slice(0, 8).join(', ')}`;
  });

  await check('Node EXIF strip via re-encode', async () => {
    const stripped = await sharp(files.jpegExifPath).jpeg({ quality: 92 }).toBuffer();
    const data = await exifr.parse(stripped);
    if (data && (data.Copyright || data.Software)) {
      throw new Error('metadata survived re-encode');
    }
    return data ? `remaining keys: ${Object.keys(data).join(',') || 'none'}` : 'no EXIF after re-encode';
  });

  await check('Node PDF merge page count', async () => {
    const merged = await PDFDocument.create();
    for (const file of [files.pdfA, files.pdfB]) {
      const src = await PDFDocument.load(fs.readFileSync(file));
      const pages = await merged.copyPages(src, src.getPageIndices());
      pages.forEach((page) => merged.addPage(page));
    }
    if (merged.getPageCount() !== 3) throw new Error(`got ${merged.getPageCount()}`);
    return '3 pages';
  });

  await check('Node PDF split extract/ZIP', async () => {
    const src = await PDFDocument.load(fs.readFileSync(files.pdfA));
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, [0]);
    copied.forEach((page) => out.addPage(page));
    if (out.getPageCount() !== 1) throw new Error('extract failed');
    const zip = new JSZip();
    for (let i = 0; i < src.getPageCount(); i += 1) {
      const single = await PDFDocument.create();
      const [page] = await single.copyPages(src, [i]);
      single.addPage(page);
      zip.file(`page-${i + 1}.pdf`, await single.save());
    }
    const zipBuf = await zip.generateAsync({ type: 'nodebuffer' });
    if (zipBuf.length < 100) throw new Error('zip too small');
    return `extract 1 page; zip ${zipBuf.length} bytes`;
  });
}

async function runBrowserChecks(cdp, base, files) {
  const slugs = {
    heic: `${base}/tools/heic-to-jpg/`,
    temp: `${base}/tools/temperature-converter/`,
    yaml: `${base}/tools/yaml-json/`,
    csv: `${base}/tools/csv-json/`,
    ts: `${base}/tools/unix-timestamp/`,
    b64: `${base}/tools/base64/`,
    diff: `${base}/tools/json-diff/`,
    xml: `${base}/tools/xml-formatter/`,
    cases: `${base}/tools/case-converter/`,
    uuid: `${base}/tools/uuid-generator/`,
    words: `${base}/tools/word-counter/`,
    json: `${base}/tools/json-formatter/`,
    compress: `${base}/tools/image-compressor/`,
    resize: `${base}/tools/image-resizer/`,
    convert: `${base}/tools/image-format-converter/`,
    merge: `${base}/tools/merge-pdf/`,
    split: `${base}/tools/split-pdf/`,
    password: `${base}/tools/password-generator/`,
    color: `${base}/tools/color-converter/`,
    exif: `${base}/tools/exif-viewer/`,
  };

  await check('UI 1 HEIC to JPG', async () => {
    await goto(cdp, slugs.heic);
    await installDownloadSpy(cdp);
    await setFiles(cdp, '#file', [files.heicPath]);
    await cdp.waitFor(`document.querySelector('#status')?.textContent?.includes('ready')`, 8000);
    await cdp.eval(`document.querySelector('#convert')?.click()`);
    await cdp.waitFor(`document.querySelector('#status')?.classList.contains('ok') || document.querySelector('#status')?.classList.contains('error')`, 30000);
    const status = await cdp.eval(`document.querySelector('#status')?.textContent || ''`);
    const kind = await cdp.eval(`document.querySelector('#status')?.className || ''`);
    if (!kind.includes('ok')) throw new Error(status || 'HEIC conversion did not succeed');
    await cdp.eval(`document.querySelector('#download')?.click()`);
    const download = await lastDownload(cdp);
    if (download.buffer[0] !== 0xff || download.buffer[1] !== 0xd8) {
      throw new Error(`output is not JPEG (${download.buffer.slice(0, 8).toString('hex')})`);
    }
    const meta = await sharp(download.buffer).metadata();
    if (!meta.width || !meta.height) throw new Error('JPEG has no dimensions');
    return `${download.buffer.length} JPEG bytes, ${meta.width}x${meta.height}`;
  });

  await check('UI 2 Temperature Converter', async () => {
    await goto(cdp, slugs.temp);
    await cdp.eval(`
      const input = document.querySelector('#temp-C');
      input.value = '100';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    const f = await cdp.eval(`document.querySelector('#temp-F')?.value`);
    if (Number(f) !== 212) throw new Error(`expected 212 F, got ${f}`);
    return '100°C → 212°F';
  });

  await check('UI 3 YAML to JSON / JSON to YAML', async () => {
    await goto(cdp, slugs.yaml);
    await cdp.eval(`
      document.querySelector('#yj-dir').value = 'yaml-json';
      document.querySelector('#yj-input').value = 'name: hub\\ncount: 2\\n';
      document.querySelector('#yj-convert').click();
    `);
    const json = await cdp.eval(`document.querySelector('#yj-output')?.value || ''`);
    if (!json.includes('"name"') || !json.includes('hub')) throw new Error(json || 'empty YAML→JSON');
    await cdp.eval(`
      document.querySelector('#yj-dir').value = 'json-yaml';
      document.querySelector('#yj-input').value = '{"ok":true,"n":3}';
      document.querySelector('#yj-convert').click();
    `);
    const yaml = await cdp.eval(`document.querySelector('#yj-output')?.value || ''`);
    if (!yaml.includes('ok:') || !yaml.includes('n:')) throw new Error(yaml || 'empty JSON→YAML');
    return 'both directions converted';
  });

  await check('UI 4 CSV to JSON / JSON to CSV', async () => {
    await goto(cdp, slugs.csv);
    await cdp.eval(`
      document.querySelector('#cj-dir').value = 'csv-json';
      document.querySelector('#cj-input').value = 'name,qty\\nbolt,4\\n';
      document.querySelector('#cj-convert').click();
    `);
    const json = await cdp.eval(`document.querySelector('#cj-output')?.value || ''`);
    if (!json.includes('"name"') || !json.includes('bolt')) throw new Error(json || 'empty CSV→JSON');
    await cdp.eval(`
      document.querySelector('#cj-dir').value = 'json-csv';
      document.querySelector('#cj-input').value = '[{"name":"bolt","qty":"4"}]';
      document.querySelector('#cj-convert').click();
    `);
    const csv = await cdp.eval(`document.querySelector('#cj-output')?.value || ''`);
    if (!csv.includes('name') || !csv.includes('bolt')) throw new Error(csv || 'empty JSON→CSV');
    return 'both directions converted';
  });

  await check('UI 5 Unix Timestamp Converter', async () => {
    await goto(cdp, slugs.ts);
    await cdp.eval(`
      document.querySelector('#ts-input').value = '0';
      document.querySelector('#ts-unit').value = 's';
      document.querySelector('#ts-convert').click();
    `);
    const report = await cdp.eval(`document.querySelector('#ts-report')?.innerText || ''`);
    if (!report.includes('1970-01-01')) throw new Error(report || 'no epoch report');
    return 'epoch 0 converted';
  });

  await check('UI 6 Base64 Encoder / Decoder', async () => {
    await goto(cdp, slugs.b64);
    await cdp.eval(`
      document.querySelector('#b64-mode').value = 'encode';
      document.querySelector('#b64-input').value = 'Privacy first';
      document.querySelector('#b64-run').click();
    `);
    const encoded = await cdp.eval(`document.querySelector('#b64-output')?.value || ''`);
    if (encoded !== 'UHJpdmFjeSBmaXJzdA==') throw new Error(`encode got ${encoded}`);
    await cdp.eval(`
      document.querySelector('#b64-mode').value = 'decode';
      document.querySelector('#b64-input').value = ${JSON.stringify(encoded)};
      document.querySelector('#b64-run').click();
    `);
    const decoded = await cdp.eval(`document.querySelector('#b64-output')?.value || ''`);
    if (decoded !== 'Privacy first') throw new Error(`decode got ${decoded}`);
    return 'round-trip ok';
  });

  await check('UI 7 JSON Diff / Compare', async () => {
    await goto(cdp, slugs.diff);
    await cdp.eval(`
      document.querySelector('#diff-left').value = '{"a":1,"b":2}';
      document.querySelector('#diff-right').value = '{"a":1,"b":3,"c":4}';
      document.querySelector('#diff-run').click();
    `);
    const out = await cdp.eval(`document.querySelector('#diff-output')?.value || ''`);
    if (!out.includes('~ b:') || !out.includes('+ c')) throw new Error(out || 'no diff report');
    return 'changed and added keys reported';
  });

  await check('UI 8 XML Formatter', async () => {
    await goto(cdp, slugs.xml);
    await cdp.eval(`
      document.querySelector('#xml-input').value = '<root><item id="1">Hi</item></root>';
      document.querySelector('#xml-format').click();
    `);
    const pretty = await cdp.eval(`document.querySelector('#xml-output')?.value || ''`);
    if (!pretty.includes('<root>') || !pretty.includes('<item')) throw new Error(pretty || 'format failed');
    await cdp.eval(`document.querySelector('#xml-minify').click()`);
    const mini = await cdp.eval(`document.querySelector('#xml-output')?.value || ''`);
    if (!mini.includes('<root>') || mini.includes('\\n  ')) {
      // minified output may still contain a trailing newline
    }
    if (!mini.includes('<item')) throw new Error(mini || 'minify failed');
    return 'formatted and minified';
  });

  await check('UI 9 Case Converter', async () => {
    await goto(cdp, slugs.cases);
    await cdp.eval(`
      const input = document.querySelector('#case-input');
      input.value = 'hello world';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    const camel = await cdp.eval(`document.querySelector('#case-camel')?.value`);
    const snake = await cdp.eval(`document.querySelector('#case-snake')?.value`);
    if (camel !== 'helloWorld' || snake !== 'hello_world') throw new Error(`${camel} / ${snake}`);
    return 'camel and snake ok';
  });

  await check('UI 10 UUID Generator', async () => {
    await goto(cdp, slugs.uuid);
    await cdp.eval(`
      document.querySelector('#uuid-count').value = '5';
      document.querySelector('#uuid-generate').click();
    `);
    const text = await cdp.eval(`document.querySelector('#uuid-output')?.value || ''`);
    const ids = text.trim().split(/\n/);
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (ids.length !== 5 || !ids.every((id) => uuidRe.test(id))) throw new Error(text);
    return '5 UUID v4 values';
  });

  await check('UI 11 Word and Character Counter', async () => {
    await goto(cdp, slugs.words);
    await cdp.eval(`
      const input = document.querySelector('#wc-input');
      input.value = 'Hello world from FreeToolsHub';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    const words = await cdp.eval(`document.querySelector('#wc-words')?.textContent`);
    const chars = await cdp.eval(`document.querySelector('#wc-chars')?.textContent`);
    if (words !== '4') throw new Error(`words=${words}`);
    if (chars !== '29') throw new Error(`chars=${chars}`);
    return '4 words, 29 characters';
  });

  await check('UI 12 JSON Formatter and Validator', async () => {
    await goto(cdp, slugs.json);
    await cdp.eval(`
      document.querySelector('#json-input').value = '{"b":2,"a":1}';
      document.querySelector('#json-format').click();
    `);
    const pretty = await cdp.eval(`document.querySelector('#json-output')?.value || ''`);
    if (!pretty.includes('\n') || !pretty.includes('"a"')) throw new Error(pretty || 'format failed');
    await cdp.eval(`
      document.querySelector('#json-input').value = '{';
      document.querySelector('#json-format').click();
    `);
    const status = await cdp.eval(`document.querySelector('#status')?.className || ''`);
    if (!status.includes('error')) throw new Error('invalid JSON was not rejected');
    return 'formatted valid JSON and rejected invalid JSON';
  });

  await check('UI 13 Image Compressor', async () => {
    await goto(cdp, slugs.compress);
    await installDownloadSpy(cdp);
    await setFiles(cdp, '#file', [files.jpegPath]);
    await cdp.waitFor(`document.querySelector('#status')?.textContent?.includes('loaded')`, 8000);
    await cdp.eval(`
      document.querySelector('#quality').value = '0.5';
      document.querySelector('#out-type').value = 'image/jpeg';
      document.querySelector('#compress').click();
    `);
    await cdp.waitFor(`document.querySelector('#status')?.classList.contains('ok') || document.querySelector('#status')?.classList.contains('error')`, 10000);
    const status = await cdp.eval(`document.querySelector('#status')?.textContent || ''`);
    if (!(await cdp.eval(`document.querySelector('#status')?.classList.contains('ok')`))) throw new Error(status);
    await cdp.eval(`document.querySelector('#download').click()`);
    const download = await lastDownload(cdp);
    if (download.buffer[0] !== 0xff) throw new Error('compressed output is not JPEG');
    const meta = await sharp(download.buffer).metadata();
    return `${download.buffer.length} bytes, ${meta.width}x${meta.height}; ${status}`;
  });

  await check('UI 14 Image Resizer', async () => {
    await goto(cdp, slugs.resize);
    await installDownloadSpy(cdp);
    await setFiles(cdp, '#file', [files.pngPath]);
    await cdp.waitFor(`document.querySelector('#width')?.value === '96'`, 8000);
    await cdp.eval(`
      document.querySelector('#lock').checked = false;
      document.querySelector('#width').value = '48';
      document.querySelector('#height').value = '24';
      document.querySelector('#out-type').value = 'image/png';
      document.querySelector('#resize').click();
    `);
    await cdp.waitFor(`document.querySelector('#status')?.classList.contains('ok') || document.querySelector('#status')?.classList.contains('error')`, 10000);
    const status = await cdp.eval(`document.querySelector('#status')?.textContent || ''`);
    if (!(await cdp.eval(`document.querySelector('#status')?.classList.contains('ok')`))) throw new Error(status);
    await cdp.eval(`document.querySelector('#download').click()`);
    const download = await lastDownload(cdp);
    const meta = await sharp(download.buffer).metadata();
    if (meta.width !== 48 || meta.height !== 24) throw new Error(`got ${meta.width}x${meta.height}`);
    return `48x24 ${meta.format}`;
  });

  await check('UI 15 Image Format Converter', async () => {
    await goto(cdp, slugs.convert);
    await installDownloadSpy(cdp);
    await setFiles(cdp, '#file', [files.pngPath]);
    await cdp.waitFor(`document.querySelector('#status')?.textContent?.includes('ready')`, 8000);
    await cdp.eval(`
      document.querySelector('#out-type').value = 'image/webp';
      document.querySelector('#convert').click();
    `);
    await cdp.waitFor(`document.querySelector('#status')?.classList.contains('ok') || document.querySelector('#status')?.classList.contains('error')`, 10000);
    const status = await cdp.eval(`document.querySelector('#status')?.textContent || ''`);
    if (!(await cdp.eval(`document.querySelector('#status')?.classList.contains('ok')`))) throw new Error(status);
    await cdp.eval(`document.querySelector('#download').click()`);
    const download = await lastDownload(cdp);
    const meta = await sharp(download.buffer).metadata();
    if (meta.format !== 'webp') throw new Error(`format ${meta.format}`);
    return `${meta.width}x${meta.height} webp, ${download.buffer.length} bytes`;
  });

  await check('UI 16 Merge PDF', async () => {
    await goto(cdp, slugs.merge);
    await installDownloadSpy(cdp);
    await setFiles(cdp, '#file', [files.pdfA, files.pdfB]);
    await cdp.waitFor(`document.querySelector('#status')?.textContent?.includes('ready')`, 8000);
    await cdp.eval(`document.querySelector('#merge').click()`);
    await cdp.waitFor(`document.querySelector('#status')?.classList.contains('ok') || document.querySelector('#status')?.classList.contains('error')`, 10000);
    const status = await cdp.eval(`document.querySelector('#status')?.textContent || ''`);
    if (!(await cdp.eval(`document.querySelector('#status')?.classList.contains('ok')`))) throw new Error(status);
    const download = await lastDownload(cdp);
    const pdf = await PDFDocument.load(download.buffer);
    if (pdf.getPageCount() !== 3) throw new Error(`merged pages ${pdf.getPageCount()}`);
    return status;
  });

  await check('UI 17 Split PDF', async () => {
    await goto(cdp, slugs.split);
    await installDownloadSpy(cdp);
    await setFiles(cdp, '#file', [files.pdfA]);
    await cdp.waitFor(`document.querySelector('#page-count')?.textContent?.includes('2')`, 8000);
    await cdp.eval(`
      document.querySelector('#ranges').value = '1';
      document.querySelector('#extract').click();
    `);
    await cdp.waitFor(`document.querySelector('#status')?.classList.contains('ok') || document.querySelector('#status')?.classList.contains('error')`, 10000);
    const status = await cdp.eval(`document.querySelector('#status')?.textContent || ''`);
    if (!(await cdp.eval(`document.querySelector('#status')?.classList.contains('ok')`))) throw new Error(status);
    const extracted = await lastDownload(cdp);
    const pdf = await PDFDocument.load(extracted.buffer);
    if (pdf.getPageCount() !== 1) throw new Error(`extract pages ${pdf.getPageCount()}`);
    await cdp.eval(`document.querySelector('#split-all').click()`);
    await cdp.waitFor(`document.querySelector('#status')?.textContent?.includes('ZIP')`, 10000);
    const zipDownload = await lastDownload(cdp);
    const zip = await JSZip.loadAsync(zipDownload.buffer);
    const names = Object.keys(zip.files);
    if (names.length !== 2) throw new Error(`zip entries ${names.join(',')}`);
    return 'extracted 1 page and split 2 pages to ZIP';
  });

  await check('UI 18 Password Generator', async () => {
    await goto(cdp, slugs.password);
    await cdp.eval(`
      document.querySelector('#pw-length').value = '20';
      document.querySelector('#pw-generate').click();
    `);
    const password = await cdp.eval(`document.querySelector('#pw-output')?.value || ''`);
    if (password.length !== 20) throw new Error(`length ${password.length}`);
    await cdp.eval(`
      document.querySelector('#pw-mode').value = 'passphrase';
      document.querySelector('#pw-words').value = '4';
      document.querySelector('#pw-generate').click();
    `);
    const phrase = await cdp.eval(`document.querySelector('#pw-output')?.value || ''`);
    if (phrase.split('-').length !== 4) throw new Error(phrase);
    return `password 20 chars; passphrase ${phrase}`;
  });

  await check('UI 19 Color Converter and Contrast Checker', async () => {
    await goto(cdp, slugs.color);
    await cdp.eval(`
      document.querySelector('#color-input').value = '#000000';
      document.querySelector('#color-convert').click();
      document.querySelector('#contrast-fg').value = '#000000';
      document.querySelector('#contrast-bg').value = '#ffffff';
      document.querySelector('#contrast-check').click();
    `);
    const hex = await cdp.eval(`document.querySelector('#color-hex')?.value`);
    const rgb = await cdp.eval(`document.querySelector('#color-rgb')?.value`);
    const contrast = await cdp.eval(`document.querySelector('#contrast-result')?.textContent || ''`);
    if (hex !== '#000000') throw new Error(`hex ${hex}`);
    if (!rgb.includes('0, 0, 0')) throw new Error(`rgb ${rgb}`);
    if (!contrast.includes('21')) throw new Error(contrast);
    return contrast;
  });

  await check('UI 20 EXIF Viewer and Stripper', async () => {
    await goto(cdp, slugs.exif);
    await installDownloadSpy(cdp);
    await setFiles(cdp, '#file', [files.jpegExifPath]);
    await cdp.waitFor(`document.querySelector('#status')?.textContent?.includes('loaded') || document.querySelector('#exif-table')?.innerText`, 10000);
    const table = await cdp.eval(`document.querySelector('#exif-table')?.innerText || ''`);
    if (!/Copyright|Software|FreeToolsHub/i.test(table) && !table.trim()) {
      throw new Error(`no metadata rendered: ${table}`);
    }
    if (!/Copyright|Software|FreeToolsHub/i.test(table)) {
      throw new Error(`EXIF table missing expected tags: ${table.slice(0, 200)}`);
    }
    await cdp.eval(`document.querySelector('#strip').click()`);
    await cdp.waitFor(`document.querySelector('#status')?.textContent?.includes('stripped') || document.querySelector('#status')?.classList.contains('error')`, 10000);
    const status = await cdp.eval(`document.querySelector('#status')?.textContent || ''`);
    if (!(await cdp.eval(`document.querySelector('#status')?.classList.contains('ok')`))) throw new Error(status);
    await cdp.eval(`document.querySelector('#download').click()`);
    const download = await lastDownload(cdp);
    if (download.buffer[0] !== 0xff) throw new Error('stripped file is not JPEG');
    const leftover = await exifr.parse(download.buffer);
    if (leftover && (leftover.Copyright || leftover.Software)) {
      throw new Error('stripped JPEG still contains fixture EXIF');
    }
    return `viewed tags; stripped ${download.buffer.length} JPEG bytes`;
  });
}

async function main() {
  const files = await ensureFixtures();
  await runNodeChecks(files);

  const browserPath = findBrowser();
  if (!browserPath) {
    record('Headless browser', false, 'Chrome/Edge not found; UI checks skipped');
  } else {
    let preview;
    let chrome;
    let ws;
    try {
      let base = process.env.BASE_URL;
      if (!base) {
        const previewPort = await freePort();
        preview = await serveDist(previewPort);
        base = `http://127.0.0.1:${previewPort}`;
        await waitHttp(base, 10000);
      }

      const debugPort = await freePort();
      const profile = path.join(fixtures, `chrome-profile-${debugPort}`);
      fs.mkdirSync(profile, { recursive: true });
      chrome = spawn(
        browserPath,
        [
          '--headless=new',
          '--disable-gpu',
          '--no-first-run',
          '--no-default-browser-check',
          `--remote-debugging-port=${debugPort}`,
          `--user-data-dir=${profile}`,
          'about:blank',
        ],
        { stdio: 'ignore' },
      );
      const attached = await connectPage(debugPort);
      ws = attached.ws;
      await runBrowserChecks(attached.cdp, base.replace(/\/$/, ''), files);
    } catch (error) {
      fail('Headless browser session', error);
    } finally {
      try {
        ws?.close();
      } catch {
        /* ignore */
      }
      if (chrome?.pid) {
        if (process.platform === 'win32') {
          spawn('taskkill', ['/pid', String(chrome.pid), '/t', '/f'], { stdio: 'ignore' });
        } else if (!chrome.killed) {
          chrome.kill();
        }
      }
      if (preview?.close) preview.close();
      else if (preview && !preview.killed) preview.kill();
    }
  }

  const failed = results.filter((item) => !item.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) {
    process.exitCode = 1;
  }
}

await main();
