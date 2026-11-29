#include "shader_application.hpp"

int main(int argc, char** argv) {
    // Khởi tạo SDL và ngữ cảnh OpenGL trong runStageApplication. Ở chế độ --verify, cửa sổ được ẩn.
    const int result = lab::runStageApplication(argc, argv);

    // Giải phóng toàn bộ tài nguyên OpenGL trước khi hủy cửa sổ: hàm trên đã hoàn tất việc này.
    return result;
}
