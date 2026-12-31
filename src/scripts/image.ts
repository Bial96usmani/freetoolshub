import { MAX_FILE_BYTES, MAX_IMAGE_PIXELS } from '../lib/bytes';

export type ImageFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export function assertImageFile(file: File, allowHeic = false) {
  if (file.size > MAX_FILE_BYTES) throw new Error(`${file.name} is larger than 25 MB.`);
  const name = file.name.toLowerCase();
  const heic = file.type.includes('heic') || file.type.includes('heif') || name.endsWith('.heic') || name.endsWith('.heif');
  const ok =
    ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    /\.(jpe?g|png|webp)$/.test(name) ||
    (allowHeic && heic);
  if (!ok) throw new Error(`${file.name} is not a supported image type.`);
}

export async function decodeImage(file: File): Promise<ImageBitmap> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    if (bitmap.width * bitmap.height > MAX_IMAGE_PIXELS) {
      bitmap.close();
      throw new Error('This image is larger than 40 megapixels.');
    }
    return bitmap;
  } catch (error) {
    if (error instanceof Error && error.message.includes('megapixels')) throw error;
    throw new Error(`Could not decode ${file.name}.`);
  }
}

export function drawBitmap(bitmap: ImageBitmap, width: number, height: number, fill?: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser.');
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: ImageFormat, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The browser could not encode this image.'))),
      type,
      quality,
    );
  });
}

export function extFor(type: ImageFormat): string {
  if (type === 'image/png') return 'png';
  if (type === 'image/webp') return 'webp';
  return 'jpg';
}

export function replaceExt(name: string, ext: string): string {
  return name.replace(/\.[^.]+$/, '') + '.' + ext;
}
