# Project 42 — Xưởng điêu khắc bằng hạt

Ở đầu thanh thời gian có một vỏ ốc xoắn; ở cuối là chiếc tàu Kestrel. Dừng ở giữa rồi xoay camera: một phần vỏ vẫn còn bên trái, một số hạt đang bay qua khoảng trống, những hạt đã tới bắt đầu dựng thân tàu bên phải. **Cả ba phần đều do cùng một tập ID tạo nên.** Đây không phải hai tấm ảnh hòa vào nhau, cũng không phải một hệ hạt chịu lực.

Thử một việc trước khi đọc mã: giữ nguyên hai hình, số hạt, seed và camera, chỉ đổi Random ↔ Spatial. Tại sao hình không đổi ở hai đầu mà lại đổi rõ ở giữa? Hãy tìm lời giải bằng một ID trước khi nghĩ đến một triệu.

## Xem ngay bản C++ hoàn chỉnh

Cần C++20, CMake 3.24 trở lên và driver hỗ trợ OpenGL 4.3 Core. Trên Windows, cài Visual Studio 2022 với *Desktop development with C++*. Mở PowerShell cạnh `CMakeLists.txt` trong gói đã giải nén:

```powershell
cmake -S . -B build
cmake --build build --config Release --target project_42_final --parallel 1
.\build\Release\project_42_final.exe
```

CMake dùng FetchContent, khóa SDL 3.4.8 và link `SDL3::SDL3`; lần cấu hình đầu cần tải thư viện. Không cần Node.js để chạy ZIP. Với Ninja hoặc Makefiles một cấu hình, thêm `-DCMAKE_BUILD_TYPE=Release`, chạy `./build/project_42_final`. OpenGL 4.1 mặc định trên macOS không chạy được compute 4.3; Canvas không phải đường chạy CPU thay thế ở quy mô một triệu.

## Tự viết từ starter

```powershell
cmake -S . -B build-work -DCOURSE_WORKBOOK=ON -DBUILD_TESTING=ON
cmake --build build-work --config Release --target project_42_work --parallel 1
.\build-work\Release\project_42_work.exe
```

Lần đầu CMake chép `starter/` sang `work/`; cấu hình lại không ghi đè bài làm. **Sửa trong `work/`.** Mỗi bài có ví dụ ngắn để hiểu thuật toán và chỉ dẫn thay **đủ** các đoạn trong từng tệp. Build lại target trên sau mỗi bài. `checkpoints/01…10/` là mười bản chạy độc lập để so khi gặp lỗi; `final/` chứa đủ chương trình cuối, không phải bản vá. Muốn chạy riêng ví dụ 4, cấu hình thư mục build với `-DBUILD_CHECKPOINTS=ON`, rồi build đúng target `project_42_checkpoint_4`.

| Mốc | Bạn làm gì, và nhìn ở đâu để biết đã đúng? |
| --- | --- |
| Starter | Vỏ ốc đã ở trên sàn; kéo timeline chưa cho hạt sang tàu. Cửa sổ, camera, trình đọc OBJ và hình học được cấp sẵn. |
| 01 | Nối một ID với hai tọa độ. Điểm chạy trên đường thẳng; CPU tính vị trí. |
| 02 | Rải theo diện tích, so với chế độ cố ý chọn đều các mặt. Hai mặt diện tích 1:4 là phép thử dễ nhìn nhất. |
| 03 | Giữ seed và ID, so số hạt thực với số hạt kỳ vọng trong từng vùng nguồn. |
| 04 | Cài hai phép ghép. Giữ t ở giữa, đổi M và đối chiếu cùng bộ mẫu. |
| 05 | Tách thời gian mô hình khỏi FPS. Cho mỗi hạt một pha có thể tua lại; đường Flow không bê nguyên một mảng mặt đi. |
| 06 | Tính ngân sách và nạp SSBO. CPU vẫn tính vị trí; vertex shader đã đọc bằng ID. |
| 07 | Giao phần cập nhật cho compute; thử N=257 để lộ lỗi ở nhóm cuối. |
| 08 | Dựng và upload thành từng lô. Candidate lỗi hoặc bị hủy không được làm mất ACTIVE. |
| 09 | Vẽ một nhóm đường đi, so khoảng cách đầu–cuối và tách chi phí chuẩn bị, update, draw. |
| 10 | Chạy 1.000.003 hạt, xuất ảnh và xác minh mọi ID trong buffer GPU. |

`include/geometry41/` cung cấp hình học gốc của vỏ ốc Project 41; `assets/low-poly-rocket.obj` là Kestrel của Project 34, kèm dữ liệu nhận biết màu mặt. Hai mô hình được chuẩn hóa kích thước bằng cùng tỷ lệ cho cả ba trục rồi đặt ở hai vị trí trong cảnh. Các đỉnh OBJ **không phải** những hạt sau khi lấy mẫu. Cầu, xuyến và nút thắt vẫn có để thử xem một quy tắc ghép hoạt động thế nào trên các bề mặt khác. Các tài nguyên đều đi cùng gói.

## Làm quen với điều khiển

| Thao tác | Tác dụng |
| --- | --- |
| Kéo chuột trái / kéo chuột phải hoặc giữa / cuộn | Xoay quanh cảnh / dịch camera / phóng to, thu nhỏ |
| I, J, K, L / Page Up, Page Down | Đổi góc nhìn / zoom bằng phím |
| Space / Home, End / R | Phát hoặc dừng / đứng ở đầu hoặc cuối / đặt lại thời gian và dừng |
| B / O | Đảo chiều / bật tắt lặp |
| M / E / C | Random–Spatial / Linear–Smoothstep / Thẳng–Cung–Flow |
| H / P / G / F | Mật độ nguồn / tối đa 32 đường đi mẫu / lưới sàn / bảng điều khiển |
| 1…5 / Shift + 1…5 | Chọn đích / nguồn theo thứ tự cầu, xuyến, nút thắt, vỏ ốc, Kestrel |
| Tab hoặc Shift+Tab, rồi ←/→ | Chọn dòng điều khiển, rồi chỉnh giá trị; dòng thời gian dùng để scrub |
| Enter / X / Esc hoặc Q | Áp dụng cấu hình / hủy bộ đang chuẩn bị / thoát |

**STAGED** là ô đang sửa, **ACTIVE** là bộ đang vẽ. Đổi N, seed, hình hoặc cách rải phải Apply; ở mốc 8 trở đi bạn có thể xoay camera hoặc hủy giữa các lô. Đổi matching, easing, quỹ đạo hoặc t không dựng lại bộ điểm. Chuyển ứng dụng trong lúc kéo phải nhả chuột và dừng thời gian, không để lần rê chuột sau đó tiếp tục lôi timeline.

## Ba chỗ dễ hiểu nhầm

- **Đều theo diện tích, không đều theo số mặt.** Cộng diện tích mặt không suy biến vào CDF. Chọn mặt theo khoảng của nó, rồi dùng căn bậc hai khi đổi hai biến đều thành ba trọng số barycentric. Histogram gom theo độ cao trọng tâm mặt nguồn: observed/expected là mức lệch so với diện tích nhóm, không phải mật độ mới đo tại hình đích hay số pixel sáng.
- **Đổi phép ghép không đổi bộ mẫu.** Random xáo một hoán vị Fisher–Yates. Spatial xếp nguồn và đích trong hệ cục bộ trên lưới Morton 32³ rồi ghép cùng hạng. Không dùng khoảng cách tới camera để xếp. AVG CHORD là khoảng cách thẳng nguồn–đích trung bình trên tất cả ID trong cảnh, không phải độ dài đường cong Flow. Đây không phải optimal transport: ghép cùng thứ hạng không bảo đảm tổng quãng đường ngắn nhất cho mọi cặp mesh.
- **Thời gian mô hình không phải thời gian vẽ.** Từ model time, Flow tính lúc rời nguồn bằng vị trí cục bộ và một biến thiên cố định theo ID. Trong pha đang bay, độ lệch quỹ đạo được nhân với `sin²(πs)`. Trong lúc có hạt đã tới, những hạt khác vẫn còn ở nguồn. Màu khớp trình tự ấy; camera không tự chạy theo hạt. Không rút thăm lại theo frame.

## Buffer, giới hạn và đồng hồ

Bản GPU có ba buffer `source/target/path` mỗi cái 16N byte; `current` chiếm 16(N+1), kể cả ô canh; `mapping` chứa hai ID đích trong 8N byte. Payload của một bộ là **72N+16**, tức 72.000.232 byte ở N=1.000.003. `source.w` và `target.w` chứa màu RGB666 cùng chỉ số nhóm; `path.w` là tỷ lệ mật độ; `current.w` là ID nguồn. Ngân sách ứng dụng tính riêng lúc ACTIVE và candidate cùng tồn tại. Giới hạn của driver, cấp phát thật và dung lượng khả dụng vẫn là ba việc khác nhau. Không hạ N ngầm. Mốc 5.000.000 là tùy chọn phụ thuộc phần cứng.

`CPU SET/S/M` phân biệt dựng phân bố, lấy mẫu và ghép. `uploadSubmitMs` đo thời gian CPU gọi API upload, không phải timer truyền dữ liệu độc lập. Query GPU chỉ đọc sau khi có kết quả: LAST UP giữ phép cập nhật thật gần nhất; khi Pause, GPU vẫn vẽ cảnh. Đừng cộng các số đo bất đồng bộ để suy ra FPS. Canvas chạy trên CPU với tối đa 4.096 hạt để soi đường đi; chỉ số trên web không thay phép đo này.

## Tự nghiệm thu

Chỉ chạy bộ kiểm hoàn chỉnh sau khi làm tới bài 10. Những lệnh sau biên dịch và kiểm **work/**, không lấy `final/include` kiểm hộ:

```powershell
cmake --build build-work --config Debug --target project_42_tests --parallel 1
ctest --test-dir build-work -C Debug -L learner --no-tests=error --output-on-failure --timeout 45
cmake --build build-work --config Release --target project_42_tests project_42_work --parallel 1
ctest --test-dir build-work -C Release -L learner --no-tests=error --output-on-failure --timeout 45
.\build-work\Release\project_42_work.exe --hidden --verify --count 127
.\build-work\Release\project_42_work.exe --hidden --verify --count 1000003
```

CTest kiểm hình học CPU, phân bố ở các seed, hoán vị, thời gian, endpoint và ngân sách; không cần mở cửa sổ. `--verify` cần context OpenGL thật dù ẩn cửa sổ. Nó so dữ liệu GPU theo từng lô với lời giải CPU qua hai phép ghép, hai easing, ba đường đi và bốn mốc t; kiểm ID, hai endpoint và cả ô canh. Ở final còn so ảnh đích của hai phép ghép trong framebuffer. Đây là một phép kiểm riêng có deadline, không đọc ngược cả buffer trong mỗi frame.

Muốn so **hình** thì giữ camera, seed và cặp hình; chụp ba mốc bằng tên PNG chưa tồn tại:

```powershell
.\build-work\Release\project_42_work.exe --hidden --beauty --frames 1 --t 0 --capture shell.png
.\build-work\Release\project_42_work.exe --hidden --beauty --frames 1 --t 0.5 --capture transfer.png
.\build-work\Release\project_42_work.exe --hidden --beauty --frames 1 --t 1 --capture kestrel.png
```

Thử thêm `--matching random` hoặc `--path straight` **giữa** hành trình rồi đối chiếu với Spatial/Flow. Muốn xuất 121 ảnh PNG từ t=0 đến 1, dùng `--strip THU_MUC_TRONG` với một thư mục rỗng có sẵn; không kết hợp với `--play` hoặc `--frames`. Mọi lần chạy tương tác đều có thể giới hạn bằng `--seconds 120`. Đường kiểm sự kiện ngắn `--hidden --exercise-events --frames 8 --count 65537` kiểm handler bằng sự kiện dựng sẵn, không thay việc cầm chuột thật.

## Đọc thêm

- [PBRT: lấy mẫu bên trong một tam giác](https://pbr-book.org/3ed-2018/Monte_Carlo_Integration/2D_Sampling_with_Multidimensional_Transformations#UniformSampleTriangle)
- [Khronos: consumer và glMemoryBarrier](https://registry.khronos.org/OpenGL-Refpages/gl4/html/glMemoryBarrier.xhtml)
- [SDL: tích hợp SDL3 vào CMake](https://wiki.libsdl.org/SDL3/README-cmake)
