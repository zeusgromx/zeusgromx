// Lansman sahneleri. Her sahne bir projeyi anlatır, geniş ve mobil iki boyda çizilir.
// Durağan hâl her zaman son karedir: hareket kapalıyken de sahne okunur.
export function scenes({ text, width, svg, r, C }) {
  const brown = "#6b4f3d";
  const loop = (T, kf) => `<style>.a{animation:${T}s infinite}.b{transform-box:fill-box;transform-origin:center}${kf}@media (prefers-reduced-motion:reduce){.a{animation:none}}</style>`;
  const anim = (name, body, cls = "a") => `<g class="${cls}" style="animation-name:${name}">${body}</g>`;
  const bg = (W, H, fill) => `<rect width="${W}" height="${H}" fill="${fill}"/>`;
  const fit = (str, max, room) => Math.min(max, (room / width(str, 100, "black")) * 100);
  const big = (str, x, y, size, fill) => text(str, x, y, size, { font: "black", fill });

  // Kaydedildi. Sonra 500 düşer.
  function app(m) {
    const [W, H, pad] = m ? [720, 800, 34] : [1280, 640, 52];
    const s1 = fit("Kaydedildi.", 400, W - 2 * pad - (m ? 0 : 150)), s2 = m ? 400 : 430, s3 = m ? 48 : 46, s4 = m ? 38 : 32;
    const w2 = width("500", s2, "black"), y1 = pad + s1 * 0.74, y2 = m ? 560 : H - 52;
    const copy = m ? ["Formun yalan söylüyor.", "Bu araç onu yayından önce yakalar."] : ["Formun yalan söylüyor. Bu araç", "onu yayından önce yakalar."];
    return svg(W, H, "Break Your Own App. Form kaydedildi diyor, sunucu 500 dönüyor.",
      loop(7, `@keyframes w{0%{opacity:0;transform:translateY(40px)}6%,27%{opacity:1;transform:none}28.5%{transform:translateY(-16px) rotate(-1.2deg)}31%{transform:translateY(6px) rotate(.5deg)}34%,94%{opacity:1;transform:none}98%,100%{opacity:0}}
@keyframes f{0%,22%{transform:translateY(-${H + 60}px);animation-timing-function:cubic-bezier(.5,0,.9,.5)}28%{transform:none}30%{transform:translateY(-22px)}32%,94%{transform:none;opacity:1}98%,100%{opacity:0;transform:none}}`)
      + bg(W, H, C.ink) + anim("w", big("Kaydedildi.", pad - 4, y1, s1, C.cream)) + anim("f", big("500", W - pad - w2 + 6, y2, s2, C.orange))
      + text("Break Your Own App", pad, H - 52 - 2 * s4 - 20, s3, { fill: C.cream })
      + copy.map((c, i) => text(c, pad, H - 52 - (1 - i) * (s4 + 6), s4, { fill: C.mute })).join(""));
  }

  // Dağınık adresin parçaları kendi kutularına uçar.
  function address(m) {
    const parts = [["ATATÜRK MH.", "mahalle", "Atatürk Mahallesi"], ["CUMHURIYET CD", "cadde", "Cumhuriyet Caddesi"], ["NO:5", "kapı no", "5"], ["D:3", "daire", "3"], ["34710", "posta kodu", "34710"], ["KADIKÖY", "ilçe", "Kadıköy"], ["/ISTANBUL", "il", "İstanbul"]];
    const [W, H, pad, cols, size, val, lab] = m ? [720, 1020, 34, 2, 62, 42, 32] : [1280, 560, 52, 4, 48, 38, 28];
    const colW = (W - 2 * pad + 32) / cols, gy = m ? 350 : 210, gh = m ? 124 : 116, gap = size * 0.28;
    let x = pad, line = 0, kf = "", raw = "", ghost = "", grid = "";
    parts.forEach(([src, label, out], i) => {
      const w = width(src, size, "semi");
      if (x + w > W - pad) { x = pad; line++; }
      const y = (m ? 96 : 120) + line * (size + 14) - (m ? 0 : (x - pad) * 0.03), cx = pad + (i % cols) * colW, cy = gy + Math.floor(i / cols) * gh, a = 14 + i * 5;
      ghost += text(src, x, y, size, { fill: "#d2b193" });
      raw += anim(`p${i}`, text(src, x, y, size), "a z");
      grid += `<path d="M${r(cx)} ${cy}h${r(colW - 32)}" stroke="${C.ink}" stroke-width="4"/>` + text(label, cx, cy + lab + 8, lab, { fill: brown }) + anim(`q${i}`, text(out, cx, cy + lab + val + 16, val));
      kf += `@keyframes p${i}{0%,${a}%{transform:none;opacity:1;animation-timing-function:cubic-bezier(.6,0,.3,1)}${a + 7}%{transform:translate(${r(cx - x)}px,${r(cy + lab + val + 16 - y)}px);opacity:1}${a + 8}%,96%{transform:translate(${r(cx - x)}px,${r(cy + lab + val + 16 - y)}px);opacity:0}96.1%{transform:none;opacity:0}100%{transform:none;opacity:1}}`
        + `@keyframes q${i}{0%,${a + 6.5}%{opacity:0}${a + 8}%,94%{opacity:1}97%,100%{opacity:0}}`;
      x += w + (src === "KADIKÖY" ? 0 : gap);
    });
    return svg(W, H, "turkish-address-parser. Dağınık bir adres mahalle, cadde, kapı no, daire, posta kodu, ilçe ve ile ayrılıyor.",
      loop(9, `.z{opacity:0}${kf}`) + bg(W, H, C.cream) + ghost + grid + raw
      + text("turkish-address-parser", pad, H - (m ? 92 : 52), m ? 48 : 46)
      + text("Dağınık adres girer, düzenli veri çıkar.", m ? pad : W - pad, H - (m ? 44 : 52), m ? 38 : 32, { fill: brown, anchor: m ? "start" : "end" }));
  }

  // Küp iş günlerine basar, bayramın üstünden atlar.
  function holidays(m) {
    const [W, H, pad] = m ? [720, 690, 34] : [1280, 720, 52];
    const days = [["25", "başla"], ["26", "1. gün"], ["27", "bayram"], ["28", "bayram"], ["29", "bayram"], ["30", "bayram"], ["31", "pazar"], ["1", "2. gün"], ["2", "3. gün"]];
    const gap = m ? 6 : 10, w = (W - 2 * pad + gap) / 9 - gap, h = m ? 120 : 160, top = H - (m ? 290 : 300), s = fit("25 Mayıs + 3 iş günü", 200, W - 2 * pad - (m ? 0 : 130));
    const y1 = pad + s * 0.74, y2 = y1 + s * 1.02, cx = (i) => pad + i * (w + gap) + w / 2, c = m ? 22 : 30;
    const cells = days.map(([d, l], i) => {
      const work = [1, 7, 8].includes(i), x = pad + i * (w + gap);
      return `<rect x="${r(x)}" y="${top}" width="${r(w)}" height="${h}" fill="${i === 0 ? C.cream : work ? C.ink : "#c93000"}"/>`
        + text(d, x + w / 2, top + (m ? 64 : 84), m ? 56 : 76, { font: "black", fill: i ? C.cream : C.ink, anchor: "middle" })
        + text(l, x + w / 2, top + h - 16, m ? 22 : 26, { fill: i ? C.cream : C.ink, anchor: "middle" });
    }).join("");
    const X = (i) => `transform:translateX(${r(cx(i) - cx(8))}px)`, up = "cubic-bezier(.33,.67,.67,1)", dn = "cubic-bezier(.33,0,.67,.33)";
    const hop = (a, b, hgt) => `${a}%{transform:none;animation-timing-function:${up}}${(a + b) / 2}%{transform:translateY(-${hgt}px);animation-timing-function:${dn}}${b}%{transform:none}`;
    const cube = `<path fill="#b9a08a" d="M${-c} ${-c / 2}l${c} ${c / 2}v${-c * 1.1}l${-c} ${-c / 2}z"/><path fill="${C.cream}" d="M${c} ${-c / 2}l${-c} ${c / 2}v${-c * 1.1}l${c} ${-c / 2}z"/><path fill="#fff" d="M${-c} ${r(-c * 1.6)}l${c} ${-c / 2} ${c} ${c / 2} ${-c} ${c / 2}z"/>`;
    return svg(W, H, "turkey-holidays. 25 Mayıs 2026'dan 3 iş günü sonrası 2 Haziran, çünkü araya Kurban Bayramı giriyor.",
      loop(7, `@keyframes x{0%,12%{${X(0)}}18%,24%{${X(1)}}38%,44%{${X(7)}}50%,100%{${X(8)}}}@keyframes y{0%{transform:none}${hop(12, 18, 34)}${hop(24, 38, m ? 64 : 84)}${hop(44, 50, 34)}100%{transform:none}}@keyframes o{0%,50%{opacity:0;transform:scale(.8)}54%{opacity:1;transform:scale(1.05)}57%,95%{opacity:1;transform:none}99%,100%{opacity:0}}@keyframes k{0%{opacity:0}3%,95%{opacity:1}99%,100%{opacity:0}}`)
      + bg(W, H, C.orange) + big("25 Mayıs + 3 iş günü", pad - 3, y1, s, C.ink)
      + anim("o", big("2 Haziran", pad - 3, y2, s, C.cream), "a b")
      + cells + `<g transform="translate(${r(cx(8))} ${top - 2})">` + anim("k", anim("x", anim("y", cube))) + "</g>"
      + text("turkey-holidays", pad, H - (m ? 88 : 52), m ? 48 : 46)
      + text("Resmî tatilleri ve iş günlerini bilir.", m ? pad : W - pad, H - (m ? 40 : 52), m ? 38 : 32, { anchor: m ? "start" : "end" }));
  }

  // Önce herkes gibi gri, sonra kendi sesi.
  function anti(m) {
    const [W, H, pad] = m ? [720, 620, 34] : [1280, 430, 52];
    const s = m ? fit("olmasın.", 230, W - 2 * pad) : fit("Sıradan olmasın.", 260, W - 2 * pad), y = pad + s * 0.76, x2 = m ? pad : pad + width("Sıradan ", s, "black");
    return svg(W, H, "Anti AI Design. Sıradan olmasın.",
      loop(6, "@keyframes g{0%,22%{opacity:1}30%,94%{opacity:0}100%{opacity:1}}@keyframes n{0%,24%{opacity:0;transform:translateY(60px) rotate(5deg)}34%{opacity:1;transform:translateY(-8px)}38%,92%{opacity:1;transform:none}97%,100%{opacity:0}}")
      + bg(W, H, C.cream) + big("Sıradan", pad - 4, y, s, C.ink) + `<g class="a" opacity="0" style="animation-name:g">${big("Sıradan", pad - 4, y, s, "#d2b193")}</g>`
      + anim("n", big("olmasın.", x2 - 4, m ? y + s * 0.92 : y, s, C.orange), "a b")
      + text("Anti AI Design", pad, H - (m ? 88 : 52), m ? 48 : 46)
      + text("Sayfan neden herkesinkine benziyor?", m ? pad : W - pad, H - (m ? 40 : 52), m ? 38 : 32, { fill: brown, anchor: m ? "start" : "end" }));
  }

  // Arama kutusuna harf harf yazılır.
  function repobul(m) {
    const [W, H, pad] = m ? [720, 480, 34] : [1280, 430, 52], word = "Türkçe ara";
    const s = fit(word, 260, W - 2 * pad - (m ? 70 : 130)), y = pad + s * (m ? 1 : 0.84), cut = [...word].map((_, i) => width(word.slice(0, i + 1), s, "black")), end = cut.at(-1);
    const at = (i) => 6 + i * 3.4, steps = (f) => cut.map((w, i) => `${r(at(i))}%{${f(w)}}`).join("");
    return svg(W, H, "RepoBul. GitHub'daki açık kaynak projeleri Türkçe ara.",
      loop(7, `.e{animation-timing-function:step-end}@keyframes v{0%{transform:translateX(${r(-end - 20)}px)}${steps((w) => `transform:translateX(${r(w - end)}px)`)}96%,100%{transform:translateX(${r(-end - 20)}px)}}@keyframes u{0%{transform:translateX(${r(-end)}px)}${steps((w) => `transform:translateX(${r(w - end)}px)`)}96%,100%{transform:translateX(${r(-end)}px)}}@keyframes i{0%,45%{opacity:1}52%{opacity:0}59%{opacity:1}66%{opacity:0}73%{opacity:1}80%{opacity:0}87%,100%{opacity:1}}`)
      + `<clipPath id="c"><rect class="a e" style="animation-name:v" x="${pad - 10}" width="${r(end + 10)}" height="${H}"/></clipPath>`
      + bg(W, H, C.ink) + `<g clip-path="url(#c)">${big(word, pad - 4, y, s, C.cream)}</g>`
      + anim("u", anim("i", `<rect x="${r(pad + end + 8)}" y="${r(y - 14)}" width="${m ? 56 : 100}" height="18" fill="${C.orange}"/>`, "a e"), "a e")
      + text("RepoBul", pad, H - (m ? 88 : 52), m ? 48 : 46, { fill: C.cream })
      + text("GitHub'ın açık kaynağı, Türkçe açıklamayla.", m ? pad : W - pad, H - (m ? 40 : 52), m ? 38 : 32, { fill: C.mute, anchor: m ? "start" : "end" }));
  }

  function next(m) {
    const [W, H, pad] = m ? [720, 360, 34] : [1280, 330, 52], s = fit("Sıradaki?", 260, W - 2 * pad - (m ? 0 : 330)), y = pad + s * 0.78, x = pad - 4 + width("Sıradaki", s, "black");
    return svg(W, H, "Sıradaki? mustafaisik.com.tr", loop(4, "@keyframes j{0%,60%,100%{transform:none}68%{transform:translateY(-26px) rotate(10deg)}76%{transform:none}81%{transform:translateY(-9px)}86%{transform:none}}")
      + bg(W, H, C.orange) + big("Sıradaki", pad - 4, y, s, C.ink) + anim("j", big("?", x, y, s, C.cream), "a b")
      + text("mustafaisik.com.tr", W - pad, H - 48, m ? 46 : 40, { anchor: "end" }));
  }
  return { app, address, holidays, anti, repobul, next };
}
