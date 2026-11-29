# Project 43 — Đài quan sát Mandelbulb

Ở góc toàn cảnh, hãy tìm dải xanh giữa hai gờ màu đất. Nhấn **2**, rồi **3**: dải ấy hiện ra thành một khe có mép và có đáy. Máy không phóng to ảnh cũ; ở mỗi vị trí mắt, shader lại tìm bề mặt cho từng pixel. Không có mô hình 3D, texture đá hoặc dữ liệu fractal nào để tải.

Bạn sẽ tự viết đường đi từ một điểm trong không gian đến màu cuối cùng của nó. Khung cửa sổ, bảng điều khiển và phần kết nối SDL3/OpenGL đã có trong `starter/`. Trên trang học, bạn sẽ thấy ảnh chụp ở từng mốc để so với kết quả của mình. Để tự xoay khối, tiến vào một gờ hoặc thay tham số, hãy chạy chương trình C++ theo lệnh bên dưới.

## Thử tự xây trước khi xem lời giải

1. Trong 60–90 phút đầu, hãy làm cho lát cắt XZ có hình và đổi được số mũ. Đừng vội dựng bóng khi chưa biết điểm nào đang được tô.
2. Từ mỗi pixel, bắn một tia để thấy cả khối. Chọn một điểm thật trên mặt, tiến gần rồi lùi xa; bấm vào nền thì không được nhận nhầm một điểm.
3. Ở góc cận, thử đoán xem gờ sáng hay khe tối làm GPU bận hơn. Tạo hai lớp phủ để kiểm: số bước của tia chính và tổng số vòng của phép lặp fractal. Đừng dùng độ sáng ảnh để suy ra chi phí.
4. Khi người xem dừng kéo chuột, hoàn thiện ảnh 960×540. Đổi camera khi mới dựng nửa ảnh, không một ô nào của góc cũ được xuất sang ảnh mới. Bàn giao ít nhất hai PNG chụp cùng góc cận, một ảnh màu và một ảnh chi phí.

## Chạy ngay bản hoàn chỉnh

Giải nén ZIP và mở terminal ở thư mục có `CMakeLists.txt`. Cần compiler C++20, CMake 3.24+ và **OpenGL 4.3 Core** có compute shader. Trên Windows, cài Visual Studio 2022 với *Desktop development with C++*. CMake dùng `FetchContent` để lấy đúng SDL 3.4.8 theo checksum và link `SDL3::SDL3`; lần cấu hình đầu cần mạng nếu chưa có source SDL. Không cần Node.js để chạy gói này.

```powershell
cmake -S . -B build -DBUILD_TESTING=ON
cmake --build build --config Release --target project_43_final --parallel 1
.\build\Release\project_43_final.exe
```

Trên Linux với Ninja hoặc Make, thêm `-DCMAKE_BUILD_TYPE=Release` khi configure; chạy `./build/project_43_final`. Cờ `--config Release` chỉ chọn được cấu hình ở generator đa cấu hình như Visual Studio. OpenGL hệ thống của macOS chỉ đến 4.1, không chạy được nhánh compute này. Khi thiếu tính năng, chương trình báo lỗi chứ không vẽ bằng CPU rồi ghi nhãn GPU.

## Tự làm từ starter, không sửa vào lời giải

Dùng một thư mục build thứ hai. Lần configure đầu, CMake chép `starter/` sang `work/` **chỉ khi chưa có `work/`**. Các lần configure tiếp theo không ghi đè bài của bạn.

```powershell
cmake -S . -B build-work -DCOURSE_WORKBOOK=ON -DBUILD_TESTING=ON
cmake --build build-work --config Release --target project_43_work --parallel 1
.\build-work\Release\project_43_work.exe
```

Cửa sổ ban đầu có vùng vẽ và bảng điều khiển nhưng chưa có fractal. Ở mỗi bài, viết phần mới trong `work/`, dùng mục **Hoàn thành thay đổi trong `work/`** để đối chiếu vị trí và nội dung các file, rồi build lại **cùng** target `project_43_work`. Để xem phiên bản mẫu của riêng một bài, bật `-DBUILD_CHECKPOINTS=ON` trong `build` và build chẳng hạn `project_43_checkpoint_3`; không cần build cả chín cùng lúc. Shader của từng target đi kèm đúng mã nguồn của nó.

| Bài | Bạn tự thêm | Điều có thể nhìn hoặc thử ngay |
| --- | --- | --- |
| 01 | Phép nâng lũy thừa trong tọa độ cầu, vòng quỹ đạo và màu của lát XZ | Giữ Y = 0; so đường viền khi đổi power 8 sang 6. |
| 02 | Tia camera và đoạn tia cắt quả cầu khảo sát | Đã có đường bao nhìn từ camera, dù mặt vẫn còn phẳng màu. |
| 03 | Ước lượng khoảng cách, bước an toàn và xử lý bước lọt vào trong | Khoảng trống dùng bước dài; chỗ gần mặt dùng bước ngắn. |
| 04 | Normal từ sáu lần hỏi field và nguồn sáng cố định | Gờ có bên đón sáng và bên quay đi; đổi palette không đổi hình. |
| 05 | Chọn vết chạm, đổi tâm xoay và di chuyển camera | Đi theo cùng một điểm qua ba góc, hoặc tự chọn điểm khác. |
| 06 | Hai heatmap, phép kiểm quỹ đạo độc lập và đồng hồ GPU | Tìm một cặp pixel có số bước tia gần nhau nhưng chi phí quỹ đạo khác nhau. |
| 07 | Ảnh nháp, hàng đợi ô ảnh và mã thế hệ | Giữa chừng thử hủy rồi đổi góc; kiểm xem ảnh mới có lẫn ô cũ không. |
| 08 | Màu trong khe, bóng và lấy bốn mẫu bên trong một pixel | So mép một gờ ở 1 và 4 mẫu, giữ nguyên camera và power. |
| 09 | Đọc lại toàn bộ ảnh, phép so các tia mẫu và xuất PNG | Đối chiếu ảnh màu với bản đồ chi phí của chính góc đó. |

## Khám phá bằng chuột hoặc bàn phím

| Trong bản hoàn chỉnh | Kết quả |
| --- | --- |
| **1 / 2 / 3** | Toàn cảnh power 8 / đến lưng gờ / tiến sát nếp gấp. Hai góc cận ngắm cùng một điểm thật, không phải hai mô hình. |
| **4** | Chỉ đổi sang power 6. Góc máy và các tham số khác giữ nguyên, kể cả ở sát nếp. Muốn tái tạo cặp toàn cảnh trên web, nhấn **1** rồi **4**. Ở các mốc 01–04, ba nút 1/2/3 minh họa power 8/6/10 trước khi có điều khiển camera. |
| Kéo trái / kéo phải hoặc giữa / con lăn | Xoay quanh tâm / dịch tâm / tiến lùi. Cũng có thể dùng **I J K L**, **Page Up / Page Down** để xoay hoặc tiến lùi. |
| Nhấp đúp trên vùng vẽ / **G** | Lấy điểm trên mặt dưới chuột / tại tâm ảnh. Camera quay nhìn nó nhưng mắt chưa dịch chuyển. Lăn chuột sau đó để đến gần. |
| **H** | Chuyển giữa ảnh màu, số bước tia, số vòng quỹ đạo, lý do dừng và normal. Các lớp đọc cùng kết quả, không thay power hoặc góc máy. |
| **Tab** rồi **← / →** | Chọn và chỉnh một tham số: power, bailout, số lượt, epsilon, bước lấy normal, lấy mẫu, palette hoặc safety. |
| **Space / X / Enter** | Tạm dừng hoặc tiếp tục dựng ảnh nét / hủy yêu cầu / bắt đầu lại. Tạm dừng dựng chi tiết không đồng nghĩa khóa camera. |
| **R / Home / F / S / Esc** | Đặt lại preset / đặt lại camera / ẩn hiện bảng / chuyển ảnh 3D và lát cắt / thoát. |

`ACTIVE` là góc thực sự đang hiển thị, `REQUEST` là góc người xem vừa yêu cầu. Nếu chúng tạm thời khác nhau, chương trình còn đang tính bản nháp mới. Cancel không xóa lệnh đã gửi lên GPU; nó ngăn kết quả lỗi thời xuất hiện và không giao thêm việc cho yêu cầu đã hủy.

## Chúng ta thật sự đang vẽ gì?

Với một điểm `c` đang khảo sát, đặt `z = 0`. Mỗi lượt nâng bán kính lên power, nhân hai góc cầu với power, rồi **cộng lại cùng `c`**. Nếu quỹ đạo vượt bailout, nó là `escaped`. Nếu chưa vượt sau số vòng đã chọn thì là `bounded`, không phải bằng chứng nó sẽ không bao giờ thoát. Gốc tọa độ và trục Z có quy ước riêng để tránh chia cho 0 hoặc hỏi góc phương vị không xác định.

Khi quỹ đạo thoát, dùng `0.5 × log(r) × r / dr` để ước lượng khoảng cách; `dr` được cập nhật cùng lần lặp từ bán kính **trước** phép nâng lũy thừa. **DE không phải SDF chính xác.** Tia dừng ở lớp epsilon hoặc khi bước qua vùng chưa thoát; nếu bước qua, chia đôi đoạn vừa đi để chọn điểm phía ngoài khi lấy normal. Khảo sát giới hạn trong quả cầu bán kính 2. Một rãnh nhỏ hơn độ phân giải hoặc bước dò vẫn có thể mất.

Đừng lẫn kết quả của **một điểm** với kết quả của **cả tia**: `hit` là tìm được mặt theo tiêu chuẩn trên; `miss` là đã ra ngoài đoạn khảo sát; `budget` là hết lượt mà chưa kết luận; `inside` là mắt khởi hành trong vùng chưa thoát; `invalid` là phép tính cho giá trị không hợp lệ. Đặc biệt, `budget` không phải khoảng trống và `inside` không phải vết chạm tại `t = 0`. Màu xanh ở khe và màu đất trên gờ là bảng màu do người vẽ chọn để mắt dễ đọc hình, không phải thành phần khoáng vật.

Nguồn về công thức: [Tim McGraw và Donald Herring, *Shape Modeling with Fractals*, mục 2.1](https://web.ics.purdue.edu/~tmcgraw/papers/mcgraw_fractal_2014.pdf). Học phần dùng phép lặp và distance estimator; không triển khai phần biến dạng hình của bài báo.

## Đọc chi phí và biết giới hạn

- **Hai bộ đếm khác nhau:** mỗi lượt tiến của tia chính tăng ray steps. Mỗi lượt thực sự chạy trong phép lặp fractal tăng orbit work, kể cả các lần hỏi field để lấy normal hoặc bóng. Hai màu trên hai heatmap không phải hai phép đo thời gian.
- **Chất lượng native:** preview 120×68, một mẫu/pixel, tối đa 8 vòng quỹ đạo và 40 bước tia. Khi camera đứng yên khoảng 160 ms, bản nét được tính bằng các ô tối đa 32×16 trong ảnh 960×540. Bốn mẫu/pixel nghĩa là 2.073.600 tia thật, không phải phóng lớn một tia tâm.
- **Giới hạn tính toán:** power 2–12, bailout 2–16, 4–24 lượt quỹ đạo, 32–256 bước tia. Ở cận cao nhất, 512 pixel × (256 bước chính + 1 kiểm camera + 8 lần chia đôi + 6 normal + 4 AO + 16 shadow) × 24 vòng = 3.575.808 vòng quỹ đạo/ô, dưới ngân sách bốn triệu. Đây là cận trên, không phải số đã chạy.
- **Bộ nhớ:** mỗi record pixel chiếm 48 byte. Hai buffer preview, một buffer final (mỗi buffer có ô canh ở cuối) và stats chiếm **25.666.752 byte**; đây không phải toàn bộ bộ nhớ của tiến trình, cửa sổ hay driver. Trước khi vẽ, chương trình kiểm khả năng compute, kích thước SSBO và byte cấp phát.
- **Đồng hồ:** `LAST KERNEL` lấy từ OpenGL timer query, còn `SUBMIT CPU` là thời gian CPU gửi lệnh. `IMAGE GPU SUM` cộng các lượt GPU của ảnh nét đang xem. Không con số nào trong ba số này tự nó cho biết FPS toàn ứng dụng.
- **Trên trang học:** ảnh có bảng điều khiển được chụp nguyên cửa sổ ở các mốc 01, 02, 03 và 06. Vùng hình khi đó mới được tính ở 120×68; cửa sổ lớn không làm tăng số tia. Các ảnh sạch là đầu ra 960×540 của bản hoàn chỉnh. Để so khử răng cưa, mở hai ảnh cùng gờ ở kích thước gốc, một ảnh 1 mẫu/pixel và một ảnh 4 mẫu/pixel.

## Kiểm bài làm và xuất lại ảnh so sánh

Chạy phần dưới khi đã làm xong bài 09: bộ test toàn project cần cả những hàm chưa có ở các bài đầu. CMake khi dùng `COURSE_WORKBOOK` trỏ includes của CTest vào `work/include`, không đi tìm trong `final/`. Build trước test; nếu đổi code rồi chỉ gọi `ctest`, bạn có thể đang kiểm executable cũ.

```powershell
cmake --build build-work --config Release --target project_43_work project_43_tests --parallel 1
ctest --test-dir build-work -C Release -L learner --output-on-failure --timeout 30
.\build-work\Release\project_43_work.exe --smoke
.\build-work\Release\project_43_work.exe --hidden --verify-field
.\build-work\Release\project_43_work.exe --hidden --verify --samples 1
```

- `--smoke` kiểm đường gửi preview và hiển thị ngắn, không đợi ảnh nét. `--verify-field` chạy shader trên các điểm trong/ngoài, gần trục và dữ liệu không hợp lệ, rồi so với phép tính độc lập trên CPU.
- `--verify --samples 1` đọc lại toàn bộ 518.400 pixel; kiểm generation, số mẫu, số đếm, các giá trị hữu hạn và ô canh. Với các tia được chọn, cách dò độc lập dùng bước đều 0,0005 và cùng lớp epsilon; ngưỡng chênh khoảng cách tại vết chạm là **0,006 world units**. Đây không phải chứng minh cho mọi tia. Ở bốn mẫu, phép kiểm toàn ảnh vẫn có ý nghĩa nhưng không lấy một tia tâm để đại diện cho bốn vị trí.
- `--hidden --exercise-events` chạy kịch bản gửi sự kiện SDL để kiểm trạng thái camera, chế độ xem và điều phối. Kịch bản đó không thay việc thử chuột/bàn phím thực khi đóng gói cho một hệ điều hành khác. Có thể kiểm Debug bằng cách build cùng hai target với `--config Debug` rồi chạy CTest `-C Debug`.

Để xuất ảnh như trang học, chọn `--pose overview|ridge|fold`, `--view beauty|steps|orbits|states|normals` và `--samples 1|4`. Ví dụ dưới giữ nguyên camera cận lẫn số mẫu, chỉ đổi lớp hiển thị. Mỗi tệp phải có **tên mới**; dùng tên khác nếu đã chạy ví dụ. Mỗi ảnh được xuất ở 960×540 từ phần hiển thị của renderer, sau khi đã kiểm thế hệ và số mẫu của mọi pixel; không phải ảnh chụp cả bảng điều khiển.

```powershell
.\build-work\Release\project_43_work.exe --hidden --pose fold --view beauty --samples 4 --export nep-gap.png
.\build-work\Release\project_43_work.exe --hidden --pose fold --view steps --samples 4 --export buoc-tia.png
.\build-work\Release\project_43_work.exe --hidden --pose fold --view orbits --samples 4 --export vong-quy-dao.png
```

Có thể tái tạo các góc còn lại bằng `--pose overview`, `--pose ridge` và `--pose overview --power 6`. Đối chiếu phần nhấp nhô của cùng nếp trên ba ảnh cận. Nếu đường nét xê dịch khi chỉ đổi lớp xem, hãy tìm lỗi ghép generation trước khi sửa công thức fractal.

Mỗi lệnh trên là một phép kiểm riêng; chạy lần lượt, không khởi chạy hàng loạt tiến trình GPU hoặc build tất cả checkpoint để làm một bài. Shader dùng float; camera dùng double; hàm tham chiếu dùng long double (trên MSVC độ chính xác có thể bằng double). Kết quả hữu hạn trên những góc này không bảo đảm phóng vô hạn, không phải phép đo tốc độ chung cho mọi card.
