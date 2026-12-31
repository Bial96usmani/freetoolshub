export function $(selector: string, root: ParentNode = document): HTMLElement {
  const el = root.querySelector(selector);
  if (!(el instanceof HTMLElement)) throw new Error(`Missing element: ${selector}`);
  return el;
}

export function setStatus(el: HTMLElement, message: string, kind: 'ok' | 'error' | '' = '') {
  el.textContent = message;
  el.className = `status${kind ? ` ${kind}` : ''}`;
}

export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadText(text: string, filename: string, type = 'text/plain'): void {
  downloadBlob(new Blob([text], { type }), filename);
}

export function readFileText(file: File): Promise<string> {
  return file.text();
}

export function bindDrop(zone: HTMLElement, input: HTMLInputElement, onFiles: (files: File[]) => void) {
  const handle = (files: FileList | null) => {
    if (files?.length) onFiles([...files]);
  };
  zone.addEventListener('dragover', (event) => {
    event.preventDefault();
    zone.classList.add('drag');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
  zone.addEventListener('drop', (event) => {
    event.preventDefault();
    zone.classList.remove('drag');
    handle(event.dataTransfer?.files ?? null);
  });
  input.addEventListener('change', () => handle(input.files));
}
