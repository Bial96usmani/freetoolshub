export function encodeBase64(text: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(text);
  return bytesToBase64(bytes, urlSafe);
}

export function bytesToBase64(bytes: Uint8Array, urlSafe = false): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  let encoded = btoa(binary);
  if (urlSafe) encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return encoded;
}

export function decodeBase64(input: string): string {
  const bytes = base64ToBytes(input);
  return new TextDecoder().decode(bytes);
}

export function base64ToBytes(input: string): Uint8Array {
  let value = input.trim();
  const dataUrl = value.match(/^data:.*?;base64,(.*)$/s);
  if (dataUrl) value = dataUrl[1] ?? '';
  value = value.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!value) throw new Error('Enter Base64 text to decode.');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(value)) {
    throw new Error('The input is not valid Base64.');
  }
  const pad = value.length % 4;
  if (pad) value += '='.repeat(4 - pad);
  try {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    throw new Error('The input is not valid Base64.');
  }
}
