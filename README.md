# Thú Nhồi Bông

Website bán thú nhồi bông và đồ chơi thiếu nhi. Web tĩnh, không cần máy chủ, không phí hàng tháng.

**Đang ở chế độ chạy thử:** sản phẩm, giá, phí giao, chính sách và hình đều là mẫu. Web chưa gửi đơn đi đâu và chặn Google lập chỉ mục.

## Bật web lần đầu (làm một lần)

1. Vào **Settings > Pages**, mục **Source** chọn **GitHub Actions**.
2. Vào **Actions > Đưa web lên mạng > Run workflow**. Sau 1 đến 2 phút web chạy tại `https://hoanghai0913658139.github.io/ThuNhoiBong/`.

## Nhập hàng, sửa giá

Mở `https://hoanghai0913658139.github.io/ThuNhoiBong/quan-ly.html` trên điện thoại hoặc máy tính. Lần đầu trang sẽ hướng dẫn tạo khoá GitHub, mỗi máy dán một lần. Ở đó thêm, sửa, ẩn, xoá hàng, tải ảnh, báo hết hàng, đổi thông tin shop. Bấm Lưu, 1 đến 2 phút sau web tự cập nhật.

Khoá nằm trong trình duyệt của máy đã dán, không nằm trong repo. Mất máy thì xoá khoá tại GitHub > Settings > Developer settings > Fine-grained tokens.

## Khi gặp trục trặc

- Báo mất mạng khi lưu: bấm Lưu lại, không bị nhân đôi hàng.
- Đã lên web mà chưa thấy đổi: trình duyệt có thể giữ bản cũ khoảng 10 phút, tải lại trang.
- Lỡ xoá hoặc sửa nhầm: mỗi lần lưu là một bản trong mục **Commits** của repo, khôi phục lại được.
- Một món nhiều màu: nhập mỗi màu thành một món riêng.

## Bán thật

Xoá hàng mẫu, nhập hàng thật có đủ xuất xứ và số hợp quy CR, điền Cài đặt shop, duyệt lại trang chính sách, rồi tick **Bán thật**. Thiếu mục nào trang sẽ báo và không cho lưu.

**Repo này công khai.** Không ghi mật khẩu, khoá API vào đây. Số tài khoản và số điện thoại điền vào sẽ hiện công khai trên web.

## Cho người sửa code

Dữ liệu ở `du-lieu/`, giao diện ở `nguon/`. `node dung-trang.js` dựng web ra `web/` (không lưu vào repo), `node --test` kiểm tra cách tính tiền. Mỗi lần có thay đổi trên `main`, `.github/workflows/dang-web.yml` tự kiểm tra, dựng và đăng web.

## Đơn hàng đi đâu

Khách bấm Đặt hàng, web soạn sẵn nội dung đơn, khách gửi qua Zalo hoặc Messenger của shop. Khi nhiều đơn, điền địa chỉ API vào `nhanDonTuDong` để web gửi thẳng (JSON: `ma`, `nguoiNhan`, `dong`, `tong`, `chu`). Phía nhận phải tự tính lại tiền, không dùng `tong` do trình duyệt gửi.

Báo cáo đầy đủ: [tai-lieu/bao-cao-du-an.md](tai-lieu/bao-cao-du-an.md). Phân tích thị trường: [tai-lieu/phan-tich.md](tai-lieu/phan-tich.md). Phông chữ: Grandstander, Be Vietnam Pro (giấy phép OFL).
