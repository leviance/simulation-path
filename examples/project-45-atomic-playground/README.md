# Project 45 — Atomic Playground: nhìn vào một orbital

Mở bản cuối, bạn sẽ thấy hai thùy cam của `3dz2` nằm hai phía một vành xanh. Xoay camera để thấy vành có chiều sâu. Chuyển sang `2s` và giữ một lát thật mỏng qua tâm: lúc này một vùng nút trước đó bị các mẫu phía trước che khuất mới hiện rõ. Đó là hai cách cùng đọc một tập tọa độ, không phải hai hiệu ứng vẽ sẵn.

Mỗi chấm là **một mẫu vị trí có thể gặp của một electron** trong mô hình hydrogen. Đây không phải một triệu electron bay quanh hạt nhân. Hai màu biểu diễn dấu biên độ; không màu nào có nghĩa xác suất âm. Công thức nguồn, đơn vị và giới hạn của mô hình được ghi ở [REFERENCES.md](REFERENCES.md).

## Chạy thành phẩm trước

Giải nén và đứng trong thư mục chứa `CMakeLists.txt`. Bạn cần compiler C++20, CMake 3.24+ và GPU có driver OpenGL 4.3 Core với compute shader. CMake tải đúng SDL 3.4.8 đã khóa checksum; không cần tải một engine riêng. Ví dụ với PowerShell và Visual Studio 2022:

```powershell
cmake -S . -B build-reference
cmake --build build-reference --config Release --target project_45_final --parallel 1
.\build-reference\Release\project_45_final.exe
```

Muốn một cảnh dễ so trực tiếp, thử:

```powershell
.\build-reference\Release\project_45_final.exe --orbital 2s --seed 12345 --face
.\build-reference\Release\project_45_final.exe --orbital 2s --seed 12345 --face --section z
.\build-reference\Release\project_45_final.exe --orbital 2s --compare 2pz --count 100000
```

Đóng cửa sổ này bằng `Esc` trước khi chạy lệnh tiếp theo. Hai lệnh đầu giữ cùng seed, N, góc nhìn và độ sáng: chỉ khác có giữ một lát quanh `z = 0` hay không. Có thể dùng `--half z` cho nửa không gian hoặc `--section z --half-width 0.42` cho lát dày tổng cộng `0,84 a₀`. Khi so hai hình, đọc thước của **mỗi ngăn**, không đo kích thước bằng số pixel nếu đã bật tự căn khung.

## Tự xây từ bộ khung

Trong gói có `starter/` (cửa sổ và hạ tầng được cho sẵn), `checkpoints/01` tới `checkpoints/11` (đáp án từng mốc), `final/` (nguồn hoàn chỉnh), `tests/` và mã shader kèm theo. Để **chính bạn viết**, cấu hình một thư mục build riêng:

```powershell
cmake -S . -B build-work -DCOURSE_WORKBOOK=ON -DBUILD_TESTING=ON
cmake --build build-work --config Release --target project_45_work --parallel 1
.\build-work\Release\project_45_work.exe
```

Lần đầu CMake chép `starter/` sang `work/`; cấu hình lại không ghi đè bài làm. Trong từng bài, sửa **`work/`**, rồi chạy lại hai lệnh build/chạy. Mục «Viết code từng bước» giải thích mã then chốt và liệt kê mọi tệp thay đổi. Mục cuối của bài 11 có toàn bộ mã để đối chiếu, không cần tìm các đoạn rải rác rồi tự đoán phần còn thiếu.

| Bài | Bạn thêm gì và làm sao biết nó chạy? |
| --- | --- |
| 01–02 | Nối lệnh vẽ với hàm mật độ cho trước, hiện các thùy trên lưới. Cân từng vỏ theo thể tích: với quả cầu đều, nửa bán kính chỉ chứa một phần tám số mẫu. |
| 03–04 | Rút vị trí từ CDF với seed cố định. Chạy một tập nhỏ trên CPU, sau đó để compute shader **tự sinh** và ghi tọa độ; CPU chỉ gửi các bảng nhỏ. |
| 05–06 | Chia một triệu mẫu thành lô, hủy một lần sinh giữa chừng mà vẫn xem được hình cũ. Điều khiển kích thước và độ đậm của mỗi chấm mà không đổi phân bố. |
| 07–08 | Xem toàn khối, nửa khối, lát mỏng; đặt quả cầu đo. Phân biệt tổng số điểm trong vùng với phần giao của vùng và lát đang nhìn. |
| 09–10 | Đặt hai orbital cạnh nhau theo cùng thước. Lưu N, seed, cách lấy mẫu, phép cắt, vùng đo và cách hiển thị; không lưu tọa độ từng điểm hay tư thế camera. |
| 11 | Kiểm mã của chính mình bằng CTest, đối chiếu GPU với hàm chuẩn, kiểm mốc một triệu và N lẻ, rồi đo chi phí của từng bước. |

Muốn chạy riêng một đáp án, cấu hình một build khác với `-DBUILD_CHECKPOINTS=ON` và chỉ build target cần xem, ví dụ `project_45_checkpoint_3`. Với Ninja/Makefiles, thêm `-DCMAKE_BUILD_TYPE=Release` khi cấu hình và chạy executable thẳng trong thư mục build (trên Linux không có đuôi `.exe`).

## Thao tác trong cửa sổ C++

| Việc cần làm | Chuột / phím |
| --- | --- |
| Đổi hình và điều kiện lấy mẫu | `1`–`9`, `0`: chọn orbital; `N`: đổi số mẫu; `S`: seed tiếp theo. `M`: luân phiên cách lấy mẫu đúng, lấy bán kính đều, lấy góc đều. Hai chế độ sai chỉ dùng tối đa 16.384 mẫu. |
| Xem gần và đổi hướng | Kéo trái để xoay; kéo phải/giữa để dịch; lăn chuột để đi vào trong. Mũi tên xoay, `Shift` + mũi tên dịch, `F8`/`F9` phóng/thu, `Home` đưa camera về góc ban đầu. Không cần để cảnh tự quay. |
| Chọn lớp cần quan sát | `F5`: toàn khối → nửa không gian → lát mỏng → toàn khối. `X` đổi trục; `[`/`]` dịch mặt cắt. `P` bật chế độ đặt đầu dò bằng chuột; `,`/`.` chỉnh bán kính đo. |
| Đọc cách vẽ và cách so | `F1` đổi giữa xem hình và xem số đo; `F2` mở hai ngăn, `Tab` chọn ngăn, `F3` đổi cùng thang/tự căn. `F4` đổi bảng màu; `-`/`=` chỉnh độ đậm; `PageUp`/`PageDown` chỉnh cỡ chấm; `B` tăng tương phản theo mật độ. |
| Dừng, lưu và làm lại | `Space` dừng/tiếp tục sinh mẫu; `C` hủy lần sinh mới; `R` dựng lại với đúng seed hiện tại. `F6` ghi `atomic-playground.cfg` trong thư mục đang chạy, `F7` đọc lại. `Esc`/`Q` thoát. |

Khi đám mây mới đang sinh, đám cũ vẫn có thể hiện trên màn hình; hãy đọc tên và N của **kết quả đang vẽ**, không lấy tên của yêu cầu mới. Đổi camera, độ đậm hoặc mặt cắt không làm sinh lại một triệu vị trí. Ảnh minh họa trên web được ghi từ chương trình này; chuột và phím trên đây dành cho cửa sổ C++.

## Kiểm bài làm và đọc số đo

Sau khi xong bài 11:

```powershell
cmake --build build-work --config Release --target project_45_check_work --parallel 1
.\build-work\Release\project_45_work.exe --hidden --verify --orbital 3dz2 --count 1000003
.\build-work\Release\project_45_work.exe --hidden --benchmark --orbital 3dz2 --count 1000003 --seed 12345 --seconds 8
```

Target `project_45_check_work` biên dịch lại tests với **`work/include`** rồi mới gọi CTest nhãn `learner`. CTest ở `build-reference` kiểm **`final/include`**, không đại diện cho bài làm. Có thể build và test Debug riêng; không gọi CTest Debug khi chỉ mới build Release. Verifier có hạn 30 giây; không mở nhiều lượt native cùng lúc.

- **Hình và xác suất.** Điểm đã được lấy theo mật độ. Chấm ở cùng vị trí màn hình cộng sáng, rồi qua phép nén sáng; độ sáng pixel không phải xác suất tuyến tính. Histogram và đầu dò đếm từ tọa độ thật. Số mẫu nằm trong quả cầu luôn chia cho tổng số **hợp lệ trong miền đã giữ**, không chia cho số còn thấy sau cắt. Khi tâm đầu dò không ở gốc, không có con số tham chiếu giải tích cầu đồng tâm.
- **Sai số.** Bảng CDF dùng giá trị giữa mỗi ô trên miền hữu hạn. Tăng N giúp giảm dao động thống kê nhưng không thu hồi phần ngoài `Rmax` hoặc sửa bảng chia quá thô. Khoảng Wilson 95% chỉ nói về việc rút mẫu. Tests có quả cầu đều, trường có tích phân biết trước, vùng nút `2s`, hai cực/vành `3dz2` và tám phần không gian của `4fxyz`.
- **Quy mô.** Đối chiếu `requested`, `generated`, `accepted`, `submitted` cùng `probe_examined`/bản ghi lỗi. `submitted` là số điểm gửi tới lệnh vẽ trước cắt, không phải số pixel nhìn thấy. Năm triệu mẫu là tùy chọn theo phần cứng, không phải mốc tối thiểu hoặc lời hứa FPS. Bộ đệm một triệu bản ghi 32 byte cần khoảng 30,5 MiB chỉ riêng cho tọa độ, mật độ và dấu; còn phải tính các bảng, kết quả cũ, yêu cầu mới, bộ đệm hiển thị và ngăn thứ hai.
- **Thời gian.** Giữ cùng N, seed, viewport và cách vẽ. Phép đo Release bỏ 10 GPU query vẽ đầu (warm-up), giữ tối đa 8.192 kết quả rồi ghi median, p95 và các lần đo. `DRAW_WORKLOAD` ghi điều kiện. Không cộng thời gian lập bảng CPU, thời gian toàn lần sinh, `sample` và pass `evaluate` thành thời gian một khung hình. `evaluate` đọc và kiểm lại trường sau khi sinh; nó không chỉ đo phép tính số học. Khi đầu dò chưa hoàn tất, kết quả chưa phải số đo của cấu hình mới.
