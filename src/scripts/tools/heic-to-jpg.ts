import JSZip from 'jszip';
import heic2any from 'heic2any';
import { formatBytes, MAX_FILE_BYTES } from '../../lib/bytes';
import { canvasToBlob, decodeImage, drawBitmap, replaceExt } from '../image';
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

function isHeic(file: File) {
  const name = file.name.toLowerCase();
  return file.type.includes('heic') || file.type.includes('heif') || name.endsWith('.heic') || name.endsWith('.heif');
}

async function toJpeg(file: File, quality: number): Promise<Blob> {
  try {
    const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality });
    return Array.isArray(converted) ? converted[0]! : converted;
  } catch {
    const bitmap = await decodeImage(file);
    const canvas = drawBitmap(bitmap, bitmap.width, bitmap.height, '#ffffff');
    bitmap.close();
    return canvasToBlob(canvas, 'image/jpeg', quality);
  }
}

const zone = document.getElementById('drop');
const input = document.querySelector<HTMLInputElement>('#file');
if (zone && input) {
  bindDrop(zone, input, (incoming) => {
    try {
      if (incoming.length > 20) throw new Error('Convert up to 20 files at a time.');
      incoming.forEach((file) => {
        if (file.size > MAX_FILE_BYTES) throw new Error(`${file.name} is larger than 25 MB.`);
        if (!isHeic(file)) throw new Error(`${file.name} is not a HEIC or HEIF file.`);
      });
      files = incoming;
      outputs = [];
      if (list) list.innerHTML = files.map((file) => `<div class="file-item"><span>${file.name}</span><span>${formatBytes(file.size)}</span></div>`).join('');
      show(`${files.length} HEIC file${files.length === 1 ? '' : 's'} ready.`);
    } catch (error) {
      show(error instanceof Error ? error.message : 'Could not load files.', 'error');
    }
  });
}

document.getElementById('convert')?.addEventListener('click', async () => {
  if (!files.length) return show('Choose HEIC files first.', 'error');
  const quality = Number(document.querySelector<HTMLInputElement>('#quality')?.value || 0.9);
  outputs = [];
  try {
    for (const file of files) {
      show(`Converting ${file.name}…`);
      const blob = await toJpeg(file, quality);
      outputs.push({ name: replaceExt(file.name, 'jpg'), blob });
    }
    show(`Converted ${outputs.length} file${outputs.length === 1 ? '' : 's'} to JPG.`, 'ok');
  } catch (error) {
    show(error instanceof Error ? error.message : 'HEIC conversion failed.', 'error');
  }
});

document.getElementById('download')?.addEventListener('click', async () => {
  if (!outputs.length) return show('Convert the files first.', 'error');
  if (outputs.length === 1) {
    downloadBlob(outputs[0]!.blob, outputs[0]!.name);
    return;
  }
  const zip = new JSZip();
  outputs.forEach((item) => zip.file(item.name, item.blob));
  downloadBlob(await zip.generateAsync({ type: 'blob' }), 'heic-to-jpg.zip');
});
