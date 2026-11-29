# Nguồn tham chiếu — Cửa xả qua khe đá

Dùng tài liệu SDL để trả lời các câu hỏi về cửa sổ, tọa độ và pixel. Phần trả lời “cát được đổi với ô nào?” nằm trong mã của project, không phải trong SDL.

| Khi làm bài | Đọc gì, để làm gì? |
| --- | --- |
| Bài 01: từ cửa sổ tới bệ cát | [SDL_SetRenderLogicalPresentation](https://wiki.libsdl.org/SDL3/SDL_SetRenderLogicalPresentation) và [SDL_RenderFillRect](https://wiki.libsdl.org/SDL3/SDL_RenderFillRect) — giữ hệ tọa độ khi resize, tô một hình chữ nhật trong hệ đó. |
| Bài 02: bút ở dưới con trỏ | [SDL_RenderCoordinatesFromWindow](https://wiki.libsdl.org/SDL3/SDL_RenderCoordinatesFromWindow) — đổi từ tọa độ cửa sổ sang tọa độ vẽ trước khi tìm ô. |
| Bài 06: nhận thời gian từ vòng lặp | [SDL_GetTicksNS](https://wiki.libsdl.org/SDL3/SDL_GetTicksNS) — đơn vị là nanô giây, không phải mili giây. |
| Bài 07: đưa 512×320 ô lên màn hình | [SDL_CreateTexture](https://wiki.libsdl.org/SDL3/SDL_CreateTexture), [SDL_LockTexture](https://wiki.libsdl.org/SDL3/SDL_LockTexture) và [SDL_SetTextureScaleMode](https://wiki.libsdl.org/SDL3/SDL_SetTextureScaleMode) — streaming texture để ghi, pitch theo byte, nearest để thấy ranh giới ô. |
| Bài 09: để người khác chạy lại | [SDL3 với CMake](https://wiki.libsdl.org/SDL3/README-cmake) và [release 3.4.8](https://github.com/libsdl-org/SDL/releases/tag/release-3.4.8) — khóa cùng phiên bản và dùng target SDL3::SDL3. [SDL_RenderReadPixels](https://wiki.libsdl.org/SDL3/SDL_RenderReadPixels) giải thích cách đọc khung renderer để lưu ảnh; đây không phải phép đo thời gian cập nhật lưới. |

Trong `final/include/sluice.hpp` có hình dạng cửa, đường đáy và vùng đếm nước trong bể. `final/include/rules.hpp` định nghĩa cập nhật tại chỗ và phép đổi chỗ; `tests/sluice_checks.hpp` tự đếm nước trên một vùng nhỏ biết trước để kiểm hai lượt cửa đóng/mở. Hình chụp được tạo bằng renderer C++/SDL3. Cảnh, bảng màu và luật trong khóa học không dùng tranh hay asset lấy từ game khác.
