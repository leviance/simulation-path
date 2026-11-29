# Project 46 — Khay cát và nước: mở cửa xả

Hãy nhìn dải tường xám chắn nước xanh bên trái. Bên kia cửa là những bậc thấp dần và một đống cát vàng. Nhấn **G** để mở cửa: nước vẫn chưa đi. Nhấn **N** để biết ô nước đầu tiên đi đâu, rồi nhấn **Space** cho chảy tiếp. Dùng bút vẽ một đoạn tường ngang đường nước, hoặc thả cát xuống nước xem hai thứ đổi chỗ ra sao.

## Thử sức trước khi đọc

Dựng một lưới nhỏ, để cột nước sau tường và một hạt cát trên bệ. Thử tự làm ba việc: nhấn N cho hạt rơi đúng một hàng; dùng bút sửa tường; mở một lỗ để nước đi ra, **mà tổng lượng nước không tăng**. Nếu có 90–120 phút, hãy làm đến đây trước khi đọc lời giải. Đích cuối là cả mặt cắt **512×320 = 163.840 ô**, không chỉ là phép thử nhỏ này.

Bạn cần biết vòng lặp, `std::vector`, `enum class` và cách mở một cửa sổ SDL. Không cần OpenGL, engine, Node.js hoặc mã Project 45. Chín bài mất khoảng 12 giờ làm theo, chưa tính cài công cụ. Cát và nước ở đây đổi chỗ theo luật trên từng ô, không phải nghiệm phương trình chất lưu. Bài không có áp suất, xói mòn hoặc cát bị nước cuốn đi theo vận tốc dòng.

## Chạy bản mẫu trước

Giải nén gói mã. Mở terminal ngay thư mục chứa `CMakeLists.txt`. Cần compiler C++20 và CMake **3.24+**; lần cấu hình đầu cần mạng để FetchContent lấy **SDL 3.4.8** (kiểm SHA-256). CMake liên kết `SDL3::SDL3`. Ví dụ với Visual Studio 2022 trên Windows:

```powershell
cmake -S . -B build-work -DCOURSE_WORKBOOK=ON -DBUILD_TESTING=ON
cmake --build build-work --config Release --target project_46_final --parallel 1
.\build-work\Release\project_46_final.exe
```

Ứng dụng bắt đầu với **cửa đóng và thời gian dừng**. Khi muốn xem số ô nước ở bể bên phải, nhấn F1. F2 bật/tắt dấu những ô vừa tham gia đổi chỗ trong nhịp gần nhất; mặc định mỗi loại ô chỉ có một màu. Esc đóng ứng dụng.

## Học trong `work/`, đừng sửa `final/`

Lệnh cấu hình trên tạo `work/` từ `starter/` **nếu chưa có**. Chỉ sửa `work/include` và `work/src`. Mỗi bài có các đoạn mã cần hiểu, rồi cho xem đầy đủ mọi file thay đổi từ bài ngay trước. Sau mỗi bài, đóng cửa sổ C++ đang chạy và dùng cùng hai lệnh:

```powershell
cmake --build build-work --config Debug --target project_46_work --parallel 1
.\build-work\Debug\project_46_work.exe
```

| Bài | Bạn sẽ nhìn thấy gì từ chương trình mình viết? |
| --- | --- |
| 01 | Từ cửa sổ trống xuất hiện cát vàng và một bệ đá; cát chưa cần rơi. |
| 02 | Bạn tự vẽ được tường và tẩy lỗ trên lưới; kéo nhanh vẫn nối được nét. |
| 03 | Bấm N, cả cột cát đi một hàng. Hạt trên dùng được chỗ trống hạt dưới vừa nhường. |
| 04 | Cát trượt qua mép và vun thành đống. Hai hạt có thể tranh cùng một ô đích. |
| 05 | Nước trong máng lan ngang; cát đổi chỗ để chìm xuống, không xóa hạt nước. |
| 06 | Space cho mô hình chạy theo 30 tick/giây; chỉnh tốc độ mà không đổi luật từng tick. |
| 07 | Dựng khay 512×320 gồm các bậc thẳng và một cửa ngăn. Dùng tẩy khoét một lỗ xuyên cửa để thử đường nước. |
| 08 | G nhấc cửa, R khôi phục cảnh, giữ bút để rót; thử lại với cùng seed và thứ tự. |
| 09 | So hai bể đóng/mở, kiểm đúng mã trong work/, đo thời gian CPU cho mỗi tick. |

`checkpoints/01` … `checkpoints/09` là các bản đối chiếu chạy được độc lập. Muốn build riêng mốc 7, cấu hình thêm `-DBUILD_CHECKPOINTS=ON` rồi chọn `--target project_46_checkpoint_7` (không phải `_07`). `final/` là trọn mã hoàn chỉnh. Gói ZIP đã có đủ CMake, các bản mã và tests; không cần tự sinh file.

Linux/macOS với generator một cấu hình: chuẩn bị các development dependencies SDL của nền tảng, rồi dùng:

```sh
cmake -S . -B build-release -DCMAKE_BUILD_TYPE=Release -DCOURSE_WORKBOOK=ON -DBUILD_TESTING=ON
cmake --build build-release --target project_46_final --parallel 1
./build-release/project_46_final
```

Khi học, thay `project_46_final` bằng `project_46_work` ở cả hai lệnh. Để kiểm Debug, tạo riêng `build-debug` với `-DCMAKE_BUILD_TYPE=Debug`. Với Ninja/Makefiles, executable nằm ngay trong thư mục build.

## Điều khiển bản cuối

| Thao tác | Kết quả |
| --- | --- |
| `G` hoặc nhấp trực tiếp vào cửa | Mở **một lần** ở cảnh khay có cửa, không tiến thêm tick, không thêm nước. R trả cửa về trạng thái đóng. |
| `Space` / `N` / `=` | Chạy–dừng / dừng rồi tiến một tick / lần lượt đổi tốc độ 0.25, 0.5, 1, 2, 4. |
| `1`, `2`, `3`, `4` | Chọn cát, đá, nước, tẩy. Chuột trái vẽ, chuột phải luôn tẩy; [ và ] thu/phóng bán kính 0–24 ô. |
| Mũi tên, `Shift` + mũi tên, `Enter` | Di chuyển tâm bút 1 hoặc 16 ô; Enter chấm một lần. Giữ chuột để rót theo tick, không theo FPS. |
| `K` / `R` | Xóa mọi ô / lấy lại cảnh đang chọn và về tick 0 ở chế độ dừng. Clear vẫn nhớ cảnh để Reset khôi phục. |
| `P` / `B` / `O` | Chọn cảnh / tăng seed và dựng lại / đổi thứ tự quét rồi dừng. Đổi order xong bấm R trước khi so hai lượt. |
| `F1` / `F2` | Xem bảng điều khiển và số liệu / bật dấu các ô vừa đổi chỗ. |
| `V` / `Esc` | Chạy các ca kiểm trên lưới riêng / thoát ứng dụng. |

Năm cảnh: `0` khay có cửa, `1` phễu, `2` vỡ đập, `3` hỗn hợp, `4` lưới trống. Chỉ cảnh 3 dùng seed để xếp ban đầu. Bốn order tương ứng: `0` từ dưới lên và đổi ngang qua mỗi tick, `1` dưới lên/trái đến phải, `2` dưới lên/phải đến trái, `3` trên xuống và đổi ngang. Resize không đổi lưới. Mất focus dừng và ngắt nét; không vẽ một vệt từ vị trí cũ sang vị trí mới khi quay lại.

### Kiểm nhanh cửa xả

1. Ở cảnh ban đầu, nhấn G trong lúc đang dừng. Cửa biến mất, đáy khay còn nguyên; tick, tổng cát và nước không đổi. Bấm N rồi bật F2 để xem những ô đầu tiên vừa đổi chỗ.
2. Cho nước chảy. Nước phải đi **qua các bậc** trước khi vào vùng đếm của bể (`x ≥ 302`, `y ≥ 224` trong lưới 512×320). Nước đang qua bậc chưa tính là nước trong bể.
3. R và chạy lại **không mở cửa**. Dùng cùng số tick và không cầm bút để hai kết quả so được với nhau. Bấm G hai lần không được tẩy một đoạn tường tự vẽ sau lần mở đầu.

Muốn chụp đúng thời điểm, không lệ thuộc tốc độ máy:

```powershell
.\build-work\Release\project_46_final.exe --hidden --ticks 0 --capture dong.png
.\build-work\Release\project_46_final.exe --hidden --open-gate --ticks 110 --capture qua-bac.png
.\build-work\Release\project_46_final.exe --hidden --open-gate --ticks 480 --capture xuong-be.png
```

`--ticks` nhận 0–600, không ghép với `--run` hay `--seconds`. Bốn màu vật liệu là mặc định, không cần thêm cờ. Một lựa chọn khác là `--run --seconds 5` cho một lần chạy theo giây thực. `--help` liệt kê giới hạn. Ảnh chụp là khung do chính renderer dựng.

## Luật và những điều dễ nhầm

- Lưới có biên đóng. Cát thử xuống rồi hai chéo; nước thử thêm hai ô ngang. Cát được đổi với nước chưa đi; nước không chủ động đổi với cát. Ở đường chéo chỉ xét ô đích.
- Cờ di chuyển ngăn **hạt** đi hai lần. Cả hai đầu đổi chỗ đều có cờ, nhưng ô `Empty` vẫn nhận hạt khác. Vì vậy một cột hạt có thể cùng nhích một hàng trong một tick.
- Cập nhật tại chỗ có thứ tự; khác với đọc toàn bộ thế hệ cũ rồi mới ghi thế hệ mới. Đảo chiều quét và luân phiên hướng ưu tiên chéo không bảo đảm đối xứng.
- Mỗi khung nhận tối đa 0,25 giây thực; nhân speed rồi chạy tối đa bốn tick. Phần bỏ tính bằng **giây mô hình**. Sau pause không chạy bù khoảng thời gian đứng xem.
- Lúc mở cửa, một số ô Wall thành Empty. Chụp mốc đếm **sau khi mở** trước khi kiểm bảo toàn qua các tick. Vẽ, tẩy và reset cũng là thao tác sửa lưới, không phải các bước phải giữ nguyên vật liệu.

## Kiểm đúng mã người học

Đến hết bài 09 mới cần toàn bộ test: bài 01 chưa có luật nước để kiểm. Khi `COURSE_WORKBOOK=ON`, `project_46_check_work` biên dịch tests với `work/include`, **không tìm tiếp trong final**. Đừng sửa một cây mã rồi chạy CTest của một thư mục build đã cấu hình cho cây khác.

```powershell
cmake --build build-work --config Debug --target project_46_check_work --parallel 1
ctest --test-dir build-work -C Debug -L learner --output-on-failure --timeout 25
cmake --build build-work --config Release --target project_46_check_work --parallel 1
ctest --test-dir build-work -C Release -L learner --output-on-failure --timeout 25
```

`tests/tests.cpp` có kết quả biết trước, kiểm cờ/biên/tường, bút, đồng hồ, RGBA/pitch và một oracle gắn ID theo hạt (không gọi production `tryMove`). `tests/sluice_checks.hpp` so hai cảnh 128×80 trong 160 tick, chỉ một cảnh mở cửa. Thử cố ý bỏ phép đổi chỗ của cát và nước trong work/, build lại: test phải thất bại. Khôi phục trước khi tiếp tục.

## Đo hiệu năng mà không mở cửa sổ

```powershell
cmake --build build-work --config Release --target project_46_work --parallel 1
.\build-work\Release\project_46_work.exe --benchmark --preset 3 --seed 46 --order 0 --steps 120 --repeats 3
```

Trên cảnh hỗn hợp này, sau 120 tick phải có checksum `524100528`. Thời gian tùy máy: giữ các mẫu thô, median/p95, compiler, cấu hình, seed và order. Mỗi lượt dùng cùng lưới ban đầu, chạy nóng tách riêng 32 tick; số đo chỉ bọc `stepGrid`, không gồm khởi tạo, vẽ, upload, kiểm đếm hay present. Deadline 30 giây, không quá 500 triệu lượt xét ô; CLI không cho vượt giới hạn. Thời gian gửi lệnh từ CPU không phải thời gian dựng hình của GPU.

Đọc [REFERENCES.md](REFERENCES.md) để tra các API SDL. Khay, cát và nước đều được dựng từ mã trong gói; không cần tải ảnh hoặc tài nguyên ngoài.
