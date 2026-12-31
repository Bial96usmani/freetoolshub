import { dateToTimestamp, formatTimestampReport, timestampToDate, type TimestampUnit } from '../../lib/timestamp';
import { copyText } from '../ui';

const status = document.getElementById('status');
const report = document.getElementById('ts-report');

function fill(date: Date) {
  const data = formatTimestampReport(date);
  if (!report) return;
  report.innerHTML = Object.entries(data)
    .map(([key, value]) => `<tr><th>${key}</th><td>${value}</td></tr>`)
    .join('');
}

function convertStamp() {
  try {
    const raw = Number(document.querySelector<HTMLInputElement>('#ts-input')?.value);
    const unit = (document.querySelector<HTMLSelectElement>('#ts-unit')?.value ?? 'auto') as TimestampUnit;
    fill(timestampToDate(raw, unit));
    if (status) {
      status.className = 'status ok';
      status.textContent = 'Timestamp converted.';
    }
  } catch (error) {
    if (status) {
      status.className = 'status error';
      status.textContent = error instanceof Error ? error.message : 'Could not convert timestamp.';
    }
  }
}

function convertDate() {
  try {
    const value = document.querySelector<HTMLInputElement>('#ts-date')?.value;
    if (!value) throw new Error('Choose a date and time.');
    const result = dateToTimestamp(new Date(value));
    const out = document.querySelector<HTMLInputElement>('#ts-seconds');
    const outMs = document.querySelector<HTMLInputElement>('#ts-ms');
    if (out) out.value = String(result.seconds);
    if (outMs) outMs.value = String(result.milliseconds);
    fill(new Date(value));
  } catch (error) {
    if (status) {
      status.className = 'status error';
      status.textContent = error instanceof Error ? error.message : 'Could not convert date.';
    }
  }
}

function tick() {
  const now = Date.now();
  const el = document.getElementById('ts-now');
  if (el) el.textContent = `${Math.floor(now / 1000)} s · ${now} ms`;
}

document.getElementById('ts-convert')?.addEventListener('click', convertStamp);
document.getElementById('ts-now-btn')?.addEventListener('click', () => {
  const input = document.querySelector<HTMLInputElement>('#ts-input');
  if (input) input.value = String(Math.floor(Date.now() / 1000));
  convertStamp();
});
document.getElementById('ts-date-btn')?.addEventListener('click', convertDate);
document.getElementById('ts-copy')?.addEventListener('click', async () => {
  const text = report?.innerText ?? '';
  if (text) await copyText(text);
});
tick();
setInterval(tick, 1000);
