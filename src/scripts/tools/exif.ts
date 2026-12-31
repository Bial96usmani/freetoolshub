import exifr from 'exifr';
import { formatBytes } from '../../lib/bytes';
import { canvasToBlob, decodeImage, drawBitmap, replaceExt } from '../image';
import { bindDrop, downloadBlob } from '../ui';

const status = document.getElementById('status');
const table = document.getElementById('exif-table');
const preview = document.querySelector<HTMLImageElement>('#img-preview');
let current: File | null = null;
let stripped: Blob | null = null;

function show(message: string, kind: 'ok' | 'error' | '' = '') {
  if (!status) return;
  status.className = `status${kind ? ` ${kind}` : ''}`;
  status.textContent = message;
}

function render(data: Record<string, unknown> | undefined) {
  if (!table) return;
  if (!data || !Object.keys(data).length) {
    table.innerHTML = '<p class="help">No EXIF metadata was found in this file.</p>';
    return;
  }
  const rows = Object.entries(data)
    .filter(([, value]) => value !== undefined && value !== null && typeof value !== 'object')
    .map(([key, value]) => {
      const gps = /gps|lat|lon|location/i.test(key);
      return `<tr${gps ? ' style="color:var(--warn)"' : ''}><th>${key}</th><td>${String(value)}</td></tr>`;
    })
    .join('');
  table.innerHTML = `<div class="table-wrap"><table><tbody>${rows}</tbody></table></div>`;
}

const zone = document.getElementById('drop');
const input = document.querySelector<HTMLInputElement>('#file');
if (zone && input) {
  bindDrop(zone, input, async (files) => {
    try {
      const file = files[0];
      if (!file) return;
      if (file.size > 25 * 1024 * 1024) throw new Error('File is larger than 25 MB.');
      current = file;
      stripped = null;
      if (preview) preview.src = URL.createObjectURL(file);
      const data = (await exifr.parse(file, { gps: true, reviveValues: true })) as Record<string, unknown> | undefined;
      render(data);
      const gps = data && (data.latitude || data.GPSLatitude);
      show(`${file.name} loaded (${formatBytes(file.size)}).${gps ? ' GPS location is present.' : ''}`, gps ? 'error' : 'ok');
    } catch (error) {
      show(error instanceof Error ? error.message : 'Could not read metadata.', 'error');
    }
  });
}

document.getElementById('strip')?.addEventListener('click', async () => {
  if (!current) return show('Choose an image first.', 'error');
  try {
    let source: Blob = current;
    if (current.name.toLowerCase().endsWith('.heic') || current.type.includes('heic')) {
      const heic2any = (await import('heic2any')).default;
      const converted = await heic2any({ blob: current, toType: 'image/jpeg', quality: 0.92 });
      source = Array.isArray(converted) ? converted[0]! : converted;
    }
    const bitmap = await decodeImage(new File([source], current.name, { type: source.type || 'image/jpeg' }));
    const canvas = drawBitmap(bitmap, bitmap.width, bitmap.height, '#ffffff');
    bitmap.close();
    stripped = await canvasToBlob(canvas, 'image/jpeg', 0.92);
    if (preview) preview.src = URL.createObjectURL(stripped);
    show('Metadata stripped. Download the cleaned JPEG.', 'ok');
  } catch (error) {
    show(error instanceof Error ? error.message : 'Could not strip metadata.', 'error');
  }
});

document.getElementById('download')?.addEventListener('click', () => {
  if (!stripped || !current) return show('Strip metadata first.', 'error');
  downloadBlob(stripped, replaceExt(current.name, 'jpg').replace(/(\.jpg)$/i, '-stripped.jpg'));
});
