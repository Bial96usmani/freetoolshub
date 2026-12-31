export type TimestampUnit = 'auto' | 's' | 'ms';

export function detectUnit(value: number): 's' | 'ms' {
  const abs = Math.abs(value);
  return abs >= 1e12 ? 'ms' : 's';
}

export function timestampToDate(value: number, unit: TimestampUnit = 'auto'): Date {
  if (!Number.isFinite(value)) throw new Error('Enter a numeric timestamp.');
  const resolved = unit === 'auto' ? detectUnit(value) : unit;
  const ms = resolved === 's' ? value * 1000 : value;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) throw new Error('That timestamp is outside the supported date range.');
  return date;
}

export function dateToTimestamp(date: Date): { seconds: number; milliseconds: number } {
  const milliseconds = date.getTime();
  if (Number.isNaN(milliseconds)) throw new Error('Enter a valid date and time.');
  return { seconds: Math.floor(milliseconds / 1000), milliseconds };
}

export function formatTimestampReport(date: Date): Record<string, string> {
  return {
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toString(),
    locale: date.toLocaleString(),
    seconds: String(Math.floor(date.getTime() / 1000)),
    milliseconds: String(date.getTime()),
  };
}
