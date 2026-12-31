import { convertCases } from '../../lib/text';
import { copyText } from '../ui';

const input = document.querySelector<HTMLTextAreaElement>('#case-input');
const fields = ['upper', 'lower', 'title', 'sentence', 'camel', 'pascal', 'snake', 'kebab', 'constant'] as const;

function update() {
  const result = convertCases(input?.value ?? '');
  for (const key of fields) {
    const el = document.querySelector<HTMLTextAreaElement>(`#case-${key}`);
    if (el) el.value = result[key];
  }
}

input?.addEventListener('input', update);
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const target = document.querySelector<HTMLTextAreaElement>(`#${button.dataset.copy}`);
    if (!target) return;
    await copyText(target.value);
    button.textContent = 'Copied';
    setTimeout(() => {
      button.textContent = 'Copy';
    }, 1200);
  });
});
update();
