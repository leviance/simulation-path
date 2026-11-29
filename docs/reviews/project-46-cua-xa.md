# Project 46 — Cửa xả qua khe đá

Học phần «Hộp cát số» trong [đặc tả v4, Project 46](../specifications/cpp-sdl3-simulation-roadmap-agent-product-spec-v4-complete.md), bản nội dung 3. Đây là mô phỏng **vật liệu rời trên lưới**, không phải bài tính áp suất, sóng hay xói mòn. [README để chạy và thử](../../examples/project-46-falling-sand/README.md).

## Thử trong một phút

Mở chương trình C++ và nhìn hồ bên trái, cửa ở cuối hồ, bãi cát nằm thấp hơn bên phải. Ban đầu mọi vật đứng yên. Nhấn **G**: cửa biến mất nhưng nước chưa đi. Nhấn **N** để tìm ô nước đầu tiên đổi chỗ; nhấn **Space** cho chạy liên tục. **F1** bật số liệu và **F2** bỏ màu phong cảnh: ở hai chế độ vẽ, loại vật liệu và vị trí từng ô không đổi. Có thể đặt tường chặn dòng, xóa tường hoặc thả thêm cát; hãy đặt lại trước khi đối chiếu số liệu.

| Cùng seed 46, lưới 512×320 | Tick | Cát cả cảnh | Nước cả cảnh | Nước trong bể dưới | Checksum lưới |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cửa đóng | 0 | 5.609 | 8.034 | 0 | 1367311020 |
| Vừa mở cửa | 0 | 5.609 | 8.034 | 0 | 3385435728 |
| Nước đang qua khe | 110 | 5.609 | 8.034 | 0 | 65223402 |
| Để cửa đóng | 480 | 5.609 | 8.034 | 0 | 1367311020 |
| Đã mở cửa | 480 | 5.609 | 8.034 | 782 | 139871228 |

«Trong bể» nghĩa là bên trong vùng `x >= 302 && y >= 224`, không có nghĩa là tất cả nước đã chảy ra khỏi hồ. Khi nhấn G, 578 ô tường trở thành ô trống; lần nhấn G thứ hai không được xóa đập mới do người học vẽ. Khi người dùng không vẽ/tẩy, mỗi bước chỉ hoán đổi ô, không sinh thêm nước hoặc cát.

## Bằng chứng và cách kiểm lại

- [Cửa đóng](../../public/field-notes/sand-sluice/cua-dong.png) · [đang chảy](../../public/field-notes/sand-sluice/dong-chay.png) · [đã vào bể](../../public/field-notes/sand-sluice/be-lang.png). Đây là ba lần đọc framebuffer SDL của **chính** bản C++ Release, 1280×800; không phải hình minh họa hoặc ảnh Canvas. Để chụp lại: `node scripts/capture-sand-sluice.mjs <đường-dẫn-đến-project_46_final>`. Cùng lượt chụp này ghi [số liệu gốc](../../course/projects/p46/observations.json) cho bài cuối và kiểm thử bản web.
- [Các ca kiểm cửa](../../examples/project-46-falling-sand/tests/sluice_checks.hpp) dựng hai lưới giống nhau, đếm bể bằng vòng lặp độc lập, kiểm tường ngay lúc mở và khi nhấn mở lại. [Các ca kiểm luật](../../examples/project-46-falling-sand/tests/tests.cpp) bắt lỗi biên, mất vật liệu, đi hai lần và sai thứ tự. CTest của bản tham chiếu đã đạt ở cả Debug và Release.
- Kiểm native qua SDL: đưa sự kiện vào hàng đợi thật của chương trình cho phím G, nhấp tay nắm/nút mở, bước đơn, chạy/dừng, đổi tốc độ, F1/F2, vẽ/tẩy, đổi cảnh và đặt lại. Đây không phải tuyên bố người dùng đã nghiệm thu thao tác bằng chuột vật lý.
- Đo riêng `stepGrid` trên **cảnh hỗn hợp**, seed 46, bản Release: 32 tick chạy nóng, 7 lượt × 120 tick, trung vị 0,564 ms/tick, p95 0,792 ms/tick; checksum cuối 524100528. Đây là số đo CPU trong lần kiểm này, không phải FPS, thời gian vẽ hay mục tiêu hiệu năng cho mọi máy.
- Chín bài hướng dẫn từ `starter/` qua `work/`: [bắt đầu bằng lưới](../../content/falling-sand/01-ve-luoi-vat-lieu.mdx) và [kết thúc bằng phép đối chứng cũng như mã toàn dự án](../../content/falling-sand/09-kiem-chung-va-hoan-thien.mdx). `node scripts/check-packages.mjs --project=46` kiểm danh sách file và từng byte bên trong ZIP, không coi chỉ tải được một file nén là đủ.

## Kết quả đường học (29/11/2026)

- 39 đoạn C++ trích từ đúng mốc của chín bài. Giải nén ZIP vào thư mục mới, chỉ áp dụng những file mỗi bài chỉ ra, build và chạy `work/` từ starter đến bài 09: hết bài cuối, toàn bộ cây mã khớp `final/`. Chương trình của người học tái hiện được hai lượt cửa mở/đóng trong bảng.
- CTest của **bài làm** qua ở cả Debug và Release. Đảo điều kiện cho cát đổi chỗ với nước trong bản `work/` tạm khiến đúng ca «sand exchanges with trapped water» báo đỏ; lời giải trong `final/` không đổi. Từng nguyên nhân chỉ in một lần dù nó làm sai nhiều tick.
- 21/21 ca kiểm mô hình Canvas; 7/7 ca trên build production riêng của học phần. Có kiểm trang giới thiệu, chín URL bài học, liên kết cũ, mã nguồn và checksum của toàn lưới ở cả năm mốc. Các số liệu trên không phải kết quả build/test cho toàn bộ website.
- 7/7 ca Chromium trên bản production: xem ba ảnh gốc bằng bàn phím và ở chiều rộng 390 px; mở cửa bằng G, chuột và nút; tiến 480 tick khi giảm chuyển động; vẽ/tẩy, đặt lại, đổi seed, sửa nét bút và giữ tiến độ các project lân cận. Mã CMake có thể sao chép; ZIP phục vụ qua HTTP khớp byte với gói đã đóng tại server kiểm.
