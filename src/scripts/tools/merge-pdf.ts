import { PDFDocument } from 'pdf-lib';
import { formatBytes, MAX_FILE_BYTES } from '../../lib/bytes';
import { bindDrop, downloadBlob } from '../ui';

const status = document.getElementById('status');
const list = document.getElementById('file-list');
let files: File[] = [];

function show(message: string, kind: 'ok' | 'error' | '' = '') {
  if (!status) return;
  status.className = `status${kind ? ` ${kind}` : ''}`;
  status.textContent = message;
}

function render() {
  if (!list) return;
  list.innerHTML = files
    .map(
      (file, index) => `<div class="file-item">
        <span>${index + 1}. ${file.name} · ${formatBytes(file.size)}</span>
        <span>
          <button class="btn secondary" type="button" data-up="${index}">Up</button>
          <button class="btn secondary" type="button" data-down="${index}">Down</button>
        </span>
      </div>`,
    )
    .join('');
  list.querySelectorAll<HTMLButtonElement>('[data-up]').forEach((button) => {
    button.addEventListener('click', () => {
      const i = Number(button.dataset.up);
      if (i <= 0) return;
      [files[i - 1], files[i]] = [files[i]!, files[i - 1]!];
      render();
    });
  });
  list.querySelectorAll<HTMLButtonElement>('[data-down]').forEach((button) => {
    button.addEventListener('click', () => {
      const i = Number(button.dataset.down);
      if (i >= files.length - 1) return;
      [files[i + 1], files[i]] = [files[i]!, files[i + 1]!];
      render();
    });
  });
}

const zone = document.getElementById('drop');
const input = document.querySelector<HTMLInputElement>('#file');
if (zone && input) {
  bindDrop(zone, input, (incoming) => {
    try {
      if (incoming.length > 20) throw new Error('Merge up to 20 PDFs at a time.');
      incoming.forEach((file) => {
        if (file.size > MAX_FILE_BYTES) throw new Error(`${file.name} is larger than 25 MB.`);
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
          throw new Error(`${file.name} is not a PDF.`);
        }
      });
      files = incoming;
      render();
      show(`${files.length} PDF file${files.length === 1 ? '' : 's'} ready.`);
    } catch (error) {
      show(error instanceof Error ? error.message : 'Could not load PDFs.', 'error');
    }
  });
}

document.getElementById('merge')?.addEventListener('click', async () => {
  if (files.length < 2) return show('Choose at least two PDF files.', 'error');
  try {
    const merged = await PDFDocument.create();
    for (const file of files) {
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false });
      const pages = await merged.copyPages(src, src.getPageIndices());
      pages.forEach((page) => merged.addPage(page));
    }
    const bytes = await merged.save();
    downloadBlob(new Blob([bytes], { type: 'application/pdf' }), 'merged.pdf');
    show(`Merged ${files.length} files into ${merged.getPageCount()} pages.`, 'ok');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Merge failed.';
    show(message.includes('encrypted') || message.includes('password') ? 'A PDF is password-protected. Unlock it first.' : message, 'error');
  }
});
