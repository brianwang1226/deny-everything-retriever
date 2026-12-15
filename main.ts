// Deny Everything: The Golden Retriever Sofa Cushion Contest — make.fun entry.
// Draws one editorial cartoon (1024x1024 PNG) with no dependencies:
// a golden retriever sitting proudly in the middle of an exploded sofa
// cushion, white fluff everywhere, wearing total innocence.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;
type RGB = [number, number, number];
const px = new Uint8Array(W * H * 3);

function set(x: number, y: number, c: RGB): void {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function fillAll(c: RGB): void {
  for (let i = 0; i < W * H; i++) { px[i * 3] = c[0]; px[i * 3 + 1] = c[1]; px[i * 3 + 2] = c[2]; }
}
function rect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) set(x, y, c);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, rot = 0): void {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const R = Math.max(rx, ry) + 2;
  for (let y = Math.floor(cy - R); y <= cy + R; y++)
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * cos + dy * sin) / rx, v = (-dx * sin + dy * cos) / ry;
      if (u * u + v * v <= 1) set(x, y, c);
    }
}
function circle(cx: number, cy: number, r: number, c: RGB): void { ellipse(cx, cy, r, r, c); }
function poly(pts: [number, number][], c: RGB): void {
  const ys = pts.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.floor(xs[i]); x <= xs[i + 1]; x++) set(x, y, c);
  }
}
function line(x1: number, y1: number, x2: number, y2: number, w: number, c: RGB): void {
  const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1)));
  for (let i = 0; i <= n; i++) circle(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, w / 2, c);
}
function ellipseOutline(cx: number, cy: number, rx: number, ry: number, w: number, c: RGB, rot = 0, a0 = 0, a1 = Math.PI * 2): void {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const n = 220;
  let prev: [number, number] | null = null;
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const u = rx * Math.cos(a), v = ry * Math.sin(a);
    const p: [number, number] = [cx + u * cos - v * sin, cy + u * sin + v * cos];
    if (prev) line(prev[0], prev[1], p[0], p[1], w, c);
    prev = p;
  }
}
function roundRect(x0: number, y0: number, x1: number, y1: number, r: number, c: RGB): void {
  rect(x0 + r, y0, x1 - r, y1, c); rect(x0, y0 + r, x1, y1 - r, c);
  circle(x0 + r, y0 + r, r, c); circle(x1 - r, y0 + r, r, c);
  circle(x0 + r, y1 - r, r, c); circle(x1 - r, y1 - r, r, c);
}
// Deterministic scatter so every run draws the identical picture.
let seed = 20261215;
function rnd(): number { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }

const INK: RGB = [58, 40, 32];
const WALL: RGB = [250, 238, 214];
const FLOOR: RGB = [222, 184, 138];
const SOFA: RGB = [38, 122, 128];
const SOFA_D: RGB = [27, 94, 102];
const SOFA_L: RGB = [64, 150, 154];
const FLUFF: RGB = [255, 253, 248];
const FLUFF_S: RGB = [226, 220, 205];
const GOLD: RGB = [232, 168, 74];
const GOLD_D: RGB = [196, 126, 44];
const CREAM: RGB = [252, 231, 190];
const PINK: RGB = [238, 150, 150];

function fluffCloud(cx: number, cy: number, s: number): void {
  const blobs: [number, number, number][] = [
    [0, 0, 1], [-0.8, 0.25, 0.7], [0.8, 0.25, 0.72], [-0.45, -0.4, 0.62],
    [0.45, -0.42, 0.66], [0, 0.45, 0.7], [-1.15, 0.55, 0.45], [1.15, 0.55, 0.45],
  ];
  for (const [dx, dy, r] of blobs) circle(cx + dx * s, cy + dy * s, r * s, FLUFF_S);
  for (const [dx, dy, r] of blobs) circle(cx + dx * s, cy + dy * s - s * 0.12, r * s * 0.92, FLUFF);
}

// Room
fillAll(WALL);
rect(0, 800, W, H, FLOOR);
for (let i = 0; i < 7; i++) line(0, 830 + i * 30, W, 822 + i * 30, 3, [205, 166, 118]);
ellipse(512, 905, 430, 78, [196, 92, 84]);           // rug
ellipse(512, 905, 380, 62, [214, 116, 102]);
ellipseOutline(512, 905, 430, 78, 6, INK);
// Crooked picture frame on the wall: even the room felt the blast.
poly([[96, 96], [300, 74], [316, 238], [112, 262]], INK);
poly([[112, 112], [288, 92], [300, 224], [126, 244]], [196, 226, 232]);
circle(238, 138, 26, [250, 205, 92]);
poly([[126, 244], [196, 160], [252, 244]], [110, 160, 120]);
poly([[196, 244], [262, 176], [300, 224], [300, 244]], [84, 138, 104]);

// Sofa body
roundRect(120, 330, 904, 700, 70, SOFA_D);           // back
roundRect(150, 356, 452, 620, 46, SOFA);             // left back cushion
roundRect(572, 356, 874, 620, 46, SOFA);             // right back cushion
roundRect(452, 356, 572, 620, 40, SOFA_L);           // middle back cushion
ellipseOutline(301, 488, 138, 118, 5, SOFA_D);
ellipseOutline(723, 488, 138, 118, 5, SOFA_D);
roundRect(96, 520, 250, 800, 60, SOFA);              // left arm
roundRect(774, 520, 928, 800, 60, SOFA);             // right arm
ellipseOutline(173, 660, 72, 132, 6, INK);
ellipseOutline(851, 660, 72, 132, 6, INK);
roundRect(220, 620, 804, 806, 40, SOFA_D);           // seat base
roundRect(238, 606, 478, 724, 36, SOFA_L);           // left seat cushion (intact)
roundRect(546, 606, 786, 724, 36, SOFA_L);           // right seat cushion (intact)
rect(180, 800, 224, 852, INK); rect(800, 800, 844, 852, INK); // legs

// The exploded middle cushion: a wide torn crater, visible on both sides
// of the dog, with jagged fabric teeth and snapped seam threads.
poly([[318, 736], [352, 628], [420, 676], [512, 612], [604, 676], [672, 628], [706, 736], [600, 766], [512, 742], [424, 766]], [24, 62, 70]);
poly([[318, 736], [352, 628], [392, 700], [362, 744]], SOFA_L);
poly([[706, 736], [672, 628], [634, 700], [664, 744]], SOFA_L);
poly([[352, 628], [420, 676], [388, 706], [344, 668]], SOFA);
poly([[672, 628], [604, 676], [638, 706], [682, 668]], SOFA);
line(352, 628, 420, 676, 7, INK); line(420, 676, 512, 612, 7, INK);
line(512, 612, 604, 676, 7, INK); line(604, 676, 672, 628, 7, INK);
for (const [x, y, dx, dy] of [[352, 628, -34, -30], [672, 628, 34, -30], [420, 676, -16, -42], [604, 676, 16, -42]] as const)
  line(x, y, x + dx, y + dy, 4, [240, 230, 200]); // snapped threads

// Fluff drifts: on the seat, arms, floor and still floating in the air.
const drifts: [number, number, number][] = [
  [330, 700, 44], [700, 700, 46], [170, 540, 34], [856, 536, 36],
  [250, 850, 52], [770, 856, 56], [512, 880, 48], [120, 910, 40], [905, 915, 42],
  [300, 300, 26], [724, 282, 28], [180, 420, 22], [850, 410, 24],
  [410, 210, 20], [628, 196, 22], [512, 150, 18],
];
for (const [x, y, s] of drifts) fluffCloud(x, y, s);
for (let i = 0; i < 90; i++) {                        // stray tufts everywhere
  const x = 60 + rnd() * 904, y = 120 + rnd() * 820;
  circle(x, y, 4 + rnd() * 9, FLUFF);
}

// The dog, planted proudly in the crater.
ellipse(512, 700, 168, 130, GOLD);                   // haunches
ellipse(408, 724, 74, 96, GOLD_D, 0.5);              // left hind leg
ellipse(616, 724, 74, 96, GOLD_D, -0.5);             // right hind leg
ellipse(372, 800, 62, 30, CREAM);                    // hind paws
ellipse(652, 800, 62, 30, CREAM);
line(640, 716, 764, 788, 34, GOLD);                  // tail sweeping the fluff
line(764, 788, 824, 756, 28, GOLD_D);
fluffCloud(832, 748, 26);                            // fluff caught on the tail tip
fluffCloud(352, 742, 40); fluffCloud(672, 742, 40);  // he sits IN a mound of it
fluffCloud(512, 776, 44);
ellipse(512, 560, 138, 168, GOLD);                   // chest / body upright
ellipse(512, 592, 92, 132, CREAM);                   // cream chest
ellipseOutline(512, 560, 138, 168, 7, INK, 0, Math.PI * 0.15, Math.PI * 0.85);
line(448, 640, 440, 786, 52, GOLD);                  // left front leg, straight and formal
ellipse(440, 798, 44, 26, CREAM);
line(576, 620, 668, 540, 50, GOLD);                  // right paw raised in a shrug
circle(682, 528, 40, CREAM);
for (let i = -1; i <= 1; i++) line(682 + i * 22, 512, 682 + i * 26, 478, 13, CREAM); // toes up
ellipse(682, 540, 16, 12, PINK);                     // paw pad facing the viewer

// Head: calm, chin up, eyes sliding sideways — denying everything.
ellipse(408, 352, 52, 104, GOLD_D, 0.28);            // ears
ellipse(616, 352, 52, 104, GOLD_D, -0.28);
ellipse(512, 356, 128, 118, GOLD);                   // skull
ellipseOutline(512, 356, 128, 118, 7, INK);
ellipse(512, 262, 84, 40, GOLD);                     // proud brow dome
fluffCloud(512, 232, 26);                            // one tuft landed on his head
ellipse(512, 424, 74, 54, CREAM);                    // muzzle
ellipse(512, 398, 30, 21, INK);                      // nose
circle(502, 391, 8, [120, 110, 105]);
line(512, 418, 512, 440, 6, INK);
ellipseOutline(486, 438, 26, 16, 6, INK, 0, Math.PI * 0.1, Math.PI * 0.9);  // small flat mouth
ellipseOutline(538, 438, 26, 16, 6, INK, 0, Math.PI * 0.1, Math.PI * 0.9);
circle(448, 348, 17, FLUFF); circle(576, 348, 17, FLUFF);   // wide innocent eyes
circle(458, 348, 9, INK); circle(586, 348, 9, INK);         // pupils looking away right
circle(461, 344, 3, FLUFF); circle(589, 344, 3, FLUFF);
line(420, 312, 474, 300, 10, GOLD_D);                 // raised eyebrows
line(550, 300, 604, 312, 10, GOLD_D);
circle(404, 410, 20, PINK); circle(620, 410, 20, PINK);     // blush of innocence
// A single feather of fluff drifting past his nose, unnoticed.
fluffCloud(640, 430, 16);
fluffCloud(384, 452, 14);

// PNG encode (no dependencies).
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit truecolor
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
if (png.length > 1048576) throw new Error(`entry.png too big: ${png.length} bytes`);
const outDir = process.env["MAKEFUN_OUTPUT_DIR"] ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote entry.png ${W}x${H} ${png.length} bytes`);
