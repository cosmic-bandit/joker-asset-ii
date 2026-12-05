// Yılbaşı 2027 (Alternatif 2 — kadife set) kalıcı CSS üretici.
// xmas/dev/alt2.js test kodunun sayfadan ölçtüğü değerler burada sabit; çıktı saf CSS (JS yok).
//
//   node build.js svg                      → xmas/alt2/ altına SVG katmanlarını yazar
//   ASSET_HASH=<commit> LIVE_DIR=<dizin> node build.js css
//                                          → xmas/prod/yilbasi-2027-web.css ve -mobile.css
//   LIVE_DIR: sitenin güncel custom.css kopyaları (live-web.css, live-mobile.css) — dönen border renkleri bunlardan türetilir.
const fs = require('fs');
const path = require('path');

const XMAS = path.resolve(__dirname, '..');
const ALT2 = path.join(XMAS, 'alt2');
const OUT = __dirname;
const f1 = (n) => Math.round(n * 10) / 10;

// test kodundaki gömülü görseller (şapka + yıldız) oradan okunur
const devSrc = fs.readFileSync(path.join(XMAS, 'dev', 'alt2.js'), 'utf8');
const HAT = devSrc.match(/const HAT = '(data:image\/webp;base64,[^']+)'/)[1];
const STAR = devSrc.match(/const STAR = '(data:image\/webp;base64,[^']+)'/)[1];

// ── Platform sabitleri (canlı sitede 1280–2560 px web, 360–768 px mobil genişliklerde ölçüldü; hepsinde aynı)
const PLATFORM = {
  web: {
    isMob: false,
    GH: 46,                               // header altı çam süsünün yüksekliği
    img: { x: 5, y: 5, w: 190, h: 70 },   // logo görseli (.logo-container'a göre)
    imgHm: { x: 10, y: 5 },               // logo görseli (header içeriğine göre)
    lift: -7.4,                           // logo "t" harfi Affiliate ile hizalı
    bordGap: 10,                          // header altı ↔ banner üst kenarı
    cw: 300, off: { t: -12, s: -12 },     // banner köşe süsü
  },
  mobile: {
    isMob: true,
    GH: 36,
    img: { x: 5, y: 3, w: 102, h: 40 },   // logo görseli (.logo'ya göre)
    imgHm: { x: 9, y: 7 },
    lift: 0,
    bordGap: 16,
    cw: 140, off: { t: -4, s: -4 },
  },
};

// ── Türetilen ölçüler
function derive(p) {
  const GW = f1(p.GH * 294 / 96);
  const lrw = Math.min(p.img.w, p.img.h * 720 / 267);           // logonun çizildiği genişlik (720×267 tuval)
  const lrh = lrw * 267 / 720, loy = (p.img.h - lrh) / 2;
  const HHt = f1(110 / 720 * lrw), HWd = f1(HHt * 67 / 64);     // girlanddaki şapka = logodaki şapka boyu
  const bordY = Math.min(p.GH * 0.7, Math.max(p.GH * 0.2, p.bordGap + 6));
  const HT = Math.max(0, Math.ceil(HHt - bordY + 4));
  return { GW, lrw, lrh, loy, HHt, HWd, bordY, HT, brimY: HT + bordY + 1, TW: f1(GW * 2), TH: p.GH + HT };
}

// ── SVG katmanları
const squash = (s) => s.replace(/\s+/g, ' ').replace(/> </g, '><').trim();

function hatsSVG(p) {
  const d = derive(p), { GW, HHt, HWd, brimY, TW, TH } = d;
  const bw = HWd * 0.6, bx = (x) => (x - bw / 2).toFixed(1);
  return squash(`<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' width='${TW}' height='${TH}' viewBox='0 0 ${TW} ${TH}'>
    <defs>
      <filter id='h' x='-50%' y='-50%' width='200%' height='200%'><feGaussianBlur in='SourceAlpha' stdDeviation='${(HHt * 0.07).toFixed(2)}' result='bl'/>
        <feComponentTransfer in='bl' result='al'><feFuncA type='linear' slope='1.4'/></feComponentTransfer>
        <feFlood flood-color='#ffd98a' result='fl'/><feComposite in='fl' in2='al' operator='in'/></filter>
      <filter id='d' x='-30%' y='-300%' width='160%' height='700%'><feGaussianBlur stdDeviation='1.6'/></filter>
      <linearGradient id='led' x1='0' x2='1'><stop offset='0' stop-color='#ffe7a8' stop-opacity='0'/><stop offset='.15' stop-color='#fff6dc'/><stop offset='.85' stop-color='#fff6dc'/><stop offset='1' stop-color='#ffe7a8' stop-opacity='0'/></linearGradient>
    </defs>
    <style>.a,.b{animation:hb 2.4s ease-in-out infinite}.b{animation-delay:-1.2s}@keyframes hb{0%,100%{opacity:1}50%{opacity:.3}}</style>
    ${[0, GW, TW].map((x, i) => { const ph = i === 1 ? 'b' : 'a', X = (x - HWd / 2).toFixed(1), Y = (brimY - HHt).toFixed(1);
      return `<image class='${ph}' filter='url(#h)' href='${HAT}' xlink:href='${HAT}' x='${X}' y='${Y}' width='${HWd}' height='${HHt}'/>
      <image href='${HAT}' xlink:href='${HAT}' x='${X}' y='${Y}' width='${HWd}' height='${HHt}'/>
      <g class='${ph}'><rect x='${bx(x)}' y='${(brimY - 0.6).toFixed(1)}' width='${bw.toFixed(1)}' height='3' rx='1.5' fill='#ffd98a' opacity='.75' filter='url(#d)'/>
      <rect x='${bx(x)}' y='${(brimY - 0.4).toFixed(1)}' width='${bw.toFixed(1)}' height='1' rx='.5' fill='url(#led)'/></g>`; }).join('')}
  </svg>`);
}

const STARS = {
  web: { SW: 520, SH: 80, off: 260, list: [[0.12, 0.70, 18, 3.6, 0], [0.37, 0.28, 13, 2.8, -1.3], [0.61, 0.66, 16, 4.1, -0.6], [0.86, 0.36, 12, 3.2, -2.2]] },
  mobile: { SW: 260, SH: 54, off: 40, list: [[0.30, 0.62, 13, 3.4, 0], [0.78, 0.30, 10, 2.9, -1.1]] },
};
function starsSVG(key) {
  const { SW, SH, list } = STARS[key];
  return squash(`<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' width='${SW}' height='${SH}' viewBox='0 0 ${SW} ${SH}'>
    <style>.s{transform-box:fill-box;transform-origin:center;animation:st var(--d) ease-in-out infinite;animation-delay:var(--o)}@keyframes st{0%,100%{transform:scale(.82) rotate(-8deg);opacity:.7}50%{transform:scale(1.08) rotate(8deg);opacity:1}}</style>
    ${list.map(([x, y, sz, d, o]) => `<image class='s' style='--d:${d}s;--o:${o}s' href='${STAR}' xlink:href='${STAR}' x='${(x * SW - sz / 2).toFixed(1)}' y='${(y * SH - sz / 2).toFixed(1)}' width='${sz}' height='${(sz * 43 / 48).toFixed(1)}'/>`).join('')}
  </svg>`);
}

function bulbSVG(ph) {
  return squash(`<svg xmlns='http://www.w3.org/2000/svg' width='294' height='96' viewBox='0 0 294 96' preserveAspectRatio='none'>
    <defs><radialGradient id='g'><stop offset='0' stop-color='#fffbe8' stop-opacity='.95'/><stop offset='.45' stop-color='#ffe7a8' stop-opacity='.4'/><stop offset='1' stop-color='#ffd36b' stop-opacity='0'/></radialGradient>
    <radialGradient id='b' cx='.4' cy='.35'><stop offset='0' stop-color='#fff'/><stop offset='.7' stop-color='#f6f1e6'/><stop offset='1' stop-color='#d9d2c4'/></radialGradient></defs>
    <style>.h,.c{animation:bl 1.6s steps(1,end) infinite;animation-delay:${ph}s}.c{animation-name:bc}@keyframes bl{0%{opacity:1}50%{opacity:0}}@keyframes bc{0%{opacity:1}50%{opacity:.45}}</style>
    ${[0, 294].map((x) => `<rect x='${x - 4}' y='36' width='8' height='7' rx='2' fill='#e9e2d4'/><circle class='h' cx='${x}' cy='54' r='30' fill='url(#g)'/><circle class='c' cx='${x}' cy='54' r='11' fill='url(#b)'/>`).join('')}
  </svg>`);
}

function writeSVGs() {
  const files = {
    'xmas2-hats-web.svg': hatsSVG(PLATFORM.web),
    'xmas2-hats-mob.svg': hatsSVG(PLATFORM.mobile),
    'xmas2-stars-web.svg': starsSVG('web'),
    'xmas2-stars-mob.svg': starsSVG('mobile'),
    'xmas2-bulb-a.svg': bulbSVG(0),
    'xmas2-bulb-b.svg': bulbSVG(-0.8),
  };
  for (const [name, svg] of Object.entries(files)) {
    fs.writeFileSync(path.join(ALT2, name), svg + '\n');
    console.log(name, svg.length);
  }
}

// ── Dönen border'lar: custom.css'teki mor (#b576fa) conic-gradient kuralları gold-şampanyaya çekilir.
//    Yalnızca rengi içeren bildirimler üretilir; kural seçicisi aynen korunur.
function recolor(liveFile) {
  const postcss = require('postcss');
  const P = /b576fa|181\s*,\s*118\s*,\s*250/i;
  const swap = (t) => t.replace(/#b576fa/gi, '#f6e3b0')
    .replace(/rgba\(\s*181\s*,\s*118\s*,\s*250\s*,/g, 'rgba(246, 227, 176,')
    .replace(/rgb\(\s*181\s*,\s*118\s*,\s*250\s*\)/g, 'rgb(246, 227, 176)');
  // canlı dosyada fazladan "}" gibi hatalar olabiliyor — tarayıcı gibi hoşgörülü ayrıştırıcı
  const root = postcss().process(fs.readFileSync(liveFile, 'utf8'), { parser: require('postcss-safe-parser'), from: undefined }).root;
  const out = [];
  const walk = (node, media) => node.each((n) => {
    if (n.type === 'atrule' && n.name === 'media') return walk(n, n.params);
    if (n.type !== 'rule') return;
    const decls = n.nodes.filter((d) => d.type === 'decl');
    const text = decls.map((d) => d.value).join(' ');
    if (!/conic-gradient/.test(text) || !P.test(text)) return;
    const body = decls.filter((d) => P.test(d.value))
      .map((d) => `${d.prop}: ${swap(d.value).replace(/\s+/g, ' ').trim()} !important;`).join(' ');
    // :not(x2) hiçbir elemanı dışlamaz (x2 diye bir etiket yok) ama seçiciye bir etiket kadar öncelik ekler:
    // kural, dosyanın neresinde olursa olsun kendi orijinalini ezer; daha özel kurallara yine yenilir.
    const bump = (sel) => { const t = sel.replace(/\s+/g, ' ').trim(), m = t.match(/::?(?:before|after)$/);
      return m ? `${t.slice(0, -m[0].length)}:not(x2)${m[0]}` : `${t}:not(x2)`; };
    const rule = `${n.selectors.map(bump).join(', ')} { ${body} }`;
    out.push(media ? `@media ${media} { ${rule} }` : rule);
  });
  walk(root, null);
  return out;
}

// ── CSS
function buildCSS(key, A2, liveFile) {
  const p = PLATFORM[key], d = derive(p), isMob = p.isMob;
  const U = (file) => `url("${A2}${file}")`;
  const st = STARS[key];
  const svgSfx = isMob ? 'mob' : 'web';
  let css = '';
  const add = (s) => { css += s + '\n'; };
  const mine = ['.logo::before', '.header-bc::after', '.hm-row-bc.has-slider::before', '.hm-row-bc.has-slider::after', '.sectionTitleText::before'];   // animasyonlu kendi katmanlarımız
  mine.push(...(isMob ? ['.sectionTitleText::after'] : ['.logo::after', '.logo-container::after', '.sectionTitle::before', '.sectionTitle::after']));

  add(`/* ================================================================
   YILBAŞI 2027 — BAŞLANGIÇ (${isMob ? 'MOBİL' : 'WEB'})
   Kadife yılbaşı teması. Saf CSS; görseller jsDelivr üzerinden gelir.
   Kullanım: custom.css'in İLK satırına @import ile bağlanır (önerilen)
   ya da içeriği custom.css'e yapıştırılır. İki yolda da aynı çalışır.
   Kaldırmak için @import satırını (ya da BAŞLANGIÇ ile BİTİŞ arasını) silmek yeterli.
   ================================================================ */`);

  // 1 · Animasyonlar
  add(`
/* -- 1 · Animasyonlar (peluş oyuncak hareketi: uzun bekleme, yumuşak zıplama, sönümlü sallanma) -- */
${isMob ? '' : `@keyframes x2Hop { 0%,68%,100% { transform: translate(-50%,-50%) scale(1,1); } 72% { transform: translate(-50%,-50%) scale(1.08,.9); } 78% { transform: translate(-50%,-64%) scale(.94,1.08); } 84% { transform: translate(-50%,-50%) scale(1.06,.93); } 89% { transform: translate(-50%,-50%) scale(.98,1.03); } 94% { transform: translate(-50%,-50%) scale(1.01,.99); } }
@keyframes x2Bob { 0%,100% { transform: translate(-50%,-50%) translateY(0); } 50% { transform: translate(-50%,-50%) translateY(-2px); } }`}
@keyframes x2Bungee { 0%,78%,100% { transform: scaleY(1); } 82% { transform: scaleY(1.07); } 86% { transform: scaleY(.96); } 90% { transform: scaleY(1.03); } 94% { transform: scaleY(.99); } }
@keyframes x2WobbleL { 0%,58%,100% { transform: rotate(0deg); } 64% { transform: rotate(2.2deg); } 70% { transform: rotate(-1.4deg); } 76% { transform: rotate(.8deg); } 82% { transform: rotate(-.35deg); } 88% { transform: rotate(0deg); } }
@keyframes x2WobbleR { 0%,58%,100% { transform: rotate(0deg); } 64% { transform: rotate(-2.2deg); } 70% { transform: rotate(1.4deg); } 76% { transform: rotate(-.8deg); } 82% { transform: rotate(.35deg); } 88% { transform: rotate(0deg); } }
@keyframes x2HatBoing { 0%,72%,100% { transform: scale(1,1) rotate(0deg); } 76% { transform: scale(1.07,.88) rotate(0deg); } 81% { transform: scale(.94,1.1) rotate(-5deg); } 86% { transform: scale(1.03,.96) rotate(3deg); } 91% { transform: scale(.99,1.02) rotate(-1.5deg); } 96% { transform: scale(1,1) rotate(.5deg); } }
@keyframes x2Sprig { 0%,66%,100% { transform: rotate(0deg); } 72% { transform: rotate(-9deg); } 78% { transform: rotate(6deg); } 84% { transform: rotate(-3deg); } 90% { transform: rotate(1deg); } }
@keyframes x2Ding { 0%,52%,100% { transform: rotate(0deg); } 57% { transform: rotate(16deg); } 63% { transform: rotate(-11deg); } 69% { transform: rotate(7deg); } 75% { transform: rotate(-4deg); } 81% { transform: rotate(2deg); } 87% { transform: rotate(-.8deg); } 93% { transform: rotate(0deg); } }
@keyframes x2SwingA { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
@keyframes x2SwingB { from { transform: rotate(5deg); } to { transform: rotate(-5deg); } }
@keyframes x2SwingC { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
@keyframes x2CornerZ { from { z-index: 1000; } to { z-index: 20; } }`);

  // 2 · Logo
  const ox = f1(60 / 720 * d.lrw), oyy = f1(d.loy + 103 / 267 * d.lrh);
  add(`
/* -- 2 · Logo: kadife harfler + kırmızı-beyaz Jester şapkası (orijinal görsel kutusunda, görsel gizlenir) -- */
img.hdr-logo-bc { object-position: -99999px 0 !important;
  background: ${U('xmas2-logo-letters.webp')} left center / contain no-repeat border-box !important;${p.lift ? `
  transform: translateY(${p.lift}px) !important;` : ''} }
${isMob ? '.logo { position: relative !important; }' : `/* konumlar .logo-container'a göre — "2027" sahnesi de aynı kutuyu kullanır (bkz. 5) */
.logo-container { position: relative !important; }`}
/* Şapka: 5 sn'de bir esneyip zıplar; dönme merkezi kürk bandın ortası */
.logo::before { content: "" !important; position: absolute !important; pointer-events: none !important; z-index: 2 !important; opacity: 1 !important;
  left: ${p.img.x}px !important; top: ${p.img.y}px !important; width: ${p.img.w}px !important; height: ${p.img.h}px !important;
  background: ${U('xmas2-logo-hat.webp')} left center / contain no-repeat !important;${p.lift ? `
  translate: 0 ${p.lift}px;` : ''}
  transform-origin: ${ox}px ${oyy}px !important; animation: x2HatBoing 5s cubic-bezier(.3,.7,.4,1) 2s infinite !important; }`);
  if (isMob) {
    const cx = p.img.x + 60 / 720 * d.lrw, cy = p.img.y + d.loy + 57 / 267 * d.lrh, fw = 150, fh = 100;
    add(`/* Kutlama: şapkanın arkasında iki peluş havai fişek (4.5 sn döngü) */
.logo::after { content: "" !important; position: absolute !important; pointer-events: none !important; z-index: -1 !important;
  left: ${Math.round(cx - fw / 2)}px !important; top: ${Math.round(cy - fh / 2)}px !important; width: ${fw}px !important; height: ${fh}px !important;
  background: ${U('xmas2-fx-mob.webp')} center / contain no-repeat !important; animation: none !important; opacity: 1 !important; }`);
  }

  // 3 · Header zemini
  const lcx = Math.round(p.imgHm.x + p.img.w / 2), lcy = Math.round(p.imgHm.y + p.img.h / 2);
  const lmw = Math.round(p.img.w * 0.78), lmh = Math.round(p.img.h * 0.72);
  add(`
/* -- 3 · Header zemini: altın kadife yıldızlar + logonun arkasında koyu yumuşak gölge (içeriğin arkasında) -- */
.hdr-main-content-bc::before { content: '' !important; position: absolute !important; inset: 0 !important; z-index: -1 !important; pointer-events: none !important;
  background:
    ${U(`xmas2-stars-${svgSfx}.svg`)} ${st.off}px 0 / ${st.SW}px ${st.SH}px repeat-x,
    radial-gradient(${lmw}px ${lmh}px at ${lcx}px ${lcy}px, rgba(18,8,36,.92) 0%, rgba(18,8,36,.75) 45%, rgba(18,8,36,0) 100%) !important; }`);

  // 4 · Header altı girland + şapkalar
  add(`
/* -- 4 · Header altı: fiyonklu çam süsü + birleşim yerlerinde ışıyan Jester şapkaları (6 sn'de bir esner) -- */
.header-bc::after { content: '' !important; position: absolute !important; left: 0 !important; right: 0 !important; bottom: -${p.GH - 6}px !important; height: ${d.TH}px !important;
  pointer-events: none !important; z-index: 4 !important; /* header içeriğinin üstünde: şapkalar header'a taşar */
  background: ${U(`xmas2-hats-${svgSfx}.svg`)} 0 0 / ${d.TW}px ${d.TH}px repeat-x, ${U('xmas2-garland.webp')} 0 ${d.HT}px / ${d.GW}px ${p.GH}px repeat-x !important;
  filter: drop-shadow(0 3px 4px rgba(0,0,0,.5));
  transform-origin: 50% ${d.HT}px; animation: x2Bungee 6s cubic-bezier(.3,.7,.4,1) 1s infinite !important; }`);

  // 5 · "2027" sahnesi (yalnızca web)
  if (!isMob) {
    add(`
/* -- 5 · "2027" sahnesi: Affiliate butonu ile sağdaki butonlar arasındaki boşlukta ortalanır --
   .logo-container sağdaki grup ne kadar yer kaplarsa kaplasın kalan alanı doldurur (flex),
   bu yüzden ölçüler giriş yapılmış/yapılmamış her durumda kendiliğinden uyar. Boşluk daralınca sahne küçülür, yer kalmazsa kaybolur. */
.logo-container {
  --x2-aff: 325px; /* Affiliate butonunun sağ kenarı */
  --x2-x: calc((var(--x2-aff) + 100%) / 2 + 2.5px); /* boşluğun ortası */
  --x2-w: clamp(0px, calc(100% - var(--x2-aff) - 45px), 240px); /* "2027" yazısının genişliği */
}
@media screen and (max-width: 1366px) { .logo-container { --x2-aff: 305px; } } /* bu genişlikte platform logoyu 20px daraltıyor */
/* Kutlama: iki kadife patlangaç konfeti fırlatır, ardından 3 peluş havai fişek (4.5 sn döngü) */
.logo-container::before { content: '' !important; position: absolute !important; pointer-events: none !important; z-index: 1 !important;
  left: var(--x2-x) !important; top: 50% !important; width: calc(1.5 * var(--x2-w)) !important; aspect-ratio: 12 / 5 !important; height: auto !important;
  transform: translate(-50%,-70%);
  background: ${U('xmas2-fx.webp')} center / contain no-repeat !important; animation: none !important; }
/* Kadife altın "2027" yazısı — 4.5 sn'de bir zıplar */
.logo::after { content: '' !important; position: absolute !important; pointer-events: none !important; z-index: 3 !important;
  left: var(--x2-x) !important; top: 50% !important; width: var(--x2-w) !important; aspect-ratio: 3 / 1 !important; height: auto !important;
  transform: translate(-50%,-50%);
  background: ${U('xmas2-2027.webp')} center / contain no-repeat !important;
  filter: drop-shadow(0 0 8px rgba(251,191,36,.45)); transform-origin: 50% 100% !important; animation: x2Hop 4.5s ease-in-out infinite !important; }
/* Solda hediye yüklü kızak, sağda ren geyiği — yalnızca boşluk 470px ve üstüyse (aksi halde genişlik 0 olur, görünmez) */
.logo-container::after { content: '' !important; position: absolute !important; pointer-events: none !important; z-index: 0 !important;
  left: var(--x2-x) !important; top: 60% !important; height: 56px !important;
  width: min(calc(1.5 * var(--x2-w) + 104px), max(0px, calc((100% - 789.5px) * 9999))) !important;
  background: ${U('xmas2-sleigh.webp')} left bottom / auto 44px no-repeat, ${U('xmas2-reindeer.webp')} right bottom / auto 48px no-repeat !important;
  opacity: 1 !important; filter: drop-shadow(0 3px 4px rgba(0,0,0,.45));
  animation: x2Bob 2.6s ease-in-out infinite !important; }`);
  }

  // 6 · Banner köşe süsleri
  const cw = p.cw, hl = Math.round(cw * 603 / 900), off = p.off;
  add(`
/* -- ${isMob ? 5 : 6} · Banner köşe süsleri (sol ve sağ üst köşe) --
   Sayfa en üstteyken en üst katmanda; 12px kaydırınca sabit header'ın altına iner (kaydırmaya bağlı animasyonu
   desteklemeyen tarayıcıda hep z-index 20'de kalır, görüntü bozulmaz). */
.hm-row-bc.has-slider { position: relative !important; }
.hm-row-bc.has-slider::before { content: '' !important; position: absolute !important; pointer-events: none !important; z-index: 20;
  top: ${off.t}px !important; left: ${off.s}px !important; width: ${cw}px !important; height: ${hl}px !important;
  background: ${U('xmas2-corner-l.webp')} left top / contain no-repeat !important;
  transform-origin: 0 0 !important; filter: drop-shadow(0 6px 10px rgba(0,0,0,.4));
  animation: x2WobbleL 7s cubic-bezier(.3,.7,.4,1) infinite, x2CornerZ linear both !important;
  animation-timeline: auto, scroll(root) !important; animation-range: normal, 0px 12px !important; }
.hm-row-bc.has-slider::after { content: '' !important; position: absolute !important; pointer-events: none !important; z-index: 20;
  top: ${off.t}px !important; right: ${off.s}px !important; width: ${cw}px !important; height: ${hl}px !important;
  background: ${U('xmas2-corner-r.webp')} right top / contain no-repeat !important;
  transform-origin: 100% 0 !important; filter: drop-shadow(0 6px 10px rgba(0,0,0,.4));
  animation: x2WobbleR 7s cubic-bezier(.3,.7,.4,1) 1.4s infinite, x2CornerZ linear both !important;
  animation-timeline: auto, scroll(root) !important; animation-range: normal, 0px 12px !important; }`);

  // 7 · Halatlardan sarkan süsler
  const k = cw / 300;
  const CORNER = {
    L: [{ host: '.hm-row-bc.has-slider .slider-bc::before', x: 156, y: 40, len: 92, o: 'star', w: 50, h: 44, sw: 'x2SwingA 3.3s', d: -0.4, n: 'sol köşe: yıldız' },
        { host: '.hm-row-bc.has-slider > .hm-row-bc-inner::before', x: 47, y: 180, len: 190, o: 'ball', w: 52, h: 48, sw: 'x2SwingC 4.6s', d: -1.9, n: 'sol köşe: kırmızı top' }],
    R: [{ host: '.hm-row-bc.has-slider .slider-bc::after', x: 156, y: 40, len: 84, o: 'sock', w: 46, h: 57, sw: 'x2SwingB 3.7s', d: -1.2, n: 'sağ köşe: çorap' },
        { host: '.hm-row-bc.has-slider > .hm-row-bc-inner::after', x: 47, y: 180, len: 176, o: 'disco2', w: 50, h: 45, sw: 'x2SwingC 4.9s', d: -3.1, n: 'sağ köşe: disko topu' }],
  };
  const MID_R = [
    { host: '.hm-row-bc.has-slider .slider-bc > :first-child::before', pct: 44, len: 74, o: 'bells', w: 60, h: 56, sw: 'x2SwingB 3.4s', d: -0.8, n: 'orta: çanlar' },
    { host: '.hm-row-bc.has-slider .slider-bc > :first-child::after', pct: 52.5, len: 80, o: 'gift', w: 64, h: 60, sw: 'x2SwingA 3.9s', d: -2.2, n: 'orta: hediye kutusu' },
  ];
  const ORN_AR = { ball: 72 / 79, disco2: 68 / 75, star: 64 / 72, bells: 80 / 86, gift: 72 / 78, sock: 80 / 65 };
  // halat, süsün üst 1/3'üne kadar iner (ucu süsün altından görünmez)
  const ORN = (r, w, h, len, kk) => { const rw = 4.5 * kk, rl = 1095 * rw / 16, dh = w * ORN_AR[r.o], y = (len + h - dh) + dh / 3 - rl;
    return `width: ${f1(w)}px !important; height: ${f1(len + h)}px !important;
  background: ${U(`xmas2-orn-${r.o}.webp`)} center bottom / ${f1(w)}px auto no-repeat, ${U('xmas2-rope-long.webp')} center ${f1(y)}px / ${f1(rw)}px auto no-repeat !important;
  filter: drop-shadow(0 4px 5px rgba(0,0,0,.45)); transform-origin: 50% 0 !important;
  animation: ${r.sw} ease-in-out ${r.d}s infinite alternate !important;`; };
  add(`
/* -- ${isMob ? 6 : 7} · Örgü halatlardan sarkan kadife süsler: her köşede 2, ortada 2 — hepsi kendi ritminde sallanır -- */`);
  [['L', 'left'], ['R', 'right']].forEach(([key2, edge]) => CORNER[key2].forEach((r) => {
    const w = r.w * k, h = r.h * k, len = r.len * k;
    mine.push(r.host);
    add(`/* ${r.n} */
${r.host} { content: '' !important; position: absolute !important; pointer-events: none !important; z-index: 15 !important;
  top: ${f1(off.t + r.y * k)}px !important; ${edge}: ${f1(off.s + r.x * k - w / 2)}px !important; ${ORN(r, w, h, len, k)} }`);
  }));
  MID_R.forEach((r) => {
    const km = isMob ? 0.6 : 1, w = r.w * km, h = r.h * km, len = r.len * km;
    mine.push(r.host);
    add(`/* ${r.n} */
${r.host} { content: '' !important; position: absolute !important; pointer-events: none !important; z-index: 15 !important;
  top: 0 !important; left: calc(${r.pct}% - ${f1(w / 2)}px) !important; ${ORN(r, w, h, len, km)} }`);
  });

  // 8 · Bölüm başlıkları
  add(`
/* -- ${isMob ? 7 : 8} · Bölüm başlıkları: önde çam dalı, ${isMob ? 'arkada' : 'başlık satırında'} sarkan kadife top + disko topu -- */
.sectionTitleText::before { content: "" !important; display: inline-block !important;
  width: ${isMob ? 34 : 42}px !important; height: ${isMob ? 22 : 27}px !important; margin: -6px 8px -6px -2px !important; vertical-align: middle !important;
  background: ${U('xmas2-sprig.webp')} center / contain no-repeat !important;
  transform-origin: 10% 70%; animation: x2Sprig 5s cubic-bezier(.3,.7,.4,1) infinite; }
.hm-row-bc:nth-child(even) .sectionTitleText::before { animation-delay: -1.7s; }
.hm-row-bc:nth-child(3n) .sectionTitleText::before { animation-delay: -3.3s; }`);
  if (isMob) {
    const ROPE = 'rgba(236,198,118,.9)';
    add(`.sectionTitleText::after { content: "" !important; display: inline-block !important; vertical-align: middle !important;
  width: 46px !important; height: 30px !important; margin: -8px 0 -8px 10px !important; pointer-events: none !important;
  background:
    ${U('xmas2-orn-red.webp')} 0 9px / 22px 20px no-repeat,
    linear-gradient(${ROPE}, ${ROPE}) 11px 0 / 1px 10px no-repeat,
    ${U('xmas2-orn-disco.webp')} 26px 4px / 20px 18px no-repeat,
    linear-gradient(${ROPE}, ${ROPE}) 36px 0 / 1px 5px no-repeat !important;
  filter: drop-shadow(0 2px 3px rgba(0,0,0,.45)); transform-origin: 50% 0; animation: x2Ding 6s cubic-bezier(.3,.7,.4,1) infinite; }
.hm-row-bc:nth-child(even) .sectionTitleText::after { animation-delay: -2.4s; }
.hm-row-bc:nth-child(3n) .sectionTitleText::after { animation-delay: -4.1s; }`);
  } else {
    const g = { w: 27, h: 25, t: 7 }, v = { w: 24, h: 22, t: 3 };
    const ROPE = (t) => `linear-gradient(rgba(236,198,118,.9), rgba(236,198,118,.9)) center top / 1px ${t}px no-repeat`;
    const P = ['46%', 'calc(46% + 36px)', '57%', 'calc(57% + 34px)', '38%', 'calc(38% + 38px)'];
    add(`.sectionTitle { position: relative !important; }
.sectionTitle::before, .sectionTitle::after { content: "" !important; position: absolute !important; top: 0px !important;
  pointer-events: none !important; z-index: 2 !important; transform-origin: 50% 0;
  filter: drop-shadow(0 3px 4px rgba(0,0,0,.45)); animation: x2Ding 6s cubic-bezier(.3,.7,.4,1) infinite; }
.sectionTitle::before { left: ${P[0]} !important; width: ${g.w}px !important; height: ${g.t + g.h}px !important;
  background: ${U('xmas2-orn-red.webp')} center bottom / ${g.w}px ${g.h}px no-repeat, ${ROPE(g.t)} !important; }
.sectionTitle::after { left: ${P[1]} !important; width: ${v.w}px !important; height: ${v.t + v.h}px !important;
  background: ${U('xmas2-orn-disco.webp')} center bottom / ${v.w}px ${v.h}px no-repeat, ${ROPE(v.t)} !important;
  animation-delay: .35s; }
/* süslerin yeri ve ritmi bölümden bölüme değişir */
.hm-row-bc:nth-child(even) .sectionTitle::before { left: ${P[2]} !important; animation-delay: -2.4s; }
.hm-row-bc:nth-child(even) .sectionTitle::after { animation-delay: -2.05s; }
.hm-row-bc:nth-child(3n) .sectionTitle::before { animation-delay: -4.1s; }
.hm-row-bc:nth-child(3n) .sectionTitle::after { animation-delay: -3.75s; }
.hm-row-bc:nth-child(even) .sectionTitle::after { left: ${P[3]} !important; }
.hm-row-bc:nth-child(3n) .sectionTitle::before { left: ${P[5]} !important; }
.hm-row-bc:nth-child(3n) .sectionTitle::after { left: ${P[4]} !important; }`);
  }

  // 9 · Kart girlandları
  const GB_A = U('xmas2-bulb-a.svg'), GB_B = U('xmas2-bulb-b.svg'), GARL = U('xmas2-garland.webp');
  const cards = [
    // [seçici, pseudo, top, yan boşluk, yükseklik, position ekle?]
    ...(isMob ? [] : [['.product-banner-container-bc.product-banner-without-titles .product-banner-info-bc', '::after', -1, 4, 16, false]]),
    ['.featuredGamesVersion1 .swiper-slide', '::after', 0, 1, 14, false],
    ['.expressWidget', '::after', -1, 3, 16, false],
    ['.bbAiRecBetsItem', '::after', 0, 1, 15, false],
    ['.casino-big-win-replays-card', '::before', -1, 6, 15, false],
    isMob ? ['.tournamentsWidgetItem', '::after', 0, 1, 15, true] : ['.tournamentsWidget .swiper-slide', '::after', 0, 1, 15, false],
    ['.casinoGameItemContent', '::after', 0, 0, 13, false],
    ['.casinoRandomGameWidget', '::after', -1, 6, 16, true],
    ['.casino-live-wins', '::after', -1, 4, 16, true],
  ];
  add(`
/* -- ${isMob ? 8 : 9} · Kartların üstünde küçük çam süsü + kavislerin birleştiği yerde yanıp sönen beyaz lamba --
   Süs tam kavis sayısına yuvarlanır (round): kartın iki ucunda yarım kavis kalmaz.
   Uçlardaki yarım lambalar padding + content-box ile gizlenir. Yan yana kartlar ters sırayla yanar. */`);
  const needPos = cards.filter((c) => c[5]).map((c) => c[0]);
  if (needPos.length) add(`${needPos.join(',\n')} { position: relative !important; }`);
  cards.forEach(([sel, ps, top, side, h]) => {
    mine.push(`${sel}${ps}`);
    const sh = Math.round((isMob ? 0.85 : 1) * h * 1.55), tw = Math.round(sh * 294 / 96), pad = Math.ceil(sh * 30 / 96) + 1;
    add(`${sel}${ps} { content: "" !important; position: absolute !important; pointer-events: none !important; z-index: 6 !important; box-sizing: border-box !important;
  top: ${top}px !important; left: ${side}px !important; right: ${side}px !important; height: ${sh}px !important; padding: 0 ${pad}px !important;
  background: ${GB_A} 0 0 / ${tw}px ${sh}px round no-repeat border-box content-box, ${GARL} 0 0 / ${tw}px ${sh}px round no-repeat border-box border-box !important;
  -webkit-mask: none; mask: none; filter: drop-shadow(0 2px 2px rgba(10,5,30,.45));
  transform-origin: 50% 0; transition: transform .5s cubic-bezier(.34,1.8,.5,1); }
${sel}:nth-child(2n)${ps} { background-image: ${GB_B}, ${GARL} !important; }
${sel}:hover${ps} { transform: scaleY(1.18); }`);
  });

  // 10 · Dönen border'lar
  const rc = recolor(liveFile);
  add(`
/* -- ${isMob ? 9 : 10} · Dönen border'lar: mor (#b576fa) yerine gold-şampanya (#f6e3b0) --
   custom.css'teki ${rc.length} kuralın yalnızca renk içeren satırları burada yeniden yazılır.
   Seçiciler aynı; sondaki :not(x2) hiçbir elemanı dışlamaz, yalnızca bu kuralların orijinallerini
   dosya sırasından bağımsız olarak ezmesini sağlar. Tema kaldırılınca border'lar eski mor rengine döner. */`);
  rc.forEach((r) => add(r));

  // 11 · Hareket azaltma
  add(`
/* -- ${isMob ? 10 : 11} · Hareket azaltma: işletim sisteminde "hareketi azalt" açıksa tema animasyonları durur -- */
@media (prefers-reduced-motion: reduce) {
  ${mine.join(',\n  ')} { animation: none !important; transition: none !important; }
}

/* ================ YILBAŞI 2027 — BİTİŞ (${isMob ? 'MOBİL' : 'WEB'}) ================ */`);
  return { css, nRecolor: rc.length };
}

async function writeCSS() {
  const prettier = require('prettier');
  const hash = process.env.ASSET_HASH, live = process.env.LIVE_DIR;
  if (!hash || !live) throw new Error('ASSET_HASH ve LIVE_DIR gerekli');
  const A2 = `https://cdn.jsdelivr.net/gh/cosmic-bandit/joker-asset-ii@${hash}/xmas/alt2/`;
  for (const key of ['web', 'mobile']) {
    const { css, nRecolor } = buildCSS(key, A2, path.join(live, `live-${key}.css`));
    const pretty = await prettier.format(css, { parser: 'css', printWidth: 160 });
    const file = path.join(OUT, `yilbasi-2027-${key}.css`);
    fs.writeFileSync(file, pretty);
    console.log(path.basename(file), pretty.length, 'bayt |', pretty.split('\n').length, 'satır | border kuralı:', nRecolor);
  }
}

const cmd = process.argv[2];
if (cmd === 'svg') writeSVGs();
else if (cmd === 'css') writeCSS().catch((e) => { console.error(e); process.exit(1); });
else console.log('kullanım: node build.js svg | css');
