# Project 35 — Sân khấu bóng đổ

Đặt chiếc tàu vũ trụ của Project 34 trên một bệ thấp. Giữ tàu đứng im và kéo đèn qua mạn trái: bóng mũi và cánh chạy về phía đối diện. Nhấc tàu lên rồi đi vòng quanh. Điều ta muốn kiểm không phải là bóng ở nguyên một pixel, mà là nó vẫn phủ đúng những ô sàn cũ.

**Thử tự làm trước:** hãy đặt một điểm ở mũi tàu và tìm chỗ đường thẳng từ đèn qua điểm ấy cắt sàn. Nếu chỉ đổi camera, trong công thức của bạn có đại lượng nào cần đổi không? Mốc này giúp kiểm hình học; để vẽ bóng của cả con tàu, ứng dụng dùng shadow map thật trên GPU.

## Chạy ứng dụng hoàn chỉnh

Cần C++20, CMake 3.24 trở lên, SDL 3.4.8 và OpenGL 3.3 Core. Gói này đã có OBJ, loader, bảng màu, shader và mã nguồn; **không cần tải ZIP Project 34**. Lần cấu hình đầu, FetchContent tải SDL đúng phiên bản. Trong thư mục chứa CMakeLists.txt, với Visual Studio 2022:

```sh
cmake -S . -B build
cmake --build build --config Release --target project_35_final project_35_tests --parallel 1
ctest --test-dir build -C Release --output-on-failure --timeout 30
.\build\Release\project_35_final.exe
```

Với Ninja một cấu hình, thêm `-DCMAKE_BUILD_TYPE=Release` rồi chạy `./build/project_35_final`. Đã có SDL đúng phiên bản? Thêm `-DCOURSE_USE_INSTALLED_SDL3=ON -DSDL3_DIR=<thư-mục-chứa-SDL3Config.cmake>` khi cấu hình.

## Thử trong một phút

1. Nhấn **1**: nhìn mũi, cánh, kính buồng lái và phần thân tiếp xúc mặt bệ. **↑/↓** nâng/hạ tàu từng nấc. Theo dõi mép bóng đi qua các đường kẻ trên sàn.
2. Nhấn **2** để có một cảnh tàu lơ lửng lặp lại được. **Kéo trái** hoặc **←/→** để đưa đèn quanh tàu. Tàu không xoay. Nhấn **3** để xem cùng độ cao với đèn bên kia.
3. Trở về **2**, rồi nhấn **4**. Phím 4 chỉ đổi góc nhìn hiện tại, không đặt lại đèn hoặc tàu. **Kéo phải** hay **J/K, W/S** để orbit; cuộn hoặc **+/−** để zoom. Bóng đổi vị trí trên màn hình nhưng không trượt qua lưới trên sàn.
4. **H** bật/tắt bóng; **V** xem ảnh độ sâu của đèn; **M** chuyển giữa thành phẩm, độ sâu, visibility và Lambert. **F** so bóng cứng/PCF; **[ / ]** chỉnh bias. **Space** bật/dừng đèn chạy, **N** tiến một bước, **R** trả về cảnh ban đầu, **Tab** bật/tắt bảng thông số.
5. **F5** thử nạp lại shader. Bỏ tạm một dấu chấm phẩy trong `final/shaders/stage.frag` nếu đang chạy final (hoặc `work/shaders/stage.frag` nếu đang chạy work). Bạn phải đọc được lỗi trong khi program cũ vẫn vẽ. Khôi phục file và nạp lại.

## Tự viết trong work/

```sh
cmake -S . -B build-work -DCOURSE_WORKBOOK=ON
cmake --build build-work --config Release --target project_35_work --parallel 1
.\build-work\Release\project_35_work.exe
```

CMake tạo `work/` từ `starter/` lần đầu, không ghi đè bài làm. Bắt đầu với sàn đã chạy được, không chép ngay `final/`. Bảy mốc có thể build riêng: **đặt tàu → kéo đèn, nâng tàu → xem độ sâu từ đèn → hiện bóng trên sàn → chỉnh bias và PCF → nạp GLSL an toàn → chứng minh bóng bám sàn**. Mỗi bài chỉ rõ phần nào đã có sẵn và các tệp cần đổi. Muốn đối chiếu mốc 4, bật `-DBUILD_CHECKPOINTS=ON` rồi build `project_35_checkpoint_4`.

Sau bài cuối, build target `project_35_check_work`: CTest có nhãn learner sẽ kiểm mã trong `work/include`, không dùng lời giải trong `final/`. Toàn bộ lời giải chạy được nằm ở `final/src`, `final/include` và `final/shaders`. Mọi checkpoint dùng **một** file `assets/low-poly-rocket.obj` ở gốc ZIP.

## Kiểm hình học, kiểm GPU và chụp ảnh

Có hai phép kiểm khác nhau. CTest không mở cửa sổ: nó kiểm mesh, điểm tiếp xúc, phép chiếu và giao của tia qua tàu với sàn. Lệnh `--verify` cần driver OpenGL: nó đọc depth texture và pixel thật, so hai góc nhìn, rồi thử cả shader sai và shader được sửa lại.

```sh
.\build\Release\project_35_final.exe --verify
.\build\Release\project_35_final.exe --capture raised.png --preset raised
.\build\Release\project_35_final.exe --capture orbit.png --preset other-view
.\build\Release\project_35_final.exe --capture depth.png --preset raised --view depth
```

Hai preset `raised` và `other-view` có cùng độ nâng và cùng vị trí đèn. Đừng chồng hai ảnh màu rồi yêu cầu chúng giống nhau: camera đã đổi. Hãy so cùng một ô sàn, hoặc đối chiếu dữ liệu từ đèn. Ngoài khung chiếu của chiếc đèn này, ứng dụng không tra bóng. Bài không dùng cubemap, texture trang trí, nhiều đèn hay vật lý bay.
