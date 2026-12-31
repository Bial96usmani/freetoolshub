import { base64ToBytes, bytesToBase64, decodeBase64, encodeBase64 } from '../../lib/base64';
import { copyText, downloadBlob, downloadText } from '../ui';

const input = document.querySelector<HTMLTextAreaElement>('#b64-input');
const output = document.querySelector<HTMLTextAreaElement>('#b64-output');
const status = document.getElementById('status');

function urlSafe() {
  return document.querySelector<HTMLInputElement>('#b64-url')?.checked ?? false;
}

function run() {
  const mode = document.querySelector<HTMLSelectElement>('#b64-mode')?.value ?? 'encode';
  try {
    if (!output) return;
    output.value = mode === 'encode' ? encodeBase64(input?.value ?? '', urlSafe()) : decodeBase64(input?.value ?? '');
    if (status) {
      status.className = 'status ok';
      status.textContent = mode === 'encode' ? 'Encoded to Base64.' : 'Decoded from Base64.';
    }
  } catch (error) {
    if (status) {
      status.className = 'status error';
      status.textContent = error instanceof Error ? error.message : 'Conversion failed.';
    }
  }
}

document.getElementById('b64-run')?.addEventListener('click', run);
document.getElementById('b64-copy')?.addEventListener('click', async () => {
  if (output?.value) await copyText(output.value);
});
document.getElementById('b64-download')?.addEventListener('click', () => {
  if (output?.value) downloadText(output.value, 'base64.txt');
});
document.querySelector<HTMLInputElement>('#b64-file')?.addEventListener('change', async (event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    if (status) {
      status.className = 'status error';
      status.textContent = 'File encoding is limited to 5 MB.';
    }
    return;
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (output) output.value = bytesToBase64(bytes, urlSafe());
  if (status) {
    status.className = 'status ok';
    status.textContent = `Encoded ${file.name}.`;
  }
});
document.getElementById('b64-decode-file')?.addEventListener('click', () => {
  try {
    const bytes = base64ToBytes(input?.value ?? '');
    downloadBlob(new Blob([bytes]), 'decoded.bin');
  } catch (error) {
    if (status) {
      status.className = 'status error';
      status.textContent = error instanceof Error ? error.message : 'Could not decode a file.';
    }
  }
});
