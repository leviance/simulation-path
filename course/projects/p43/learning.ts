import type { LessonReference, ProjectLearningAssets } from "../../learning/types";

function term(id: string, label: string): LessonReference {
  return { label, href: "/glossary#" + id, kind: "Thuật ngữ" };
}

const learning = {
  guides: {
    "p43-l01": {
      focus: "Thay nền trống bằng lát cắt XZ của chính hàm bạn viết.",
      expected: "Với Y = 0, cùng khung nhìn nhưng power 8 và 6 cho hai đường viền khác nhau.",
      files: [
        "include/bulb_field.hpp",
        "shaders/bulb.comp",
        "include/bulb_app.hpp",
        "src/main.cpp",
      ],
      steps: [
        {
          title: "Bắt đầu ở gốc tọa độ",
          explanation:
            "Quy ước kết quả khi bán kính bằng 0 rồi mới tính hai góc. Nhờ vậy, ngay phép lặp đầu tiên cũng cho một điểm hợp lệ.",
        },
        {
          title: "Tô màu cho từng điểm của lát cắt",
          explanation:
            "Giữ c cố định trong một quỹ đạo, nhưng thay c khi sang pixel kế bên. Tách màu của điểm thoát khỏi điểm chưa thoát.",
        },
      ],
    },
    "p43-l02": {
      focus: "Biến mỗi pixel thành một tia, thử đi từng bước đều qua vật thể.",
      expected:
        "Khối có đường viền nhìn từ camera nhưng vẫn phẳng màu. Tia đi ra ngoài vùng khảo sát và tia dùng hết lượt có kết quả khác nhau.",
      files: ["include/bulb_camera.hpp", "include/bulb_trace.hpp", "shaders/bulb.comp"],
      steps: [
        {
          title: "Tìm đoạn tia thật sự cần khảo sát",
          explanation:
            "Tính hướng từ camera và đi qua pixel. Dùng hai nghiệm giao quả cầu để tránh dò cả khoảng trời phía trước và phía sau khối.",
        },
        {
          title: "Hỏi lại field dọc theo tia",
          explanation:
            "Gặp điểm chưa thoát thì dừng ở lớp đầu tiên. Thử giảm số bước và tìm một nhánh nhỏ bị bỏ qua.",
        },
      ],
    },
    "p43-l03": {
      focus: "Để điểm hiện tại quyết định lần tới tia được bước bao xa.",
      expected:
        "Tia qua nhanh khoảng trống rồi đi từng bước ngắn khi sắp gặp mặt. Bạn giải thích được ảnh thay đổi thế nào khi tăng safety hoặc nới epsilon.",
      files: ["include/bulb_field.hpp", "shaders/bulb.comp", "include/bulb_trace.hpp"],
      steps: [
        {
          title: "Đi cùng quỹ đạo một lần",
          explanation:
            "Cập nhật dr bằng bán kính cũ; chỉ dùng log và chia khi quỹ đạo đã thoát. Không để một kết quả không hữu hạn đi tiếp vào vòng bước tia.",
        },
        {
          title: "Chọn chỗ dừng có thể kiểm lại",
          explanation:
            "Dùng lớp epsilon và giới hạn bước. Nếu lỡ bước vào vùng chưa thoát, chia đôi khoảng vừa qua để quay lại phía ngoài.",
        },
      ],
    },
    "p43-l04": {
      focus: "Dùng ánh sáng để phân biệt một sống gờ với một mảng màu phẳng.",
      expected:
        "Cùng một vật thể đã có mặt hướng sáng và mặt quay đi; đổi bảng màu không làm đường bao dịch chuyển.",
      files: ["shaders/bulb.comp"],
      steps: [
        {
          title: "Đo độ nghiêng quanh vết chạm",
          explanation:
            "Hỏi field ở hai phía trên từng trục để tìm normal. Đánh dấu trường hợp gradient quá nhỏ thay vì chuẩn hóa một vector gần bằng 0.",
        },
        {
          title: "Đặt đèn trong thế giới",
          explanation:
            "Tính độ sáng từ normal và hướng đèn cố định. Dùng độ xa tâm và orbit trap để đặt màu lên vật thể, không đặt lên màn hình.",
        },
      ],
    },
    "p43-l05": {
      focus: "Theo một điểm từ toàn cảnh đến tận đáy nếp mà không làm nó tuột khỏi tâm nhìn.",
      expected:
        "Các góc 2 và 3 cùng nhắm một điểm trên mặt. Lấy nét giữ nguyên vị trí mắt; lăn con lăn mới tiến hoặc lùi.",
      files: [
        "include/bulb_landmark.hpp",
        "include/bulb_camera.hpp",
        "include/bulb_app.hpp",
        "src/main.cpp",
      ],
      steps: [
        {
          title: "Hỏi tia trước khi nhận điểm",
          explanation:
            "Từ tọa độ nhấp chuột, lấy điểm origin + t × direction khi kết quả là hit. Với nền hoặc tia hết lượt, giữ tâm cũ.",
        },
        {
          title: "Tách lấy nét khỏi tiến gần",
          explanation:
            "Tính lại hướng nhìn từ mắt cũ đến điểm vừa chọn. Đặt hai khoảng cách khác nhau để quay lại cùng nếp rồi tự chọn một nếp thứ hai.",
        },
      ],
    },
    "p43-l06": {
      focus: "Kiểm xem chi phí có thật sự cao ở nơi bạn đoán khi chỉ nhìn ảnh màu.",
      expected:
        "Một nếp nhìn tối chưa chắc tốn nhất. Ở cùng góc máy, bạn phân biệt được số bước tia, số vòng quỹ đạo và thời gian GPU.",
      files: [
        "shaders/bulb.comp",
        "shaders/display.frag",
        "include/bulb_gpu.hpp",
        "include/bulb_reference.hpp",
        "include/bulb_gpu_probe.hpp",
        "include/bulb_verify.hpp",
      ],
      steps: [
        {
          title: "Đếm ở hai vòng lặp khác nhau",
          explanation:
            "Một bước của tia hỏi field; một lần hỏi field lại cần một số vòng quỹ đạo. Normal và lấy bóng cũng có thể hỏi thêm, dù tia chính đã dừng.",
        },
        {
          title: "Cho shader và công thức tham chiếu cùng một điểm",
          explanation:
            "Đối chiếu điểm ngoài, điểm chưa thoát và dữ liệu hỏng. Đặt GPU query quanh dispatch, không dùng thời gian CPU gửi lệnh thay cho kết quả đó.",
        },
      ],
    },
    "p43-l07": {
      focus: "Chia việc dựng ảnh để người xem không phải chờ cả khung hình mới xoay được camera.",
      expected:
        "Bản nháp xuất hiện trước; ảnh 960×540 lấp dần từng ô. Nếu đổi góc giữa chừng, không ô cũ nào chen sang ảnh mới.",
      files: [
        "include/bulb_jobs.hpp",
        "include/bulb_settings.hpp",
        "include/bulb_gpu.hpp",
        "shaders/display.frag",
      ],
      steps: [
        {
          title: "Đặt hạn mức cho mỗi lượt",
          explanation:
            "Tính số vòng quỹ đạo tối đa của một ô trước khi gửi lệnh. Ở rìa dưới, chỉ gửi các hàng thật sự còn nằm trong ảnh.",
        },
        {
          title: "Nhận ảnh đúng thế hệ",
          explanation:
            "Gắn cùng mã thế hệ cho yêu cầu, ô ảnh và bản xem nhanh. Thử tạm dừng, hủy và đổi góc ngay khi ảnh còn dang dở.",
        },
      ],
    },
    "p43-l08": {
      focus: "Làm hiện khe nhỏ và làm mịn viền, nhưng giữ nguyên phép tìm mặt.",
      expected:
        "So ảnh cận một mẫu với bốn mẫu: đường viền bớt răng cưa. Bạn biết phần chi phí nào đến từ bóng và phần nào do bắn thêm tia.",
      files: ["shaders/bulb.comp", "shaders/display.frag", "include/bulb_app.hpp"],
      steps: [
        {
          title: "Lấy bóng có giới hạn",
          explanation:
            "Khảo sát một vài điểm để làm tối khe, rồi thử một tia ngắn hướng về nguồn sáng. Lệch gốc đủ xa mặt để nó không tự chắn sáng.",
        },
        {
          title: "Trung bình màu, không trung bình kết quả kiểm",
          explanation:
            "Bốn vị trí trong một pixel sinh bốn tia. Cộng màu tuyến tính rồi mới đổi sang màu hiển thị; vẫn giữ số mẫu và số vòng tính thật.",
        },
      ],
    },
    "p43-l09": {
      focus: "Bàn giao một chương trình mà người khác vừa nhìn thấy được vừa kiểm lại được.",
      expected:
        "Cùng một góc cận xuất ra được ảnh màu và bản đồ công việc. CTest kiểm mã trong work/, không lặng lẽ tìm lời giải ở final/.",
      files: [
        "include/bulb_export.hpp",
        "include/bulb_verify.hpp",
        "src/main.cpp",
        "tests/tests.cpp",
      ],
      steps: [
        {
          title: "Kiểm dữ liệu trước khi lưu",
          explanation:
            "Đọc đủ 518.400 record theo từng lô; so thế hệ, số mẫu và tổng công việc với bộ đếm GPU.",
        },
        {
          title: "Dùng một phép tính khác để bắt lỗi",
          explanation:
            "Dò chậm các tia mẫu trên cùng lớp epsilon. Xuất hai PNG mới của góc cận, đối chiếu hình học và ghi rõ điều phép kiểm chưa chứng minh.",
        },
      ],
    },
  },
  references: {
    "p43-l01": [term("bulb-spherical-map", "Phép lặp theo tọa độ cầu")],
    "p43-l02": [term("bulb-ray-bounds", "Tia và vùng khảo sát")],
    "p43-l03": [term("bulb-distance-estimator", "Distance estimator và lớp epsilon")],
    "p43-l04": [term("bulb-field-normal", "Tìm normal từ field")],
    "p43-l05": [term("bulb-camera-inside", "Camera và trạng thái inside")],
    "p43-l06": [term("bulb-work-oracle", "Đếm công việc và kiểm độc lập")],
    "p43-l07": [term("bulb-image-generation", "Thế hệ của một ảnh")],
    "p43-l08": [term("bulb-progressive-sampling", "Tích lũy mẫu dưới pixel")],
    "p43-l09": [
      term("bulb-precision-policy", "Độ chính xác và giới hạn kiểm chứng"),
      term("bulb-work-oracle", "Phép đối chiếu độc lập"),
    ],
  },
} satisfies ProjectLearningAssets;

export default learning;
