import {
  buildCharset,
  estimatePassphraseEntropy,
  estimatePasswordEntropy,
  generatePassphrase,
  generatePassword,
  strengthLabel,
} from '../../lib/password';
import { copyText } from '../ui';

const output = document.querySelector<HTMLInputElement>('#pw-output');
const strength = document.getElementById('pw-strength');

function checked(id: string) {
  return document.querySelector<HTMLInputElement>(id)?.checked ?? false;
}

function run() {
  const mode = document.querySelector<HTMLSelectElement>('#pw-mode')?.value ?? 'password';
  try {
    if (mode === 'passphrase') {
      const words = Number(document.querySelector<HTMLInputElement>('#pw-words')?.value ?? 5);
      const separator = document.querySelector<HTMLInputElement>('#pw-sep')?.value || '-';
      const value = generatePassphrase(words, separator);
      if (output) output.value = value;
      const bits = estimatePassphraseEntropy(words);
      if (strength) strength.textContent = `${strengthLabel(bits)} · about ${Math.round(bits)} bits`;
    } else {
      const options = {
        length: Number(document.querySelector<HTMLInputElement>('#pw-length')?.value ?? 16),
        lower: checked('#pw-lower'),
        upper: checked('#pw-upper'),
        digits: checked('#pw-digits'),
        symbols: checked('#pw-symbols'),
        excludeAmbiguous: checked('#pw-ambig'),
      };
      const value = generatePassword(options);
      if (output) output.value = value;
      const bits = estimatePasswordEntropy(value, buildCharset(options).length);
      if (strength) strength.textContent = `${strengthLabel(bits)} · about ${Math.round(bits)} bits`;
    }
  } catch (error) {
    if (strength) strength.textContent = error instanceof Error ? error.message : 'Could not generate a password.';
  }
}

document.getElementById('pw-generate')?.addEventListener('click', run);
document.getElementById('pw-copy')?.addEventListener('click', async () => {
  if (output?.value) await copyText(output.value);
});
run();
