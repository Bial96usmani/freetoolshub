export function parseXml(text: string): Document {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const error = doc.querySelector('parsererror');
  if (error) throw new Error(error.textContent?.split('\n')[0] || 'Invalid XML');
  return doc;
}

function serialize(node: Node, indent: number, minify: boolean): string {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? '').replace(/\s+/g, minify ? ' ' : ' ').trim() ? (minify ? (node.textContent ?? '').trim() : (node.textContent ?? '')) : '';
  if (node.nodeType === Node.COMMENT_NODE) {
    const value = `<!--${node.textContent ?? ''}-->`;
    return minify ? value : `${'  '.repeat(indent)}${value}`;
  }
  if (node.nodeType === Node.CDATA_SECTION_NODE) {
    const value = `<![CDATA[${node.textContent ?? ''}]]>`;
    return minify ? value : `${'  '.repeat(indent)}${value}`;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const el = node as Element;
  const attrs = [...el.attributes].map((attr) => ` ${attr.name}="${attr.value.replace(/"/g, '&quot;')}"`).join('');
  const children = [...el.childNodes];
  const meaningful = children.filter((child) => !(child.nodeType === Node.TEXT_NODE && !(child.textContent ?? '').trim()));
  if (!meaningful.length) {
    const value = `<${el.tagName}${attrs}/>`;
    return minify ? value : `${'  '.repeat(indent)}${value}`;
  }
  if (meaningful.length === 1 && meaningful[0]?.nodeType === Node.TEXT_NODE) {
    const value = `<${el.tagName}${attrs}>${meaningful[0].textContent ?? ''}</${el.tagName}>`;
    return minify ? value : `${'  '.repeat(indent)}${value}`;
  }
  const inner = meaningful.map((child) => serialize(child, indent + 1, minify)).filter(Boolean).join(minify ? '' : '\n');
  if (minify) return `<${el.tagName}${attrs}>${inner}</${el.tagName}>`;
  return `${'  '.repeat(indent)}<${el.tagName}${attrs}>\n${inner}\n${'  '.repeat(indent)}</${el.tagName}>`;
}

export function formatXml(text: string, minify = false): string {
  const doc = parseXml(text);
  const declaration = text.trimStart().startsWith('<?xml') ? (minify ? '<?xml version="1.0"?>' : '<?xml version="1.0"?>\n') : '';
  const body = [...doc.childNodes]
    .filter((node) => node.nodeType !== Node.DOCUMENT_TYPE_NODE)
    .map((node) => serialize(node, 0, minify))
    .filter(Boolean)
    .join(minify ? '' : '\n');
  return `${declaration}${body}`.trim() + '\n';
}
