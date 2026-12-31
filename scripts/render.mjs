// Katkı takvimini izometrik bir şehre çevirir. Bağımlılık yok.
// GITHUB_TOKEN=... node scripts/render.mjs
import { readFileSync, writeFileSync } from "node:fs";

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
save("results.svg", results(false));
save("results-mobile.svg", results(true));
console.log(`${cal.totalContributions} katkı çizildi.`);
