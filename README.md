# Thú Nhồi Bông

Website bán thú nhồi bông và đồ chơi thiếu nhi. Web tĩnh, không cần máy chủ, không phí hàng tháng.

**Đang ở chế độ chạy thử:** sản phẩm, giá, phí giao, chính sách và hình đều là mẫu. Web chưa gửi đơn đi đâu và chặn Google lập chỉ mục.

## Bật web lên mạng (GitHub Pages, miễn phí)

Vào repo trên GitHub: **Settings > Pages > Branch: `main`, thư mục `/docs` > Save**. Vài phút sau web chạy tại `https://hoanghai0913658139.github.io/ThuNhoiBong/`.

## Sửa ở đâu

| Muốn đổi | Sửa file |
|---|---|
| Tên shop, Zalo, Messenger, ngân hàng, phí giao, phí thêu | `du-lieu/cua-hang.json` |
| Sản phẩm, giá, cỡ, hết hàng (`conHang: false`) | `du-lieu/san-pham.json` |
| Ảnh sản phẩm | bỏ ảnh vào `nguon/anh/`, ghi tên file vào trường `anh` |
| Màu sắc, bố cục | `nguon/kieu.css` |

Sửa xong chạy `node dung-trang.js` để dựng lại thư mục `docs/`. Không sửa tay trong `docs/`, lần dựng sau sẽ ghi đè. Kiểm tra cách tính tiền: `node --test`.

Ảnh thật nên tách nền và cắt sát mép (WebP hoặc PNG), vì thước đo tính cỡ theo mép ảnh. Thay ảnh xong chạy `python3 cong-cu/tao-anh.py khoa-de` để làm lại ảnh xem trước cho Facebook/Zalo.

## Chuyển sang bán thật

1. Điền `lienHe`, `phapLy`, `nganHang` trong `cua-hang.json`; duyệt lại phí giao và trang chính sách.
2. Thay toàn bộ sản phẩm mẫu bằng hàng thật; điền `xuatXu` và `hopQuy` (số công bố hợp quy CR) cho từng món.
3. Đổi `cheDoThu` thành `false`, chạy `node dung-trang.js`. Thiếu mục nào, lệnh sẽ báo và không dựng.

**Repo này công khai.** Không ghi mật khẩu, khoá API vào đây. Số tài khoản và số điện thoại điền vào sẽ hiện công khai trên web.

## Đơn hàng đi đâu

Khách bấm Đặt hàng, web soạn sẵn nội dung đơn, khách gửi qua Zalo hoặc Messenger của shop. Khi nhiều đơn, điền địa chỉ API vào `nhanDonTuDong` để web gửi thẳng (JSON: `ma`, `nguoiNhan`, `dong`, `tong`, `chu`). Phía nhận phải tự tính lại tiền, không dùng `tong` do trình duyệt gửi.

Phân tích thị trường: [tai-lieu/phan-tich.md](tai-lieu/phan-tich.md). Phông chữ: Grandstander, Be Vietnam Pro (giấy phép OFL).
