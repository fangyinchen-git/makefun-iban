import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input')[0];
const buf = readFileSync('/input/' + name);
const n = buf.length;

let out = Buffer.allocUnsafe(Math.max(1024, n >> 1));
let o = 0;

let len = 0;
let c0 = 0, c1 = 0;
let head = 0;
let rem = 0;
let bad = false;

for (let i = 0; i <= n; i++) {
  const c = i < n ? buf[i] : 10;
  if (c !== 10) {
    if (c === 32) continue;
    const u = c >= 97 && c <= 122 ? c - 32 : c;
    if (len === 0) c0 = u;
    else if (len === 1) c1 = u;
    else if (len < 4) {
      if (u < 48 || u > 57) bad = true;
      else head = head * 10 + (u - 48);
    } else if (len < 35) {
      if (u >= 48 && u <= 57) rem = (rem * 10 + (u - 48)) % 97;
      else if (u >= 65 && u <= 90) rem = (rem * 100 + (u - 55)) % 97;
      else bad = true;
    }
    len++;
    continue;
  }
  if (i === n && len === 0 && (n === 0 || buf[n - 1] === 10)) break;

  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger, 0, 0, o);
    out = bigger;
  }

  const ccOk = c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90;
  let valid = false;
  if (ccOk && !bad && len >= 15 && len <= 34) {
    let r = (rem * 100 + (c0 - 55)) % 97;
    r = (r * 100 + (c1 - 55)) % 97;
    r = (r * 100 + head) % 97;
    valid = r === 1;
  }

  if (!ccOk) {
    out[o++] = 88; out[o++] = 88;
  } else {
    out[o++] = c0; out[o++] = c1;
  }
  out[o++] = 32;
  if (valid) {
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
  } else {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68;
  }
  out[o++] = 10;

  len = 0; c0 = 0; c1 = 0; head = 0; rem = 0; bad = false;
}

writeFileSync('/output/' + name.replace(/\.in$/, '.out'), out.subarray(0, o));
