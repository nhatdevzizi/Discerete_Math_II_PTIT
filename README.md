# Ôn thi Toán rời rạc 2

Trang web tĩnh cho sinh viên ôn thi cuối kỳ. Mở bằng lệnh
`python -m http.server 8000 --directory website`, rồi truy cập
[localhost:8000](http://localhost:8000/).

- Luyện trắc nghiệm theo sáu chủ đề, xem phương án đánh dấu trong tài liệu và cách làm.
- Chạy thử và chấm C++17 với bộ test của từng bài. Trình duyệt gửi mã và input đến [Wandbox](https://wandbox.org/).
- Thi thử chung, chỉ trắc nghiệm hoặc chỉ code. Chọn số câu, số bài và thời lượng trước khi thi. Khi hết giờ, bài được nộp và chấm tự động. Giữ tab mở trong lúc thi.

Website dùng ngân hàng bài đã trích xuất trong `website/bank.js`. Đề trắc nghiệm lấy từ
`TRR2_TN_LuyenTap`. Các bài C++17 tham chiếu mã nguồn ghi trong từng bài. Bộ test dùng để tự ôn.

GitHub Pages nhận thư mục `website` qua workflow `.github/workflows/pages.yml`.
Trong **Settings → Pages**, chọn **GitHub Actions** làm nguồn triển khai.
