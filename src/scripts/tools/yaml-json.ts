import { parseAllDocuments, stringify as stringifyYaml } from 'yaml';
import { formatJson, parseJson } from '../../lib/json';
import { copyText, downloadText, readFileText } from '../ui';

const input = document.querySelector<HTMLTextAreaElement>('#yj-input');
const output = document.querySelector<HTMLTextAreaElement>('#yj-output');
const status = document.getElementById('status');

function convert() {
  const direction = document.querySelector<HTMLSelectElement>('#yj-dir')?.value ?? 'yaml-json';
  try {
    if (direction === 'yaml-json') {
      const docs = parseAllDocuments(input?.value ?? '');
      const firstError = docs.find((doc) => doc.errors.length)?.errors[0];
      if (firstError) throw new Error(firstError.message);
      const values = docs.map((doc) => doc.toJS());
      const value = values.length === 1 ? values[0] : values;
      if (output) output.value = formatJson(value);
    } else {
      const parsed = parseJson(input?.value ?? '');
      if (!parsed.ok) throw new Error(parsed.error);
      if (output) output.value = stringifyYaml(parsed.value);
    }
    if (status) {
      status.className = 'status ok';
      status.textContent = 'Conversion succeeded.';
    }
  } catch (error) {
    if (status) {
      status.className = 'status error';
      status.textContent = error instanceof Error ? error.message : 'Conversion failed.';
    }
  }
}

document.getElementById('yj-convert')?.addEventListener('click', convert);
document.getElementById('yj-copy')?.addEventListener('click', async () => {
  if (output?.value) await copyText(output.value);
});
document.getElementById('yj-download')?.addEventListener('click', () => {
  const direction = document.querySelector<HTMLSelectElement>('#yj-dir')?.value ?? 'yaml-json';
  if (output?.value) downloadText(output.value, direction === 'yaml-json' ? 'converted.json' : 'converted.yaml');
});
document.querySelector<HTMLInputElement>('#yj-file')?.addEventListener('change', async (event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file && input) input.value = await readFileText(file);
});
