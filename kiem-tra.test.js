// Chạy: node --test
const t = require('node:test'), a = require('node:assert'), C = require('./nguon/chung.js');
const shop = { vanChuyen: { phi: 30000, mienPhiTu: 399000, congKenhTuCm: 80, phiCongKenh: 40000 }, dichVu: { theuTen: 40000, goiQua: 25000 } };
const sp = [{ slug: 'gau', nhom: 'thu-bong', theuTen: true, conHang: true, co: [{ cm: 30, gia: 100000 }, { cm: 80, gia: 400000 }] }, { slug: 'het', nhom: 'thu-bong', conHang: false, co: [{ cm: 30, gia: 1000 }] }];
const T = g => C.tinhTien(g, sp, shop);
t('đơn nhỏ có phí giao hàng', () => a.equal(T([{ slug: 'gau', cm: 30, sl: 2 }]).tong, 230000));
t('thêu và gói quà tính theo từng món', () => a.equal(T([{ slug: 'gau', cm: 30, sl: 2, theu: 'Na', goi: true }]).tong, 360000));
t('đủ mức thì miễn phí giao, cỡ lớn vẫn có phụ phí', () => { const x = T([{ slug: 'gau', cm: 80, sl: 1 }]); a.equal(x.ship, 0); a.equal(x.tong, 440000); });
t('bỏ món hết hàng, cỡ không tồn tại, giá sửa trong giỏ', () => { a.equal(T([{ slug: 'het', cm: 30, sl: 1 }, { slug: 'gau', cm: 31, sl: 1 }]).tong, 0); a.equal(T([{ slug: 'gau', cm: 30, sl: 1, gia: 1 }]).hang, 100000); });
t('số lượng âm hoặc quá lớn bị chặn', () => { a.equal(T([{ slug: 'gau', cm: 30, sl: -5 }]).soMon, 1); a.equal(T([{ slug: 'gau', cm: 30, sl: 1e6 }]).soMon, 99); });
t('ghi 0 là không miễn phí giao, không tính cồng kềnh', () => { const s0 = { ...shop, vanChuyen: { phi: 30000, mienPhiTu: 0, congKenhTuCm: 0, phiCongKenh: 40000 } }; a.equal(C.tinhTien([{ slug: 'gau', cm: 80, sl: 1 }], sp, s0).tong, 430000); });
t('tìm không dấu và ghi cỡ', () => { a.equal(C.boDau('Đồ Chơi Gỗ'), 'do choi go'); a.equal(C.doDai(120), '1m2'); a.equal(C.doDai(100), '1 mét'); });
t('dữ liệu hiện tại hợp lệ', () => a.deepEqual(C.kiemTra(require('./du-lieu/san-pham.json'), require('./du-lieu/cua-hang.json')), []));
t('không cho bán thật khi còn hàng mẫu', () => { const s = structuredClone(require('./du-lieu/cua-hang.json')); s.cheDoThu = false; const mau = [{ ten: 'X', slug: 'x', nhom: 'thu-bong', nen: 'bo', anh: 'x.webp', co: [{ cm: 30, gia: 100000 }], dip: [], mau: true }]; a.ok(C.kiemTra(mau, s).some(l => l.includes('hàng mẫu'))); });
