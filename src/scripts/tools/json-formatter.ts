import { formatJson, minifyJson, parseJson, renderJsonTree } from '../../lib/json';
import { copyText, downloadText, readFileText } from '../ui';

const input = document.querySelector<HTMLTextAreaElement>('#json-input');
const output = document.querySelector<HTMLTextAreaElement>('#json-output');
const tree = document.getElementById('json-tree');
const status = document.getElementById('status');

function indentValue(): number | string {
  const value = document.querySelector<HTMLSelectElement>('#json-indent')?.value ?? '2';
  return value === 'tab' ? '\t' : Number(value);
}

function showError(result: ReturnType<typeof parseJson>) {
  if (result.ok) return false;
  const loc = result.line ? ` Line ${result.line}, column ${result.column}.` : '';
  if (status) {
    status.className = 'status error';
    status.textContent = `${result.error}${loc}`;
  }
  return true;
}

function format(minify = false) {
  const parsed = parseJson(input?.value ?? '');
  if (showError(parsed) || !parsed.ok) return;
  const text = minify ? minifyJson(parsed.value) : formatJson(parsed.value, indentValue());
  if (output) output.value = text;
  if (tree) tree.textContent = renderJsonTree(parsed.value);
  if (status) {
    status.className = 'status ok';
    status.textContent = minify ? 'JSON is valid and minified.' : 'JSON is valid and formatted.';
  }
}

document.getElementById('json-format')?.addEventListener('click', () => format(false));
document.getElementById('json-minify')?.addEventListener('click', () => format(true));
document.getElementById('json-copy')?.addEventListener('click', async () => {
  if (output?.value) await copyText(output.value);
});
document.getElementById('json-download')?.addEventListener('click', () => {
  if (output?.value) downloadText(output.value, 'formatted.json', 'application/json');
});
document.querySelector<HTMLInputElement>('#json-file')?.addEventListener('change', async (event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file || !input) return;
  input.value = await readFileText(file);
  format(false);
});
