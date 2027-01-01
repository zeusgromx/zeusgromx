// Barlow Condensed (OFL) harf çizgilerini scripts/glyphs.json içine yazar.
// Yalnız yazı tipi veya karakter kümesi değişince çalıştırılır: node scripts/extract-glyphs.mjs <font-klasörü>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("Font klasörünü ver.");
const chars = [...new Set(" ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZabcçdefgğhıiîjklmnoöpqrsştuüvwxyz0123456789.,:!?%/-+()'’·")];

function load(file) {
  const b = readFileSync(file), t = {};
  for (let i = 0; i < b.readUInt16BE(4); i++) {
    const o = 12 + i * 16;
    t[b.toString("latin1", o, o + 4)] = b.readUInt32BE(o + 8);
  }
  const upm = b.readUInt16BE(t.head + 18), long = b.readInt16BE(t.head + 50);
  const nH = b.readUInt16BE(t.hhea + 34);
  let sub;
  for (let i = 0; i < b.readUInt16BE(t.cmap + 2); i++) {
    const s = t.cmap + b.readUInt32BE(t.cmap + 4 + i * 8 + 4);
    if (b.readUInt16BE(s) === 4) sub = s;
  }
  const gid = (c) => {
    const n = b.readUInt16BE(sub + 6);
    for (let i = 0; i < n; i += 2) {
      if (c > b.readUInt16BE(sub + 14 + i)) continue;
      const st = b.readUInt16BE(sub + 16 + n + i);
      if (c < st) return 0;
      const d = b.readUInt16BE(sub + 16 + 2 * n + i), p = sub + 16 + 3 * n + i, r = b.readUInt16BE(p);
      if (!r) return (c + d) & 65535;
      const g = b.readUInt16BE(p + r + 2 * (c - st));
      return g ? (g + d) & 65535 : 0;
    }
    return 0;
  };
  const loca = (g) => t.glyf + (long ? b.readUInt32BE(t.loca + g * 4) : b.readUInt16BE(t.loca + g * 2) * 2);
  const contours = (g) => {
    let o = loca(g);
    if (o === loca(g + 1)) return [];
    const nc = b.readInt16BE(o);
    o += 10;
    if (nc < 0) {
      const out = [];
      let fl;
      do {
        fl = b.readUInt16BE(o);
        const gi = b.readUInt16BE(o + 2);
        o += 4;
        let dx, dy;
        if (fl & 1) { dx = b.readInt16BE(o); dy = b.readInt16BE(o + 2); o += 4; }
        else { dx = b.readInt8(o); dy = b.readInt8(o + 1); o += 2; }
        const f = () => { const v = b.readInt16BE(o) / 16384; o += 2; return v; };
        let m = [1, 0, 0, 1];
        if (fl & 8) { const s = f(); m = [s, 0, 0, s]; }
        else if (fl & 64) m = [f(), 0, 0, f()];
        else if (fl & 128) m = [f(), f(), f(), f()];
        for (const c of contours(gi)) out.push(c.map((p) => ({ x: p.x * m[0] + p.y * m[2] + dx, y: p.x * m[1] + p.y * m[3] + dy, on: p.on })));
      } while (fl & 32);
      return out;
    }
    const ends = [];
    for (let i = 0; i < nc; i++, o += 2) ends.push(b.readUInt16BE(o));
    o += 2 + b.readUInt16BE(o);
    const n = nc ? ends.at(-1) + 1 : 0, fl = [];
    while (fl.length < n) { const f = b[o++]; fl.push(f); if (f & 8) for (let r = b[o++]; r--;) fl.push(f); }
    const axis = (s, same) => { let v = 0; return fl.map((f) => { if (f & s) v += f & same ? b[o++] : -b[o++]; else if (!(f & same)) { v += b.readInt16BE(o); o += 2; } return v; }); };
    const xs = axis(2, 16), ys = axis(4, 32);
    let st = 0;
    return ends.map((e) => { const c = []; for (let i = st; i <= e; i++) c.push({ x: xs[i], y: ys[i], on: fl[i] & 1 }); st = e + 1; return c; });
  };
  const glyphs = {};
  for (const ch of chars) {
    const g = gid(ch.codePointAt(0));
    if (!g) { console.warn("eksik karakter:", ch); continue; }
    const cmds = [];
    for (const c of contours(g)) {
      const mid = (a, z) => ({ x: (a.x + z.x) / 2, y: (a.y + z.y) / 2, on: 1 });
      const p = [];
      c.forEach((q, i) => { p.push(q); const z = c[(i + 1) % c.length]; if (!q.on && !z.on) p.push(mid(q, z)); });
      while (!p[0].on) p.push(p.shift());
      cmds.push(["M", p[0].x, p[0].y]);
      for (let i = 1; i <= p.length; i++) {
        const q = p[i % p.length];
        if (q.on) { if (i < p.length) cmds.push(["L", q.x, q.y]); }
        else { const z = p[(i + 1) % p.length]; cmds.push(["Q", q.x, q.y, z.x, z.y]); i++; }
      }
      cmds.push(["Z"]);
    }
    glyphs[ch] = [b.readUInt16BE(t.hmtx + Math.min(g, nH - 1) * 4), cmds];
  }
  return { upm, glyphs };
}
writeFileSync(new URL("./glyphs.json", import.meta.url), JSON.stringify({
  black: load(join(dir, "BarlowCondensed-Black.ttf")),
  semi: load(join(dir, "BarlowCondensed-SemiBold.ttf")),
}));
