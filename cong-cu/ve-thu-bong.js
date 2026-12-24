// Vẽ thú bông & đồ chơi MẪU bằng canvas (hình gốc, không dùng nhân vật có bản quyền).
// Chạy trong trình duyệt, được gọi bởi tao-anh.py. Khung vẽ 1000 x 1100.
let S = 7;
const R = () => { S = (S * 16807) % 2147483647; return S / 2147483647; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgb = (c, k = 1, a = 1) => `rgba(${c.map(v => Math.max(0, Math.min(255, v * k)) | 0).join(',')},${a})`;
let g;

// Một khối lông: elip, có thể thuôn đầu (t), xoay (r), độ dài lông (l)
function F(x, y, rx, ry, mau, o = {}) {
  const { r = 0, t = 0, l = 13, d = 1, sh = .34, xoan = 0 } = o, c = hex(mau);
  const P = (u, v) => { const k = 1 - t * (1 - v) / 2; return [u * rx * k, v * ry]; };
  const duong = (n = 1) => { g.beginPath(); for (let a = 0; a <= 64; a++) { const q = a / 64 * 6.2832, p = P(Math.cos(q) * n, Math.sin(q) * n); a ? g.lineTo(...p) : g.moveTo(...p); } g.closePath(); };
  g.save(); g.translate(x, y);
  if (sh) { g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(5, 16); g.rotate(r); g.filter = 'blur(18px)'; g.fillStyle = `rgba(50,20,50,${sh})`; duong(1.03); g.fill(); g.restore(); }
  g.rotate(r); g.fillStyle = rgb(c, .8); duong(.985); g.fill();
  const cr = Math.cos(r), sr = Math.sin(r), n = rx * ry * .085 * d / Math.max(.55, l / 13);
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = R() * 6.2832, q = Math.sqrt(R()), u = Math.cos(a) * q, v = Math.sin(a) * q, p = P(u, v);
    const wx = u * cr - v * sr, wy = u * sr + v * cr, nz = Math.sqrt(Math.max(0, 1 - q * q));
    const sang = .70 + .40 * Math.max(0, -.42 * wx - .55 * wy + .72 * nz) + .05 * nz + (R() - .5) * .13;
    // hướng lông: toả ra ngoài và rủ xuống
    let hx = u + (R() - .5) * .9, hy = v + (R() - .5) * .9; hx += .45 * sr; hy += .45 * cr;
    const m = Math.hypot(hx, hy) || 1, L = l * (.55 + R() * .75) * (.55 + .45 * q);
    hx = hx / m * L; hy = hy / m * L;
    g.strokeStyle = rgb(c, sang, .85); g.lineWidth = 1.1 + R() * 1.5;
    g.beginPath(); g.moveTo(p[0], p[1]);
    if (xoan) g.arc(p[0], p[1], L * .5, a, a + 4); else g.quadraticCurveTo(p[0] + hx * .5 + (R() - .5) * 4, p[1] + hy * .5, p[0] + hx, p[1] + hy);
    g.stroke();
  }
  g.restore();
}
function muot(x, y, rx, ry, mau, o = {}) { // khối trơn: nhung, vải, nhựa, gỗ
  const { r = 0, sh = .3, bong = .25, t = 0 } = o, c = hex(mau); g.save(); g.translate(x, y); g.rotate(r);
  g.shadowColor = `rgba(50,20,50,${sh})`; g.shadowBlur = 14; g.shadowOffsetY = 6;
  const G = g.createRadialGradient(-rx * .35, -ry * .45, 1, 0, 0, Math.max(rx, ry) * 1.15);
  G.addColorStop(0, rgb(c, 1 + bong)); G.addColorStop(.45, rgb(c)); G.addColorStop(1, rgb(c, .72));
  g.fillStyle = G; g.beginPath();
  for (let a = 0; a <= 64; a++) { const q = a / 64 * 6.2832, v = Math.sin(q), k = 1 - t * (1 - v) / 2; g.lineTo(Math.cos(q) * rx * k, v * ry); }
  g.fill(); g.restore();
}
function hop(x, y, w, h, mau, o = {}) { // hộp gỗ/nhựa bo góc
  const { r = 0, bk = 14, van = 0, sh = .28 } = o, c = hex(mau); g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(r);
  g.shadowColor = `rgba(50,20,50,${sh})`; g.shadowBlur = 16; g.shadowOffsetY = 8;
  const G = g.createLinearGradient(-w / 2, -h / 2, w / 4, h / 2); G.addColorStop(0, rgb(c, 1.12)); G.addColorStop(1, rgb(c, .86));
  g.fillStyle = G; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, bk); g.fill(); g.shadowColor = 'transparent'; g.clip();
  if (van) for (let i = 0; i < h / 7; i++) { g.strokeStyle = rgb(c, .72, .12 + R() * .14); g.lineWidth = 1 + R() * 2; const y0 = -h / 2 + R() * h; g.beginPath(); g.moveTo(-w / 2, y0); g.bezierCurveTo(-w / 5, y0 + R() * 16 - 8, w / 5, y0 + R() * 16 - 8, w / 2, y0 + R() * 8); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 5; g.beginPath(); g.roundRect(-w / 2 + 2, -h / 2 + 2, w, h, bk); g.stroke();
  g.restore();
}
const net = (pts, mau, w = 6) => { g.save(); g.strokeStyle = mau; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); g.stroke(); g.restore(); };
function mat(x, y, s = 1) { muot(x, y, 19 * s, 21 * s, '#2a1a26', { bong: .9, sh: .35 }); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 6 * s, y - 8 * s, 5.5 * s, 0, 7); g.arc(x + 6 * s, y + 7 * s, 2.4 * s, 0, 7); g.fill(); }
const matNgu = (x, y, s = 1) => net([x - 22 * s, y - 4 * s, x, y + 20 * s, x + 22 * s, y - 4 * s], '#3a2434', 7 * s);
const ma = (x, y, c = '#ff8f9f') => { g.save(); g.filter = 'blur(9px)'; g.globalAlpha = .55; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 32, 21, 0, 0, 7); g.fill(); g.restore(); };
function mieng(x, y, s = 1, mui = '#5b3140') { muot(x, y, 21 * s, 14 * s, mui, { bong: .7, sh: .2 }); net([x, y + 12 * s, x, y + 20 * s, x, y + 26 * s], '#5b3140', 5 * s); net([x - 24 * s, y + 25 * s, x - 13 * s, y + 42 * s, x, y + 26 * s, x + 13 * s, y + 42 * s, x + 24 * s, y + 25 * s], '#5b3140', 5 * s); }
function no(x, y, s, mau) { // nơ ruy băng
  const c = hex(mau); const canh = d => { g.save(); g.translate(x, y); g.scale(d * s, s); g.shadowColor = 'rgba(50,20,50,.35)'; g.shadowBlur = 14; g.shadowOffsetY = 7;
    const D = g.createLinearGradient(0, 0, 60, 130); D.addColorStop(0, rgb(c, .8)); D.addColorStop(1, rgb(c, 1.05)); g.fillStyle = D; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(20, 40, 30, 80, 38, 132); g.lineTo(62, 112); g.lineTo(88, 118); g.bezierCurveTo(70, 70, 40, 30, 0, 0); g.fill();
    const G = g.createLinearGradient(0, 0, 120, 0); G.addColorStop(0, rgb(c, .66)); G.addColorStop(.5, rgb(c, 1.14)); G.addColorStop(1, rgb(c, .9)); g.fillStyle = G; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(40, -70, 118, -84, 122, -30); g.bezierCurveTo(128, 30, 110, 64, 70, 48); g.bezierCurveTo(40, 38, 18, 18, 0, 0); g.fill(); g.restore(); };
  canh(1); canh(-1); muot(x, y, 25 * s, 28 * s, mau, { bong: .3 });
}
function khan(x, y, w, mau) { hop(x - w / 2, y - 30, w, 62, mau, { bk: 31 }); hop(x + w * .12, y + 6, 62, 150, mau, { bk: 12, r: -.1 }); for (let i = 0; i < 6; i++) net([x + w * .12 + 14 + i * 9, y + 150, x + w * .12 + 16 + i * 9, y + 166, x + w * .12 + 17 + i * 9, y + 176], mau, 5); }
function la(x, y, s, r, mau = '#4d9a4a') { muot(x, y, 34 * s, 15 * s, mau, { r }); net([x - 26 * s * Math.cos(r), y - 26 * s * Math.sin(r), x, y, x + 26 * s * Math.cos(r), y + 26 * s * Math.sin(r)], 'rgba(255,255,255,.5)', 3); }

// Thân ngồi chung: chân, thân, tay
function than(m, bung, o = {}) {
  const f = { l: o.l || 13, xoan: o.xoan };
  F(500, 800, 205, 225, m, { t: .3, ...f });
  if (bung) F(500, 835, 132, 158, bung, { t: .2, sh: .08, ...f });
  F(322, 965, 108, 98, m, f); F(678, 965, 108, 98, m, f);
  const de = o.de || bung || '#f3c9b5'; muot(318, 972, 62, 64, de, { sh: .12, bong: .06 }); muot(682, 972, 62, 64, de, { sh: .12, bong: .06 });
  if (o.dem) for (const x of [318, 682]) { for (const [a, b] of [[-26, -30], [0, -40], [26, -30]]) muot(x + a, 972 + b, 11, 12, o.dem, { sh: 0, bong: .1 }); muot(x, 985, 27, 22, o.dem, { sh: 0, bong: .1 }); }
  F(312, 765, 66, 138, o.tay || m, { r: .42, ...f }); F(688, 765, 66, 138, o.tay || m, { r: -.42, ...f });
}
const doi = f => { f(-1); f(1); };
const dau = {
  gau(p) { doi(d => { F(500 + d * 185, 262, 84, 84, p.m, { l: p.l }); F(500 + d * 185, 270, 48, 48, p.p, { l: 8, sh: .1 }); }); F(500, 420, 262, 232, p.m, { l: p.l }); F(500, 498, 112, 86, p.p, { l: 9, sh: .12 }); mat(385, 412, 1.1); mat(615, 412, 1.1); mieng(500, 462, 1.35); ma(330, 490); ma(670, 490); },
  tho(p) { F(385, 170, 62, 190, p.m, { r: -.12, l: p.l }); muot(385, 185, 31, 142, p.p, { r: -.12, sh: .08, bong: .05 }); F(640, 190, 62, 180, p.m, { r: .38, l: p.l }); muot(638, 200, 31, 134, p.p, { r: .38, sh: .08, bong: .05 }); F(500, 432, 245, 215, p.m, { l: p.l }); mat(392, 430, 1.1); mat(608, 430, 1.1); mieng(500, 472, 1.1, '#ef8fa3'); ma(338, 500); ma(662, 500); },
  meo(p) { doi(d => { F(500 + d * 170, 240, 92, 116, p.m, { t: .82, r: d * .32, l: p.l }); muot(500 + d * 168, 262, 44, 64, '#f4b3b8', { t: .8, r: d * .32, sh: .05, bong: .05 }); }); F(500, 428, 265, 212, p.m, { l: p.l }); for (const x of [-52, 0, 52]) F(500 + x, 268 + Math.abs(x) * .22, 14, 46, p.s, { sh: 0, l: 9 }); doi(d => { for (const y of [0, 42]) F(500 + d * 222, 430 + y, 40, 12, p.s, { sh: 0, l: 9, r: d * .15 }); }); F(500, 500, 104, 72, '#fff6ea', { l: 9, sh: .08 }); mat(382, 420, 1.15); mat(618, 420, 1.15); mieng(500, 470, 1.1, '#ef8fa3'); ma(330, 498); ma(670, 498); },
  de(p) { doi(d => { for (let i = 0; i < 6; i++) muot(500 + d * (88 + i * 13 + i * i * 1.5), 238 - i * 27, 36 - i * 4, 25 - i * 1.8, i % 2 ? '#d9a864' : '#c99450', { r: d * .45, sh: .18 }); F(500 + d * 262, 372, 108, 50, p.m, { r: d * .36, l: p.l }); muot(500 + d * 268, 380, 70, 25, p.p, { r: d * .36, sh: .06, bong: .05 }); }); F(500, 652, 56, 92, p.m, { t: -.5, l: 20 }); F(500, 420, 228, 232, p.m, { l: p.l }); F(500, 512, 122, 96, p.p2, { l: 8, sh: .1 }); for (const [x, y] of [[-50, 232], [0, 215], [50, 232], [-22, 258], [26, 262]]) F(500 + x, y, 46, 40, p.m, { l: 18, sh: .12 }); mat(396, 402, 1.12); mat(604, 402, 1.12); mieng(500, 482, 1.2, '#d8798a'); ma(350, 484); ma(650, 484); },
  cuu(p) { doi(d => { F(500 + d * 238, 420, 92, 42, p.p, { r: d * .5, l: 6 }); }); F(500, 440, 196, 200, p.p, { l: 6 }); for (let i = 0; i < 13; i++) { const a = Math.PI + i / 12 * Math.PI; F(500 + Math.cos(a) * 205, 375 + Math.sin(a) * 150, 66, 62, p.m, { l: 15, xoan: 1, sh: .2 }); } for (const [x, y] of [[-110, 290], [-40, 262], [40, 262], [110, 290], [0, 306]]) F(500 + x, y, 66, 56, p.m, { l: 15, xoan: 1, sh: .16 }); matNgu(405, 440, 1.25); matNgu(595, 440, 1.25); mieng(500, 492, 1.05, '#c96f7e'); ma(366, 505); ma(634, 505); },
  heo(p) { doi(d => { F(500 + d * 172, 250, 84, 96, p.m, { t: .75, r: d * .62, l: p.l }); muot(500 + d * 170, 262, 42, 54, p.p, { t: .7, r: d * .62, sh: .05, bong: .05 }); }); F(500, 425, 268, 226, p.m, { l: p.l }); mat(372, 400, 1.05); mat(628, 400, 1.05); muot(500, 474, 86, 62, p.p, { bong: .12 }); doi(d => muot(500 + d * 30, 474, 13, 20, '#b4506a', { sh: 0 })); net([452, 556, 500, 592, 548, 556], '#8c3c52', 6); ma(318, 486, '#ff6f8d'); ma(682, 486, '#ff6f8d'); },
  vit(p) { for (const [x, r] of [[-26, -.4], [4, 0], [32, .4]]) F(500 + x, 188, 17, 52, p.m, { r, l: 16 }); F(500, 408, 240, 226, p.m, { l: p.l }); mat(388, 392, 1.1); mat(612, 392, 1.1); muot(500, 482, 104, 34, '#f0852d', { bong: .3 }); muot(500, 462, 114, 36, '#ff9d3f', { bong: .25 }); ma(338, 470); ma(662, 470); },
  long(p) { for (const [x, y, s] of [[500, 148, 1.1], [398, 178, .85], [602, 178, .85]]) F(x, y, 52 * s, 74 * s, p.s, { t: .85, l: 8, r: (x - 500) * .0035 }); F(500, 388, 236, 206, p.m, { l: p.l }); F(500, 492, 198, 122, p.m, { l: p.l, sh: .1 }); doi(d => muot(500 + d * 34, 452, 9, 12, '#3f7a4d', { sh: 0 })); mat(378, 380, 1.15); mat(622, 380, 1.15); net([404, 520, 500, 588, 596, 520], '#2f6340', 7); doi(d => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(500 + d * 44, 550); g.lineTo(500 + d * 62, 574); g.lineTo(500 + d * 76, 540); g.fill(); }); ma(332, 478); ma(668, 478); },
  capy(p) { doi(d => F(500 + d * 178, 262, 48, 48, p.p, { l: 8 })); F(500, 395, 232, 196, p.m, { l: p.l, t: .1 }); F(500, 500, 172, 120, p.p2, { l: 9, sh: .12, t: .1 }); doi(d => muot(500 + d * 44, 452, 17, 11, '#4b2f25', { r: d * .5, sh: .1 })); net([500, 478, 500, 505, 500, 522, 474, 552, 446, 536], '#4b2f25', 6); net([500, 522, 526, 552, 554, 536], '#4b2f25', 6); matNgu(362, 398, 1.25); matNgu(638, 398, 1.25); ma(322, 455); ma(678, 455); muot(500, 158, 78, 70, '#ff9a2e', { bong: .3 }); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(200,95,10,.35)'; g.beginPath(); g.arc(500 + (R() - .5) * 110, 160 + (R() - .5) * 90, 2.2, 0, 7); g.fill(); } la(530, 88, 1, -.4); },
};
const BO = {
  gau: { m: '#c98a52', p: '#f0cfa4', l: 15 }, kem: { m: '#f6e6cf', p: '#fff8ee', l: 20 }, tho: { m: '#fbe3e4', p: '#f5a9b8', l: 15 },
  meo: { m: '#aeb4c4', s: '#6f7690', p: '#fff6ea', l: 12 }, de: { m: '#fff4e2', p: '#f5b9a8', p2: '#ffe3c6', l: 16 }, cuu: { m: '#fffaf0', p: '#e8bd92' },
  heo: { m: '#ffb6c6', p: '#ff8fa8', l: 8 }, vit: { m: '#ffd84a', l: 12 }, long: { m: '#86cf8e', s: '#f7b63e', p: '#e9f6c8', l: 8 }, capy: { m: '#a8714a', p: '#8a5836', p2: '#8f5e3d', l: 14 },
};
const vong = (y = 150) => { g.save(); g.strokeStyle = '#c9a04a'; g.lineWidth = 15; g.shadowColor = 'rgba(50,20,50,.4)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.beginPath(); g.arc(500, y - 78, 62, 0, 7); g.stroke(); g.strokeStyle = '#f2d78d'; g.lineWidth = 4; g.beginPath(); g.arc(498, y - 80, 62, 2.6, 4.9); g.stroke(); g.restore(); hop(482, y - 26, 36, 70, '#d9b25d', { bk: 10 }); };
dau.kem = dau.gau;
const con = (k, bung, o = {}, sau = () => {}) => () => { const p = BO[k]; than(o.m || p.m, bung, { l: p.l, ...o }); dau[k](p); sau(); };
const mini = (k, dy, sau = () => {}) => () => { const p = BO[k]; hop(488, 150, 24, 330, '#e0283f', { bk: 10 }); vong(); g.save(); g.translate(150, 170 + dy); g.scale(.7, .7); dau[k](p); sau(); g.restore(); };
const mk = (x, y, s = 1) => { mat(x - 62 * s, y, s); mat(x + 62 * s, y, s); net([x - 24 * s, y + 22 * s, x, y + 46 * s, x + 24 * s, y + 22 * s], '#3a2434', 7 * s); ma(x - 108 * s, y + 34 * s); ma(x + 108 * s, y + 34 * s); };

const HINH = {
  'de-mui': con('de', '#ffffff', { de: '#f5b9a8' }, () => no(500, 672, 1.25, '#e0283f')),
  'cuu-may': con('cuu', null, { m: '#fffaf0', xoan: 1, l: 15, tay: '#fffaf0', de: '#e8bd92' }, () => khan(500, 662, 330, '#6a4bb0')),
  'gau-mat': con('gau', '#f0cfa4', { dem: '#b06f3c' }, () => no(500, 664, 1.1, '#e0283f')),
  'gau-kem': con('kem', '#fffaf2', { dem: '#e6c49c' }, () => khan(500, 662, 340, '#2f9e8f')),
  'tho-dao': con('tho', '#fff7f5', { dem: '#f5a9b8' }, () => no(500, 662, .95, '#8a63d2')),
  'meo-muop': con('meo', '#fff6ea', { dem: '#f4b3b8' }, () => { muot(500, 690, 34, 34, '#f7c23c', { bong: .5 }); net([500, 690, 500, 702, 500, 716], '#8a5a10', 6); }),
  'long-la': con('long', '#e9f6c8', { de: '#e9f6c8' }),
  'capy-cam': con('capy', '#c79468', { de: '#7a4c30' }),
  'heo-ung': con('heo', '#ffd3dc', { de: '#ff8fa8' }),
  'vit-bo': con('vit', '#ffe98f', { de: '#ff9d3f' }, () => khan(500, 640, 320, '#3f7fd6')),
  'ca-map'() { F(850, 590, 62, 150, '#6fa9d8', { t: .8, l: 7, r: .7 }); F(862, 760, 58, 122, '#6fa9d8', { t: .8, l: 7, r: 2.3 }); F(500, 480, 78, 150, '#6fa9d8', { t: .85, l: 7, r: .35 }); F(480, 690, 400, 190, '#7bb5e3', { l: 7 }); F(440, 770, 320, 104, '#f8fbff', { l: 7, sh: 0 }); F(560, 830, 66, 132, '#6fa9d8', { t: -.8, l: 7, r: -.7 }); mat(240, 660, 1.2); mat(390, 660, 1.2); net([222, 742, 312, 812, 408, 742], '#34516b', 7); for (const x of [272, 312, 352]) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 14, 768 - Math.abs(x - 312) * .1); g.lineTo(x, 794 - Math.abs(x - 312) * .1); g.lineTo(x + 14, 768 - Math.abs(x - 312) * .1); g.fill(); } for (const x of [610, 645, 680]) net([x, 640, x - 16, 680, x, 720], '#4b83b0', 6); ma(190, 740); ma(446, 740); },
  'hai-cau'() { F(868, 740, 100, 52, '#e4ebf3', { l: 12, r: -.6 }); F(872, 836, 100, 50, '#e4ebf3', { l: 12, r: .35 }); F(560, 770, 330, 168, '#f3f7fb', { l: 14 }); F(330, 650, 232, 216, '#f8fbfe', { l: 14 }); F(420, 900, 128, 52, '#e4ebf3', { l: 12, r: .25 }); mat(230, 640, 1.35); mat(420, 640, 1.35); mieng(325, 690, 1.1, '#3a2b38'); for (const [x, y] of [[-1, 0], [-1, 22], [1, 0], [1, 22]]) net([325 + x * 52, 716 + y, 325 + x * 90, 714 + y, 325 + x * 122, 722 + y * 1.5], '#a9b4c2', 4); ma(182, 712); ma(470, 712); },
  'banh-chung'() { F(500, 640, 345, 345, '#5f9e4c', { l: 7 }); g.save(); g.globalCompositeOperation = 'destination-over'; g.restore(); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) F(500 + x * 200, 640 + y * 200, 158, 158, '#5f9e4c', { l: 7, sh: 0 }); F(500, 640, 352, 352, '#6aad55', { l: 7, sh: 0 }); for (const i of [-1, 0, 1]) if (i) { hop(500 + i * 190 - 15, 290, 30, 700, '#f3e3a1', { bk: 10, sh: .3 }); hop(150, 640 + i * 190 - 15, 700, 30, '#f3e3a1', { bk: 10, sh: .3 }); } mk(500, 610, 1.35); no(500, 330, 1.2, '#e0283f'); },
  'banh-mi'() { F(500, 660, 430, 190, '#e2a052', { l: 7, r: -.16 }); F(500, 640, 405, 150, '#eeb266', { l: 7, r: -.16, sh: 0 }); for (const x of [-235, -10, 215]) { F(500 + x, 575 - x * .16, 26, 78, '#fbe2b0', { l: 7, r: .5, sh: .15 }); } mk(480, 690, 1.15); for (const [x, y, c] of [[180, 858, '#6fb552'], [270, 868, '#6fb552'], [360, 862, '#f08a3c'], [450, 848, '#6fb552'], [545, 830, '#f08a3c'], [640, 806, '#6fb552'], [735, 776, '#6fb552']]) F(x, y - 18, 56, 34, c, { l: 6, r: -.16, sh: .2 }); },
  'khoa-de': mini('de', 0, () => no(500, 680, 1, '#e0283f')), 'khoa-capy': mini('capy', 40), 'khoa-tho': mini('tho', 70),
  'khoi-go'() { const K = (x, y, c, r = 0) => hop(x, y, 210, 210, c, { van: 1, r, bk: 18 }); K(150, 790, '#ef5b5b'); K(395, 790, '#f7c23c'); K(640, 790, '#4aa3df'); K(270, 565, '#58b56b'); K(520, 565, '#e8c08e', .03); K(395, 338, '#8a63d2', -.06); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(255, 895, 52, 0, 7); g.fill(); g.beginPath(); g.moveTo(500, 836); g.lineTo(556, 940); g.lineTo(444, 940); g.fill(); g.fillRect(700, 850, 90, 90); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * .62832, q = i % 2 ? 26 : 62; g.lineTo(375 + Math.cos(a) * q, 672 + Math.sin(a) * q); } g.fill(); g.beginPath(); g.moveTo(500, 498); g.bezierCurveTo(410, 430, 450, 380, 500, 420); g.bezierCurveTo(550, 380, 590, 430, 500, 498); g.fill(); },
  'tau-go'() { hop(110, 770, 780, 60, '#d9a15f', { van: 1 }); hop(150, 480, 250, 300, '#ef5b5b', { van: 1, bk: 20 }); hop(120, 440, 310, 56, '#8a63d2', { bk: 20 }); hop(200, 540, 150, 120, '#fff3d6', { bk: 14, sh: .1 }); hop(395, 590, 400, 190, '#4aa3df', { van: 1, bk: 40 }); hop(660, 440, 90, 160, '#f7c23c', { bk: 14 }); hop(635, 416, 140, 46, '#ef5b5b', { bk: 14 }); muot(520, 580, 46, 40, '#f7c23c'); for (const [x, s] of [[230, 88], [470, 72], [650, 72], [820, 72]]) { muot(x, 880 - (s - 72) * .8, s, s, '#58b56b', { bong: .1 }); muot(x, 880 - (s - 72) * .8, s * .55, s * .55, '#e8c08e', { sh: .1 }); muot(x, 880 - (s - 72) * .8, 15, 15, '#a9743d', { sh: .1 }); } for (const [x, y, s] of [[720, 350, 42], [786, 290, 54], [868, 222, 66]]) F(x, y, s, s * .86, '#ffffff', { l: 10, sh: .1 }); },
  'vong-chong'() { muot(500, 940, 330, 70, '#e8c08e'); const v = [['#ef5b5b', 270, 860], ['#ff9d3f', 236, 762], ['#f7c23c', 202, 668], ['#58b56b', 168, 578], ['#4aa3df', 136, 494], ['#8a63d2', 106, 416]]; for (const [c, w, y] of v) { muot(500, y, w, 58, c, { bong: .28 }); } muot(500, 322, 70, 74, '#ffd84a', { bong: .4 }); mat(474, 316, .55); mat(526, 316, .55); net([484, 340, 500, 354, 516, 340], '#3a2434', 5); },
  'dan-go'() { g.save(); g.translate(500, 660); g.rotate(-.1); g.translate(-500, -660); hop(120, 560, 760, 44, '#d9a15f', { van: 1, r: .07 }); hop(120, 740, 760, 44, '#d9a15f', { van: 1, r: -.07 }); ['#ef5b5b', '#ff9d3f', '#f7c23c', '#58b56b', '#4aa3df', '#5a6fd8', '#8a63d2'].forEach((c, i) => { const h = 440 - i * 34, x = 138 + i * 106; hop(x, 672 - h / 2, 88, h, c, { bk: 26 }); muot(x + 44, 672 - h / 2 + 40, 10, 10, '#e9e4ec', { sh: .2 }); muot(x + 44, 672 + h / 2 - 40, 10, 10, '#e9e4ec', { sh: .2 }); }); g.restore(); hop(300, 880, 430, 22, '#e8c08e', { r: -.22, bk: 11 }); muot(728, 842, 42, 42, '#ef5b5b', { bong: .4 }); },
  'xe-lua'() { hop(100, 600, 800, 230, '#e93f3f', { bk: 40 }); hop(610, 420, 280, 260, '#e93f3f', { bk: 44 }); hop(668, 466, 180, 130, '#cfeaf7', { bk: 24, sh: .1 }); hop(130, 690, 740, 34, '#ffffff', { bk: 8, sh: .05 }); for (const y of [470, 548]) hop(90, y, 520, 24, '#f7c23c', { r: -.05, bk: 12 }); for (let i = 0; i < 6; i++) hop(130 + i * 78, 470 - i * 3.6, 18, 100, '#f7c23c', { bk: 8, sh: .1 }); hop(700, 384, 100, 44, '#4aa3df', { bk: 18 }); muot(884, 760, 22, 26, '#ffd84a', { bong: .5 }); for (const x of [270, 720]) { muot(x, 846, 112, 112, '#3b2b3f', { bong: .3 }); muot(x, 846, 58, 58, '#f7c23c', { sh: .1 }); muot(x, 846, 20, 20, '#ffffff', { sh: .1 }); } },
  'ghep-hinh'() { hop(130, 330, 740, 640, '#e8c08e', { van: 1, bk: 40 }); hop(170, 370, 660, 560, '#f6dcb4', { van: 1, bk: 26, sh: .1 }); g.save(); g.translate(330, 520); g.scale(.36, .36); g.translate(-500, -420); dau.vit(BO.vit); g.restore(); g.save(); g.translate(660, 520); g.scale(.36, .36); g.translate(-500, -420); dau.heo(BO.heo); g.restore(); g.save(); g.translate(330, 785); g.scale(.36, .36); g.translate(-500, -420); dau.long(BO.long); g.restore(); g.save(); g.translate(670, 760); g.rotate(.18); g.scale(.4, .4); g.translate(-500, -400); dau.meo(BO.meo); g.restore(); },
  'co-ca-ngua'() { g.save(); g.translate(500, 660); g.transform(1, 0, 0, .82, 0, 0); hop(-380, -380, 760, 760, '#fff6e0', { bk: 30 }); const C = ['#ef5b5b', '#4aa3df', '#f7c23c', '#58b56b']; [[-350, -350], [70, -350], [-350, 70], [70, 70]].forEach(([x, y], i) => { hop(x, y, 280, 280, C[i], { bk: 24, sh: .12 }); muot(x + 140, y + 140, 92, 92, '#fff9ee', { sh: .1, bong: 0 }); }); for (let i = 0; i < 6; i++) for (const [a, b, c] of [[0, -330 + i * 50, 1], [0, 80 + i * 50, 2], [-330 + i * 50, 0, 0], [80 + i * 50, 0, 3]]) muot(a, b, 19, 19, C[c], { sh: .15 }); muot(0, 0, 44, 44, '#8a63d2'); g.restore(); const N = (x, y, c) => { muot(x, y + 62, 40, 18, c); hop(x - 24, y - 20, 48, 84, c, { bk: 18, sh: .2 }); muot(x + 10, y - 34, 40, 25, c, { r: .35 }); muot(x - 14, y - 58, 9, 17, c, { r: -.2, sh: .1 }); muot(x + 14, y - 40, 5, 5, '#2a1a26', { sh: 0 }); }; N(290, 420, '#d83c3c'); N(705, 420, '#2f86c4'); N(300, 850, '#e0a41c'); N(700, 850, '#3b9a50'); hop(556, 596, 92, 92, '#ffffff', { bk: 18, r: .3 }); for (const [x, y] of [[602, 642], [580, 620], [624, 664]]) { g.fillStyle = '#e0283f'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } },
};
function veHinh(ten, canvas) { S = 7 + ten.length * 131; canvas.width = 1000; canvas.height = 1100; g = canvas.getContext('2d'); g.save(); g.translate(0, 20); HINH[ten](); g.restore(); }
