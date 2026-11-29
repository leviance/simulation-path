# Project 45 — Bàn soi orbital (revision 3)

Đối chiếu [đề bài chuẩn](../specifications/cpp-sdl3-simulation-roadmap-agent-product-spec-v4-complete.md#project-45--atomic-playground-dựng-đám-mây-orbital-3d-bằng-một-triệu-điểm), ngày 29/11/2026. Đây là cách đọc bằng chứng của bản hiện tại, không phải lời xác nhận chất lượng hình ảnh thay cho người học. [Hướng dẫn chạy bản C++ và làm bài](../../examples/project-45-atomic-playground/README.md).

## Nhìn gì trong cửa sổ đầu tiên?

Ở hai phía trục z của `3dz2` có hai thùy cùng dấu; vành quanh xích đạo mang dấu ngược lại. Kéo để xoay rồi thử zoom vào giữa. Màu biểu diễn dấu của biên độ, **không** biểu diễn hai loại điện tích; chỗ sáng hơn cũng không cho biết trực tiếp xác suất cao hơn bao nhiêu. Phiên bản đầu của ảnh chiếm gần kín khung, làm mất hai đầu thùy. Bản này lùi camera và giữ thước đo ở mép khung. Tư thế mặc định có thể lấy lại bằng Home.

Ở `2s`, lớp ngoài che mất cấu trúc ở giữa khi chiếu cả thể tích lên màn hình. F5 lần lượt cho xem toàn khối, một nửa không gian rồi một lát mỏng. Hai [ảnh toàn khối](../../public/field-notes/orbital-atlas/lop-2s.png) và [ảnh lát cắt](../../public/field-notes/orbital-atlas/lat-cat-2s.png) giữ nguyên camera, seed, N và thang sáng. Với 1.000.003 mẫu, toàn khối/lát mỏng lần lượt giữ lại 1.000.003/100.895 điểm khi vẽ. **52.764** điểm nằm trong quả cầu bán kính 2 a₀ ở cả hai lượt; phần giao với lát mỏng chỉ còn 29.992 điểm.

## Phép kiểm tách khỏi hình ảnh

- CPU: kiểm công thức ở điểm biết trước, thể tích quả cầu, CDF và sai số do cắt miền. Các fixture mới đo khối lượng phía trong nút `2s`, tỉ lệ mẫu giữa hai nón nút của `3dz2` và đối xứng của tám thùy `4fxyz` qua nhiều seed. Tham chiếu trong test không gọi lại thuật toán cần kiểm để làm đáp án.
- GPU: MSVC/Release, Windows, SDL 3.4.8, OpenGL 4.3, NVIDIA GeForce RTX 3050 Laptop. Verifier chạy 25 tác vụ hữu hạn, sinh và nhận 1.635.628 mẫu cộng dồn, N lớn nhất 1.000.003. Ca cố ý đưa một giá trị lỗi vào 257 bản ghi phát hiện đúng một lỗi. Sáu ca giữ/thay kết quả đã kiểm cũng đạt.
- Với riêng cloud chính `3dz2`, requested/generated/accepted/submitted đều là 1.000.003. Compute shader ghi SSBO mà renderer đọc trực tiếp; đầu dò và lượt kiểm field cũng đã duyệt đủ 1.000.003 bản ghi, không có NaN/Inf. `submitted` không có nghĩa mọi điểm còn nhìn thấy ở mọi góc máy.
- Phép đo thời gian riêng cho lượt vẽ GPU: cửa sổ 1.280 × 820, 10 lượt khởi động, 109 lượt đo, trung vị 3,39 ms và p95 3,89 ms. Bộ nhớ do ứng dụng theo dõi đạt đỉnh 38,56 MiB ở cấu hình này; đây không phải toàn bộ VRAM của driver. Không quy đổi riêng thời gian vẽ thành FPS của ứng dụng. **Chưa kiểm mốc mở rộng năm triệu.**
- Đầu dò `1s`: bảng ở [bài 08](../../content/atomic-playground/08-do-vung-va-histogram.mdx) lấy số từ [hai lượt chạy thật](../../course/projects/p45/observations.json), không từ màu pixel. Bật lát cắt giữ nguyên cả 16 cột histogram và 761.934 mẫu trong quả cầu; phép giao giảm còn 348.469. Đối chiếu với tích phân độc lập trong miền đến 12 a₀; không lấy tổng số nhìn thấy làm mẫu số cho xác suất cả đám mây.

## Chụp lại, không vẽ một trình mô phỏng thứ hai

Có chín ảnh PNG 1.280 × 820 từ framebuffer C++, trong đó hai ảnh lấy từ **chính checkpoint tương ứng**. Gallery dùng chung điều khiển của website và chỉ gắn ảnh đang xem. Bản web không sinh vị trí mẫu; muốn xoay, cắt hoặc đặt đầu dò tùy ý, chạy ứng dụng. Tổng dung lượng chín ảnh khoảng 5,12 MiB.

Mỗi lệnh dưới đây ghi một tệp mới bằng `--capture`; chương trình từ chối ghi đè. Tất cả ảnh bản cuối dùng `--hidden --count 1000003 --seed 12345 --seconds 3`. Khi dev server đang mở, ghi vào `.validation/` rồi chuyển PNG đã đóng vào `public/field-notes/orbital-atlas/`. Không dùng SDL video driver `dummy`: scene thực sự cần context OpenGL.

| Ảnh | Target và lựa chọn |
| --- | --- |
| `vanh-3dz2.png`, `hai-thuy-2pz.png`, `tam-thuy-4f.png` | `project_45_final --orbital 3dz2`, `2pz` hoặc `4fxyz` |
| `lop-2s.png`, `lat-cat-2s.png` | `--orbital 2s --face` cho cả hai; thêm `--section z` cho ảnh thứ hai |
| `so-sanh-cung-thang.png` | `--orbital 2s --compare 2pz`, không auto-fit từng khung |
| `dau-do-1s.png` | `--orbital 1s --debug --face` |
| `luoi-mat-do.png`, `mau-cpu.png` | `project_45_checkpoint_1` hoặc `project_45_checkpoint_3` với `--hidden --orbital 2pz --count 8191 --seed 12345 --seconds 1`. Mốc 01 vẫn hỏi field trên lưới 48³ cố định, không sinh 8.191 điểm ngẫu nhiên. |

Lệnh biên tập `node scripts/record-orbital-probe.mjs <project_45_final>` kiểm đủ bản ghi và chỉ cập nhật bảng bài 08 sau khi cả hai lượt đo thành công.

## Đường học và phạm vi nghiệm thu

- 11 bài giữ nguyên URL. Mỗi bài có hướng dẫn sửa tệp trong `work/`, thí nghiệm có chủ đích, bước tự kiểm và vị trí đối chiếu mã nguồn. Có 29 đoạn C++/GLSL đồng bộ theo marker của đúng checkpoint. Replay từ starter khớp toàn bộ tệp ở từng mốc và ở final. Đây là kiểm tra tệp, khác với kiểm biên dịch bên dưới.
- Bản tham chiếu chạy CTest Debug/Release. Ba kịch bản đưa **sự kiện SDL vào vòng lặp thật** kiểm chọn preset/ngăn, giữ generation khi xoay/dịch/zoom, F5/trục/độ lệch, đặt đầu dò, đổi cách vẽ, F6/F7, reset và sandbox lấy mẫu sai. Không diễn giải thành việc kiểm bằng bàn phím/chuột vật lý. Camera không tự quay; cấu hình lưu cách sinh, phép cắt và cách vẽ, không lưu tư thế camera.
- Gói C++ hiện tại: 473 tệp, ZIP 808.132 byte. Đã giải nén, đối chiếu tên và từng byte; SHA-256 của **tệp ZIP** là `db6e917f3c23cbb3057e80112c113d0474e3a841de515df184e8566b926cc7f4`. Không đưa binary, thư viện SDL hoặc build tree vào Git.
- Đường làm bài đã được **biên dịch và chạy**, không chỉ so source: giải nén ZIP vào thư mục tạm, bật `COURSE_WORKBOOK`, chạy starter rồi dựng lần lượt cả 11 mốc bằng một worker. Bản `project_45_work` ở mốc cuối tự sinh, đo và gửi vẽ 1.000.003 vị trí; CTest trên mã trong `work/` qua ở Release và Debug. Sau đó bỏ riêng hệ số `r²` khỏi trọng số của vỏ cầu trong bản sao bài làm: CTest thất bại đúng ca “half the radius contains one eighth”, dù tệp tương ứng trong `final/` không hề thay đổi.
- Web: trang overview trong checkout trả HTTP 200 và dùng gallery native. Bản production cô lập của học phần qua 11/11 kiểm tra (đủ 11 route bài, redirect URL cũ, ảnh thật, số đầu dò từ HTML và không có chunk renderer orbital cũ). Chrome qua 4/4 kịch bản: chọn 7 cảnh bằng bàn phím, bố cục rộng 390 px, mở từng bài, giữ theme/tiến độ các học phần khác, mở và sao chép source. ZIP trên server production trả đúng toàn bộ byte của bản được đóng tại fixture. Không dùng kết quả này để tuyên bố đã build production toàn bộ 78 project.
