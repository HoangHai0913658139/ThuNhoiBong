# Báo cáo dự án web Thú Nhồi Bông

Cập nhật: 25/12/2026. Repo: https://github.com/HoangHai0913658139/ThuNhoiBong

## 1. Kết luận

- Phần code đã xong: web bán hàng, trang quản lý để tự nhập hàng, và quy trình tự đăng web mỗi lần lưu.
- **Web đã chạy từ 14:05 ngày 25/12/2026** tại https://hoanghai0913658139.github.io/ThuNhoiBong/, đang ở chế độ chạy thử.
- **Chưa bán được** vì 24 món hiện có đều là hàng mẫu, chưa có hàng thật, thông tin liên hệ và thông tin chủ shop.
- Rủi ro lớn nhất không nằm ở code mà ở hai chỗ: **kéo khách về web** và **đơn bị rơi khi khách quên bấm gửi**.

## 2. Đã làm được gì

| Phần | Nội dung | Trạng thái |
|---|---|---|
| Trang chủ | Thước đo cỡ thú bông cạnh người, bộ Tết Đinh Mùi, hàng gợi ý, chọn quà theo ba câu hỏi | Xong |
| Cửa hàng | Lọc theo loại, tuổi, dịp, giá; tìm không dấu; lưu món thích | Xong |
| Trang sản phẩm | Nhiều cỡ, nhiều ảnh, thêu tên, gói quà kèm thiệp, cảnh báo độ tuổi | Xong |
| Giỏ và đặt hàng | Tự tính phí giao, phụ phí hàng to; trả khi nhận hoặc chuyển khoản | Xong |
| Nhận đơn | Soạn sẵn nội dung đơn, khách gửi qua Zalo hoặc Messenger | Xong, chờ điền tài khoản |
| Mã QR chuyển khoản | Có sẵn số tiền và mã đơn | Xong, chưa quét thử với tài khoản thật |
| Trang quản lý | Thêm, sửa, ẩn, xoá hàng; tải ảnh, xoá nền; cài đặt shop | Xong, chưa thử với khoá GitHub thật |
| Tự đăng web | Mỗi lần lưu, GitHub tự kiểm tra và đăng | Đang chạy, lần đăng đầu mất 22 giây |

Các lần lưu code: `3417534` web bán hàng, `9e44c29` trang quản lý, `e9efa21` rà soát lỗi.

## 3. Web hoạt động thế nào

1. Chủ shop mở trang quản lý, nhập hàng, bấm Lưu.
2. Dữ liệu và ảnh được ghi vào repo GitHub.
3. GitHub kiểm tra dữ liệu, dựng web, đăng lên mạng. Ước tính 1 đến 2 phút, đo lại sau khi bật.
4. Khách chọn hàng, điền thông tin, bấm gửi đơn qua Zalo hoặc Messenger.
5. Chủ shop xác nhận rồi giao hàng.

**Chi phí hiện tại: 0đ mỗi tháng.** Không thuê máy chủ, không mua phần mềm. Chỉ tốn thêm nếu mua tên miền riêng.

## 4. Phân tích điểm mạnh và điểm yếu

**Điểm mạnh**
- Thước đo cỡ trả lời câu khách hay phân vân: "60 cm" là to cỡ nào.
- Tự nhập hàng bằng điện thoại, không phụ thuộc người viết code.
- Mỗi lần lưu là một bản trong mục Commits, lỡ xoá vẫn khôi phục được.
- Phí giao và phụ phí hàng to hiện rõ trước khi đặt.

**Điểm yếu**

| Điểm yếu | Hậu quả | Cách xử lý | Khi nào làm |
|---|---|---|---|
| Khách phải tự bấm gửi đơn | Khách đóng trang là mất đơn, shop không biết | Nối web vào chatbot-core để đơn tự về | Ngay khi có khách đều |
| Không trừ kho tự động | Có thể nhận đơn món đã hết | Bấm "Báo hết hàng"; sau này mới làm đếm kho | Khi trên 10 đơn mỗi ngày |
| Chưa tự xác nhận chuyển khoản | Phải tự xem tài khoản | Nối SePay | Khi nhiều đơn chuyển khoản |
| Mỗi màu phải nhập thành một món | Mất công nếu hàng nhiều màu | Thêm mục chọn màu | Nếu trên 5 món có nhiều màu |
| Trang chính sách chưa sửa được trong trang quản lý | Phải nhờ sửa code | Đưa vào Cài đặt shop | Khi cần đổi chính sách |
| Web đổi chậm tới khoảng 10 phút với khách đang xem | Khách có thể thấy giá cũ | Xác nhận giá khi chốt đơn | Chấp nhận được |

## 5. Thị trường

Chi tiết và nguồn nằm trong `tai-lieu/phan-tich.md`. Ba điểm đáng nhớ:

- TikTok Shop đứng đầu bán đồ chơi online ở Việt Nam, rồi tới Shopee, Lazada (ecdb.com). Web không thay được các kênh này; web là nơi chốt đơn và tạo niềm tin.
- Linh vật cừu 2027 và dê bông đã vào nhóm bán chạy trên Lazada. Mùng 1 Tết là 6/2/2027, chỉ còn khoảng 6 tuần.
- Chưa có số liệu khẳng định shop thú bông nào bán chạy nhất. Không nên quyết định nhập hàng chỉ dựa vào báo cáo này.

## 6. Kết quả kiểm tra

- Khách mua hàng: đi hết từ chọn hàng, thêu tên, giỏ, đến đặt đơn, không lỗi. Các trang chính không tràn ngang ở khổ điện thoại 390 px.
- Dữ liệu ngẫu nhiên: 600 bộ, 170 bộ sai bị chặn kèm lý do, 430 bộ hợp lệ đều dựng được web.
- Trang quản lý, với GitHub giả lập: thêm, sửa, xoá, ảnh 12 MP, ảnh khi máy không ghi được WebP, mất mạng giữa chừng, khoá hết hạn, hai máy cùng sửa.
- **Chưa kiểm tra:** khoá GitHub thật, điện thoại thật, quét mã QR thật, mở Zalo và Messenger thật.

Lỗi đã tìm ra và sửa:
1. Nút Đặt hàng nhảy chỗ khiến khách bấm trượt.
2. Lưu lại sau khi mất mạng thì bị kẹt vì trùng mã.
3. Khoá hết hạn làm mất thông tin đang nhập.
4. Cỡ 45,5 cm bị hiểu thành 455 cm.
5. Mức miễn phí giao ghi 0 thành miễn phí mọi đơn.
6. Hai món trùng tên không lưu được.

## 7. Việc pháp lý cần kiểm tra trước khi bán

Đây là thông tin tra cứu, không phải tư vấn pháp lý.

- **Dấu hợp quy CR:** đồ chơi phải có dấu này theo QCVN 3:2019/BKHCN mới được lưu thông. Yêu cầu nhà cung cấp đưa giấy tờ. Trang quản lý không cho bán thật nếu món hàng thiếu số này.
- **Thông báo website:** theo bản tóm tắt Nghị định 248/2026/NĐ-CP trên hethongphapluat.com, web tự bán hàng phải được UBND cấp tỉnh xác nhận thông báo trước khi vận hành. Hỏi lại cơ quan địa phương.
- **Bản quyền:** không bán hàng nhái Labubu, Stitch, Chiikawa, Pokémon.

## 8. Việc cần làm, theo thứ tự

- [x] 1. Bật web (đã làm 25/12/2026): Settings > Pages > Source chọn GitHub Actions; rồi Actions > Đưa web lên mạng > Run workflow.
- [ ] 2. Mở trang quản lý (`/quan-ly.html`), tạo khoá, nhập thử một món.
- [ ] 3. Lấy giấy tờ hợp quy CR từ nhà cung cấp.
- [ ] 4. Nhập 20 đến 30 món dễ bán nhất, ưu tiên hàng Tết con Dê.
- [ ] 5. Điền Cài đặt shop: tên, Zalo, Fanpage, tài khoản ngân hàng, thông tin hộ kinh doanh.
- [ ] 6. Đọc và duyệt trang chính sách.
- [ ] 7. Hỏi thủ tục thông báo website.
- [ ] 8. Xoá hàng mẫu, tick "Bán thật".
- [ ] 9. Tự đặt một đơn thử, quét QR chuyển 2.000đ.
- [ ] 10. Đăng link lên Fanpage, TikTok, Zalo.

## 9. Số liệu đang là mẫu, cần anh duyệt

| Mục | Đang để | Anh muốn đổi thành |
|---|---|---|
| Tên shop | Thú Nhồi Bông | |
| Phí giao mỗi đơn | 30.000đ | |
| Miễn phí giao từ | 399.000đ | |
| Tính hàng to từ | 80 cm | |
| Phụ phí hàng to, mỗi bé | 40.000đ | |
| Thêu tên | 40.000đ | |
| Gói quà kèm thiệp | 25.000đ | |
| Đổi trả trong | 7 ngày | |
| Hoàn tiền trong | 3 ngày làm việc | |
| Đơn thêu tên | Phải chuyển khoản trước | |

Lưu ý lãi lỗ: đơn 399.000đ được miễn phí giao nghĩa là shop chịu tiền giao. Thử tính `giá bán - giá vốn - tiền giao thật - gói hàng` cho ba món bán chạy nhất trước khi giữ mức này. Thú bông từ 80 cm nên hỏi giá thật của đơn vị giao hàng vì họ thường tính theo thể tích.

## 10. File nào làm việc gì

| File | Dùng để |
|---|---|
| `du-lieu/san-pham.json` | Danh sách hàng (trang quản lý tự ghi) |
| `du-lieu/cua-hang.json` | Cài đặt shop (trang quản lý tự ghi) |
| `nguon/anh/`, `nguon/og/` | Ảnh hàng, ảnh hiện khi chia sẻ link |
| `nguon/kieu.css` | Màu sắc, bố cục |
| `nguon/ung-dung.js` | Giỏ hàng, lọc, đặt hàng |
| `nguon/quan-ly.js` | Trang quản lý |
| `nguon/chung.js` | Tính tiền, kiểm tra dữ liệu |
| `dung-trang.js` | Dựng web, chứa cả chữ của trang chính sách |
| `README.md` | Hướng dẫn sử dụng |

## 11. Ghi chú chỉnh sửa của anh

| Ngày | Chỗ muốn sửa | Sửa thành |
|---|---|---|
| | | |
| | | |
