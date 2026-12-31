export type TempUnit = 'C' | 'F' | 'K' | 'R';

const ABSOLUTE_ZERO_C = -273.15;

export function toCelsius(value: number, unit: TempUnit): number {
  switch (unit) {
    case 'C':
      return value;
    case 'F':
      return ((value - 32) * 5) / 9;
    case 'K':
      return value - 273.15;
    case 'R':
      return ((value - 491.67) * 5) / 9;
  }
}

export function fromCelsius(celsius: number, unit: TempUnit): number {
  switch (unit) {
    case 'C':
      return celsius;
    case 'F':
      return (celsius * 9) / 5 + 32;
    case 'K':
      return celsius + 273.15;
    case 'R':
      return (celsius + 273.15) * 1.8;
  }
}

export function convertTemperature(
  value: number,
  from: TempUnit,
): Record<TempUnit, number> {
  const celsius = toCelsius(value, from);
  if (celsius < ABSOLUTE_ZERO_C - 1e-9) {
    throw new Error('Temperature is below absolute zero.');
  }
  return {
    C: fromCelsius(celsius, 'C'),
    F: fromCelsius(celsius, 'F'),
    K: fromCelsius(celsius, 'K'),
    R: fromCelsius(celsius, 'R'),
  };
}

export function formatTemp(value: number): string {
  if (!Number.isFinite(value)) return '';
  const abs = Math.abs(value);
  const digits = abs >= 100 ? 2 : abs >= 1 ? 4 : 6;
  return Number(value.toFixed(digits)).toString();
}
