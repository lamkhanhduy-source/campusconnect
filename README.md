# CampusConnect – Hệ thống web thao tác được (HTML/CSS/JS thuần)

Mở `index.html` bằng trình duyệt (double-click là chạy, không cần cài đặt hay server).
Dữ liệu giả lập lưu trong `localStorage` của trình duyệt → tải lại trang vẫn giữ nguyên.
Muốn đưa về dữ liệu ban đầu: liên kết "Đặt lại dữ liệu demo" ở cuối trang Cài đặt.

## Tài khoản demo
| Vai trò | Đăng nhập | Mật khẩu |
|---|---|---|
| Sinh viên | 21510001 (hoặc duy@campus.edu.vn) | 123456 |
| Ban tổ chức | huy@campus.edu.vn | 123456 |
| Quản trị viên | admin | admin123 |
Quên mật khẩu: mã OTP demo là `123456`.

## Chức năng chính
- **Xác thực**: đăng nhập, đăng ký (kiểm tra dữ liệu), quên mật khẩu 3 bước, chọn sở thích.
- **Sự kiện**: tìm kiếm/lọc/sắp xếp, chi tiết, đăng ký (kiểm tra trùng lịch, hết chỗ), hủy, vé QR thật (tự sinh, quét được), lưu, chia sẻ, đánh giá sau sự kiện.
- **Học tập**: khóa học + tiến độ bài học, kho tài liệu (tìm, tải xuống, tải lên).
- **Cộng đồng**: đăng bài, thích, bình luận, bình chọn, báo cáo bài; câu lạc bộ (tham gia/rời, chờ duyệt).
- **Cơ hội**: học bổng/thực tập/việc làm, nộp hồ sơ kèm CV, theo dõi trạng thái, rút hồ sơ.
- **Cá nhân**: lịch (sự kiện + lịch riêng), thông báo, hồ sơ, thẻ sinh viên số (QR), thành tích, hoạt động, cài đặt (chế độ tối, cỡ chữ, thông báo, mật khẩu), trợ giúp, góp ý.
- **Ban tổ chức**: tạo sự kiện (gửi chờ duyệt), check-in bằng mã vé.
- **Quản trị**: dashboard thống kê, quản lý người dùng (tìm, khóa/mở khóa, đổi vai trò), hàng đợi duyệt (sự kiện, bài báo cáo, đơn CLB, hồ sơ ứng tuyển), báo cáo + xuất CSV.

## Cấu trúc
`index.html` · `css/style.css` · `js/` (`core.js` = dữ liệu/API/router/UI, `views-*.js` = các màn hình, `qr.js` = bộ sinh QR, `data.js` = dữ liệu mẫu) · `assets/`.
Font Be Vietnam Pro tải từ Google Fonts (không có mạng sẽ dùng font hệ thống). Đây là bản front-end với backend giả lập, chưa có server thật.
