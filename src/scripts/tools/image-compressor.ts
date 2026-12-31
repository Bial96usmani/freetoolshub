import { formatBytes } from '../../lib/bytes';
import { assertImageFile, canvasToBlob, decodeImage, drawBitmap, extFor, replaceExt, type ImageFormat } from '../image';
import { bindDrop, downloadBlob } from '../ui';

const status = document.getElementById('status');
const preview = document.querySelector<HTMLImageElement>('#img-preview');
const zone = document.getElementById('drop');
const input = document.querySelector<HTMLInputElement>('#file');
let current: File | null = null;
let result: Blob | null = null;

function show(message: string, kind: 'ok' | 'error' | '' = '') {
  if (!status) return;
  status.className = `status${kind ? ` ${kind}` : ''}`;
  status.textContent = message;
}

async function compress() {
  if (!current) return show('Choose an image first.', 'error');
  try {
    const bitmap = await decodeImage(current);
    const maxSide = Number(document.querySelector<HTMLInputElement>('#max-side')?.value || 0);
    let width = bitmap.width;
    let height = bitmap.height;
    if (maxSide > 0 && Math.max(width, height) > maxSide) {
      const scale = maxSide / Math.max(width, height);
      width *= scale;
      height *= scale;
    }
    const type = (document.querySelector<HTMLSelectElement>('#out-type')?.value || 'image/jpeg') as ImageFormat;
    const quality = Number(document.querySelector<HTMLInputElement>('#quality')?.value || 0.72);
    const canvas = drawBitmap(bitmap, width, height, type === 'image/jpeg' ? '#ffffff' : undefined);
    bitmap.close();
    result = await canvasToBlob(canvas, type, quality);
    if (preview) preview.src = URL.createObjectURL(result);
    const delta = current.size - result.size;
    show(
      `Original ${formatBytes(current.size)} → compressed ${formatBytes(result.size)}${delta > 0 ? ` (${Math.round((delta / current.size) * 100)}% smaller)` : '. The new file is not smaller.'}`,
      'ok',
    );
  } catch (error) {
    show(error instanceof Error ? error.message : 'Compression failed.', 'error');
  }
}

if (zone && input) {
  bindDrop(zone, input, async (files) => {
    try {
      const file = files[0];
      if (!file) return;
      assertImageFile(file);
      current = file;
      result = null;
      if (preview) preview.src = URL.createObjectURL(file);
      show(`${file.name} loaded (${formatBytes(file.size)}).`);
    } catch (error) {
      show(error instanceof Error ? error.message : 'Could not load image.', 'error');
    }
  });
}

document.getElementById('compress')?.addEventListener('click', compress);
document.getElementById('download')?.addEventListener('click', () => {
  if (!result || !current) return;
  const type = (document.querySelector<HTMLSelectElement>('#out-type')?.value || 'image/jpeg') as ImageFormat;
  downloadBlob(result, replaceExt(current.name, extFor(type)));
});
