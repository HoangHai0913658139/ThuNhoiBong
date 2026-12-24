// Dựng toàn bộ website từ du-lieu/ + nguon/ ra thư mục web/. Chạy: node dung-trang.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const C = require('./nguon/chung.js'), { e, tien } = C;
const doc = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const shop = JSON.parse(doc('du-lieu/cua-hang.json')), tatCa = JSON.parse(doc('du-lieu/san-pham.json'));
const RA = path.join(__dirname, 'web');

const loi = C.kiemTra(tatCa, shop);
for (const p of tatCa) for (const a of [p.anh, ...(p.anhPhu || [])]) if (!fs.existsSync(path.join(__dirname, 'nguon/anh', a || '?'))) loi.push(`${p.ten}: thiếu file ảnh nguon/anh/${a}`);
if (loi.length) { console.error('KHÔNG DỰNG ĐƯỢC TRANG:\n- ' + loi.join('\n- ')); process.exit(1); }
const sp = tatCa.filter(p => !p.an), theoGoiY = [...sp].sort((a, b) => !!b.goiY - !!a.goiY);
const conTet = Date.now() < Date.parse('2027-02-13T00:00:00+07:00');

const gVC = shop.vanChuyen, cauPhi = `${gVC.phi ? `Phí giao ${tien(gVC.phi)} mỗi đơn${gVC.mienPhiTu > 0 ? `, miễn phí khi tiền hàng từ ${tien(gVC.mienPhiTu)}` : ''}.` : 'Miễn phí giao hàng.'}${gVC.congKenhTuCm > 0 && gVC.phiCongKenh ? ` Thú bông từ ${gVC.congKenhTuCm} cm trở lên là hàng cồng kềnh, cộng ${tien(gVC.phiCongKenh)} mỗi bé.` : ''}`;
const bam = crypto.createHash('md5').update(doc('nguon/kieu.css') + doc('nguon/ung-dung.js') + doc('nguon/quan-ly.js') + doc('nguon/chung.js') + JSON.stringify([shop, sp])).digest('hex').slice(0, 8);
const trong = s => s ? e(s) : '<mark>chủ shop chưa điền</mark>';
const icon = { tim: 'M12 20.5C5 15.5 2.5 12 2.5 8.4 2.5 5.5 4.7 3.5 7.2 3.5c2 0 3.7 1.1 4.8 3 1.1-1.9 2.8-3 4.8-3 2.5 0 4.7 2 4.7 4.9 0 3.6-2.5 7.1-9.5 12.1z', gio: 'M4 8h16l-1.6 12H5.6zM8.5 8V6.5a3.5 3.5 0 0 1 7 0V8', kinh: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21' };
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon[k]}"/></svg>`;
const nguoi = (lop, ten) => `<div class="nguoi ${lop}"><svg viewBox="0 0 64 160" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${lop === 'be'
  ? '<circle cx="32" cy="27" r="25"/><circle cx="7" cy="22" r="9"/><circle cx="57" cy="22" r="9"/><path d="M20 54h24l12 54H8z"/><path class="n" d="M22 104v46M42 104v46M18 64 5 96M46 64l13 32"/>'
  : '<circle cx="32" cy="13" r="12.5"/><path d="M19 31q13-7 26 0l2 52H17z"/><path class="n" d="M24 80v73M40 80v73M18 38 9 82M46 38l9 44"/>'}</svg><span>${ten}</span></div>`;
const thuoc = `<div class="thuoc" aria-hidden="true">${[...Array(18)].map((_, i) => `<i style="bottom:${(i * 10) / 1.8}%"${i % 5 === 0 && i ? ` data-so="${i * 10}"` : ''}></i>`).join('')}</div>`;
const sanKhau = p => `<div class="san-khau" data-san-khau>${thuoc}<div class="doi-hinh">${nguoi('be', 'Bé 1m10')}<img class="bong" src="anh/${e(p.anh)}" alt="${e(p.ten)}">${nguoi('lon', 'Người lớn 1m60')}</div></div>`;

function trang(ten, { tieuDe, moTa, than, og = '', ld = '' }) {
  if (!og || !fs.existsSync(path.join(__dirname, 'nguon/og', og + '.jpg'))) og = theoGoiY.map(p => p.slug).find(k => fs.existsSync(path.join(__dirname, 'nguon/og', k + '.jpg'))) || 'de-mui';
  const url = `${shop.diaChiWeb}/${ten === 'index' ? '' : ten + '.html'}`, l = shop.lienHe, pl = shop.phapLy;
  fs.writeFileSync(path.join(RA, ten + '.html'), `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(tieuDe)}</title><meta name="description" content="${e(moTa)}">${shop.cheDoThu ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${e(url)}"><meta property="og:type" content="website"><meta property="og:title" content="${e(tieuDe)}"><meta property="og:description" content="${e(moTa)}"><meta property="og:url" content="${e(url)}"><meta property="og:image" content="${e(shop.diaChiWeb)}/og/${og}.jpg">
<meta name="theme-color" content="#ffd84a"><link rel="icon" href="anh/khoa-de.webp"><link rel="preload" href="phong/grandstander-vietnamese-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="kieu.css?v=${bam}">${ld}</head>
<body data-trang="${ten}"><a class="nhay" href="#noi-dung">Tới nội dung</a>
${shop.cheDoThu ? '<p class="thu">Bản chạy thử: sản phẩm, giá và hình đều là mẫu, chưa nhận đơn thật.</p>' : ''}
<header><div class="bo dau"><a class="logo" href="index.html">${e(shop.ten)}</a>
<form class="tim-kiem" action="cua-hang.html" role="search"><input type="search" name="q" placeholder="Tìm gấu, thỏ, đồ chơi gỗ" aria-label="Tìm sản phẩm"><button aria-label="Tìm">${svg('kinh')}</button></form>
<a class="nut-icon" href="cua-hang.html?luu=1" aria-label="Bé đã lưu">${svg('tim')}<b data-dem="luu" hidden></b></a>
<button class="nut-icon" data-mo-gio aria-label="Mở giỏ hàng">${svg('gio')}<b data-dem="gio" hidden></b></button></div>
<nav class="bo" aria-label="Danh mục">${Object.entries(C.NHOM).filter(([k]) => sp.some(p => p.nhom === k)).map(([k, v]) => `<a href="cua-hang.html?nhom=${k}">${v}</a>`).join('')}${tet.length ? '<a class="tet" href="cua-hang.html?dip=tet">Tết Đinh Mùi</a>' : ''}<a href="index.html#chon-qua">Chọn quà giúp tôi</a></nav></header>
<main id="noi-dung">${than}</main>
<footer><div class="bo"><div><p class="logo">${e(shop.ten)}</p><p>${e(shop.moTa)}</p></div>
<div><h2>Mua hàng</h2><a href="cua-hang.html">Tất cả sản phẩm</a><a href="chinh-sach.html#giao-hang">Giao hàng</a><a href="chinh-sach.html#doi-tra">Đổi trả, hoàn tiền</a><a href="chinh-sach.html#thanh-toan">Giá và thanh toán</a><a href="chinh-sach.html#bao-mat">Bảo mật thông tin</a><a href="chinh-sach.html#khieu-nai">Khiếu nại</a></div>
<div><h2>Chủ website</h2><p>${trong(pl.tenChuQuan)}<br>Địa chỉ: ${trong(pl.diaChi)}<br>Mã số thuế: ${trong(pl.maSoThue)}${pl.soDangKyHKD ? `<br>Đăng ký hộ kinh doanh: ${e(pl.soDangKyHKD)}, cấp ngày ${e(pl.ngayCap)}` : ''}<br>Điện thoại: ${trong(l.dienThoai)}</p></div></div></footer>
${l.zalo || l.messenger ? `<div class="chat">${l.messenger ? `<a href="https://m.me/${e(l.messenger)}" target="_blank" rel="noopener">Messenger</a>` : ''}${l.zalo ? `<a href="https://zalo.me/${e(l.zalo)}" target="_blank" rel="noopener">Zalo</a>` : ''}</div>` : ''}
<dialog id="gio" aria-labelledby="gio-ten"><div class="gio-dau"><h2 id="gio-ten">Giỏ hàng</h2><button data-dong aria-label="Đóng giỏ hàng">Đóng</button></div><div id="gio-than"></div></dialog>
<div id="bao" role="status" aria-live="polite"></div>
<script src="chung.js?v=${bam}"></script><script src="du-lieu.js?v=${bam}"></script><script src="ung-dung.js?v=${bam}"></script></body></html>`);
}

fs.rmSync(RA, { recursive: true, force: true }); fs.mkdirSync(RA);
for (const d of ['anh', 'og', 'phong']) fs.cpSync(path.join(__dirname, 'nguon', d), path.join(RA, d), { recursive: true });
for (const f of ['kieu.css', 'chung.js', 'ung-dung.js', 'quan-ly.js', 'quan-ly.css']) fs.copyFileSync(path.join(__dirname, 'nguon', f), path.join(RA, f));
const { ten, lienHe, nganHang, nhanDonTuDong, vanChuyen, dichVu, cheDoThu } = shop;
fs.writeFileSync(path.join(RA, 'du-lieu.js'), 'window.TNB=' + JSON.stringify({ shop: { ten, lienHe, nganHang, nhanDonTuDong, vanChuyen, dichVu, cheDoThu }, sp }) + ';');
fs.writeFileSync(path.join(RA, '.nojekyll'), '');

const tet = conTet ? sp.filter(p => p.dip.includes('tet')) : [];
const luoi = ds => `<div class="luoi">${ds.map(C.the).join('')}</div>`;
const oChon = (ten, nhan, ds) => `<label>${nhan}<select name="${ten}">${ds.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
const GIA = [['', 'Mọi mức giá'], ['0-100000', 'Dưới 100.000đ'], ['100000-200000', '100.000đ đến 200.000đ'], ['200000-400000', '200.000đ đến 400.000đ'], ['400000-9999999', 'Trên 400.000đ']];
const TUOI = [['', 'Mọi độ tuổi'], ['1', 'Bé 1 đến 2 tuổi'], ['3', 'Bé 3 đến 5 tuổi'], ['6', 'Từ 6 tuổi và người lớn']];

// --- Trang chủ ---
const hopHero = theoGoiY.filter(p => p.tachNen && p.nhom !== 'do-choi' && p.co[p.co.length - 1].cm >= 30), nam = hopHero.filter(p => p.do === 'dai').slice(0, 1), hero = [...hopHero.filter(p => p.do !== 'dai').slice(0, 5 - nam.length), ...nam], v = shop.vanChuyen, giua = p => Math.min(1, p.co.length - 1);
const beTheu = theoGoiY.find(p => p.theuTen && p.tachNen) || theoGoiY.find(p => p.theuTen), gopY = theoGoiY.filter(p => !tet.includes(p));
trang('index', { tieuDe: `${shop.ten}: thú nhồi bông, móc khoá bông và đồ chơi cho bé`, moTa: shop.moTa, than: `
<section class="hero"><div class="bo"><div class="hero-chu"><h1>Ôm vừa vòng tay mới là đúng cỡ</h1><p>${hero.length ? '“60 cm” to cỡ nào? Chọn một bé, kéo thước, xem bé đứng cạnh em nhỏ và người lớn rồi hãy mua.' : e(shop.moTa)}</p>
${hero.length ? `<div class="dieu-khien" id="hero-chon"><div class="chon-be" role="group" aria-label="Chọn thú bông">${hero.map((p, i) => `<button data-slug="${p.slug}" aria-pressed="${!i}" aria-label="${e(p.ten)}"><img src="anh/${e(p.anh)}" alt=""></button>`).join('')}</div>
<label class="keo"><span>Cỡ</span><input type="range" min="0" max="${hero[0].co.length - 1}" value="${giua(hero[0])}" step="1" aria-label="Cỡ thú bông"></label>
<p class="ket-qua"><span><b data-ten></b><span data-co></span></span><a class="nut" data-xem href="#">Xem bé này</a></p></div>` : '<a class="nut" href="cua-hang.html">Xem tất cả sản phẩm</a>'}</div>${hero.length ? sanKhau(hero[0]) : ''}</div></section>
<section class="bo nhom" aria-label="Danh mục">${Object.keys(C.NHOM).map((k, i) => [k, sp.filter(p => p.nhom === k).pop()?.anh, i]).filter(x => x[1]).map(([k, a, i]) => `<a class="nen-${['bacha', 'troi', 'tim', 'hong'][i]}" href="cua-hang.html?nhom=${k}"><img src="anh/${e(a)}" alt="" loading="lazy"><h2>${C.NHOM[k]}</h2></a>`).join('')}</section>
${tet.length ? `<section class="tet-khoi"><div class="bo"><div class="tet-chu"><h2>Năm Mùi, rước một bé Dê về nhà</h2><p>Mùng 1 Tết Đinh Mùi là ngày 6/2/2027. Đặt thêu tên thì nên đặt sớm, sát Tết xưởng và đơn vị giao hàng đều quá tải.</p><a class="nut trang" href="cua-hang.html?dip=tet">Xem cả bộ Tết</a></div>${luoi(tet.slice(0, 4))}</div></section>` : ''}
${gopY.length ? `<section class="bo"><div class="dau-muc"><h2>Shop gợi ý</h2><a href="cua-hang.html">Xem tất cả ${sp.length} món</a></div>${luoi(gopY.slice(0, 8))}</section>` : ''}
<section class="chon-qua" id="chon-qua"><div class="bo"><h2>Không biết tặng gì? Trả lời ba câu</h2><form id="form-qua">${oChon('tuoi', 'Tặng cho ai', TUOI)}${oChon('dip', 'Nhân dịp gì', [['', 'Không nhân dịp gì'], ...Object.entries(C.DIP)])}${oChon('gia', 'Khoảng bao nhiêu tiền', GIA)}</form><div id="ket-qua-qua" aria-live="polite"></div></div></section>
${beTheu ? `<section class="bo qua"><div class="qua-hinh nen-${beTheu.nen}"><img src="anh/${e(beTheu.anh)}" alt="${e(beTheu.ten)}" loading="lazy"><span class="ten-theu" id="ten-theu">Bống</span></div><div><h2>Thêu tên lên mình bé, gói lại, kèm lời nhắn</h2><p>Thử gõ một cái tên:</p><input id="thu-ten" maxlength="12" value="Bống" aria-label="Tên muốn thêu"><dl><div><dt>Thêu tên, tối đa 12 ký tự</dt><dd>${tien(shop.dichVu.theuTen)}</dd></div><div><dt>Gói quà kèm thiệp viết tay</dt><dd>${tien(shop.dichVu.goiQua)}</dd></div></dl><p>Chọn hai dịch vụ này ở trang từng sản phẩm, trước khi thêm vào giỏ.</p></div></section>` : ''}
<section class="bo hoi"><h2>Hỏi trước khi mua</h2>
<details><summary>Phí giao hàng bao nhiêu?</summary><p>${cauPhi}</p></details>
<details><summary>Có được trả tiền khi nhận hàng không?</summary><p>Được. Riêng món có thêu tên thì chuyển khoản trước, vì thêu rồi không bán lại cho người khác được.</p></details>
<details><summary>Không vừa ý thì đổi thế nào?</summary><p>Đổi trong ${shop.doiTraNgay} ngày nếu bé còn nguyên mác. <a href="chinh-sach.html#doi-tra">Xem điều kiện đổi trả</a>.</p></details>
<details><summary>Bé dưới 3 tuổi chơi được không?</summary><p>Chỉ chọn món ghi “từ 1 tuổi”. Mắt nhựa, khoen kim loại và chi tiết nhỏ có thể gây hóc cho bé dưới 3 tuổi.</p></details></section>` });

// --- Cửa hàng ---
trang('cua-hang', { tieuDe: `Tất cả sản phẩm | ${shop.ten}`, moTa: 'Lọc thú nhồi bông và đồ chơi theo loại, độ tuổi, dịp tặng và giá.', than: `<div class="bo"><h1 id="tieu-de-loc">Tất cả sản phẩm</h1>
<form id="loc">${oChon('nhom', 'Loại', [['', 'Tất cả'], ...Object.entries(C.NHOM)])}${oChon('tuoi', 'Độ tuổi', TUOI)}${oChon('dip', 'Dịp tặng', [['', 'Mọi dịp'], ...Object.entries(C.DIP)])}${oChon('gia', 'Giá', GIA)}${oChon('xep', 'Sắp xếp', [['', 'Shop gợi ý'], ['tang', 'Giá thấp đến cao'], ['giam', 'Giá cao đến thấp'], ['to', 'Cỡ lớn nhất trước']])}</form>
<p id="so-mon" aria-live="polite">${sp.length} món</p>${luoi(theoGoiY).replace('class="luoi"', 'class="luoi" id="luoi"')}
<div id="rong" hidden><p></p><button class="nut" type="button">Xoá bộ lọc</button></div></div>` });

// --- Từng sản phẩm ---
for (const p of sp) {
  const mac = p.co[Math.min(1, p.co.length - 1)], lien = sp.filter(x => x !== p && x.nhom === p.nhom).concat(sp.filter(x => x.nhom !== p.nhom && x.dip.some(d => p.dip.includes(d)))).slice(0, 4);
  const ld = shop.cheDoThu ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.ten, description: p.ngan, image: `${shop.diaChiWeb}/og/${p.slug}.jpg`, offers: { '@type': 'AggregateOffer', priceCurrency: 'VND', lowPrice: C.giaThap(p), highPrice: Math.max(...p.co.map(c => c.gia)), offerCount: p.co.length, availability: 'https://schema.org/' + (p.conHang ? 'InStock' : 'OutOfStock') } }).replace(/</g, '\\u003c')}</script>`;
  trang('sp-' + p.slug, { tieuDe: `${p.ten}, ${C.khoangCo(p)} | ${shop.ten}`, moTa: p.ngan, og: p.slug, ld, than: `<div class="bo"><p class="duong"><a href="index.html">Trang chủ</a> / <a href="cua-hang.html?nhom=${p.nhom}">${C.NHOM[p.nhom]}</a></p>
<div class="sp" data-sp="${e(p.slug)}"><div class="sp-hinh"><div class="khung lon nen-${p.nen}${p.tachNen ? '' : ' day'}"><img id="anh-lon" src="anh/${e(p.anh)}" alt="${e(p.ten)}" width="600" height="660"></div>${p.anhPhu?.length ? `<div class="anh-nho" role="group" aria-label="Xem ảnh khác">${[p.anh, ...p.anhPhu].map((a, i) => `<button type="button" data-anh="${e(a)}" aria-pressed="${!i}" aria-label="Ảnh ${i + 1}"><img src="anh/${e(a)}" alt=""></button>`).join('')}</div>` : ''}</div>
<form class="sp-tin" id="mua"><h1>${e(p.ten)}</h1><p class="ngan">${e(p.ngan)}</p><p class="gia to" id="gia">${tien(mac.gia)}</p>
<fieldset class="co"><legend>${p.co.length > 1 ? 'Chọn cỡ' : 'Quy cách'}</legend>${p.co.map(c => `<label><input type="radio" name="cm" value="${c.cm}"${c === mac ? ' checked' : ''}><span>${C.tenCo(c)}<small>${tien(c.gia)}${c.giaCu ? ` <s>${tien(c.giaCu)}</s>` : ''}</small></span></label>`).join('')}</fieldset>
${p.theuTen ? `<label class="dv"><input type="checkbox" id="co-theu"><span>Thêu tên lên mình bé <b>+${tien(shop.dichVu.theuTen)}</b></span></label><label class="phu" hidden>Tên cần thêu<input name="theu" maxlength="12" autocomplete="off"><small>Tối đa 12 ký tự. Món thêu tên không đổi trả vì đổi ý.</small></label>` : ''}
<label class="dv"><input type="checkbox" name="goi"><span>Gói quà kèm thiệp <b>+${tien(shop.dichVu.goiQua)}</b></span></label><label class="phu" hidden>Lời nhắn trên thiệp<textarea name="thiep" maxlength="150" rows="2"></textarea></label>
<div class="hang-mua"><div class="so-luong"><button type="button" data-cong="-1" aria-label="Bớt một">−</button><input name="sl" inputmode="numeric" value="1" aria-label="Số lượng"><button type="button" data-cong="1" aria-label="Thêm một">+</button></div><button class="nut"${p.conHang ? '' : ' disabled'}>${p.conHang ? 'Thêm vào giỏ' : 'Tạm hết hàng'}</button></div>
<dl class="thong-so"><div><dt>Độ tuổi</dt><dd>Từ ${p.tuoiTu} tuổi${p.tuoiTu >= 3 ? '. Không dùng cho bé dưới 3 tuổi vì có chi tiết nhỏ.' : ''}</dd></div><div><dt>Chất liệu</dt><dd>${trong(p.chatLieu)}</dd></div><div><dt>Cách đo</dt><dd>${p.do === 'dai' ? 'Chiều dài' : 'Chiều cao'}, sai số 1 đến 3 cm</dd></div>${p.nhom !== 'do-choi' ? '<div><dt>Giặt</dt><dd>Giặt tay hoặc bỏ túi giặt chế độ nhẹ, phơi chỗ thoáng, không sấy nóng.</dd></div>' : ''}<div><dt>Xuất xứ</dt><dd>${trong(p.xuatXu)}</dd></div><div><dt>Hợp quy CR</dt><dd>${trong(p.hopQuy)}</dd></div></dl></form></div>
${p.chuyen ? `<section class="chuyen"><blockquote>${e(p.chuyen)}</blockquote></section>` : ''}
${p.tachNen && p.co[0].cm >= 20 && p.nhom !== 'do-choi' ? `<section class="do-co"><h2>Cỡ <span id="co-dang-xem">${C.doDai(mac.cm)}</span> to thế này</h2><p>Đổi cỡ ở trên, hình bên dưới đổi theo đúng tỉ lệ.</p>${sanKhau(p)}</section>` : ''}
${lien.length ? `<section><div class="dau-muc"><h2>Đi cùng cho vui</h2></div>${luoi(lien)}</section>` : ''}</div>` });
}

// --- Đặt hàng ---
trang('dat-hang', { tieuDe: `Đặt hàng | ${shop.ten}`, moTa: 'Điền thông tin nhận hàng.', than: `<div class="bo"><h1>Đặt hàng</h1><div class="dat" id="dat"><form id="form-dat" novalidate>
<label>Họ tên người nhận<input name="ten" autocomplete="name" required maxlength="60"></label><label>Số điện thoại<input name="dt" type="tel" autocomplete="tel" inputmode="tel" required maxlength="15"></label>
<label>Địa chỉ nhận hàng<textarea name="dc" autocomplete="street-address" rows="2" required maxlength="200" placeholder="Số nhà, đường, xã/phường, tỉnh/thành phố"></textarea></label><label>Ghi chú cho shop (không bắt buộc)<textarea name="gc" rows="2" maxlength="200"></textarea></label>
<fieldset class="tt"><legend>Cách trả tiền</legend><label class="dv"><input type="radio" name="tt" value="cod" checked><span>Trả tiền khi nhận hàng</span></label><label class="dv"><input type="radio" name="tt" value="ck"><span>Chuyển khoản trước</span></label><p id="ly-do-ck" hidden>Đơn có thêu tên nên cần chuyển khoản trước.</p></fieldset>
<button class="nut">Đặt hàng</button><p class="nho">Shop chỉ dùng thông tin này để giao đơn. <a href="chinh-sach.html#bao-mat">Chính sách bảo mật</a></p></form><aside id="tom-tat"></aside></div><div id="xong" hidden></div></div>` });

// --- Chính sách ---
trang('chinh-sach', { tieuDe: `Chính sách mua hàng | ${shop.ten}`, moTa: 'Giao hàng, đổi trả, thanh toán, bảo mật và khiếu nại.', than: `<div class="bo van"><h1>Chính sách mua hàng</h1>
<h2 id="giao-hang">Giao hàng</h2><p>Giao toàn quốc qua đơn vị vận chuyển. ${cauPhi} Bé cỡ lớn được hút chân không khi gửi, mở ra vỗ nhẹ và để vài giờ cho bông nở lại.</p>
<h2 id="doi-tra">Đổi trả, hoàn tiền</h2><p>Trong ${shop.doiTraNgay} ngày từ khi nhận hàng:</p><ul><li>Giao sai, rách, lỗi đường may: shop đổi mới hoặc hoàn đủ tiền, shop chịu phí gửi hai chiều.</li><li>Đổi ý: được đổi khi hàng còn nguyên mác, chưa giặt, khách chịu phí gửi.</li><li>Hàng thêu tên: chỉ đổi khi shop thêu sai hoặc hàng lỗi.</li></ul><p>Nên quay video lúc mở gói để xử lý nhanh hơn. Tiền hoàn chuyển vào tài khoản của khách trong 3 ngày làm việc sau khi shop nhận lại hàng.</p>
<h2 id="thanh-toan">Giá và thanh toán</h2><p>Giá trên web tính bằng đồng Việt Nam, chưa gồm phí giao hàng. Thuế: ${trong(shop.phapLy.giaDaGomThue)}. Trả khi nhận hàng hoặc chuyển khoản trước. Shop không bao giờ hỏi mã OTP hay mật khẩu ngân hàng.</p>
<h2 id="bao-mat">Bảo mật thông tin</h2><p>Shop nhận tên, số điện thoại, địa chỉ để giao hàng và chỉ chuyển cho đơn vị vận chuyển. Giỏ hàng, món đã lưu và thông tin người nhận của lần đặt gần nhất nằm trên chính máy của khách. Muốn xem, sửa hoặc xoá thông tin shop đang giữ, nhắn shop qua kênh liên hệ bên dưới.</p>
<h2 id="quyen">Quyền và nghĩa vụ</h2><p>Khách cung cấp đúng thông tin nhận hàng và được kiểm tra hàng khi nhận. Shop giao đúng mô tả, công bố rõ chất liệu, xuất xứ, độ tuổi phù hợp và chịu trách nhiệm với hàng lỗi. Danh sách sản phẩm mặc định xếp theo gợi ý của shop, không nhận tiền để đẩy hạng.</p>
<h2 id="khieu-nai">Khiếu nại</h2><p>Zalo: ${trong(shop.lienHe.zalo)}. Điện thoại: ${trong(shop.lienHe.dienThoai)}. Email: ${trong(shop.lienHe.email)}. Shop trả lời trong 2 ngày làm việc.</p></div>` });
trang('404', { tieuDe: `Không tìm thấy trang | ${shop.ten}`, moTa: '', than: '<div class="bo van"><h1>Trang này không còn</h1><p>Đường dẫn sai hoặc sản phẩm đã ngừng bán.</p><a class="nut" href="cua-hang.html">Xem tất cả sản phẩm</a></div>' });


// --- Trang quản lý (chủ shop tự nhập hàng) ---
fs.writeFileSync(path.join(RA, 'quan-ly.html'), `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https://raw.githubusercontent.com; connect-src https://api.github.com; base-uri 'none'; form-action 'none'"><title>Quản lý shop</title><link rel="stylesheet" href="kieu.css?v=${bam}"><link rel="stylesheet" href="quan-ly.css?v=${bam}"></head><body data-repo="${e(shop.repo)}"><header class="bo ql-dau"><a class="logo" href="index.html">${e(shop.ten)}</a><span>Quản lý</span></header><main id="ql" class="bo"></main><div id="bao" role="status" aria-live="polite"></div><script src="chung.js?v=${bam}"></script><script src="quan-ly.js?v=${bam}"></script></body></html>`);

const ds = ['', 'cua-hang.html', 'chinh-sach.html', ...sp.map(p => `sp-${p.slug}.html`)];
fs.writeFileSync(path.join(RA, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${shop.diaChiWeb}/sitemap.xml\n`);
fs.writeFileSync(path.join(RA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${ds.map(u => `<url><loc>${e(shop.diaChiWeb)}/${u}</loc></url>`).join('')}</urlset>`);
console.log(`Đã dựng ${sp.length} sản phẩm vào web/${shop.cheDoThu ? ' (chế độ chạy thử)' : ''}`);
