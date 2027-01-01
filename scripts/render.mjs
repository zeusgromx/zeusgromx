// Katkı takvimini izometrik bir şehre çevirir. Bağımlılık yok.
// GITHUB_TOKEN=... node scripts/render.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { scenes } from "./scenes.mjs";

const LOGIN = "zeusgromx";
const WEEKS = 22;
const C = { orange: "#ff3d00", deep: "#d93200", ink: "#14100e", side: "#33261f", cream: "#ffe8d1", mute: "#b9a797" };
const fonts = JSON.parse(readFileSync(new URL("./glyphs.json", import.meta.url), "utf8"));
const r = (n) => Math.round(n * 10) / 10;

// Yazılar SVG yoluna çevrilir. Böylece her cihazda aynı görünür.
function text(str, x, y, size, { font = "semi", fill = C.ink, anchor = "start", track = 0 } = {}) {
  const { upm, glyphs } = fonts[font], s = size / upm;
  const list = [...String(str)].map((ch) => {
    if (!glyphs[ch]) throw new Error(`Karakter yok: ${ch}`);
    return glyphs[ch];
  });
  const width = list.reduce((w, [adv]) => w + adv * s + track, -track);
  let cx = x - (anchor === "end" ? width : anchor === "middle" ? width / 2 : 0), d = "";
  for (const [adv, cmds] of list) {
    for (const [op, ...p] of cmds) d += op + p.map((v, i) => r(i % 2 ? y - v * s : cx + v * s)).join(" ");
    cx += adv * s + track;
  }
  return `<path fill="${fill}" d="${d}"/>`;
}

const width = (str, size, font) => [...str].reduce((w, c) => w + (fonts[font].glyphs[c][0] * size) / fonts[font].upm, 0);

// x, y: karonun sol köşesi. Haftalar sağ yukarı, günler sağ aşağı gider.
function tower(x, y, hx, h, { left = C.ink, right = C.side, top = C.orange, delay = 0 } = {}) {
  const hy = hx / 2, t = `style="animation-delay:${r(delay)}s"`;
  const face = (m, fill) => `<g transform="matrix(${m})"><rect class="f" ${t} y="${r(-h)}" width="${hx + 0.3}" height="${r(h)}" fill="${fill}"/></g>`;
  return face(`1 .5 0 1 ${r(x)} ${r(y)}`, left) + face(`1 -.5 0 1 ${r(x + hx)} ${r(y + hy)}`, right)
    + `<path class="t" style="--h:${r(h)}px;animation-delay:${r(delay)}s" fill="${top}" d="M${r(x)} ${r(y - h)}l${hx} ${-hy} ${hx} ${hy} ${-hx} ${hy}z"/>`;
}

const css = `<style>
.f{transform-origin:0 0;animation:f .9s cubic-bezier(.2,.8,.2,1) backwards}
.t{animation:t .9s cubic-bezier(.2,.8,.2,1) backwards}
.s{animation:s 1.6s cubic-bezier(.2,.8,.2,1) backwards}
@keyframes f{from{transform:scaleY(0)}}
@keyframes t{from{transform:translateY(var(--h))}}
@keyframes s{from{transform:translateY(170px)}}
@media (prefers-reduced-motion:reduce){.f,.t,.s{animation:none}}
</style>`;
const grain = (w, h) => `<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.6 1"/></filter><rect width="${w}" height="${h}" filter="url(#g)" opacity=".12"/>`;
const svg = (w, h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">${css}${body}</svg>\n`;

function city(cal, { hx, x0, y0, max }) {
  const weeks = cal.weeks.slice(-WEEKS), days = weeks.flatMap((w) => w.contributionDays);
  const peak = days.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a));
  let ground = "", out = "", mark;
  for (let w = weeks.length - 1; w >= 0; w--) for (const d of weeks[w].contributionDays) {
    const x = x0 + (w + d.weekday) * hx, y = y0 + ((d.weekday - w) * hx) / 2, n = d.contributionCount;
    ground += `<path d="M${r(x)} ${r(y)}l${hx} ${-hx / 2} ${hx} ${hx / 2} ${-hx} ${hx / 2}z"/>`;
    if (!n) continue;
    const h = 6 + max * Math.sqrt(n / peak.contributionCount), hot = d === peak;
    out += tower(x, y, hx, h, { delay: 0.2 + w * 0.05 + d.weekday * 0.02, ...(hot && { left: "#e9c9ab", right: "#fff3e6", top: "#ffffff" }) });
    if (hot) mark = { x: x + hx, y: y - h - hx / 2 };
  }
  return { art: `<g fill="${C.deep}" stroke="${C.orange}" stroke-width="1.5">${ground}</g>${out}`, mark, peak };
}

function hero(cal) {
  const { art, mark, peak } = city(cal, { hx: 34, x0: 236, y0: 540, max: 120 });
  return svg(1280, 720, `Mustafa Işık. Son 12 ayda ${cal.totalContributions} katkı.`,
    `<rect width="1280" height="720" fill="${C.orange}"/><circle class="s" cx="985" cy="262" r="222" fill="${C.cream}"/>`
    + text("MUSTAFA", 50, 160, 150, { font: "black" }) + text("IŞIK", 50, 290, 150, { font: "black" })
    + art
    + text(`${peak.contributionCount} katkı`, mark.x, mark.y - 12, 28, { anchor: "middle" })
    + text(cal.totalContributions, 1228, 618, 150, { font: "black", anchor: "end" })
    + text("katkı, son 12 ay", 1228, 662, 32, { anchor: "end" })
    + text("Yukarı, daha yukarı!", 52, 662, 32) + grain(1280, 720));
}

function heroMobile(cal) {
  const { art } = city(cal, { hx: 23, x0: 26, y0: 690, max: 110 });
  return svg(720, 960, `Mustafa Işık. Son 12 ayda ${cal.totalContributions} katkı.`,
    `<rect width="720" height="960" fill="${C.orange}"/><circle class="s" cx="520" cy="430" r="170" fill="${C.cream}"/>`
    + text("MUSTAFA", 34, 176, 186, { font: "black" }) + text("IŞIK", 34, 336, 186, { font: "black" })
    + art
    + text(cal.totalContributions, 686, 872, 140, { font: "black", anchor: "end" })
    + text("katkı, son 12 ay", 686, 920, 42, { anchor: "end" })
    + text("Yukarı,", 34, 874, 42) + text("daha yukarı!", 34, 920, 42) + grain(720, 960));
}

// Lighthouse ölçümleri, ilgili depoların README dosyasındaki demo sonuçlarıdır.
const proof = [["Performans", "web-vitals-audit", 71, 99], ["Erişilebilirlik", "a11y-audit", 32, 100]];
function results(mobile) {
  const W = mobile ? 720 : 1280, cell = mobile ? 400 : 420, H = mobile ? 800 : 420;
  const body = proof.map(([label, repo, a, b], i) => {
    const ox = mobile ? 0 : i * 640, oy = mobile ? i * cell : 0, x = ox + (mobile ? 34 : 52), base = oy + cell - 84, k = 2.1;
    const tx = ox + (mobile ? 372 : 330), line = mobile ? 40 : 32;
    return tower(tx, base, 58, a * k, { left: "#5b4a40", right: "#7b675a", top: C.mute, delay: 0.2 + i * 0.2 })
      + tower(tx + 140, base, 58, b * k, { left: "#b82a00", right: C.orange, top: C.cream, delay: 0.5 + i * 0.2 })
      + text(a, tx + 58, base + 62, 34, { fill: C.mute, anchor: "middle" })
      + text(b, tx + 198, base + 62, 34, { fill: C.cream, anchor: "middle" })
      + text(`+${b - a}`, x - 4, oy + 200, 170, { font: "black", fill: C.cream })
      + text(label, x, oy + 254, line + 4, { fill: C.cream }) + text(repo, x, oy + 254 + line + 8, line, { fill: C.mute });
  }).join("");
  const rule = mobile ? `<path d="M34 400H686" stroke="#3a2e27" stroke-width="2"/>` : `<path d="M640 52V368" stroke="#3a2e27" stroke-width="2"/>`;
  return svg(W, H, "Lighthouse demo sonuçları: performans 71 puandan 99 puana, erişilebilirlik 32 puandan 100 puana.",
    `<rect width="${W}" height="${H}" fill="${C.ink}"/>${rule}${body}`);
}

// Küp son 14 tamamlanmış günü tek tek gezer. Bastığı gün, katkısı kadar yükselir.
function climb(cal, mobile) {
  const today = new Date().toISOString().slice(0, 10);
  const days = cal.weeks.flatMap((w) => w.contributionDays).filter((d) => d.date < today).slice(-14);
  const [W, H, hx, pitch, x0, base, rise, big, small] = mobile ? [720, 760, 20, 48, 28, 640, 280, 190, 44] : [1280, 600, 34, 86, 47, 490, 230, 170, 36];
  const pad = mobile ? 34 : 52, peak = Math.max(1, ...days.map((d) => d.contributionCount));
  const name = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long", timeZone: "UTC" });

  // Zaman çizelgesi: iniş (land), yükselmenin bitişi (up), sıçrama (go).
  let t = 0.6;
  const steps = days.map((d, i) => {
    const n = d.contributionCount, h = n && Math.max(10, (rise * n) / peak), cx = x0 + i * pitch + hx;
    const s = { n, h, cx, date: d.date, land: t, up: t + (n ? 0.3 + Math.min(0.5, n * 0.04) : 0) };
    s.go = s.up + 0.22;
    t = s.go + 0.55;
    return s;
  });
  const last = steps.at(-1), sink = last.go + 2.2, T = sink + 0.6;
  const at = (s) => (Math.round((s / T) * 1e5) / 1e3) + "%";
  const lift = "cubic-bezier(.3,1.3,.5,1)", out = "cubic-bezier(.33,.67,.67,1)", fall = "cubic-bezier(.33,0,.67,.33)";
  const y = (v) => `transform:translateY(${r(v)}px)`;
  let kf = "", towers = "", kx = `0%{transform:translateX(${steps[0].cx}px)}`, ky = `0%{${y(-H)};animation-timing-function:${fall}}`, sq = "0%{transform:none}";
  const values = [], jumps = [], dates = [];

  steps.forEach((s, i) => {
    const next = steps[i + 1], x = s.cx - hx;
    kf += `@keyframes a${i}{0%,${at(s.land)}{transform:scaleY(0);animation-timing-function:${lift}}${at(s.up)},${at(sink)}{transform:scaleY(1);animation-timing-function:ease-in}100%{transform:scaleY(0)}}`
      + `@keyframes b${i}{0%,${at(s.land)}{${y(s.h)};animation-timing-function:${lift}}${at(s.up)},${at(sink)}{${y(0)};animation-timing-function:ease-in}100%{${y(s.h)}}}`;
    const face = (m, fill) => `<g transform="matrix(${m})"><rect class="m o" style="animation-name:a${i}" y="${r(-s.h)}" width="${hx + 0.3}" height="${r(s.h)}" fill="${fill}"/></g>`;
    if (s.n) towers += face(`1 .5 0 1 ${r(x)} ${base}`, C.ink) + face(`1 -.5 0 1 ${r(s.cx)} ${base + hx / 2}`, C.side);
    towers += `<path class="m" style="animation-name:b${i}" fill="${s.n ? "#6b574b" : "#d9bfa5"}" d="M${r(x)} ${r(base - s.h)}l${hx} ${-hx / 2} ${hx} ${hx / 2} ${-hx} ${hx / 2}z"/>`
      + text(+s.date.slice(8), s.cx, base + hx / 2 + small + 6, mobile ? 28 : 28, { anchor: "middle", fill: "#6b4f3d" });

    // Küp: basınca yükselen kuleyle aynı eğriyi izler, sonra parabolle sıçrar.
    kx += `${at(s.go)}{transform:translateX(${s.cx}px)}` + (next ? `${at(next.land)}{transform:translateX(${next.cx}px)}` : "");
    ky += `${at(s.land)}{${y(0)};animation-timing-function:${lift}}${at(s.up)}{${y(-s.h)}}${at(s.go)}{${y(-s.h)};animation-timing-function:${out}}`;
    if (next) {
      const hop = hx * 1.6, k = Math.sqrt(hop) / (Math.sqrt(hop) + Math.sqrt(hop + s.h));
      ky += `${at(s.go + k * (next.land - s.go))}{${y(-s.h - hop)};animation-timing-function:${fall}}`;
    }
    sq += `${at(s.land - 0.04)}{transform:scale(.94,1.1)}${at(s.land + 0.06)}{transform:scale(1.2,.72)}${at(s.land + 0.2)}{transform:none}${at(s.go - 0.1)}{transform:scale(1.12,.82)}${at(s.go + 0.06)}{transform:scale(.92,1.14)}${at(s.go + 0.25)}{transform:none}`;

    // Sayaç: şerit, her değerde bir satır kayar.
    const count = Math.min(s.n, 12);
    for (let j = s.n ? 1 : 0; j <= count; j++) {
      jumps.push([s.land + (count ? ((s.up - s.land) * (j - 1)) / count : 0), values.length]);
      values.push(count ? Math.round((s.n * j) / count) : 0);
    }
    dates.push(name(s.date));
  });
  ky += `${at(last.go + 0.7)},100%{${y(-H - 80)}}`;
  kx += `100%{transform:translateX(${last.cx}px)}`;

  const row = big + 40;
  const strip = (id, list, h) => (kf += `@keyframes ${id}{0%{${y(0)}}${list.map(([s, i]) => `${at(s)}{${y(-i * h)}}`).join("")}100%{${y(-list.at(-1)[1] * h)}}}`);
  strip("n", jumps, row);
  strip("d", steps.map((s, i) => [s.land, i]), row);
  const top = mobile ? 60 : 44, cap = big * 0.7;
  const c = hx * 0.56, cube = `<path fill="#b82a00" d="M${-c} ${-c / 2}l${c} ${c / 2}v${-c * 1.1}l${-c} ${-c / 2}z"/><path fill="${C.orange}" d="M${c} ${-c / 2}l${-c} ${c / 2}v${-c * 1.1}l${c} ${-c / 2}z"/><path fill="#ff9a70" d="M${-c} ${r(-c * 1.6)}l${c} ${-c / 2} ${c} ${c / 2} ${-c} ${c / 2}z"/>`;
  const style = `<style>.m{animation:${r(T)}s linear infinite}.o{transform-origin:0 0}.k{animation-timing-function:step-end}${kf}@keyframes x{${kx}}@keyframes y{${ky}}@keyframes q{${sq}100%{transform:none}}@media (prefers-reduced-motion:reduce){.m{animation:none}}</style>`;
  const total = steps.reduce((a, s) => a + s.n, 0);
  return svg(W, H, `Son 14 günün katkıları: ${steps.map((s) => `${name(s.date)} ${s.n}`).join(", ")}.`,
    style + `<rect width="${W}" height="${H}" fill="${C.cream}"/><clipPath id="w"><rect y="${top - 8}" width="${W}" height="${row - 24}"/></clipPath>`
    + `<g clip-path="url(#w)"><g class="m k" style="animation-name:n;transform:translateY(${-(values.length - 1) * row}px)">${values.map((v, i) => text(v, pad - 4, top + cap + i * row, big, { font: "black", fill: C.orange })).join("")}</g>`
    + `<g class="m k" style="animation-name:d;transform:translateY(${-(dates.length - 1) * row}px)">${dates.map((v, i) => text(v, W - pad, top + (mobile ? 40 : 34) + i * row, mobile ? 40 : 36, { anchor: "end" })).join("")}</g></g>`
    + text(`14 günde ${total} katkı`, W - pad, top + (mobile ? 92 : 80), mobile ? 40 : 36, { anchor: "end", fill: "#6b4f3d" })
    + towers
    + `<g transform="translate(0 ${base})"><g class="m" style="animation-name:x;transform:translateX(${last.cx}px)"><g class="m" style="animation-name:y;transform:translateY(${r(-last.h)}px)"><g class="m" style="animation-name:q">${cube}</g></g></g></g>`);
}

// Son bir yıl, yılan oyunu olarak. Yılan en yakın katkı gününü yer, skor o günün katkısı kadar artar.
function playSnake(food, cols, rows, start) {
  const key = ([x, y]) => y * cols + x, path = [...start], eats = [], left = new Map(food.map((f) => [key(f.at), f]));
  const total = food.reduce((a, f) => a + f.n, 0);
  let score = 0, len = start.length;
  while (left.size) {
    // Gövdenin her karesi, kuyruk oradan çekilince boşalır.
    const busy = new Map(path.slice(-len).map((c, i) => [key(c), i + 1]));
    const search = (blocked) => {
      const from = new Map([[key(path.at(-1)), null]]);
      let ring = [path.at(-1)];
      for (let d = 1; ring.length; d++) {
        const next = [];
        for (const c of ring) for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
          const q = [c[0] + dx, c[1] + dy], k = key(q);
          if (q[0] < 0 || q[1] < 0 || q[0] >= cols || q[1] >= rows || from.has(k) || (blocked && (busy.get(k) ?? 0) > d)) continue;
          from.set(k, c);
          if (left.has(k)) {
            const way = [];
            for (let p = q; p; p = from.get(key(p))) way.unshift(p);
            return way.slice(1);
          }
          next.push(q);
        }
        ring = next;
      }
    };
    // shortcut: sıkışırsa gövdesinin üstünden geçer, oyun kuralı önemli olursa geri izleme ekle.
    path.push(...(search(true) ?? search(false)));
    const hit = left.get(key(path.at(-1)));
    left.delete(key(hit.at));
    score += hit.n;
    len = start.length + Math.round((22 * score) / total);
    eats.push({ ...hit, step: path.length - 1, score, len });
  }
  return { path, eats };
}

function year(cal, mobile) {
  const [W, H, x0, y0, pitch, cols, pad] = mobile ? [720, 720, 36, 84, 24.2, 27, 34] : [1280, 450, 57, 64, 22, 53, 52];
  const rows = 7 * Math.ceil(cal.weeks.length / cols), cell = pitch - 4, half = cell / 2, dt = 0.085;
  const days = cal.weeks.flatMap((w, i) => w.contributionDays.map((d) => ({ date: d.date, n: d.contributionCount, at: [i % cols, Math.floor(i / cols) * 7 + d.weekday] })));
  const peak = days.reduce((a, b) => (b.n > a.n ? b : a));
  const color = (n) => ["#8f2b00", "#c43200", C.orange, "#ff7a47", "#ffb08c"][Math.min(4, Math.floor(Math.sqrt(n / peak.n) * 5))];
  const px = ([x, y]) => [r(x0 + x * pitch + half), r(y0 + y * pitch + half)];
  const start = [0, 1, 2, 3, 4].map((x) => [x, 3]), s0 = start.length - 1;
  const { path, eats } = playSnake(days.filter((d) => d.n && !(d.at[1] === 3 && d.at[0] < 5)), cols, rows, start);
  const lead = 0.5, done = lead + (path.length - 1 - s0) * dt, T = done + 3.4;
  const pc = (t) => Math.round((t / T) * 1e5) / 1e3 + "%", when = (step) => lead + (step - s0) * dt;

  let kf = "", grid = "", bites = "", months = "", seen = "";
  const rect = (d, extra) => `<rect x="${r(x0 + d.at[0] * pitch)}" y="${r(y0 + d.at[1] * pitch)}" width="${r(cell)}" height="${r(cell)}" ${extra}/>`;
  for (const d of days) grid += rect(d, "");
  eats.forEach((e, i) => {
    kf += `@keyframes e${i}{0%,${pc(when(e.step) - 0.06)}{transform:none}${pc(when(e.step))}{transform:scale(1.5)}${pc(when(e.step) + 0.12)},${pc(T - 0.9)}{transform:scale(0)}${pc(T - 0.5)},100%{transform:none}}`;
    bites += rect(e, `class="y" style="animation-name:e${i}" fill="${color(e.n)}"`);
  });
  cal.weeks.forEach((w, i) => {
    const first = w.contributionDays[0].date, m = first.slice(0, 7), col = i % cols, top = mobile && i < cols;
    if (m !== seen && i && col < cols - 2) months += text(new Date(first + "T12:00:00Z").toLocaleDateString("tr-TR", { month: "short", timeZone: "UTC" }), x0 + col * pitch, top ? y0 - 24 : y0 + rows * pitch + 36, 26, { fill: C.mute });
    seen = m;
  });

  // Gövde tek çizgi: kesik çizginin boyu uzar, başlangıcı yol boyunca kayar.
  const pts = path.map(px), full = r(path.length * pitch), dash = (s, len) => `stroke-dasharray:${r(len * pitch)}px ${full * 2}px;stroke-dashoffset:${r((len - s) * pitch)}px`;
  let body = `0%,${pc(lead)}{${dash(s0, s0)}}`, len = s0;
  for (const e of eats) {
    body += `${pc(when(e.step))}{${dash(e.step, len)}}`;
    len = e.len - 1;
  }
  const last = path.length - 1;
  body += `${pc(done + 0.9)}{${dash(last, len)}}${pc(done + 1.6)},100%{${dash(last, 0)}}`;
  const move = ([x, y]) => `transform:translate(${x}px,${y}px)`;
  let head = `0%,${pc(lead)}{${move(pts[s0])}}`, turn = "0%{transform:rotate(0deg)}", angle = 0;
  for (let i = s0 + 1; i < last; i++) {
    const a = path[i - 1], b = path[i], c = path[i + 1], cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    const back = a[0] === c[0] && a[1] === c[1];
    if (!cross && !back) continue;
    head += `${pc(when(i))}{${move(pts[i])}}`;
    turn += `${pc(when(i) - dt / 3)}{transform:rotate(${angle}deg)}`;
    angle += back ? 180 : 90 * cross;
    turn += `${pc(when(i) + dt / 3)}{transform:rotate(${angle}deg)}`;
  }
  head += `${pc(done)},100%{${move(pts[last])}}`;
  turn += `${pc(done + 1.4)}{transform:rotate(${angle}deg)}${pc(done + 1.6)},100%{transform:rotate(${angle}deg) scale(0)}`;

  // Skor şeridi. Rakamlar bir kez tanımlanır, sonra kullanılır.
  const size = mobile ? 150 : 140, row = size + 20, f = fonts.black, k = size / f.upm, base = H - 44;
  const digits = [..."0123456789"].map((c) => text(c, 0, 0, size, { font: "black", fill: C.cream }).replace("<path", `<path id="n${c}"`)).join("");
  const number = (v, i) => { let x = pad - 4; return [...String(v)].map((c) => { const u = `<use href="#n${c}" x="${r(x)}" y="${base + i * row}"/>`; x += f.glyphs[c][0] * k; return u; }).join(""); };
  const scores = [0, ...eats.map((e) => e.score)], up = (i) => `transform:translateY(${-i * row}px)`;
  kf += `@keyframes s{0%{${up(0)}}${eats.map((e, i) => `${pc(when(e.step))}{${up(i + 1)}}`).join("")}${pc(T - 0.5)},100%{${up(0)}}}`;

  const g = pitch / 2, foot = mobile ? 44 : 36;
  const style = `<style>.y{transform-box:fill-box;transform-origin:center}.y,.a{animation:${r(T)}s linear infinite}.st{animation-timing-function:step-end}${kf}@keyframes b{${body}}@keyframes h{${head}}@keyframes t{${turn}}@media (prefers-reduced-motion:reduce){.y,.a{animation:none}}</style>`;
  return svg(W, H, `Yılan oyunu: son bir yıldaki ${cal.totalContributions} katkı. En yoğun gün ${fmtDay(peak.date)}, ${peak.n} katkı.`,
    style + `<defs>${digits}<clipPath id="w"><rect y="${r(base - size * 0.78)}" width="${W}" height="${r(size * 0.84)}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${C.ink}"/>`
    + `<rect x="${r(x0 - 10)}" y="${y0 - 10}" width="${r(cols * pitch + 16)}" height="${r(rows * pitch + 16)}" fill="none" stroke="#4a3a31" stroke-width="3"/><g fill="#2b221d">${grid}</g>${bites}${months}`
    + `<path class="a" style="animation-name:b;${dash(s0, s0)}" fill="none" stroke="${C.cream}" stroke-width="${r(cell * 0.8)}" stroke-linejoin="round" d="M${pts.map((p) => p.join(" ")).join("L")}"/>`
    + `<g class="a" style="animation-name:h;${move(pts[s0])}"><g class="a" style="animation-name:t"><rect x="${r(-g)}" y="${r(-g)}" width="${pitch}" height="${pitch}" rx="6" fill="#fff"/><circle cx="4" cy="-5" r="2.8" fill="${C.ink}"/><circle cx="4" cy="5" r="2.8" fill="${C.ink}"/></g></g>`
    + `<g clip-path="url(#w)"><g class="a st" style="animation-name:s;${up(scores.length - 1)}">${scores.map(number).join("")}</g></g>`
    + text("son bir yılda katkı", W - pad, base - foot - 12, foot, { anchor: "end", fill: C.cream })
    + text(`en yoğun: ${fmtDay(peak.date)}, ${peak.n}`, W - pad, base, foot, { anchor: "end", fill: C.mute }));
}
const fmtDay = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "user-agent": LOGIN },
  body: JSON.stringify({
    query: `query($l:String!){user(login:$l){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}}}}`,
    variables: { l: LOGIN },
  }),
});
const json = await res.json();
if (!res.ok || json.errors || !json.data?.user) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(json.errors ?? json)}`);
const cal = json.data.user.contributionsCollection.contributionCalendar;
const save = (f, s) => writeFileSync(new URL(`../assets/${f}`, import.meta.url), s);
save("hero.svg", hero(cal));
save("hero-mobile.svg", heroMobile(cal));
save("climb.svg", climb(cal, false));
save("climb-mobile.svg", climb(cal, true));
save("year.svg", year(cal, false));
save("year-mobile.svg", year(cal, true));
save("results.svg", results(false));
save("results-mobile.svg", results(true));
for (const [name, draw] of Object.entries(scenes({ text, width, svg, r, C }))) {
  save(`${name}.svg`, draw(false));
  save(`${name}-mobile.svg`, draw(true));
}
console.log(`${cal.totalContributions} katkı çizildi.`);
