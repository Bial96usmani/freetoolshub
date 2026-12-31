import { formatXml } from '../xml';
import { copyText, downloadText, readFileText } from '../ui';

const input = document.querySelector<HTMLTextAreaElement>('#xml-input');
const output = document.querySelector<HTMLTextAreaElement>('#xml-output');
const status = document.getElementById('status');

function run(minify: boolean) {
  try {
    const result = formatXml(input?.value ?? '', minify);
    if (output) output.value = result;
    if (status) {
      status.className = 'status ok';
      status.textContent = minify ? 'XML is well-formed and minified.' : 'XML is well-formed and formatted.';
    }
  } catch (error) {
    if (status) {
      status.className = 'status error';
      status.textContent = error instanceof Error ? error.message : 'Invalid XML';
    }
  }
}

document.getElementById('xml-format')?.addEventListener('click', () => run(false));
document.getElementById('xml-minify')?.addEventListener('click', () => run(true));
document.getElementById('xml-copy')?.addEventListener('click', async () => {
  if (output?.value) await copyText(output.value);
});
document.getElementById('xml-download')?.addEventListener('click', () => {
  if (output?.value) downloadText(output.value, 'formatted.xml', 'application/xml');
});
document.querySelector<HTMLInputElement>('#xml-file')?.addEventListener('change', async (event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file && input) {
    input.value = await readFileText(file);
    run(false);
  }
});
