// Trang quản lý: đọc và ghi thẳng vào repo GitHub bằng khoá của chủ shop. Khoá chỉ nằm trên máy này.
(() => {
  const { NHOM, DIP, NEN, e, tien, boDau, khoangCo, giaThap, kiemTra } = Chung;
  const REPO = document.body.dataset.repo, API = `https://api.github.com/repos/${REPO}`, goc = document.getElementById('ql');
  const $ = (s, g = goc) => g.querySelector(s), $$ = (s, g = goc) => [...g.querySelectorAll(s)];
  let tam = '', sp = [], shop = null, sha = '', tinh = null, dangLuu = false, anh = [], coSua = false;
  const khoa = { doc() { try { return localStorage.getItem('tnb-khoa') || tam; } catch { return tam; } }, ghi(v) { tam = v; try { v ? localStorage.setItem('tnb-khoa', v) : localStorage.removeItem('tnb-khoa'); } catch {} } };
  let hen; const bao = t => { const b = document.getElementById('bao'); b.textContent = t; b.classList.add('hien'); clearTimeout(hen); hen = setTimeout(() => b.classList.remove('hien'), 3500); };
  const NEN_TEN = { bo: 'Vàng', bacha: 'Xanh bạc hà', hong: 'Hồng', troi: 'Xanh trời', tim: 'Tím' };

  // ---- GitHub ----
  async function gh(duong, o = {}) {
    let r; try { r = await fetch(API + duong, { method: o.method || 'GET', cache: 'no-store', signal: AbortSignal.timeout(90000), headers: { Authorization: 'Bearer ' + khoa.doc(), Accept: o.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' }, body: o.body && JSON.stringify(o.body) }); } catch { throw Error('Không có mạng hoặc GitHub không trả lời. Những gì đã nhập vẫn còn, bấm Lưu lại.'); }
    if (r.ok) return o.raw ? r.text() : r.json();
    const loi = Error({ 401: 'Khoá sai hoặc đã hết hạn.', 403: 'Khoá chưa có quyền ghi. Tạo lại khoá với quyền Contents: Read and write.', 404: 'Khoá không mở được kho của shop. Khi tạo khoá, chọn đúng kho ' + REPO.split('/')[1] + '.' }[r.status] || `GitHub báo lỗi ${r.status}. Thử lại sau ít phút.`); loi.ma = r.status; throw loi;
  }
  async function taiVe() {
    sha = (await gh('/git/ref/heads/main')).object.sha;
    const [a, b] = await Promise.all(['san-pham', 'cua-hang'].map(f => gh(`/contents/du-lieu/${f}.json?ref=${sha}`, { raw: true })));
    sp = JSON.parse(a); shop = JSON.parse(b);
  }
  // Luôn sửa trên bản mới nhất, gộp ảnh và dữ liệu vào một lần ghi duy nhất.
  async function luu(sua, loiNhan, tep = []) {
    if (dangLuu) throw Error('Đang lưu lần trước, chờ một chút.'); dangLuu = true;
    try {
      const cay = []; for (const t of tep) cay.push({ path: t.path, mode: '100644', type: 'blob', sha: (await gh('/git/blobs', { method: 'POST', body: { content: t.b64, encoding: 'base64' } })).sha });
      for (let lan = 0; ; lan++) {
        await taiVe(); const m = sua(structuredClone(sp), structuredClone(shop)), loi = kiemTra(m.sp, m.shop);
        if (loi.length) { const x = Error('Chưa lưu được'); x.ds = loi; throw x; }
        const goc_ = await gh('/git/commits/' + sha), f = (ten, d) => ({ path: `du-lieu/${ten}.json`, mode: '100644', type: 'blob', content: JSON.stringify(d, null, 2) + '\n' });
        const tree = await gh('/git/trees', { method: 'POST', body: { base_tree: goc_.tree.sha, tree: [...cay, f('san-pham', m.sp), f('cua-hang', m.shop)] } });
        const c = await gh('/git/commits', { method: 'POST', body: { message: loiNhan, tree: tree.sha, parents: [sha] } });
        try { await gh('/git/refs/heads/main', { method: 'PATCH', body: { sha: c.sha } }); } catch (x) { if (lan < 2 && [409, 422].includes(x.ma)) continue; throw x; }
        sp = m.sp; shop = m.shop; sha = c.sha; theoDoi(c.sha); return;
      }
    } finally { dangLuu = false; }
  }
  const veTinh = () => { const o = $('#tinh'); if (o) o.innerHTML = tinh ? `<p class="tinh${tinh.hong ? ' hong' : ''}">${tinh.chu}</p>` : ''; };
  async function theoDoi(c) {
    tinh = { chu: 'Đã lưu. Đang đưa lên web, thường mất 1 đến 2 phút.' }; veTinh();
    for (let i = 0; i < 24; i++) {
      await new Promise(r => setTimeout(r, 10000)); if (c !== sha) return;
      try { const r = await fetch(`${API}/actions/runs?head_sha=${c}&per_page=1`, { cache: 'no-store' }); if (!r.ok) continue; const x = (await r.json()).workflow_runs[0]; if (x?.status !== 'completed') continue;
        tinh = x.conclusion === 'success' ? { chu: 'Đã lên web. <a href="index.html" target="_blank">Mở web xem</a>, nếu chưa thấy thì tải lại trang.' } : { hong: 1, chu: `Đã lưu nhưng chưa lên web được. <a href="https://github.com/${e(REPO)}/actions" target="_blank" rel="noopener">Xem lý do</a>` }; return veTinh(); } catch {}
    }
    tinh = { chu: 'Đã lưu. Chưa biết web cập nhật xong chưa, hãy mở web kiểm tra.' }; veTinh();
  }
  const hienLoi = (x, o = $('#loi')) => { if (!o) return bao(x.message); o.innerHTML = `<div class="loi-ds" role="alert"><b>${e(x.message)}</b>${x.ds ? `<ul>${x.ds.slice(0, 12).map(l => `<li>${e(l)}</li>`).join('')}</ul>${x.ds.length > 12 ? `<p>và ${x.ds.length - 12} lỗi nữa</p>` : ''}` : ''}</div>`; o.scrollIntoView({ block: 'center' });
    if (x.ma === 401 && $('#f')) { // khoá hết hạn giữa chừng: dán khoá mới tại chỗ, không mất dữ liệu đang nhập
      o.firstChild.insertAdjacentHTML('beforeend', '<label>Dán khoá mới rồi bấm Lưu lại<input type="password" id="khoa-moi" autocomplete="off"></label>'); $('#khoa-moi').onchange = ev => khoa.ghi(ev.target.value.trim()); } };
  const anhUrl = a => `https://raw.githubusercontent.com/${REPO}/${sha}/nguon/anh/${a}`;

  // ---- Đăng nhập ----
  function dangNhap(loi) {
    const link = `https://github.com/settings/personal-access-tokens/new?name=Quan+ly+shop&description=Nhap+hang+tren+web&target_name=${encodeURIComponent(REPO.split('/')[0])}&expires_in=365&contents=write`;
    goc.innerHTML = `<h1>Mở khoá trang quản lý</h1><p>Chỉ làm một lần trên mỗi máy hoặc điện thoại.</p><ol><li><a href="${link}" target="_blank" rel="noopener">Mở trang tạo khoá của GitHub</a> và đăng nhập tài khoản của shop.</li><li>Mục <b>Repository access</b>: chọn <b>Only select repositories</b>, rồi chọn <b>${e(REPO.split('/')[1])}</b>.</li><li>Mục <b>Permissions</b>: phải có <b>Contents: Read and write</b>. Chưa có thì thêm vào.</li><li>Bấm <b>Generate token</b>, chép khoá rồi dán vào ô dưới.</li></ol><form id="vao"><label>Khoá<input type="password" name="k" autocomplete="off" required placeholder="github_pat_..."></label><p><small>Khoá này giống mật khẩu: ai có nó là sửa được web. Đừng gửi cho ai, đừng dán vào khung chat. Mất máy thì vào GitHub xoá khoá.</small></p><div id="loi"></div><div class="luu"><button class="nut">Vào quản lý</button></div></form>`;
    if (loi) hienLoi(loi);
    $('#vao').onsubmit = async ev => { ev.preventDefault(); const b = $('#vao button'); b.disabled = true; khoa.ghi(ev.target.k.value.trim()); try { const r = await gh(''); if (!r.permissions?.push) throw Error('Khoá này không có quyền ghi vào kho của shop.'); await taiVe(); danhSach(); } catch (x) { khoa.ghi(''); b.disabled = false; hienLoi(x); } };
  }

  // ---- Danh sách ----
  const khung = t => `<div class="tab"><button data-tab="ds" aria-pressed="${t === 'ds'}">Hàng hoá</button><button data-tab="cd" aria-pressed="${t === 'cd'}">Cài đặt shop</button></div><div id="tinh"></div>`;
  const ganTab = () => { $$('[data-tab]').forEach(b => b.onclick = () => roi(() => b.dataset.tab === 'ds' ? danhSach() : caiDat())); veTinh(); };
  const roi = tiep => { if (!coSua || confirm('Chưa lưu. Bỏ những gì vừa nhập?')) { coSua = false; tiep(); } };
  window.addEventListener('beforeunload', ev => { if (coSua || dangLuu) ev.preventDefault(); });
  function danhSach(tu = '') {
    const mau = sp.filter(p => p.mau).length;
    goc.innerHTML = khung('ds') + `<button class="nut day" id="them" style="width:100%">Thêm hàng mới</button><label>Tìm trong ${sp.length} món<input type="search" id="tim" value="${e(tu)}"></label>${mau ? `<p style="margin-top:1rem"><button class="phu-nut" id="xoa-mau">Xoá ${mau} món hàng mẫu</button></p>` : ''}<div id="loi"></div><ul class="ds"></ul>`; ganTab();
    const ve = () => { const w = boDau($('#tim').value), ds = sp.filter(p => boDau(p.ten).includes(w));
      $('.ds').innerHTML = ds.map(p => `<li class="${p.an ? 'an' : ''}"><img class="nen-${e(p.nen)}" src="${e(anhUrl(p.anh))}" alt="" loading="lazy"><div><b>${e(p.ten)}</b><small>${e(khoangCo(p))}, từ ${tien(giaThap(p))}</small><small>${[p.mau && 'Hàng mẫu', p.an ? 'Đang ẩn' : p.conHang ? 'Đang bán' : 'Tạm hết hàng'].filter(Boolean).join(', ')}</small></div><div class="viec"><button data-v="sua" data-s="${e(p.slug)}">Sửa</button><button data-v="het" data-s="${e(p.slug)}">${p.conHang ? 'Báo hết hàng' : 'Có hàng lại'}</button><button data-v="an" data-s="${e(p.slug)}">${p.an ? 'Hiện lên web' : 'Ẩn'}</button><button class="xoa" data-v="xoa" data-s="${e(p.slug)}">Xoá</button></div></li>`).join('') || '<li><p>Không có món nào.</p></li>'; };
    $('#tim').oninput = ve; ve(); $('#them').onclick = () => nhap();
    const lam = async (b, sua, chu) => { $$('.ds button').forEach(x => x.disabled = true); b.textContent = 'Đang lưu'; try { await luu(sua, chu); bao('Đã lưu'); danhSach($('#tim').value); } catch (x) { danhSach($('#tim').value); hienLoi(x); } };
    if (mau) $('#xoa-mau').onclick = ev => confirm(`Xoá cả ${mau} món hàng mẫu khỏi web?`) && lam(ev.target, (s, c) => ({ sp: s.filter(p => !p.mau), shop: c }), 'Xoá hàng mẫu');
    $('.ds').onclick = ev => { const b = ev.target.closest('[data-v]'); if (!b) return; const p = sp.find(x => x.slug === b.dataset.s), doi = f => (s, c) => { const x = s.find(y => y.slug === p.slug); if (x) f(x); return { sp: s, shop: c }; };
      if (b.dataset.v === 'sua') nhap(p); if (b.dataset.v === 'het') { const v = !p.conHang; lam(b, doi(x => x.conHang = v), `${p.ten}: ${v ? 'có hàng' : 'hết hàng'}`); } if (b.dataset.v === 'an') { const v = !p.an; lam(b, doi(x => x.an = v), `${p.ten}: ${v ? 'ẩn' : 'hiện'}`); }
      if (b.dataset.v === 'xoa' && confirm(`Xoá "${p.ten}" khỏi web?`)) lam(b, (s, c) => ({ sp: s.filter(x => x.slug !== p.slug), shop: c }), `Xoá ${p.ten}`); };
  }

  // ---- Ảnh ----
  const taiAnh = (src, xa) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(Error('Không đọc được ảnh này. Dùng ảnh JPG hoặc PNG.')); if (xa) i.crossOrigin = 'anonymous'; i.src = src; });
  const ve = (i, max) => { const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c; };
  // Tách nền trơn: loang từ bốn mép vào, gặp màu khác nền thì dừng, rồi cắt sát mép.
  function tachNen(goc_, nguong) {
    const w = goc_.width, h = goc_.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(goc_, 0, 0);
    const I = g.getImageData(0, 0, w, h), d = I.data, da = new Uint8Array(w * h), q = new Int32Array(w * h); let a = 0, b = 0;
    const mep = []; for (let x = 0; x < w; x++) mep.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) mep.push(y * w, y * w + w - 1);
    const giua = k => { const v = mep.map(i => d[i * 4 + k]).sort((m, n) => m - n); return v[v.length >> 1]; }, nen = [giua(0), giua(1), giua(2)];
    const xa = i => Math.hypot(d[i * 4] - nen[0], d[i * 4 + 1] - nen[1], d[i * 4 + 2] - nen[2]);
    const vao = i => { if (!da[i] && (d[i * 4 + 3] < 20 || xa(i) < nguong)) { da[i] = 1; q[b++] = i; } }; mep.forEach(vao);
    while (a < b) { const i = q[a++], x = i % w; if (x) vao(i - 1); if (x < w - 1) vao(i + 1); if (i >= w) vao(i - w); if (i < w * (h - 1)) vao(i + w); }
    let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let i = 0; i < w * h; i++) { if (da[i]) { d[i * 4 + 3] = 0; continue; } const x = i % w, y = i / w | 0, k = (x && da[i - 1]) + (x < w - 1 && da[i + 1]) + (y && da[i - w]) + (y < h - 1 && da[i + w]); if (k) d[i * 4 + 3] = Math.round(d[i * 4 + 3] * (1 - k * .22)); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const con = 1 - b / (w * h); if (x1 < x0 || con < .03 || con > .97) return null;
    g.putImageData(I, 0, 0); const r = document.createElement('canvas'); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1; r.getContext('2d').drawImage(c, -x0, -y0); return r;
  }
  const blob = (c, t, q) => new Promise(ok => c.toBlob(ok, t, q));
  const b64 = b => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = ko; r.readAsDataURL(b); });
  async function xuat(c, trong) { let b = await blob(c, 'image/webp', .86); if (b.type !== 'image/webp') b = trong ? await blob(c, 'image/png') : await blob(c, 'image/jpeg', .86); return { b64: await b64(b), duoi: { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' }[b.type] }; }
  async function anhChiaSe(c, nen) { const o = document.createElement('canvas'); o.width = 1200; o.height = 630; const g = o.getContext('2d'); g.fillStyle = { bo: '#ffe38a', bacha: '#cdefe0', hong: '#ffdbe2', troi: '#cfe8fa', tim: '#e6dcf8' }[nen]; g.fillRect(0, 0, 1200, 630); const w = c.naturalWidth || c.width, h = c.naturalHeight || c.height, k = Math.min(1000 / w, 560 / h); g.drawImage(c, 600 - w * k / 2, 315 - h * k / 2, w * k, h * k); return b64(await blob(o, 'image/jpeg', .84)); }

  // ---- Thêm / sửa hàng ----
  const dongCo = c => `<div class="co-dong"><label>Cỡ (cm)<input name="cm" inputmode="decimal" value="${c?.cm || ''}"></label><label>Giá bán<input name="gia" inputmode="numeric" value="${c ? tien(c.gia).slice(0, -1) : ''}" placeholder="149.000"></label><label>Giá cũ<input name="giaCu" inputmode="numeric" value="${c?.giaCu ? tien(c.giaCu).slice(0, -1) : ''}" placeholder="để trống"></label><button type="button" data-bo-co>Bỏ cỡ này</button></div>`;
  function nhap(cu) {
    const p = cu || { ten: '', nhom: 'thu-bong', nen: NEN[sp.length % NEN.length], ngan: '', chuyen: '', co: [], do: 'cao', tuoiTu: 3, chatLieu: '', dip: [], nhan: '', theuTen: false, goiY: false, hopQuy: '', xuatXu: '', conHang: true, an: false };
    anh = cu ? [p.anh, ...(p.anhPhu || [])].map((a, i) => ({ cu: a, url: anhUrl(a), tach: !i && p.tachNen })) : []; coSua = false;
    const ma = p.ma || Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const tich = (n, t, v) => `<label class="dv"><input type="checkbox" name="${n}"${v ? ' checked' : ''}><span>${t}</span></label>`;
    goc.innerHTML = `<form id="f" novalidate><h1>${cu ? 'Sửa ' + e(p.ten) : 'Thêm hàng mới'}</h1>
<h2>Ảnh</h2><label class="chon-anh"><input type="file" id="tep" accept="image/jpeg,image/png,image/webp" multiple><b>Chụp hoặc chọn ảnh</b><small>Tối đa 5 ảnh. Ảnh đầu là ảnh chính, nên chụp trên nền trơn, thấy trọn món hàng.</small></label><div class="anh-ds"></div>
<label>Tên hàng<input name="ten" maxlength="60" value="${e(p.ten)}"></label><label>Loại<select name="nhom">${Object.entries(NHOM).map(([k, v]) => `<option value="${k}"${k === p.nhom ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
<h2>Cỡ và giá</h2><div id="co">${(p.co.length ? p.co : [null]).map(dongCo).join('')}</div><button type="button" class="phu-nut" id="them-co">Thêm một cỡ nữa</button>
<label>Mô tả ngắn<input name="ngan" maxlength="90" value="${e(p.ngan)}" placeholder="Gấu nâu lông mềm, thắt nơ đỏ"></label>
<label>Xuất xứ<input name="xuatXu" maxlength="60" value="${e(p.xuatXu)}" placeholder="Việt Nam"></label><label>Số hợp quy CR<input name="hopQuy" maxlength="80" value="${e(p.hopQuy)}"><small>Ghi trên tem hoặc giấy tờ nhà cung cấp. Bắt buộc trước khi bán thật.</small></label>
<details${cu ? ' open' : ''}><summary>Thông tin thêm, không bắt buộc</summary>
<label>Chất liệu<input name="chatLieu" maxlength="90" value="${e(p.chatLieu)}" placeholder="Vải nhung, ruột bông gòn PP"></label><label>Phù hợp từ mấy tuổi<input name="tuoiTu" inputmode="numeric" value="${p.tuoiTu}"></label><label>Đo theo<select name="do"><option value="cao">Chiều cao</option><option value="dai"${p.do === 'dai' ? ' selected' : ''}>Chiều dài, cho hàng nằm ngang</option></select></label>
<label>Câu chuyện về bé<textarea name="chuyen" rows="3" maxlength="300">${e(p.chuyen)}</textarea></label><label>Chữ trên góc ảnh<input name="nhan" maxlength="16" value="${e(p.nhan)}" placeholder="Hàng mới"></label>
<fieldset style="margin-top:1rem"><legend>Dịp tặng</legend><div class="dip">${Object.entries(DIP).map(([k, v]) => `<label class="dv"><input type="checkbox" name="dip" value="${k}"${p.dip.includes(k) ? ' checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset>
<fieldset><legend>Màu nền</legend><div class="mau-nen">${NEN.map(n => `<label><input type="radio" name="nen" value="${n}" aria-label="${NEN_TEN[n]}"${n === p.nen ? ' checked' : ''}><span class="nen-${n}"></span></label>`).join('')}</div></fieldset>
${tich('goiY', 'Đưa lên mục Shop gợi ý', p.goiY)}${tich('theuTen', 'Nhận thêu tên', p.theuTen)}</details>
${tich('conHang', 'Còn hàng', p.conHang)}${tich('hien', 'Hiện trên web', !p.an)}
<div id="loi"></div><div class="luu"><button type="button" class="nut vien" id="huy">Quay lại</button><button class="nut">Lưu</button></div></form>`;
    const f = $('#f'); f.onchange = ev => { if (['gia', 'giaCu'].includes(ev.target.name)) { const n = +ev.target.value.replace(/\D/g, ''); ev.target.value = n ? tien(n).slice(0, -1) : ''; } }; scrollTo(0, 0); f.oninput = () => coSua = true;
    const veAnh = () => { $('.anh-ds').innerHTML = anh.map((a, i) => `<div class="anh-o"><div class="nen-${f.elements.nen.value}"><img src="${e(a.url)}" alt="Ảnh ${i + 1}"></div><div><b>${i ? 'Ảnh ' + (i + 1) : 'Ảnh chính'}</b>${!i && a.goc ? `<label class="dv"><input type="checkbox" data-tach${a.tach ? ' checked' : ''}><span>Xoá nền ảnh</span></label>${a.tach ? `<label>Mức xoá nền<input type="range" data-muc min="10" max="130" value="${a.muc}"></label><small>Kéo tới khi hết nền mà chưa lẹm vào hàng.</small>` : `<small>${a.kho ? 'Nền ảnh này không trơn nên không xoá được. ' : ''}Ảnh còn nền vẫn dùng được, nhưng không có thước đo cỡ.</small>`}` : ''}<div class="nut-hang">${i ? `<button type="button" data-chinh="${i}">Làm ảnh chính</button>` : ''}<button type="button" data-bo-anh="${i}">Bỏ ảnh</button></div></div></div>`).join(''); };
    const xuLy = a => { const c = a.tach && tachNen(a.goc, a.muc); if (a.tach && !c) { a.tach = false; a.kho = true; } a.ra = c || a.goc; a.url = a.ra.toDataURL(); };
    $('#tep').onchange = async ev => { const o = ev.target, ds = [...o.files]; o.value = ''; coSua = true; for (const t of ds) { if (anh.length >= 5) { bao('Tối đa 5 ảnh'); break; } const u = URL.createObjectURL(t); try { const a = { goc: ve(await taiAnh(u), 1000), muc: 45, tach: !anh.length }; xuLy(a); anh.push(a); veAnh(); } catch (x) { bao(x.message); } finally { URL.revokeObjectURL(u); } } };
    $('.anh-ds').onchange = ev => { const a = anh[0]; if ('tach' in ev.target.dataset) { a.tach = ev.target.checked; a.kho = false; } else if ('muc' in ev.target.dataset) a.muc = +ev.target.value; else return; xuLy(a); veAnh(); };
    $('.anh-ds').onclick = async ev => { const b = ev.target.closest('button'); if (!b) return; coSua = true; if (b.dataset.boAnh) anh.splice(b.dataset.boAnh, 1); if (b.dataset.chinh) { const [a] = anh.splice(b.dataset.chinh, 1); if (anh[0]?.goc) { anh[0].tach = false; xuLy(anh[0]); } anh.unshift(a); if (a.goc) { a.tach = true; xuLy(a); } } veAnh(); };
    f.onclick = ev => { if ('boCo' in ev.target.dataset) { if ($$('.co-dong').length > 1) ev.target.closest('.co-dong').remove(); else $$('.co-dong input').forEach(i => i.value = ''); } };
    $('#them-co').onclick = () => { $('#co').insertAdjacentHTML('beforeend', dongCo()); $$('.co-dong').pop().querySelector('input').focus(); };
    $$('[name=nen]').forEach(r => r.onchange = veAnh); $('#huy').onclick = () => roi(danhSach); veAnh();
    f.onsubmit = async ev => {
      ev.preventDefault(); const x = f.elements, so = v => { const s = v.replace(/\D/g, ''); return s ? +s : 0; }, chu = n => x[n].value.trim();
      const co = $$('.co-dong').map(d => { const cm = Math.round(parseFloat($('[name=cm]', d).value.replace(',', '.')) * 10) / 10 || 0; const v = n => so($(`[name=${n}]`, d).value), k = p.co.find(c => c.cm === cm)?.ten || (p.co.length === 1 && p.co[0].ten); return { cm, gia: v('gia'), ...(v('giaCu') ? { giaCu: v('giaCu') } : {}), ...(k && $$('.co-dong').length === 1 ? { ten: k } : {}) }; }).filter(c => c.cm || c.gia).sort((a, b) => a.cm - b.cm);
      const b = $('.luu .nut:last-child'); b.disabled = true; b.textContent = 'Đang lưu';
      try {
        const tep = [], ten = []; let slug = cu?.slug; if (!slug) { const g = boDau(chu('ten')).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'hang'; slug = g; for (let i = 2; sp.some(s => s.slug === slug); i++) slug = g + '-' + i; }
        const moi = { ...p, ma, slug, ten: chu('ten'), nhom: x.nhom.value, nen: x.nen.value, ngan: chu('ngan'), chuyen: chu('chuyen'), co, do: x.do.value, tuoiTu: Math.min(18, so(x.tuoiTu.value)), chatLieu: chu('chatLieu'), dip: $$('[name=dip]:checked').map(i => i.value), nhan: chu('nhan'), theuTen: x.theuTen.checked, goiY: x.goiY.checked, hopQuy: chu('hopQuy'), xuatXu: chu('xuatXu'), conHang: x.conHang.checked, an: !x.hien.checked, mau: !!p.mau && anh[0]?.cu === p.anh, tachNen: !!anh[0]?.tach, anh: 'tam.webp', anhPhu: [] };
        const loi = kiemTra([moi], { ...shop, cheDoThu: true }); if (!anh.length) loi.unshift('Chưa có ảnh'); if (loi.length) throw Object.assign(Error('Còn thiếu thông tin'), { ds: loi });
        const dau = Date.now().toString(36); for (const [i, a] of anh.entries()) { if (a.cu) { ten.push(a.cu); continue; } const r = await xuat(a.ra, a.tach), n = `${slug}-${dau}${i}.${r.duoi}`; tep.push({ path: 'nguon/anh/' + n, b64: r.b64 }); ten.push(n); }
        const chinh = anh[0].ra || ((anh[0].cu !== p.anh || moi.nen !== p.nen) && await taiAnh(anh[0].url, true).catch(() => null)); if (chinh) tep.push({ path: `nguon/og/${slug}.jpg`, b64: await anhChiaSe(chinh, moi.nen) });
        moi.anh = ten[0]; moi.anhPhu = ten.slice(1);
        await luu((s, c) => { const i = s.findIndex(y => y.ma === ma || (cu && y.slug === slug)); if (i >= 0) s[i] = { ...moi, slug: s[i].slug }; else { const g = moi.slug; for (let n = 2; s.some(y => y.slug === moi.slug); n++) moi.slug = g + '-' + n; s.unshift(moi); } return { sp: s, shop: c }; }, `${cu ? 'Sửa' : 'Thêm'} ${moi.ten}`, tep);
        coSua = false; bao('Đã lưu ' + moi.ten); danhSach(); scrollTo(0, 0);
      } catch (l) { b.disabled = false; b.textContent = 'Lưu'; hienLoi(l); }
    };
  }

  // ---- Cài đặt shop ----
  const O = [['Shop', [['ten', 'Tên shop'], ['moTa', 'Giới thiệu một câu']]], ['Nhận đơn', [['lienHe.zalo', 'Số Zalo'], ['lienHe.messenger', 'Tên Fanpage trên Messenger', 'Phần sau m.me/, ví dụ thunhoibong'], ['lienHe.dienThoai', 'Số điện thoại'], ['lienHe.email', 'Email']]], ['Phí', [['vanChuyen.phi', 'Phí giao hàng mỗi đơn', 0, 1], ['vanChuyen.mienPhiTu', 'Miễn phí giao từ', 'Ghi 0 nếu không miễn phí', 1], ['vanChuyen.congKenhTuCm', 'Tính cồng kềnh từ (cm)', 'Ghi 0 nếu không tính', 1], ['vanChuyen.phiCongKenh', 'Phụ phí cồng kềnh mỗi bé', 0, 1], ['dichVu.theuTen', 'Phí thêu tên', 0, 1], ['dichVu.goiQua', 'Phí gói quà', 0, 1], ['doiTraNgay', 'Số ngày được đổi trả', 0, 1]]], ['Chuyển khoản', [['nganHang.ma', 'Mã ngân hàng', 'MB là MB Bank'], ['nganHang.soTaiKhoan', 'Số tài khoản'], ['nganHang.tenTaiKhoan', 'Tên tài khoản']]], ['Chủ website, bắt buộc khi bán thật', [['phapLy.tenChuQuan', 'Tên hộ kinh doanh hoặc chủ website'], ['phapLy.diaChi', 'Địa chỉ'], ['phapLy.maSoThue', 'Mã số thuế'], ['phapLy.soDangKyHKD', 'Số đăng ký hộ kinh doanh'], ['phapLy.ngayCap', 'Ngày cấp'], ['phapLy.giaDaGomThue', 'Giá đã gồm thuế chưa', 'Ví dụ: Giá đã gồm thuế']]]];
  const lay = (o, k) => k.split('.').reduce((a, b) => a?.[b], o), dat = (o, k, v) => { const m = k.split('.'), c = m.pop(); m.reduce((a, b) => a[b] ??= {}, o)[c] = v; };
  function caiDat() {
    coSua = false; goc.innerHTML = khung('cd') + `<form id="f"><p>Mọi thông tin ở đây sẽ hiện công khai trên web.</p>${O.map(([t, ds]) => `<h2>${t}</h2>${ds.map(([k, n, g, s]) => `<label>${n}<input name="${k}"${s ? ' inputmode="numeric"' : ''} value="${e(s ? (lay(shop, k) || 0).toLocaleString('vi-VN') : lay(shop, k) ?? '')}">${g ? `<small>${g}</small>` : ''}</label>`).join('')}`).join('')}
<h2>Mở bán</h2><label class="dv"><input type="checkbox" name="ban"${shop.cheDoThu ? '' : ' checked'}><span>Bán thật: bỏ dòng "chạy thử", nhận đơn qua Zalo/Messenger, cho Google tìm thấy web</span></label><div id="loi"></div><div class="luu"><button type="button" class="nut vien" id="thoat">Thoát trên máy này</button><button class="nut">Lưu cài đặt</button></div></form>`; ganTab();
    const f = $('#f'); f.oninput = () => coSua = true; $('#thoat').onclick = () => roi(() => { khoa.ghi(''); dangNhap(); });
    f.onsubmit = async ev => { ev.preventDefault(); const b = $('.luu .nut:last-child'); b.disabled = true; b.textContent = 'Đang lưu';
      const m = {}; for (const [, ds] of O) for (const [k, , , s] of ds) m[k] = s ? +f.elements[k].value.replace(/\D/g, '') || 0 : f.elements[k].value.trim(); m['lienHe.zalo'] = m['lienHe.zalo'].replace(/[\s.]/g, ''); m['lienHe.messenger'] = m['lienHe.messenger'].replace(/^.*(m\.me|facebook\.com)\//, '').replace(/[/?].*$/, ''); const thu = !f.elements.ban.checked;
      try { await luu((s, c) => { for (const k in m) dat(c, k, m[k]); c.cheDoThu = thu; return { sp: s, shop: c }; }, 'Sửa cài đặt shop'); coSua = false; bao('Đã lưu cài đặt'); caiDat(); scrollTo(0, 0); } catch (x) { b.disabled = false; b.textContent = 'Lưu cài đặt'; hienLoi(x); } };
  }

  if (!khoa.doc()) dangNhap(); else { goc.innerHTML = '<p>Đang tải hàng hoá.</p>'; taiVe().then(() => danhSach()).catch(x => { if (x.ma === 401) khoa.ghi(''); x.ma ? dangNhap(x) : goc.innerHTML = `<p>${e(x.message)}</p>`; }); }
})();
