# Project 38 — Tàu rẽ màn bụi

Đặt Kestrel trước một lớp bụi đang đứng yên. Lái thẳng qua, thả phím rồi nhìn lại đường vừa bay: tàu đã dừng, nhưng những hạt ở gần hai cánh vẫn dạt thêm một đoạn. Hạt ở xa không đi theo. Bạn sẽ tự viết nguyên nhân của sự khác biệt ấy, từ bước tính của một hạt trên CPU đến cảnh một triệu hạt thật trên GPU.

## Thử làm trước khi nhìn lời giải

Dành 60–90 phút với hai hạt và một đoạn bay thẳng. Hãy đặt một hạt sát giữa đoạn và một hạt ở xa. Hạt gần phải bị gạt sang bên ngay cả khi vị trí đầu **và** cuối của tàu đều không gần nó. Bây giờ giữ tàu đứng yên. Hạt gần còn đà nên vẫn đi; hạt xa vẫn chưa có lý do gì để dời chỗ. Nếu hai ca nhỏ không đúng, đừng tăng số hạt để thử vận may.

Học phần có bảy bài, khoảng 12 giờ. Cần kiến thức vector, camera 3D và compute shader căn bản của Project 37. Cần C++20, CMake từ 3.24 và GPU/driver hỗ trợ OpenGL 4.3 trở lên. CMake dùng SDL 3.4.8; lần cấu hình đầu có thể cần Internet nếu máy chưa cài SDL theo cách CMake tìm được. Tàu sử dụng đúng asset `assets/low-poly-rocket.obj` của Project 34, đã có trong ZIP. Không cần JavaScript, physics engine hay tải riêng model.

## Chạy ứng dụng hoàn chỉnh

Mở terminal ở thư mục có `CMakeLists.txt` sau khi giải nén. Trên Windows/Visual Studio 2022:

```powershell
cmake -S . -B build-final -G "Visual Studio 17 2022" -A x64
cmake --build build-final --config Release --target project_38_final --parallel 2
.\build-final\Release\project_38_final.exe
```

Trên Linux với Ninja, cấu hình `cmake -S . -B build-final -G Ninja -DCMAKE_BUILD_TYPE=Release`; build cùng target rồi chạy `./build-final/project_38_final`. Phải có OpenGL 4.3 thật cho ứng dụng; ví dụ OpenGL hệ thống của macOS dừng ở 4.1 nên không chạy được compute shader của bài này. Không di chuyển riêng file thực thi ra khỏi thư mục có assets và shaders.

| Điều khiển | Trong cảnh |
| --- | --- |
| W / S, A / D, Q / E | Tiến/lùi dọc X, sang hai phía dọc Z, hạ/nâng dọc Y. Buông phím chỉ dừng tàu. |
| Chuột trái kéo, con lăn, C | Xoay camera, đổi khoảng cách quan sát, trở về góc ban đầu. Không dời hạt để giả camera. |
| Space, N | Dừng/chạy **thời gian mô phỏng**; khi dừng, N tiến đúng một bước 1/120 giây. |
| R, F | R trở về trạng thái đầu với cùng seed. F chạy lượt bay thẳng mẫu; phím lái cho phép tự cầm lái lại. |
| 1, 2 | Đặt lại cảnh với 16.384 hoặc 1.000.003 hạt thật. Không tăng số chấm trang trí thay cho số hạt. |
| H, Esc | Xem trợ giúp hoặc thoát ứng dụng. |

Để xem nhanh điều đáng học: nhấn F ở góc mặc định. Sau khi tàu dừng, chờ thêm một chút **rồi mới** nhấn Space. Trở về góc đầu bằng C rồi so với lượt giữ nguyên camera cả thời gian. Góc nhìn đổi được ảnh, không đổi được kết quả tính hạt.

## Tự viết vào work/

```powershell
cmake -S . -B build-work -DCOURSE_WORKBOOK=ON
cmake --build build-work --config Release --target project_38_work --parallel 2
.\build-work\Release\project_38_work.exe
```

Lần cấu hình đầu CMake tạo `work/` từ `starter/`. Bảy bài trên web chỉ từng đoạn chỉnh trong cây này; cấu hình lại không ghi đè bài làm. Bản ban đầu chỉ mở cửa sổ. Hãy sửa `work/`, build lại cùng target và đóng cửa sổ đang chạy trước khi build trên Windows. Đây là đường đi đến `final/`:

| Bài | Bổ sung điều gì? | Cách tự nhận ra |
| --- | --- | --- |
| 01 | Tàu Kestrel, lưới và màn bụi đứng yên | Xoay góc nhìn, không hạt nào tự trôi. |
| 02 | Tính một bước trôi trên CPU | Hạt thử đã nhận vận tốc đi tiếp dù không có cú hích mới. |
| 03 | Compute cập nhật và graphics đọc cùng SSBO | Từ đây GPU giữ trạng thái giữa các bước, không tải toàn mảng về CPU mỗi frame. |
| 04 | Đẩy bụi theo cả đoạn tàu di chuyển | Hạt sát giữa đoạn không bị bỏ sót; buông lái không bơm thêm vận tốc. |
| 05 | Đồng hồ cố định và chuyến bay tái lập | Cùng seed, cùng số tick, cùng lệnh lái cho phép so đúng hai lần chạy. |
| 06 | Hai phép đo GPU ở mốc một triệu | Phân biệt thời gian cập nhật trong một frame và thời gian vẽ; không gọi FPS là thời gian compute. |
| 07 | Đối chứng CPU/GPU và bản hoàn chỉnh | Kiểm từng ID theo lô rồi tự lái và so ba giai đoạn của chuyến bay. |

`checkpoints/01` … `checkpoints/07` là các bản **chạy độc lập** để đối chiếu. Muốn build riêng bản bài 4, cấu hình thêm `-DBUILD_CHECKPOINTS=ON` ở một build directory rồi build target `project_38_checkpoint_4`. `final/` chứa toàn bộ mã đã ghép, không chỉ các trích đoạn trong bài.

## Kiểm đúng phần mình đã viết

```powershell
cmake --build build-work --config Release --target project_38_check_work --parallel 2
cmake --build build-work --config Release --target project_38_work --parallel 2
.\build-work\Release\project_38_work.exe --verify --count 257
.\build-work\Release\project_38_work.exe --verify --count 1000003
```

Target `project_38_check_work` build test từ cây `work/` rồi chạy CTest mang nhãn `learner`. Bộ kiểm cuối bao gồm cả phần các bài sau; đó chưa phải kỳ vọng xanh toàn bộ khi bạn mới làm hai bài đầu. Nếu muốn kiểm lời giải, ở `build-final` build target `project_38_tests` rồi chạy `ctest --test-dir build-final -C Release -L reference --output-on-failure --timeout 25`. Các phép kiểm trên CPU không thay được lệnh `--verify` dùng GPU thật.

Lệnh `--verify` cho tàu đi một đoạn rồi đứng yên, lấy lại dữ liệu theo lô **chỉ trong lần kiểm** và so với CPU. Nó in số bản ghi đã đối chiếu, số hạt đã vẽ, số hạt chịu tác động, sai số và thời gian GPU của lần đo. Đừng coi số của một mẫu duy nhất là benchmark đại diện. Có ba hạt dễ lần theo: ID 0 gần đường bay, ID 1 ở xa, ID 2 nằm trên trục. Một màn bụi có hơn một triệu bản ghi không có nghĩa cả từng ấy hạt phải chuyển động hoặc mỗi hạt phải tạo một pixel riêng biệt.

Để quan sát hiệu năng, dùng Release, giữ N/seed/camera và kích thước cửa sổ, ghi vài mẫu đã ổn định ở thanh tiêu đề. `update/frame` bọc tất cả bước tính được chạy trong frame, còn `draw` bọc phần vẽ cảnh, không gồm chờ present. Khi Pause, phía cập nhật không có cùng lượng công việc như khi đang bay. Nếu driver không hỗ trợ hoặc không cấp được dung lượng, ghi rõ chưa chạy ở quy mô đó; không thay bằng ảnh web.

## Chụp lại ba thời điểm bằng chương trình C++

```powershell
.\build-final\Release\project_38_final.exe --seed 38 --count 1000003 --scene before --capture before.png
.\build-final\Release\project_38_final.exe --seed 38 --count 1000003 --scene passage --capture passage.png
.\build-final\Release\project_38_final.exe --seed 38 --count 1000003 --scene coast --capture coast.png
```

Giữ nguyên seed, N và camera của cả ba ảnh. `before` chưa bay; `passage` chụp khi đã đi xong đoạn mẫu; `coast` giữ tàu ở đúng chỗ đó và cho bụi trôi thêm. Trong hai dòng kết quả cuối, so `ship_x`, `near_z` và `far_z`. Nếu `near_z` thay đổi nhưng `far_z` và `ship_x` đứng yên thì đã phân biệt được quán tính hạt với chuyển động của cả cảnh.

**Giới hạn học phần:** đây là một hiệu ứng trực quan, không giải khí động học. Các hạt không tương tác với nhau, không cần cây không gian hay lưới tìm hàng xóm. Hình tàu dùng để nhận biết tư thế và hướng đi; vùng tác động dùng quãng đường tàu vừa quét, không chạy kiểm va chạm với từng tam giác của OBJ.
