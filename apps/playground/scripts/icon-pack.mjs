// The scramble the icon data is packed with. Its own inverse; mirrored in
// src/site/icon-data.ts (unscramble), so change both together.
export function scramble(bytes, key) {
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) out[i] = bytes[i] ^ key[i & 31] ^ ((Math.imul(i, 2654435761) >>> 24) & 0xff);
  return out;
}
