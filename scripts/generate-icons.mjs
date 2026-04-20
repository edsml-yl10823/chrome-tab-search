import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const iconsDir = path.join(root, "icons");

/** PNG CRC32 (IEEE) */
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function buildRgbPng(width, height, pixel) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8);
  ihdr.writeUInt8(2, 9);
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);

  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(height * rowSize);
  let o = 0;
  for (let y = 0; y < height; y++) {
    raw[o++] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixel(x, y);
      raw[o++] = r;
      raw[o++] = g;
      raw[o++] = b;
    }
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const BLUE = [0x25, 0x63, 0xeb];
const WHITE = [255, 255, 255];

function roundedRectMask(x, y, w, h, r) {
  const x0 = 0;
  const y0 = 0;
  const x1 = w - 1;
  const y1 = h - 1;
  const rr = Math.min(r, w / 2, h / 2);
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  if (x >= x0 + rr && x <= x1 - rr) return true;
  if (y >= y0 + rr && y <= y1 - rr) return true;
  const corners = [
    [x0 + rr, y0 + rr],
    [x1 - rr, y0 + rr],
    [x0 + rr, y1 - rr],
    [x1 - rr, y1 - rr],
  ];
  for (const [cx, cy] of corners) {
    const dx = x - cx;
    const dy = y - cy;
    if (dx * dx + dy * dy <= rr * rr + 0.25) return true;
  }
  return false;
}

function drawIcon(size) {
  const w = size;
  const h = size;
  const pad = Math.max(1, Math.round(size * 0.12));
  const cornerR = Math.max(2, Math.round(size * 0.18));
  const cx = Math.round(size * 0.4);
  const cy = Math.round(size * 0.4);
  const lensR = Math.max(2, Math.round(size * 0.22));
  const stroke = Math.max(1, size >= 48 ? 2 : 1);

  const handleStart = {
    x: cx + lensR * 0.65,
    y: cy + lensR * 0.65,
  };
  const handleEnd = {
    x: Math.min(w - pad - 1, cx + lensR * 1.85),
    y: Math.min(h - pad - 1, cy + lensR * 1.85),
  };

  function distToSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const apx = px - ax;
    const apy = py - ay;
    const ab2 = abx * abx + aby * aby || 1;
    let t = (apx * abx + apy * aby) / ab2;
    t = Math.max(0, Math.min(1, t));
    const qx = ax + t * abx;
    const qy = ay + t * aby;
    return Math.hypot(px - qx, py - qy);
  }

  return (x, y) => {
    if (!roundedRectMask(x, y, w, h, cornerR)) return BLUE;
    const dx = x - cx;
    const dy = y - cy;
    const d = Math.hypot(dx, dy);
    const ring = Math.abs(d - lensR) <= stroke * 0.55 + 0.35;
    const handle = distToSegment(x, y, handleStart.x, handleStart.y, handleEnd.x, handleEnd.y) <= stroke * 0.65 + 0.25;
    if (ring || handle) return WHITE;
    return BLUE;
  };
}

fs.mkdirSync(iconsDir, { recursive: true });
for (const size of [16, 48, 128]) {
  const png = buildRgbPng(size, size, drawIcon(size));
  fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), png);
}
