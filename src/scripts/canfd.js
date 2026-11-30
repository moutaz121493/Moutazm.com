// ISO CAN FD (ISO 11898-1:2015) base-format frame encoder + a receiver that really checks it.
// Encoder: SOF..data with dynamic bit stuffing, stuff count (mod 8, Gray code, even parity), fixed stuff bits
// (before the stuff count, then after every 4 bits), CRC-17 (<= 16 data bytes) or CRC-21 over the stuffed
// stream + stuff count, register initialised with the top bit set. Bit times follow the bit-rate switch: it
// happens at the sample point of BRS and switches back at the sample point of the CRC delimiter.
// Receiver: destuffs with stuff-error detection, checks fixed stuff bits (form error), the stuff count and the CRC.

export const DLC_LEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 20, 24, 32, 48, 64];
const GRAY = [0b000, 0b001, 0b011, 0b010, 0b110, 0b111, 0b101, 0b100];
const POLY = { 17: 0x1685b, 21: 0x102899 };

export const dlcFor = (n) => DLC_LEN.findIndex((l) => l >= n);
const bitsOf = (v, n) => Array.from({ length: n }, (_, i) => (v >> (n - 1 - i)) & 1);

export function crc(bits, width) {
  const top = 1 << (width - 1), mask = (1 << width) - 1;
  let r = top;                                   // ISO CAN FD: initial value = 1 followed by zeros
  for (const b of bits) {
    const fb = ((r & top) ? 1 : 0) ^ b;
    r = (r << 1) & mask;
    if (fb) r ^= POLY[width];
  }
  return r;
}

/**
 * @returns {{ bits: {v:0|1, f:string, kind:'bit'|'dstuff'|'fstuff', phase:'n'|'d'|'brs'|'crcdel', idx:number}[],
 *            payload:number[], dlc:number, crcWidth:number, crcValue:number, stuffCount:number, dynStuff:number }}
 */
export function encode(id, payload) {
  const dlc = dlcFor(payload.length);
  const data = payload.concat(Array(DLC_LEN[dlc] - payload.length).fill(0));   // pad to the DLC length
  const crcWidth = data.length <= 16 ? 17 : 21;
  const out = [];
  const push = (v, f, kind = "bit") => out.push({ v, f, kind });

  // ---- SOF .. data, dynamic stuffing (5 equal bits -> complement) ----
  const fields = [["SOF", [0]], ["ID", bitsOf(id, 11)], ["RRS", [0]], ["IDE", [0]], ["FDF", [1]], ["res", [0]],
    ["BRS", [1]], ["ESI", [0]], ["DLC", bitsOf(dlc, 4)], ...data.map((b, i) => [`D${i}`, bitsOf(b, 8)])];
  let run = 0, last = -1, dyn = 0;
  fields.forEach(([f, bits], fi) => bits.forEach((v, bi) => {
    push(v, f);
    run = v === last ? run + 1 : 1; last = v;
    const atEnd = fi === fields.length - 1 && bi === bits.length - 1;
    if (run === 5 && !atEnd) { push(1 - v, f, "dstuff"); dyn++; last = 1 - v; run = 1; }
    // at the very end a due stuff bit is replaced by the fixed stuff bit that opens the CRC field
  }));

  // ---- stuff count + CRC, with fixed stuff bits ----
  const sc = dyn % 8, g = GRAY[sc];
  const gbits = bitsOf(g, 3), parity = gbits.reduce((a, b) => a ^ b, 0);   // even parity over the Gray code
  const sbc = [...gbits, parity];
  const crcValue = crc(out.map((b) => b.v).concat(sbc), crcWidth);
  const tail = [...sbc.map((v) => ["SBC", v]), ...bitsOf(crcValue, crcWidth).map((v) => ["CRC", v])];
  tail.forEach(([f, v], i) => {
    if (i % 4 === 0) push(1 - out[out.length - 1].v, i === 0 ? "SBC" : f, "fstuff");
    push(v, f);
  });
  // (21 or 25 bits: the last fixed stuff bit sits before the final CRC bit, as in S0000 1 CCCC S CCCC S CCCC S CCCC S C)

  // ---- delimiters, ACK, EOF ----
  push(1, "CRCdel"); push(0, "ACK"); push(1, "ACKdel");
  for (let i = 0; i < 7; i++) push(1, "EOF");
  for (let i = 0; i < 3; i++) push(1, "IFS");

  // phases for timing
  let ph = "n";
  out.forEach((b, i) => {
    b.idx = i;
    if (b.f === "BRS") { b.phase = "brs"; ph = "d"; return; }
    if (b.f === "CRCdel") { b.phase = "crcdel"; ph = "n"; return; }
    b.phase = ph;
  });
  return { bits: out, payload: data, dlc, crcWidth, crcValue, stuffCount: sc, dynStuff: dyn, sbc };
}

/** Bit timeline in µs. nominal/data in bit/s, sample points 0..1. */
export function timeline(frame, { nominal = 500e3, data = 2e6, spN = 0.8, spD = 0.75 } = {}) {
  const tn = 1e6 / nominal, td = 1e6 / data;
  let t = 0;
  return frame.bits.map((b) => {
    const len = b.phase === "n" ? tn : b.phase === "d" ? td : b.phase === "brs" ? spN * tn + (1 - spD) * td : spD * td + (1 - spN) * tn;
    const sp = b.phase === "n" ? spN * tn : b.phase === "d" ? spD * td : b.phase === "brs" ? spN * tn : spD * td;
    const seg = { t0: t, t1: t + len, sp: t + sp };
    t += len; return seg;
  });
}

/**
 * Receiver: decode raw bus values (array of 0/1, same length as the encoded frame). Returns the payload or the first error.
 * @returns {{ ok:boolean, error?:{type:string, at:number, detail:string}, payload?:number[], crcRx?:number, crcCalc?:number }}
 */
export function receive(raw, crcWidthHint) {
  let i = 0, run = 0, last = -1, dyn = 0;
  const stream = [];                                       // stuffed stream for the CRC (dynamic stuff bits included)
  const take = () => {                                     // one frame bit, skipping and checking dynamic stuff bits
    if (run === 5) {
      const s = raw[i];
      if (s === last) return { err: { type: "stuff error", at: i, detail: "6 equal bits in a row" } };
      stream.push(s); dyn++; last = s; run = 1; i++;
    }
    const v = raw[i]; stream.push(v);
    run = v === last ? run + 1 : 1; last = v; i++;
    return { v };
  };
  const read = (n) => { let x = 0; for (let k = 0; k < n; k++) { const r = take(); if (r.err) return r; x = (x << 1) | r.v; } return { v: x }; };

  const hdr = {};
  for (const [f, n] of [["SOF", 1], ["ID", 11], ["RRS", 1], ["IDE", 1], ["FDF", 1], ["res", 1], ["BRS", 1], ["ESI", 1], ["DLC", 4]]) {
    const r = read(n); if (r.err) return { ok: false, error: r.err }; hdr[f] = r.v;
  }
  if (hdr.SOF !== 0) return { ok: false, error: { type: "form error", at: 0, detail: "SOF not dominant" } };
  const len = DLC_LEN[hdr.DLC], payload = [];
  for (let k = 0; k < len; k++) { const r = read(8); if (r.err) return { ok: false, error: r.err }; payload.push(r.v); }
  const crcWidth = crcWidthHint || (len <= 16 ? 17 : 21);
  // fixed-stuffed field: FSB, 4 bits, FSB, 4 bits ...
  const field = [], total = 4 + crcWidth;
  let prev = raw[i - 1];
  while (field.length < total) {
    if (field.length % 4 === 0) {
      const s = raw[i];
      if (s === prev) return { ok: false, error: { type: "form error", at: i, detail: "fixed stuff bit has the wrong value" } };
      prev = s; i++;
    }
    const v = raw[i]; field.push(v); prev = v; i++;
  }
  const sbc = field.slice(0, 4), crcBits = field.slice(4);
  const gray = (sbc[0] << 2) | (sbc[1] << 1) | sbc[2], par = sbc[0] ^ sbc[1] ^ sbc[2];
  const crcRx = crcBits.reduce((a, b) => (a << 1) | b, 0);
  const crcCalc = crc(stream.concat(sbc), crcWidth);
  if (par !== sbc[3]) return { ok: false, error: { type: "CRC error", at: i, detail: "stuff count parity wrong" }, crcRx, crcCalc };
  if (GRAY[dyn % 8] !== gray) return { ok: false, error: { type: "CRC error", at: i, detail: `stuff count ${GRAY.indexOf(gray)} ≠ counted ${dyn % 8}` }, crcRx, crcCalc };
  if (crcRx !== crcCalc) return { ok: false, error: { type: "CRC error", at: i, detail: `received 0x${crcRx.toString(16)} ≠ computed 0x${crcCalc.toString(16)}` }, crcRx, crcCalc };
  return { ok: true, payload, id: hdr.ID, dlc: hdr.DLC, crcRx, crcCalc, endAt: i, stuffCount: dyn % 8 };
}

/** Split UTF-8 text into payloads of up to 64 bytes. */
export const chunks = (text) => { const b = Array.from(new TextEncoder().encode(text)); const out = []; for (let k = 0; k < b.length; k += 64) out.push(b.slice(k, k + 64)); return out.length ? out : [[]]; };
