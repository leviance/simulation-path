# Project 46 — Khay cát và nước: mở cửa xả

Học phần «Hộp cát số» trong [đặc tả v4, Project 46](../specifications/cpp-sdl3-simulation-roadmap-agent-product-spec-v4-complete.md). Vẫn là chín bài và cùng mã tiến độ: phần giản lược là cách vẽ và hình dạng khay, không phải luật mô phỏng. [Cách chạy C++ và làm bài trong `work/`](../../examples/project-46-falling-sand/README.md).

## Thử trong một phút

- Khi ứng dụng đang dừng, nhấn **G** hoặc bấm vào vách thẳng giữ hồ bên trái. Vách biến mất; cát và nước còn nguyên. Nhấn **N**, tìm ô nước đầu tiên đi vào chỗ trống. Dùng **F2** để xem hai vị trí vừa đổi chỗ rồi tắt đi để đọc màu vật liệu.
- Nhấn **Space** cho nước chảy qua hai bậc xuống bể. Nhấn **F1** nếu muốn xem số liệu hoặc đổi công cụ để vẽ bờ, thả cát và tẩy tường. Đặt lại trước khi so với lượt giữ cửa đóng.
- Khay dùng bốn màu, mỗi ô chỉ tra màu theo vật liệu. Hồng là dấu đọc cờ `moved` tùy chọn, không phải vật liệu thứ năm. Không vẽ bầu trời, ánh sáng, bề mặt gợn sóng hay vân đá; không mô phỏng áp suất hoặc xói mòn.

## Đọc cùng một thí nghiệm

[Cửa đóng](../../public/field-notes/sand-sluice/cua-dong.png) · [đang qua bậc đầu](../../public/field-notes/sand-sluice/dong-chay.png) · [đã xuống bể](../../public/field-notes/sand-sluice/be-lang.png). Cả ba ảnh 1280×800 lấy từ framebuffer SDL. Dùng `node scripts/capture-sand-sluice.mjs <project_46_final>` để chụp lại và ghi [số đo gốc](../../course/projects/p46/observations.json) mà bài cuối hiển thị. Trong phần khay của cả ba ảnh, ngoài dòng phím tắt và viền, chỉ có màu của Empty, Wall, Sand, Water.

Cùng seed 46 trên lưới 512×320: lúc mở cửa, đúng **581 ô tường** đổi thành ô trống, không tiến tick. Ở tick 110 nước qua bậc đầu nhưng vùng bể `x >= 302 && y >= 224` vẫn khô. Sau 480 tick, nếu giữ cửa đóng thì vùng này chưa nhận nước; nếu mở thì đã nhận **2.615 ô nước**. Cả hai lượt vẫn có **9.408 ô nước, 2.500 ô cát**. Bấm G lần hai không xóa đập người học vừa vẽ.

## Kiểm chứng

- [Tests cho cửa và hai bể](../../examples/project-46-falling-sand/tests/sluice_checks.hpp) đếm bằng vòng lặp độc lập. [Tests cho các luật](../../examples/project-46-falling-sand/tests/tests.cpp) dùng cả fixture nhỏ, đối chứng theo ID và cảnh hỗn hợp cố định. Tests cho bộ vẽ kiểm cả mặc định và bật dấu vừa đi; bật/tắt không sửa lưới.
- [Bài 07](../../content/falling-sand/07-texture-va-luoi-lon.mdx) giải thích độ cao các bậc, RGBA và pitch, không yêu cầu viết bộ vẽ cảnh. [Bài cuối](../../content/falling-sand/09-kiem-chung-va-hoan-thien.mdx) có bảng đối chứng và mã đầy đủ. `node scripts/sync-marked-snippets.mjs --project=46 --check` kiểm 40 đoạn C++ khớp đúng mốc; `node scripts/check-packages.mjs --project=46` kiểm từng byte bên trong ZIP.
- Đường kiểm người học dùng ZIP thật: `node --experimental-strip-types scripts/verify-voxel-workbook.mjs 46 <thư-mục-SDL3Config.cmake>`. Script build và chạy từng mốc trong `work/`, thử cùng hai trạng thái cửa, chạy CTest Debug/Release rồi cố ý đảo chiều đổi chỗ cát/nước để kiểm test báo đỏ cho chính bài làm, không phải `final/`.

Ở lần kiểm bản khay bốn màu, CTest tham chiếu và CTest của bài làm đều qua ở Debug/Release; lỗi đảo chiều đổi chỗ trong bản sao bài làm bị bắt đúng. Kiểm qua hàng đợi sự kiện SDL xác nhận bấm vào chính vách sẽ mở, bấm vào khoảng trống phía trên không kích hoạt cửa và F2 không sửa lưới. Mô hình Canvas qua 21/21 ca, build production riêng của học phần qua 7/7 ca, Chromium qua 7/7 ca tương tác. Đây là kiểm tự động của Project 46, không phải nghiệm thu thủ công của người dùng hay test toàn khóa.
