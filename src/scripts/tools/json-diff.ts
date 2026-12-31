import { diffJson, parseJson } from '../../lib/json';
import { copyText } from '../ui';

const left = document.querySelector<HTMLTextAreaElement>('#diff-left');
const right = document.querySelector<HTMLTextAreaElement>('#diff-right');
const output = document.querySelector<HTMLTextAreaElement>('#diff-output');
const status = document.getElementById('status');

function show(message: string, kind: 'ok' | 'error') {
  if (!status) return;
  status.className = `status ${kind}`;
  status.textContent = message;
}

document.getElementById('diff-run')?.addEventListener('click', () => {
  const a = parseJson(left?.value ?? '');
  const b = parseJson(right?.value ?? '');
  if (!a.ok) return show(`Left JSON: ${a.error}`, 'error');
  if (!b.ok) return show(`Right JSON: ${b.error}`, 'error');
  const entries = diffJson(a.value, b.value);
  if (!entries.length) {
    if (output) output.value = 'No differences. The parsed JSON values are equal.';
    return show('The documents match.', 'ok');
  }
  const report = entries
    .map((entry) => {
      if (entry.type === 'added') return `+ ${entry.path} = ${JSON.stringify(entry.after)}`;
      if (entry.type === 'removed') return `- ${entry.path} = ${JSON.stringify(entry.before)}`;
      return `~ ${entry.path}: ${JSON.stringify(entry.before)} → ${JSON.stringify(entry.after)}`;
    })
    .join('\n');
  if (output) output.value = report;
  show(`${entries.length} difference${entries.length === 1 ? '' : 's'} found.`, 'ok');
});

document.getElementById('diff-copy')?.addEventListener('click', async () => {
  if (output?.value) await copyText(output.value);
});
