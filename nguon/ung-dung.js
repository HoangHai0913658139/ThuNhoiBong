(() => {
  const { shop, sp } = window.TNB, { e, tien, boDau, doDai, tenCo, giaThap, the, tinhTien, NHOM, DIP } = Chung;
  const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
  const tam = {}; // dùng khi trình duyệt chặn bộ nhớ
  const kho = { doc(k, md) { try { return JSON.parse(localStorage.getItem('tnb-' + k)) ?? md; } catch { return tam[k] ?? md; } }, ghi(k, v) { tam[k] = v; try { localStorage.setItem('tnb-' + k, JSON.stringify(v)); } catch {} } };
  const mang = x => Array.isArray(x) ? x.filter(Boolean) : [];
  let gio = mang(kho.doc('gio', [])), luu = mang(kho.doc('luu', []));
  let hen; const bao = t => { const b = $('#bao'); b.textContent = t; b.classList.add('hien'); clearTimeout(hen); hen = setTimeout(() => b.classList.remove('hien'), 2600); };

  // ---- Giỏ hàng ----
  const hop = $('#gio');
  const moTaDong = d => [tenCo(d.c), d.g.theu && `thêu “${d.g.theu}”`, d.g.goi && 'gói quà'].filter(Boolean).join(', ');
  const bangTien = t => `<dl class="tien"><div><dt>Tiền hàng</dt><dd>${tien(t.hang)}</dd></div>${t.dichVu ? `<div><dt>Thêu tên, gói quà</dt><dd>${tien(t.dichVu)}</dd></div>` : ''}<div><dt>Giao hàng</dt><dd>${t.ship ? tien(t.ship) : 'Miễn phí'}</dd></div>${t.congKenh ? `<div><dt>Phụ phí cỡ lớn</dt><dd>${tien(t.congKenh)}</dd></div>` : ''}<div class="tong"><dt>Tổng cộng</dt><dd>${tien(t.tong)}</dd></div></dl>`;
  function veGio() {
    const t = tinhTien(gio, sp, shop); gio = t.dong.map(d => d.g); kho.ghi('gio', gio);
    for (const [k, n] of [['gio', t.soMon], ['luu', luu.length]]) $$(`[data-dem=${k}]`).forEach(b => { b.textContent = n; b.hidden = !n; });
    $$('[data-tim]').forEach(b => b.setAttribute('aria-pressed', luu.includes(b.dataset.tim)));
    $('#gio-than').innerHTML = !t.dong.length ? '<div class="trong"><p>Giỏ đang trống.</p><a class="nut" href="cua-hang.html">Chọn một bé</a></div>' :
      `${shop.vanChuyen.mienPhiTu > 0 && shop.vanChuyen.phi > 0 ? `<div class="ship"><p>${t.conThieu ? `Mua thêm <b>${tien(t.conThieu)}</b> để được miễn phí giao hàng` : 'Đơn này được miễn phí giao hàng'}</p><progress max="${shop.vanChuyen.mienPhiTu}" value="${Math.min(t.hang, shop.vanChuyen.mienPhiTu)}" aria-label="Tiến độ miễn phí giao hàng"></progress></div>` : ''}
      <ul class="dong">${t.dong.map((d, i) => `<li><img class="nen-${d.p.nen}" src="anh/${e(d.p.anh)}" alt=""><div><a href="sp-${d.p.slug}.html">${e(d.p.ten)}</a><small>${e(moTaDong(d))}</small><div class="so-luong"><button data-doi="${i}" data-n="-1" aria-label="Bớt ${e(d.p.ten)}">−</button><output>${d.sl}</output><button data-doi="${i}" data-n="1" aria-label="Thêm ${e(d.p.ten)}">+</button><button class="bo-mon" data-xoa="${i}">Bỏ</button></div></div><b>${tien(d.tien)}</b></li>`).join('')}</ul>${bangTien(t)}<a class="nut day" href="dat-hang.html">Đặt hàng</a>`;
    if ($('#tom-tat')) veTomTat(t);
    return t;
  }
  const moGio = () => { if (!hop.open) hop.showModal(); };
  document.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (ev.target === hop) return hop.close(); if (!b) return;
    if ('moGio' in b.dataset) moGio();
    else if ('dong' in b.dataset) hop.close();
    else if (b.dataset.tim) { const s = b.dataset.tim, co = luu.includes(s); luu = co ? luu.filter(x => x !== s) : [...luu, s]; kho.ghi('luu', luu); veGio(); bao(co ? 'Đã bỏ lưu' : 'Đã lưu'); if (window.locLai) window.locLai(); }
    else if (b.dataset.doi) { const g = gio[b.dataset.doi]; g.sl = Math.max(0, Math.min(99, g.sl + +b.dataset.n)); if (!g.sl) gio.splice(b.dataset.doi, 1); veGio(); }
    else if (b.dataset.xoa) { gio.splice(b.dataset.xoa, 1); veGio(); }
  });
  window.addEventListener('storage', () => { gio = mang(kho.doc('gio', [])); luu = mang(kho.doc('luu', [])); veGio(); });

  // ---- Thước đo: hình đúng tỉ lệ với người (khung cao 180 cm) ----
  function datCo(khung, p, cm) {
    const im = $('.bong', khung);
    const chinh = () => { const tl = im.naturalWidth / im.naturalHeight || 1; im.style.height = (p.do === 'dai' ? cm / tl : cm) / 1.8 + '%'; };
    if (im.getAttribute('src') !== 'anh/' + p.anh) { im.src = 'anh/' + p.anh; im.alt = p.ten; }
    im.onload = chinh; if (im.complete) chinh();
  }
  const hero = $('#hero-chon');
  if (hero) {
    const keo = $('input', hero), khung = $('.hero [data-san-khau]'); let p = sp.find(x => x.slug === $('[aria-pressed=true]', hero).dataset.slug);
    const ve = () => { const c = p.co[keo.value]; datCo(khung, p, c.cm); $('[data-ten]', hero).textContent = p.ten; $('[data-co]', hero).textContent = `${p.do === 'dai' ? 'dài' : 'cao'} ${doDai(c.cm)}, ${tien(c.gia)}`; keo.setAttribute('aria-valuetext', doDai(c.cm)); $('[data-xem]', hero).href = `sp-${p.slug}.html?co=${c.cm}`; };
    keo.oninput = ve;
    $$('.chon-be button', hero).forEach(b => b.onclick = () => { p = sp.find(x => x.slug === b.dataset.slug); $$('.chon-be button', hero).forEach(x => x.setAttribute('aria-pressed', x === b)); const v = Math.min(keo.value, p.co.length - 1); keo.max = p.co.length - 1; keo.value = v; ve(); });
    ve();
  }

  // ---- Lọc ----
  const hopTuoi = (p, t) => !t || (t === '1' ? p.tuoiTu < 3 : t === '3' ? p.tuoiTu <= 3 : true);
  const coHop = (p, g) => { if (!g) return p.co; const [a, b] = g.split('-').map(Number); return p.co.filter(c => c.gia >= a && c.gia < b); };
  const loc = f => { const tu = boDau(f.q || '').split(/\s+/).filter(Boolean); return sp.filter(p => (!f.nhom || p.nhom === f.nhom) && hopTuoi(p, f.tuoi) && (!f.dip || p.dip.includes(f.dip)) && coHop(p, f.gia).length && (!f.luu || luu.includes(p.slug)) && tu.every(w => boDau(`${p.ten} ${p.ngan} ${NHOM[p.nhom]} ${p.nhan} ${p.chatLieu} ${p.dip.map(d => DIP[d]).join(' ')}`).includes(w))); };
  const form = $('#loc');
  if (form) {
    const u = new URLSearchParams(location.search), o = $('.tim-kiem input'); let q = u.get('q') || '', chiLuu = u.get('luu') === '1'; o.value = q;
    for (const s of form.elements) if (u.get(s.name) && [...s.options].some(x => x.value === u.get(s.name))) s.value = u.get(s.name);
    const luoi = $('#luoi'), the_ = Object.fromEntries($$('.the', luoi).map(t => [t.dataset.slug, t]));
    window.locLai = () => {
      const f = { ...Object.fromEntries(new FormData(form)), q, luu: chiLuu ? '1' : '' }, ds = loc(f), to = p => Math.max(...p.co.map(c => c.cm));
      ds.sort({ tang: (a, b) => giaThap(a) - giaThap(b), giam: (a, b) => giaThap(b) - giaThap(a), to: (a, b) => to(b) - to(a) }[f.xep] || ((a, b) => !!b.goiY - !!a.goiY));
      Object.values(the_).forEach(t => t.hidden = true); ds.forEach(p => { the_[p.slug].hidden = false; luoi.append(the_[p.slug]); });
      $('#tieu-de-loc').textContent = chiLuu ? 'Các bé đã lưu' : q ? `Kết quả cho “${q}”` : f.nhom ? NHOM[f.nhom] : f.dip ? `Quà ${DIP[f.dip]}` : 'Tất cả sản phẩm';
      $('#so-mon').textContent = ds.length + ' món'; $('#rong').hidden = !!ds.length; $('#rong p').textContent = chiLuu && !luu.length ? 'Chưa lưu bé nào. Bấm hình trái tim trên sản phẩm để lưu.' : 'Không có món nào khớp. Thử bỏ bớt điều kiện lọc.';
      const m = new URLSearchParams(Object.entries(f).filter(x => x[1])); try { history.replaceState(null, '', m.size ? '?' + m : location.pathname); } catch {}
    };
    form.onchange = locLai; $('#rong button').onclick = () => { form.reset(); for (const s of form.elements) s.value = ''; q = ''; o.value = ''; chiLuu = false; locLai(); }; locLai();
  }
  const fq = $('#form-qua');
  if (fq) { const ve = () => { const f = Object.fromEntries(new FormData(fq)), ds = loc(f).sort((a, b) => !!b.goiY - !!a.goiY).slice(0, 4); $('#ket-qua-qua').innerHTML = ds.length ? `<div class="luoi">${ds.map(the).join('')}</div>` : '<p>Chưa có món nào khớp cả ba câu. Thử nới khoảng tiền.</p>'; veGio(); }; fq.onchange = ve; fq.onsubmit = ev => ev.preventDefault(); ve(); }
  const tt = $('#thu-ten'); if (tt) { const ve = () => $('#ten-theu').textContent = tt.value.trim() || 'Tên bé'; tt.oninput = ve; ve(); }

  $$('[data-anh]').forEach(b => b.onclick = () => { $('#anh-lon').src = 'anh/' + b.dataset.anh; $$('[data-anh]').forEach(x => x.setAttribute('aria-pressed', x === b)); });

  // ---- Trang sản phẩm ----
  const mua = $('#mua');
  if (mua) {
    const p = sp.find(x => x.slug === $('[data-sp]').dataset.sp), muon = new URLSearchParams(location.search).get('co'), khung = $('.do-co [data-san-khau]');
    $$('[name=cm]', mua).forEach(r => { if (r.value === muon) r.checked = true; });
    const ct = $('#co-theu'), cg = mua.elements.goi, hien = (o, h) => { h.closest('.phu').hidden = !o.checked; if (h.name === 'theu') h.required = o.checked; };
    const sl = () => Math.min(99, Math.max(1, parseInt(mua.elements.sl.value) || 1));
    const ve = () => { const c = p.co.find(c => c.cm === +mua.elements.cm.value); $('#gia').textContent = tien((c.gia + (ct?.checked ? shop.dichVu.theuTen : 0) + (cg.checked ? shop.dichVu.goiQua : 0)) * sl()); if (khung) { datCo(khung, p, c.cm); $('#co-dang-xem').textContent = doDai(c.cm); } };
    mua.onchange = ev => { if (ct) hien(ct, mua.elements.theu); hien(cg, mua.elements.thiep); if (ev.target.name === 'sl') ev.target.value = sl(); ve(); };
    $$('[data-cong]', mua).forEach(b => b.onclick = () => { mua.elements.sl.value = sl() + +b.dataset.cong; mua.elements.sl.value = sl(); ve(); });
    mua.onsubmit = ev => { ev.preventDefault(); if (!p.conHang) return;
      const m = { slug: p.slug, cm: +mua.elements.cm.value, theu: ct?.checked ? mua.elements.theu.value.trim() : '', goi: cg.checked, thiep: cg.checked ? mua.elements.thiep.value.trim() : '' };
      if (ct?.checked && !m.theu) { mua.elements.theu.value = ''; return mua.elements.theu.reportValidity(); }
      const trung = gio.find(g => ['slug', 'cm', 'theu', 'goi', 'thiep'].every(k => g[k] === m[k])); if (trung) trung.sl = Math.min(99, trung.sl + sl()); else gio.push({ ...m, sl: sl() }); veGio(); moGio(); };
    if (ct) hien(ct, mua.elements.theu); hien(cg, mua.elements.thiep); ve();
  }

  // ---- Đặt hàng ----
  function veTomTat(t) {
    const f = $('#form-dat'); if (!$('#xong').hidden) return;
    $('#dat').classList.toggle('khong-hang', !t.dong.length);
    $('#tom-tat').innerHTML = t.dong.length ? `<h2>Đơn của bạn</h2><ul class="dong">${t.dong.map(d => `<li><img class="nen-${d.p.nen}" src="anh/${e(d.p.anh)}" alt=""><div>${e(d.p.ten)}<small>${e(moTaDong(d))}, số lượng ${d.sl}</small></div><b>${tien(d.tien)}</b></li>`).join('')}</ul>${bangTien(t)}<button class="nut vien" type="button" data-mo-gio>Sửa giỏ hàng</button>` : '<p>Giỏ đang trống nên chưa đặt được.</p><a class="nut" href="cua-hang.html">Chọn một bé</a>';
    const theu = t.dong.some(d => d.g.theu), cod = f.elements.tt[0]; cod.disabled = theu; $('#ly-do-ck').hidden = !theu; if (theu) f.elements.tt[1].checked = true;
  }
  const fd = $('#form-dat');
  if (fd) {
    const cu = kho.doc('nguoi-nhan', {}) || {}; for (const k of ['ten', 'dt', 'dc']) if (cu[k]) fd.elements[k].value = cu[k];
    const loi = (o, m) => { const l = o.closest('label'); $('.loi', l)?.remove(); o.toggleAttribute('aria-invalid', !!m); if (m) l.insertAdjacentHTML('beforeend', `<span class="loi">${m}</span>`); return !!m; };
    const sdt = s => s.replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
    const kiem = { ten: v => v.trim().length < 2 && 'Nhập họ tên người nhận.', dt: v => !/^0\d{9}$/.test(sdt(v)) && 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.', dc: v => v.trim().length < 10 && 'Ghi đủ số nhà, đường, xã/phường, tỉnh.' };
    // Chỉ xoá lỗi khi đang gõ; kiểm tra lúc rời ô sẽ làm nút Đặt hàng nhảy chỗ và bấm trượt.
    for (const k in kiem) fd.elements[k].oninput = ev => ev.target.hasAttribute('aria-invalid') && loi(ev.target, kiem[k](ev.target.value));
    fd.onsubmit = async ev => {
      ev.preventDefault(); const t = veGio(); if (!t.dong.length) return;
      const sai = Object.keys(kiem).filter(k => loi(fd.elements[k], kiem[k](fd.elements[k].value))); if (sai.length) return fd.elements[sai[0]].focus();
      const n = Object.fromEntries(new FormData(fd)), ck = n.tt === 'ck', d = new Date(), ma = 'TNB' + [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('') + Array.from(crypto.getRandomValues(new Uint8Array(4)), x => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join('');
      n.dt = sdt(n.dt); kho.ghi('nguoi-nhan', { ten: n.ten, dt: n.dt, dc: n.dc });
      const chu = [`Đơn ${ma}`, ...t.dong.map(x => `- ${x.p.ten}, ${moTaDong(x)}, SL ${x.sl}: ${tien(x.tien)}${x.g.thiep ? `\n  Thiệp: ${x.g.thiep}` : ''}`), `Giao hàng: ${tien(t.ship + t.congKenh)}`, `Tổng: ${tien(t.tong)} (${ck ? 'chuyển khoản' : 'trả khi nhận hàng'})`, `Người nhận: ${n.ten}, ${n.dt}`, `Địa chỉ: ${n.dc}`, n.gc && `Ghi chú: ${n.gc}`].filter(Boolean).join('\n');
      const nut = $('button.nut', fd); nut.disabled = true; nut.textContent = 'Đang gửi đơn'; let daNhan = false;
      if (shop.nhanDonTuDong && !shop.cheDoThu) try { const r = await fetch(shop.nhanDonTuDong, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ma, nguoiNhan: n, dong: t.dong.map(x => ({ ...x.g, sl: x.sl })), tong: t.tong, chu }), signal: AbortSignal.timeout(15000) }); daNhan = r.ok; } catch {}
      nut.disabled = false; nut.textContent = 'Đặt hàng'; ketQua({ ma, chu, tong: t.tong, ck, daNhan });
    };
  }
  function ketQua({ ma, chu, tong, ck, daNhan }) {
    const l = shop.lienHe, b = shop.nganHang, thu = shop.cheDoThu, x = $('#xong');
    const qr = ck && !thu && b.soTaiKhoan ? `<div class="qr"><img alt="Mã QR chuyển khoản ${tien(tong)}" src="https://img.vietqr.io/image/${encodeURIComponent(b.ma)}-${encodeURIComponent(b.soTaiKhoan)}-compact2.png?amount=${tong}&addInfo=${ma}&accountName=${encodeURIComponent(b.tenTaiKhoan)}"><p>Quét mã để chuyển <b>${tien(tong)}</b><br>${e(b.ma)} ${e(b.soTaiKhoan)}, ${e(b.tenTaiKhoan)}<br>Nội dung: <b>${ma}</b></p></div>` : ck && !thu ? '<p>Shop sẽ gửi số tài khoản khi xác nhận đơn.</p>' : '';
    x.innerHTML = `<h2 tabindex="-1">${thu ? `Đơn thử ${ma}` : daNhan ? `Shop đã nhận đơn ${ma}` : `Còn một bước: gửi đơn ${ma} cho shop`}</h2><p>${thu ? 'Web đang chạy thử nên đơn này chưa được gửi đi đâu. Khi bán thật, nội dung dưới đây sẽ tới shop.' : daNhan ? 'Shop sẽ gọi hoặc nhắn để xác nhận trước khi giao.' : 'Bấm một nút bên dưới. Nội dung đơn được chép sẵn, bạn chỉ cần dán vào khung chat rồi gửi.'}</p>${qr}<pre>${e(chu)}</pre><p class="hang-nut">${!thu && l.zalo ? `<a class="nut" data-gui href="https://zalo.me/${encodeURIComponent(l.zalo)}" target="_blank" rel="noopener">Gửi qua Zalo</a>` : ''}${!thu && l.messenger ? `<a class="nut" data-gui href="https://m.me/${encodeURIComponent(l.messenger)}" target="_blank" rel="noopener">Gửi qua Messenger</a>` : ''}<button class="nut vien" type="button" id="chep">Chép nội dung đơn</button></p>`;
    const chep = async () => { try { await navigator.clipboard.writeText(chu); bao('Đã chép nội dung đơn'); } catch { const r = document.createRange(); r.selectNodeContents($('pre', x)); getSelection().removeAllRanges(); getSelection().addRange(r); bao('Máy chặn tự chép. Nội dung đã bôi đen, hãy bấm giữ để chép'); } };
    $('#chep').onclick = chep; $$('[data-gui]', x).forEach(a => a.addEventListener('click', chep));
    x.hidden = false; $('#dat').hidden = true; gio = []; veGio(); $('h2', x).focus(); scrollTo(0, 0);
  }
  veGio();
})();
