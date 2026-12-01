// Cross-check of the site's two CAN FD encoders (src/scripts/canfd.js used on the home page, and the frame builder
// in src/components/CanFrame.astro on /projects/can-tools/) on random base-format frames, plus a round trip through
// the receiver in canfd.js (destuffing, fixed stuff bits, stuff count, CRC), and one injected bit flip per frame
// that the receiver must reject. Deterministic seed.
// Run: docker run --rm -v "$PWD":/app -w /app node:22-alpine node scripts/can-crosscheck.mjs [n] [out.json]
import fs from "node:fs";
import { encode, receive } from "../src/scripts/canfd.js";

// pull buildFrame out of the Astro component and strip the few TypeScript annotations it uses
const src = fs.readFileSync(new URL("../src/components/CanFrame.astro", import.meta.url), "utf8");
let code = src.slice(src.indexOf("const LENS"), src.indexOf("(window as any).__cfBuild"));
code = code.replace(/: \[string, number\[\]\]\[\]/g, "").replace(/: Bit\[\]/g, "").replace(/ as \[string, number\]/g, "")
  .replace(/: \[string, number\]\[\]/g, "").replace(/\((\w+): number(\[\])?, (\w+): (number|boolean)(\[\])?(, (\w+): (number|boolean)(\[\])?)?(, (\w+): (number|boolean)(\[\])?)?\)/g,
    (m) => m.replace(/: (number|boolean)(\[\])?/g, ""));
const buildFrame = new Function(code + "; return buildFrame;")();

let seed = 20261201;
const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
const N = +process.argv[2] || 1000, LENS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 20, 24, 32, 48, 64];
let agree = 0, rx = 0, flips = 0, caught = 0, crc21 = 0, stuffMax = 0;
const frames = [], bad = [];
for (let n = 0; n < N; n++) {
  const id = Math.floor(rnd() * 2048);
  const len = LENS[Math.floor(rnd() * 16)];
  const pat = n % 11 === 0 ? (n % 2 ? 0x00 : 0xff) : null;              // worst-case stuffing payloads
  const data = Array.from({ length: len }, () => (pat ?? Math.floor(rnd() * 256)));
  const a = encode(id, data), b = buildFrame(id, false, data, true);
  const A = a.bits.map((x) => x.v).join("").slice(0, -3), B = b.bits.map((x) => x.v).join("");   // canfd.js also emits 3 IFS bits
  if (A === B) agree++; else bad.push({ id, data });
  const r = receive(a.bits.map((x) => x.v));
  if (r.ok && r.payload.length === a.payload.length && r.payload.every((v, i) => v === a.payload[i])) rx++;
  // fault injection: flip one bit between SOF and the end of the CRC field; the receiver must reject the frame
  const raw = a.bits.map((x) => x.v), lastCrc = a.bits.findIndex((x) => x.f === "CRCdel") - 1;
  const at = 1 + Math.floor(rnd() * lastCrc); raw[at] ^= 1; flips++;
  const e = receive(raw);
  if (!e.ok || e.payload.length !== a.payload.length || e.payload.some((v, i) => v !== a.payload[i])) caught++;
  if (a.crcWidth === 21) crc21++;
  stuffMax = Math.max(stuffMax, a.dynStuff);
  frames.push({ id, data, bits: A, crc: a.crcValue, crcWidth: a.crcWidth });
}
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(frames));
console.log(JSON.stringify({ frames: N, encodersAgree: agree, receiverOk: rx, singleBitFlips: flips, flipsDetected: caught, crc21Frames: crc21, maxDynamicStuffBits: stuffMax, mismatches: bad.slice(0, 3) }));
