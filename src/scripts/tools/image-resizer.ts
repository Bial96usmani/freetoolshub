import { formatBytes } from '../../lib/bytes';
import { assertImageFile, canvasToBlob, decodeImage, drawBitmap, extFor, replaceExt, type ImageFormat } from '../image';
import { bindDrop, downloadBlob } from '../ui';

const status = document.getElementById('status');
const preview = document.querySelector<HTMLImageElement>('#img-preview');
let current: File | null = null;
let bitmapSize = { width: 0, height: 0 };
let result: Blob | null = null;
let lock = true;

function show(message: string, kind: 'ok' | 'error' | '' = '') {
  if (!status) return;
  status.className = `status${kind ? ` ${kind}` : ''}`;
  status.textContent = message;
}

const widthInput = document.querySelector<HTMLInputElement>('#width');
const heightInput = document.querySelector<HTMLInputElement>('#height');

widthInput?.addEventListener('input', () => {
  if (!lock || !bitmapSize.width) return;
  const width = Number(widthInput.value);
  if (heightInput && width) heightInput.value = String(Math.round((width / bitmapSize.width) * bitmapSize.height));
});
heightInput?.addEventListener('input', () => {
  if (!lock || !bitmapSize.height) return;
  const height = Number(heightInput.value);
  if (widthInput && height) widthInput.value = String(Math.round((height / bitmapSize.height) * bitmapSize.width));
});
document.querySelector<HTMLInputElement>('#lock')?.addEventListener('change', (event) => {
  lock = (event.target as HTMLInputElement).checked;
});
document.querySelectorAll<HTMLButtonElement>('[data-width]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!widthInput) return;
    widthInput.value = button.dataset.width || '';
    widthInput.dispatchEvent(new Event('input'));
  });
});

const zone = document.getElementById('drop');
const input = document.querySelector<HTMLInputElement>('#file');
if (zone && input) {
  bindDrop(zone, input, async (files) => {
    try {
      const file = files[0];
      if (!file) return;
      assertImageFile(file);
      const bitmap = await decodeImage(file);
      current = file;
      bitmapSize = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      if (widthInput) widthInput.value = String(bitmapSize.width);
      if (heightInput) heightInput.value = String(bitmapSize.height);
      if (preview) preview.src = URL.createObjectURL(file);
      show(`${file.name}: ${bitmapSize.width}×${bitmapSize.height}, ${formatBytes(file.size)}`);
    } catch (error) {
      show(error instanceof Error ? error.message : 'Could not load image.', 'error');
    }
  });
}

document.getElementById('resize')?.addEventListener('click', async () => {
  if (!current) return show('Choose an image first.', 'error');
  try {
    const percent = Number(document.querySelector<HTMLInputElement>('#percent')?.value || 0);
    let width = Number(widthInput?.value || bitmapSize.width);
    let height = Number(heightInput?.value || bitmapSize.height);
    if (percent > 0) {
      width = (bitmapSize.width * percent) / 100;
      height = (bitmapSize.height * percent) / 100;
    }
    if (width < 1 || height < 1 || width > 8000 || height > 8000) {
      throw new Error('Width and height must be between 1 and 8000 pixels.');
    }
    const bitmap = await decodeImage(current);
    const type = (document.querySelector<HTMLSelectElement>('#out-type')?.value || current.type || 'image/png') as ImageFormat;
    const canvas = drawBitmap(bitmap, width, height, type === 'image/jpeg' ? '#ffffff' : undefined);
    bitmap.close();
    result = await canvasToBlob(canvas, type === 'image/jpeg' || type === 'image/webp' || type === 'image/png' ? type : 'image/png', 0.92);
    if (preview) preview.src = URL.createObjectURL(result);
    show(`Resized to ${Math.round(width)}×${Math.round(height)} (${formatBytes(result.size)}).`, 'ok');
  } catch (error) {
    show(error instanceof Error ? error.message : 'Resize failed.', 'error');
  }
});

document.getElementById('download')?.addEventListener('click', () => {
  if (!result || !current) return;
  const type = (document.querySelector<HTMLSelectElement>('#out-type')?.value || 'image/png') as ImageFormat;
  downloadBlob(result, replaceExt(current.name, extFor(type)));
});
