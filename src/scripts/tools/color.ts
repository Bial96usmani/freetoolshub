import {
  contrastRatio,
  formatHsl,
  formatRgb,
  parseColor,
  rgbToHex,
  rgbToHsl,
  wcagResult,
} from '../../lib/color';
import { copyText } from '../ui';

const status = document.getElementById('status');

function updateColor() {
  try {
    const rgb = parseColor(document.querySelector<HTMLInputElement>('#color-input')?.value ?? '');
    const hex = rgbToHex(rgb);
    const set = (id: string, value: string) => {
      const el = document.querySelector<HTMLInputElement>(id);
      if (el) el.value = value;
    };
    set('#color-hex', hex);
    set('#color-rgb', formatRgb(rgb));
    set('#color-hsl', formatHsl(rgbToHsl(rgb)));
    const swatch = document.getElementById('color-swatch');
    if (swatch) swatch.style.background = hex;
    const picker = document.querySelector<HTMLInputElement>('#color-picker');
    if (picker) picker.value = hex.toLowerCase();
    if (status) status.textContent = '';
    updateContrast();
  } catch (error) {
    if (status) {
      status.className = 'status error';
      status.textContent = error instanceof Error ? error.message : 'Invalid color';
    }
  }
}

function updateContrast() {
  try {
    const fg = parseColor(document.querySelector<HTMLInputElement>('#contrast-fg')?.value ?? '#1A1916');
    const bg = parseColor(document.querySelector<HTMLInputElement>('#contrast-bg')?.value ?? '#F6F4EF');
    const ratio = contrastRatio(fg, bg);
    const result = wcagResult(ratio);
    const el = document.getElementById('contrast-result');
    const preview = document.getElementById('contrast-preview');
    if (el) {
      el.textContent = `Contrast ${ratio.toFixed(2)}:1 · AA normal ${result.aaNormal ? 'pass' : 'fail'} · AA large ${result.aaLarge ? 'pass' : 'fail'} · AAA normal ${result.aaaNormal ? 'pass' : 'fail'}`;
    }
    if (preview) {
      preview.style.color = rgbToHex(fg);
      preview.style.background = rgbToHex(bg);
    }
  } catch {
    const el = document.getElementById('contrast-result');
    if (el) el.textContent = 'Enter valid text and background colors.';
  }
}

document.getElementById('color-convert')?.addEventListener('click', updateColor);
document.querySelector<HTMLInputElement>('#color-picker')?.addEventListener('input', (event) => {
  const input = document.querySelector<HTMLInputElement>('#color-input');
  if (input) input.value = (event.target as HTMLInputElement).value;
  updateColor();
});
document.getElementById('contrast-check')?.addEventListener('click', updateContrast);
document.querySelectorAll<HTMLButtonElement>('[data-copy-value]').forEach((button) => {
  button.addEventListener('click', async () => {
    const input = document.querySelector<HTMLInputElement>(`#${button.dataset.copyValue}`);
    if (input?.value) await copyText(input.value);
  });
});
updateColor();
