import JSZip from 'jszip';
import { formatBytes } from '../../lib/bytes';
import { assertImageFile, canvasToBlob, decodeImage, drawBitmap, extFor, replaceExt, type ImageFormat } from '../image';
import { bindDrop, downloadBlob } from '../ui';

const status = document.getElementById('status');
const list = document.getElementById('file-list');
let files: File[] = [];
let outputs: { name: string; blob: Blob }[] = [];

function show(message: string, kind: 'ok' | 'error' | '' = '') {
  if (!status) return;
  status.className = `status${kind ? ` ${kind}` : ''}`;
  status.textContent = message;
}

function render() {
  if (!list) return;
  list.innerHTML = files.map((file) => `<div class="file-item"><span>${file.name}</span><span>${formatBytes(file.size)}</span></div>`).join('');
}

const zone = document.getElementById('drop');
const input = document.querySelector<HTMLInputElement>('#file');
if (zone && input) {
  bindDrop(zone, input, (incoming) => {
    try {
      if (incoming.length > 20) throw new Error('Convert up to 20 files at a time.');
      incoming.forEach((file) => assertImageFile(file));
      files = incoming;
      outputs = [];
      render();
      show(`${files.length} file${files.length === 1 ? '' : 's'} ready.`);
    } catch (error) {
      show(error instanceof Error ? error.message : 'Could not load files.', 'error');
    }
  });
}

document.getElementById('convert')?.addEventListener('click', async () => {
  if (!files.length) return show('Choose images first.', 'error');
  const type = (document.querySelector<HTMLSelectElement>('#out-type')?.value || 'image/jpeg') as ImageFormat;
  const quality = Number(document.querySelector<HTMLInputElement>('#quality')?.value || 0.9);
  outputs = [];
  try {
    for (const file of files) {
      const bitmap = await decodeImage(file);
      const canvas = drawBitmap(bitmap, bitmap.width, bitmap.height, type === 'image/jpeg' ? '#ffffff' : undefined);
      bitmap.close();
      const blob = await canvasToBlob(canvas, type, quality);
      outputs.push({ name: replaceExt(file.name, extFor(type)), blob });
    }
    show(`Converted ${outputs.length} file${outputs.length === 1 ? '' : 's'}.`, 'ok');
  } catch (error) {
    show(error instanceof Error ? error.message : 'Conversion failed.', 'error');
  }
});

document.getElementById('download')?.addEventListener('click', async () => {
  if (!outputs.length) return show('Convert the images first.', 'error');
  if (outputs.length === 1) {
    downloadBlob(outputs[0]!.blob, outputs[0]!.name);
    return;
  }
  const zip = new JSZip();
  outputs.forEach((item) => zip.file(item.name, item.blob));
  downloadBlob(await zip.generateAsync({ type: 'blob' }), 'converted-images.zip');
});
