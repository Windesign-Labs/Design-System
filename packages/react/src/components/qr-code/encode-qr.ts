/**
 * A small QR encoder: bytes in, a square of dark and light modules out.
 * Byte mode, error correction level M, versions 1 to 9 (180 bytes), which
 * covers links and authenticator addresses. Follows ISO/IEC 18004.
 */

/** Per version: error correction words per block, then the data words of each block. */
const BLOCKS: [ec: number, data: number[]][] = [
  [10, [16]],
  [16, [28]],
  [26, [44]],
  [18, [32, 32]],
  [24, [43, 43]],
  [16, [27, 27, 27, 27]],
  [18, [31, 31, 31, 31]],
  [22, [38, 38, 39, 39]],
  [22, [36, 36, 36, 37, 37]],
];
/** Centres of the small alignment squares, per version. */
const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46]];

const EXP: number[] = [];
const LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i += 1) {
  EXP[i] = x;
  LOG[x] = i;
  x <<= 1;
  if (x > 255) x ^= 0x11d;
}
const times = (a: number, b: number) => (a && b ? EXP[(LOG[a]! + LOG[b]!) % 255]! : 0);

/** Reed-Solomon error correction words for one block. */
function errorWords(data: number[], count: number) {
  let generator = [1];
  for (let i = 0; i < count; i += 1) {
    const next = new Array<number>(generator.length + 1).fill(0);
    generator.forEach((g, j) => {
      next[j] = next[j]! ^ g;
      next[j + 1] = next[j + 1]! ^ times(g, EXP[i]!);
    });
    generator = next;
  }
  const rest = [...data, ...new Array<number>(count).fill(0)];
  for (let i = 0; i < data.length; i += 1) {
    const lead = rest[i]!;
    if (lead) generator.forEach((g, j) => (rest[i + j] = rest[i + j]! ^ times(g, lead)));
  }
  return rest.slice(data.length);
}

/** The check bits that follow a format or version number. */
function withCheck(value: number, polynomial: number, bits: number) {
  let rest = value << bits;
  for (let i = 31 - Math.clz32(rest); i >= bits; i -= 1) if ((rest >> i) & 1) rest ^= polynomial << (i - bits);
  return (value << bits) | rest;
}

const MASKS: ((r: number, c: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

/** How hard a pattern is to scan: long runs, solid squares and a lopsided balance cost points. */
function penalty(grid: boolean[][]) {
  const size = grid.length;
  let score = 0;
  let dark = 0;
  for (let a = 0; a < size; a += 1) {
    for (const at of [(b: number) => grid[a]![b]!, (b: number) => grid[b]![a]!]) {
      let run = 1;
      for (let b = 1; b <= size; b += 1) {
        if (b < size && at(b) === at(b - 1)) run += 1;
        else {
          if (run >= 5) score += run - 2;
          run = 1;
        }
      }
    }
    for (let b = 0; b < size; b += 1) {
      if (grid[a]![b]) dark += 1;
      if (a && b && grid[a]![b] === grid[a - 1]![b] && grid[a]![b] === grid[a]![b - 1] && grid[a]![b] === grid[a - 1]![b - 1]) score += 3;
    }
  }
  return score + Math.floor(Math.abs((dark / size ** 2) * 100 - 50) / 5) * 10;
}

/** Rows of modules, true where dark. Throws when the value is longer than 180 bytes. */
export function encodeQr(value: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(value)];
  const version = BLOCKS.findIndex(([, blocks]) => bytes.length + 2 <= blocks.reduce((a, b) => a + b, 0)) + 1;
  if (!version) throw new Error("This value is too long for a QR code (180 bytes at most)");
  const [ecCount, sizes] = BLOCKS[version - 1]!;
  const capacity = sizes.reduce((a, b) => a + b, 0);

  // Mode (0100) and length, then the bytes, all shifted by half a byte.
  const stream = [0x4, bytes.length >> 4, bytes.length & 15, ...bytes.flatMap((b) => [b >> 4, b & 15]), 0];
  const words: number[] = [];
  for (let i = 0; i < stream.length; i += 2) words.push((stream[i]! << 4) | stream[i + 1]!);
  for (let pad = 0xec; words.length < capacity; pad ^= 0xec ^ 0x11) words.push(pad);

  let from = 0;
  const blocks = sizes.map((n) => words.slice(from, (from += n)));
  const checks = blocks.map((b) => errorWords(b, ecCount));
  const final: number[] = [];
  for (let i = 0; i < Math.max(...sizes); i += 1) for (const b of blocks) if (i < b.length) final.push(b[i]!);
  for (let i = 0; i < ecCount; i += 1) for (const c of checks) final.push(c[i]!);

  const size = version * 4 + 17;
  const base: (boolean | null)[][] = Array.from({ length: size }, () => new Array<boolean | null>(size).fill(null));
  const put = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && c >= 0 && r < size && c < size) base[r]![c] = dark;
  };
  for (const [r, c] of [[3, 3], [3, size - 4], [size - 4, 3]] as const)
    for (let y = -4; y <= 4; y += 1)
      for (let x = -4; x <= 4; x += 1) {
        const ring = Math.max(Math.abs(x), Math.abs(y));
        put(r + y, c + x, ring !== 2 && ring !== 4);
      }
  const centres = ALIGN[version - 1]!;
  for (const r of centres)
    for (const c of centres) {
      if (base[r]![c] !== null) continue;
      for (let y = -2; y <= 2; y += 1) for (let x = -2; x <= 2; x += 1) put(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) !== 1);
    }
  for (let i = 8; i < size - 8; i += 1) {
    base[6]![i] ??= i % 2 === 0;
    base[i]![6] ??= i % 2 === 0;
  }
  /** Level M and the mask, written twice beside the corner squares. */
  const format = (grid: (boolean | null)[][], mask: number) => {
    const bits = withCheck(mask, 0x537, 10) ^ 0x5412;
    const bit = (i: number) => ((bits >> i) & 1) === 1;
    for (let i = 0; i < 15; i += 1) {
      const down = i < 6 ? i : i < 8 ? i + 1 : size - 15 + i;
      const across = i < 8 ? size - 1 - i : i === 8 ? 7 : 14 - i;
      grid[down]![8] = bit(i);
      grid[8]![across] = bit(i);
    }
    grid[size - 8]![8] = true;
  };
  format(base, 0);
  if (version >= 7) {
    const bits = withCheck(version, 0x1f25, 12);
    for (let i = 0; i < 18; i += 1) {
      const dark = ((bits >> i) & 1) === 1;
      put(Math.floor(i / 3), size - 11 + (i % 3), dark);
      put(size - 11 + (i % 3), Math.floor(i / 3), dark);
    }
  }

  // Two columns at a time from the end, up then down, round everything drawn so far.
  const path: [number, number][] = [];
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right -= 1;
    for (let i = 0; i < size; i += 1)
      for (const c of [right, right - 1]) {
        const r = up ? size - 1 - i : i;
        if (base[r]![c] === null) path.push([r, c]);
      }
  }

  let best: boolean[][] = [];
  let lowest = Infinity;
  MASKS.forEach((mask, id) => {
    const grid = base.map((row) => [...row]);
    path.forEach(([r, c], i) => {
      const dark = (((final[i >> 3] ?? 0) >> (7 - (i & 7))) & 1) === 1;
      grid[r]![c] = dark !== mask(r, c);
    });
    format(grid, id);
    const done = grid as boolean[][];
    const score = penalty(done);
    if (score < lowest) {
      lowest = score;
      best = done;
    }
  });
  return best;
}
