import { convertTemperature, formatTemp, type TempUnit } from '../../lib/temperature';

const units: TempUnit[] = ['C', 'F', 'K', 'R'];
const status = document.getElementById('status');

function setAll(values: Record<TempUnit, number>, skip?: TempUnit) {
  for (const unit of units) {
    if (unit === skip) continue;
    const input = document.querySelector<HTMLInputElement>(`#temp-${unit}`);
    if (input) input.value = formatTemp(values[unit]);
  }
}

units.forEach((unit) => {
  const input = document.querySelector<HTMLInputElement>(`#temp-${unit}`);
  input?.addEventListener('input', () => {
    const value = Number(input.value);
    if (input.value.trim() === '' || !Number.isFinite(value)) return;
    try {
      setAll(convertTemperature(value, unit), unit);
      if (status) status.textContent = '';
    } catch (error) {
      if (status) status.textContent = error instanceof Error ? error.message : 'Invalid temperature';
    }
  });
});

const start = document.querySelector<HTMLInputElement>('#temp-C');
if (start?.value) setAll(convertTemperature(Number(start.value), 'C'), 'C');

document.querySelectorAll<HTMLButtonElement>('[data-temp]').forEach((button) => {
  button.addEventListener('click', () => {
    const value = Number(button.dataset.temp);
    const c = document.querySelector<HTMLInputElement>('#temp-C');
    if (!c) return;
    c.value = String(value);
    setAll(convertTemperature(value, 'C'), 'C');
  });
});
