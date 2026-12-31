import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';
import { formatBytes, MAX_FILE_BYTES } from '../../lib/bytes';
import { parsePageRanges } from '../../lib/pdf-pages';
import { bindDrop, downloadBlob } from '../ui';

const status = document.getElementById('status');
let current: File | null = null;
let pageCount = 0;

function show(message: string, kind: 'ok' | 'error' | '' = '') {
  if (!status) return;
  status.className = `status${kind ? ` ${kind}` : ''}`;
  status.textContent = message;
}

const zone = document.getElementById('drop');
const input = document.querySelector<HTMLInputElement>('#file');
if (zone && input) {
  bindDrop(zone, input, async (files) => {
    try {
      const file = files[0];
      if (!file) return;
      if (file.size > MAX_FILE_BYTES) throw new Error('File is larger than 25 MB.');
      const pdf = await PDFDocument.load(await file.arrayBuffer());
      current = file;
      pageCount = pdf.getPageCount();
      const count = document.getElementById('page-count');
      if (count) count.textContent = `${pageCount} pages`;
      show(`${file.name} loaded (${formatBytes(file.size)}, ${pageCount} pages).`, 'ok');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not read PDF.';
      show(message.includes('encrypted') ? 'This PDF is password-protected. Unlock it first.' : message, 'error');
    }
  });
}

async function extract(pages: number[], filename: string) {
  if (!current) throw new Error('Choose a PDF first.');
  const src = await PDFDocument.load(await current.arrayBuffer());
  const out = await PDFDocument.create();
  const copied = await out.copyPages(
    src,
    pages.map((page) => page - 1),
  );
  copied.forEach((page) => out.addPage(page));
  const bytes = await out.save();
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), filename);
}

document.getElementById('extract')?.addEventListener('click', async () => {
  try {
    const range = document.querySelector<HTMLInputElement>('#ranges')?.value ?? '';
    const pages = parsePageRanges(range, pageCount);
    await extract(pages, 'extracted.pdf');
    show(`Extracted ${pages.length} page${pages.length === 1 ? '' : 's'}.`, 'ok');
  } catch (error) {
    show(error instanceof Error ? error.message : 'Could not extract pages.', 'error');
  }
});

document.getElementById('split-all')?.addEventListener('click', async () => {
  try {
    if (!current) throw new Error('Choose a PDF first.');
    const src = await PDFDocument.load(await current.arrayBuffer());
    const zip = new JSZip();
    for (let i = 0; i < src.getPageCount(); i += 1) {
      const out = await PDFDocument.create();
      const [page] = await out.copyPages(src, [i]);
      out.addPage(page!);
      zip.file(`page-${i + 1}.pdf`, await out.save());
    }
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'split-pages.zip');
    show(`Split ${src.getPageCount()} pages into a ZIP.`, 'ok');
  } catch (error) {
    show(error instanceof Error ? error.message : 'Could not split the PDF.', 'error');
  }
});
