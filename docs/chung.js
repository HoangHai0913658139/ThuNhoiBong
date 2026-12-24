// Phần dùng chung cho cả lúc dựng trang (Node) và lúc chạy trên trình duyệt.
(function (goc, tao) { const m = tao(); if (typeof module === 'object') module.exports = m; else goc.Chung = m; })(this, function () {
  const NHOM = { 'thu-bong': 'Thú bông', 'goi-om': 'Gối ôm', 'moc-khoa': 'Móc khoá bông', 'do-choi': 'Đồ chơi cho bé' };
  const DIP = { tet: 'Tết Đinh Mùi', 'sinh-nhat': 'Sinh nhật', 'nguoi-yeu': 'Tặng người yêu', 'tot-nghiep': 'Tốt nghiệp', 'em-be': 'Quà cho em bé' };
  const e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tien = n => n.toLocaleString('vi-VN').replace(/,/g, '.') + 'đ';
  const boDau = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const doDai = cm => cm < 100 ? cm + ' cm' : cm % 100 ? '1m' + (cm % 100) / 10 : cm / 100 + ' mét';
  const tenCo = c => c.ten || doDai(c.cm);
  const khoangCo = p => p.co.length > 1 ? `${p.co[0].cm} đến ${p.co[p.co.length - 1].cm} cm` : tenCo(p.co[0]);
  const giaThap = p => Math.min(...p.co.map(c => c.gia));

  function the(p) {
    const c = p.co.find(x => x.gia === giaThap(p));
    return `<article class="the" data-slug="${e(p.slug)}">
  <a href="sp-${e(p.slug)}.html"><span class="khung nen-${e(p.nen)}"><img src="anh/${e(p.anh)}" alt="${e(p.ten)}" loading="lazy" decoding="async" width="300" height="330"><span class="mac">${e(khoangCo(p))}</span>${p.nhan ? `<span class="nhan">${e(p.nhan)}</span>` : ''}</span>
  <h3>${e(p.ten)}</h3></a>
  <p class="ngan">${e(p.ngan)}</p>
  <p class="gia">${p.co.length > 1 ? '<small>từ</small> ' : ''}${tien(c.gia)}${c.giaCu ? ` <s>${tien(c.giaCu)}</s>` : ''}${p.conHang ? '' : ' <small>tạm hết</small>'}</p>
  <button class="tim" data-tim="${e(p.slug)}" aria-pressed="false" aria-label="Lưu ${e(p.ten)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.4 2.5 5.5 4.7 3.5 7.2 3.5c2 0 3.7 1.1 4.8 3 1.1-1.9 2.8-3 4.8-3 2.5 0 4.7 2 4.7 4.9 0 3.6-2.5 7.1-9.5 12.1z"/></svg></button>
</article>`;
  }
  // Tính tiền từ dữ liệu gốc, không tin giá lưu trong giỏ của khách.
  function tinhTien(gio, sanPham, shop) {
    let hang = 0, dichVu = 0, congKenh = 0; const dong = [];
    for (const g of gio) {
      const p = sanPham.find(x => x.slug === g.slug), c = p && p.conHang && p.co.find(x => x.cm === g.cm);
      const sl = Math.min(99, Math.max(1, g.sl | 0)); if (!c) continue;
      const dv = (g.theu && p.theuTen ? shop.dichVu.theuTen : 0) + (g.goi ? shop.dichVu.goiQua : 0);
      const to = p.nhom !== 'do-choi' && c.cm >= shop.vanChuyen.congKenhTuCm;
      hang += c.gia * sl; dichVu += dv * sl; if (to) congKenh += shop.vanChuyen.phiCongKenh * sl;
      dong.push({ g, p, c, sl, tien: (c.gia + dv) * sl });
    }
    const v = shop.vanChuyen, coHang = dong.length > 0, ship = !coHang ? 0 : hang >= v.mienPhiTu ? 0 : v.phi;
    return { dong, hang, dichVu, ship, congKenh, tong: hang + dichVu + ship + congKenh, conThieu: Math.max(0, v.mienPhiTu - hang), soMon: dong.reduce((s, d) => s + d.sl, 0) };
  }
  return { NHOM, DIP, e, tien, boDau, doDai, tenCo, khoangCo, giaThap, the, tinhTien };
});
