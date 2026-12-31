export interface JsonParseSuccess {
  ok: true;
  value: unknown;
}

export interface JsonParseFailure {
  ok: false;
  error: string;
  line?: number;
  column?: number;
}

export type JsonParseResult = JsonParseSuccess | JsonParseFailure;

function locate(text: string, position: number): { line: number; column: number } {
  const slice = text.slice(0, Math.max(0, position));
  const lines = slice.split('\n');
  return { line: lines.length, column: (lines.at(-1)?.length ?? 0) + 1 };
}

export function parseJson(text: string): JsonParseResult {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid JSON';
    const positionMatch = message.match(/position\s+(\d+)/i);
    const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    if (lineColMatch) {
      return {
        ok: false,
        error: message,
        line: Number(lineColMatch[1]),
        column: Number(lineColMatch[2]),
      };
    }
    if (positionMatch) {
      const loc = locate(text, Number(positionMatch[1]));
      return { ok: false, error: message, ...loc };
    }
    return { ok: false, error: message };
  }
}

export function formatJson(value: unknown, indent: number | string = 2): string {
  return JSON.stringify(value, null, indent);
}

export function minifyJson(value: unknown): string {
  return JSON.stringify(value);
}

export interface JsonDiffEntry {
  path: string;
  type: 'added' | 'removed' | 'changed';
  before?: unknown;
  after?: unknown;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function joinPath(base: string, key: string | number): string {
  if (typeof key === 'number') return `${base}[${key}]`;
  if (!base) return key;
  return /^[A-Za-z_$][\w$]*$/.test(key) ? `${base}.${key}` : `${base}[${JSON.stringify(key)}]`;
}

export function diffJson(left: unknown, right: unknown, path = ''): JsonDiffEntry[] {
  if (Object.is(left, right)) return [];
  if (Array.isArray(left) && Array.isArray(right)) {
    const entries: JsonDiffEntry[] = [];
    const max = Math.max(left.length, right.length);
    for (let i = 0; i < max; i += 1) {
      const next = joinPath(path, i);
      if (i >= left.length) entries.push({ path: next, type: 'added', after: right[i] });
      else if (i >= right.length) entries.push({ path: next, type: 'removed', before: left[i] });
      else entries.push(...diffJson(left[i], right[i], next));
    }
    return entries;
  }
  if (isObject(left) && isObject(right)) {
    const entries: JsonDiffEntry[] = [];
    const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
    for (const key of [...keys].sort()) {
      const next = joinPath(path, key);
      if (!(key in left)) entries.push({ path: next, type: 'added', after: right[key] });
      else if (!(key in right)) entries.push({ path: next, type: 'removed', before: left[key] });
      else entries.push(...diffJson(left[key], right[key], next));
    }
    return entries;
  }
  return [{ path: path || '$', type: 'changed', before: left, after: right }];
}

export function renderJsonTree(value: unknown, depth = 0): string {
  const pad = '  '.repeat(depth);
  if (Array.isArray(value)) {
    if (!value.length) return `${pad}[]`;
    return `${pad}[\n${value
      .map((item) => renderJsonTree(item, depth + 1))
      .join(',\n')}\n${pad}]`;
  }
  if (isObject(value)) {
    const keys = Object.keys(value);
    if (!keys.length) return `${pad}{}`;
    return `${pad}{\n${keys
      .map((key) => `${'  '.repeat(depth + 1)}${JSON.stringify(key)}: ${renderJsonTree(value[key], 0).trimStart()}`)
      .join(',\n')}\n${pad}}`;
  }
  return `${pad}${JSON.stringify(value)}`;
}
