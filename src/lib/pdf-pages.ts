export function parsePageRanges(input: string, pageCount: number): number[] {
  const trimmed = input.trim();
  if (!trimmed) throw new Error('Enter a page range such as 1-3,5.');
  const pages: number[] = [];
  for (const part of trimmed.split(',')) {
    const token = part.trim();
    if (!token) continue;
    const range = token.match(/^(\d+)\s*-\s*(\d+)$/);
    if (range) {
      const start = Number(range[1]);
      const end = Number(range[2]);
      if (start < 1 || end < 1 || start > pageCount || end > pageCount) {
        throw new Error(`Range ${token} is outside 1-${pageCount}.`);
      }
      const step = start <= end ? 1 : -1;
      for (let page = start; step > 0 ? page <= end : page >= end; page += step) {
        pages.push(page);
      }
      continue;
    }
    if (!/^\d+$/.test(token)) throw new Error(`Could not read "${token}".`);
    const page = Number(token);
    if (page < 1 || page > pageCount) {
      throw new Error(`Page ${page} is outside 1-${pageCount}.`);
    }
    pages.push(page);
  }
  if (!pages.length) throw new Error('Enter at least one page.');
  return pages;
}
