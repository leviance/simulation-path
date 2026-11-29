import type { LessonReference, ProjectLearningAssets } from "../../learning/types";
function term(id: string, label: string): LessonReference {
  return { label, href: "/glossary#" + id, kind: "Thuật ngữ" };
}
const learning = {
  guides: {
    "p42-l01": {
      focus: "Lần theo đúng một ID giữa vỏ ốc và chiếc tàu.",
      expected:
        "Kéo từ đầu xuống cuối thấy các chấm đi từ vỏ sang tàu; bề mặt còn thưa và chưa rải theo diện tích.",
      files: [
        "include/morph_sculptures.hpp",
        "include/morph_timeline.hpp",
        "include/morph_preparation.hpp",
        "include/morph_renderer.hpp",
      ],
      steps: [
        {
          title: "Đọc geometry đã có",
          explanation:
            "Không dựng lại chiếc tàu: OBJ cung cấp tọa độ và màu mặt; vỏ ốc dùng đường quét của Project 41.",
        },
        {
          title: "Nội suy trước, vẽ sau",
          explanation: "C++ tính một tọa độ từ A, B và t; vòng vẽ chỉ lấy kết quả để vẽ GL_POINTS.",
        },
      ],
    },
    "p42-l02": {
      focus: "Cho mặt rộng được quyền nhận nhiều hạt.",
      expected:
        "Với cặp tam giác 1:4, mặt lớn nhận khoảng bốn lần số mẫu; vị trí trong mặt không dồn về đỉnh.",
      files: ["include/surface_sampler.hpp", "tests/tests.cpp"],
      steps: [
        {
          title: "Dựng bảng diện tích tích lũy",
          explanation: "Mặt tam giác càng rộng thì chiếm một khoảng càng dài trong bảng.",
        },
        {
          title: "Chọn vị trí trong mặt",
          explanation:
            "Dùng căn bậc hai của biến ngẫu nhiên thứ nhất để bù phần diện tích gần đỉnh.",
        },
      ],
    },
    "p42-l03": {
      focus: "Dùng một con số để kiểm cảm giác “rải chưa đều”.",
      expected:
        "Đổi camera hoặc lớp màu không đổi mẫu; đổi seed có thể lặp lại. Tỷ lệ gần 1 là số mẫu phù hợp với diện tích vùng.",
      files: ["include/morph_math.hpp", "include/morph_preparation.hpp"],
      steps: [
        {
          title: "Giữ ID và seed",
          explanation: "Lưu hai mẫu vào các mảng một lần, không bốc thăm trong hàm vẽ.",
        },
        {
          title: "So observed với expected",
          explanation:
            "Chia theo tỷ lệ diện tích mà nhóm mặt nguồn thực sự chiếm; không đếm theo độ sáng trên màn hình.",
        },
      ],
    },
    "p42-l04": {
      focus: "Nhìn ra phép ghép trong đoạn phim đang tạm dừng.",
      expected:
        "Đổi Random/Spatial giữ nguyên mẫu và hình hai đầu, nhưng đổi hạt nào đi tới cánh tàu.",
      files: ["include/morph_preparation.hpp", "include/spatial_order.hpp"],
      steps: [
        {
          title: "Xáo đủ một lần",
          explanation: "Fisher–Yates hoán đổi các đích đã có, không chọn đích mới có thể bị trùng.",
        },
        {
          title: "Ghép theo thứ hạng",
          explanation:
            "Lập khóa Morton cho các ô 32³ trong hệ cục bộ rồi ghép hai danh sách đã sắp xếp.",
        },
      ],
    },
    "p42-l05": {
      focus: "Cho hạt tự rời bề mặt thay vì bê cả mảng đi.",
      expected:
        "Kéo lùi rồi đặt về cùng t cho cùng trạng thái. Tại hai đầu mọi hạt nằm trên mặt thật.",
      files: ["include/morph_timeline.hpp"],
      steps: [
        {
          title: "Tách đồng hồ khỏi FPS",
          explanation: "Một giây trong mô hình vẫn là một giây dù số khung hình khác nhau.",
        },
        {
          title: "Thêm độ trễ và đường cong",
          explanation:
            "Pha riêng gắn với vị trí và ID; độ lệch ngang tan dần về hai đầu, không rút thăm lại mỗi frame.",
        },
      ],
    },
    "p42-l06": {
      focus: "Kiểm dung lượng rồi chuyển phần vẽ sang SSBO.",
      expected:
        "CURRENT vẫn do CPU tính, nhưng vertex shader đọc bằng ID; payload của một generation là 72N+16 byte.",
      files: ["include/morph_math.hpp", "include/morph_gpu.hpp", "shaders/particles.vert"],
      steps: [
        {
          title: "Vẽ sơ đồ năm buffer",
          explanation: "Nêu rõ ý nghĩa .w của source/target, current, path trước khi ghi hay đọc.",
        },
        {
          title: "Giữ ACTIVE khi cấp phát thất bại",
          explanation:
            "Kiểm giới hạn context, kích thước thực được cấp và cả ngân sách lúc hai bộ cùng tồn tại.",
        },
      ],
    },
    "p42-l07": {
      focus: "Đưa chính công thức C++ sang một compute shader.",
      expected:
        "257 hạt cần hai nhóm 256 lượt; chỉ 257 ID hợp lệ được ghi. GPU cập nhật trước khi vertex shader đọc.",
      files: ["shaders/morph_update.comp", "include/morph_gpu.hpp"],
      steps: [
        {
          title: "Chặn ID dư",
          explanation: "Guard phải ở trước cả thao tác đọc mapping.",
        },
        {
          title: "Công bố kết quả",
          explanation:
            "Dispatch rồi đặt barrier cho lượt đọc SSBO, không download một triệu vị trí về CPU trong mỗi frame.",
        },
      ],
    },
    "p42-l08": {
      focus: "Đổi tác phẩm khi bộ mới đã sẵn sàng, không sớm hơn.",
      expected:
        "STAGED có thể đổi nhiều lần mà ACTIVE không đổi; Apply xong mới đổi hình, hủy hoặc lỗi giữ bản cũ.",
      files: ["include/morph_preparation.hpp", "include/morph_app.hpp", "tests/tests.cpp"],
      steps: [
        {
          title: "Dựng candidate theo lô",
          explanation:
            "Nhường vòng lặp SDL sau mỗi phần công việc để camera và thao tác hủy vẫn hoạt động.",
        },
        {
          title: "Đổi cả CPU lẫn GPU",
          explanation:
            "Publish sau khi upload xong buffer cuối; nhãn, số liệu và hình phải cùng một generation.",
        },
      ],
    },
    "p42-l09": {
      focus: "Phân biệt quỹ đạo, mật độ và tốc độ bằng ba quan sát riêng.",
      expected:
        "Đọc được một ID, quãng đường thẳng trung bình, nhóm đường mẫu và thời gian GPU mà không chặn vòng lặp.",
      files: ["include/morph_renderer.hpp", "include/morph_timing.hpp"],
      steps: [
        {
          title: "Đọc đường đi",
          explanation:
            "Các đường hướng dẫn chỉ là tập con. AVG CHORD trung bình trên cả bộ điểm, không đo độ dài đường Flow.",
        },
        {
          title: "Đọc query đúng lúc",
          explanation: "Chỉ đọc kết quả khi available, giữ thời gian update gần nhất có công việc.",
        },
      ],
    },
    "p42-l10": {
      focus: "Bàn giao một sản phẩm có thể kiểm bằng cả mắt và dữ liệu.",
      expected:
        "Khi thử trên máy hỗ trợ, N=1.000.003 được tính và vẽ thật, hai hình đầu/cuối rõ, toàn bộ record và ô canh qua kiểm.",
      files: [
        "include/morph_settings.hpp",
        "include/morph_gpu.hpp",
        "include/morph_verify.hpp",
        "src/main.cpp",
        "tests/tests.cpp",
      ],
      steps: [
        {
          title: "Chụp ba mốc",
          explanation:
            "Giữ seed, camera, cặp hình và matching để ảnh đầu/giữa/cuối kể đúng một hành trình.",
        },
        {
          title: "Kiểm chính bản mình viết",
          explanation:
            "Build work/ và CTest ở cả hai cấu hình, sau đó đọc GPU theo lô để kiểm ID, vị trí và tail.",
        },
      ],
    },
  },
  references: {
    "p42-l01": [term("morph-model-time", "Model time và nội suy")],
    "p42-l02": [
      term("morph-area-cdf", "Area-weighted CDF"),
      term("morph-barycentric", "Barycentric sampling"),
    ],
    "p42-l03": [term("morph-density", "Mật độ theo nhóm tam giác")],
    "p42-l04": [
      term("morph-correspondence", "Correspondence song ánh"),
      term("morph-spatial-order", "Spatial order"),
    ],
    "p42-l05": [term("morph-model-time", "Model time và easing")],
    "p42-l06": [term("morph-buffer-plan", "Payload và peak memory")],
    "p42-l07": [term("morph-tail-guard", "Tail guard và canary")],
    "p42-l08": [term("morph-generation", "Candidate và last-good")],
    "p42-l09": [term("morph-timings", "Timings theo công việc")],
    "p42-l10": [
      term("morph-tail-guard", "Kiểm GPU toàn bộ"),
      term("morph-buffer-plan", "Giới hạn tài nguyên"),
    ],
  },
} satisfies ProjectLearningAssets;
export default learning;
