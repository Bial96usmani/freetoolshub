import Papa from 'papaparse';
import { formatJson, parseJson } from '../../lib/json';
import { copyText, downloadText, readFileText } from '../ui';

const input = document.querySelector<HTMLTextAreaElement>('#cj-input');
const output = document.querySelector<HTMLTextAreaElement>('#cj-output');
const status = document.getElementById('status');

function delimiter(): string {
  return document.querySelector<HTMLSelectElement>('#cj-delim')?.value ?? ',';
}

function convert() {
  const direction = document.querySelector<HTMLSelectElement>('#cj-dir')?.value ?? 'csv-json';
  try {
    if (direction === 'csv-json') {
      const header = document.querySelector<HTMLInputElement>('#cj-header')?.checked ?? true;
      const parsed = Papa.parse<Record<string, string> | string[]>(input?.value ?? '', {
        header,
        delimiter: delimiter(),
        skipEmptyLines: true,
      });
      if (parsed.errors.length) throw new Error(parsed.errors[0]?.message ?? 'CSV parse error');
      if (output) output.value = formatJson(parsed.data);
    } else {
      const parsed = parseJson(input?.value ?? '');
      if (!parsed.ok) throw new Error(parsed.error);
      if (!Array.isArray(parsed.value)) throw new Error('JSON to CSV needs an array of objects or arrays.');
      const csv = Papa.unparse(parsed.value as object[], { delimiter: delimiter() });
      if (output) output.value = csv;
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

document.getElementById('cj-convert')?.addEventListener('click', convert);
document.getElementById('cj-copy')?.addEventListener('click', async () => {
  if (output?.value) await copyText(output.value);
});
document.getElementById('cj-download')?.addEventListener('click', () => {
  const direction = document.querySelector<HTMLSelectElement>('#cj-dir')?.value ?? 'csv-json';
  if (output?.value) downloadText(output.value, direction === 'csv-json' ? 'converted.json' : 'converted.csv');
});
document.querySelector<HTMLInputElement>('#cj-file')?.addEventListener('change', async (event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file && input) input.value = await readFileText(file);
});
