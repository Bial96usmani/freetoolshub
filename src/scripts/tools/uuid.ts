import { generateUuids } from '../../lib/uuid';
import { copyText, downloadText } from '../ui';

const output = document.querySelector<HTMLTextAreaElement>('#uuid-output');
const status = document.getElementById('status');

function run() {
  const version = (document.querySelector<HTMLSelectElement>('#uuid-version')?.value === '7' ? 7 : 4) as 4 | 7;
  const count = Number(document.querySelector<HTMLInputElement>('#uuid-count')?.value ?? 1);
  const upper = document.querySelector<HTMLInputElement>('#uuid-upper')?.checked ?? false;
  const values = generateUuids(count, version, upper);
  if (output) output.value = values.join('\n');
  if (status) status.textContent = `${values.length} identifier${values.length === 1 ? '' : 's'} generated.`;
}

document.getElementById('uuid-generate')?.addEventListener('click', run);
document.getElementById('uuid-copy')?.addEventListener('click', async () => {
  if (output?.value) await copyText(output.value);
});
document.getElementById('uuid-download')?.addEventListener('click', () => {
  if (output?.value) downloadText(output.value, 'uuids.txt');
});
run();
