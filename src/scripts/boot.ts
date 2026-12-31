const root = document.querySelector<HTMLElement>('[data-tool]');
const slug = root?.dataset.tool;

const loaders: Record<string, () => Promise<unknown>> = {
  'heic-to-jpg': () => import('./tools/heic-to-jpg'),
  'temperature-converter': () => import('./tools/temperature'),
  'yaml-json': () => import('./tools/yaml-json'),
  'csv-json': () => import('./tools/csv-json'),
  'unix-timestamp': () => import('./tools/timestamp'),
  base64: () => import('./tools/base64'),
  'json-diff': () => import('./tools/json-diff'),
  'xml-formatter': () => import('./tools/xml-formatter'),
  'case-converter': () => import('./tools/case-converter'),
  'uuid-generator': () => import('./tools/uuid'),
  'word-counter': () => import('./tools/word-counter'),
  'json-formatter': () => import('./tools/json-formatter'),
  'image-compressor': () => import('./tools/image-compressor'),
  'image-resizer': () => import('./tools/image-resizer'),
  'image-format-converter': () => import('./tools/image-convert'),
  'merge-pdf': () => import('./tools/merge-pdf'),
  'split-pdf': () => import('./tools/split-pdf'),
  'password-generator': () => import('./tools/password'),
  'color-converter': () => import('./tools/color'),
  'exif-viewer': () => import('./tools/exif'),
};

if (slug && loaders[slug]) {
  loaders[slug]().catch((error) => {
    const status = document.querySelector('#status');
    if (status) status.textContent = error instanceof Error ? error.message : 'This tool failed to start.';
  });
}
