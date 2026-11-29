import type { LessonReference, ProjectLearningAssets } from "../../learning/types";

const term = (id: string, label: string): LessonReference => ({
  label,
  href: "/glossary#" + id,
  kind: "Thuật ngữ",
});
const storage: LessonReference = {
  label: "Khronos — Shader Storage Buffer Object",
  href: "https://www.khronos.org/opengl/wiki/Shader_Storage_Buffer_Object",
  kind: "OpenGL API",
};
const barrier: LessonReference = {
  label: "Khronos — glMemoryBarrier",
  href: "https://registry.khronos.org/OpenGL-Refpages/gl4/html/glMemoryBarrier.xhtml",
  kind: "OpenGL API",
};
const learning = {
  guides: {
    "p45-l01": {
      focus: "Nhìn trường mật độ trước khi viết thuật toán lấy mẫu.",
      expected:
        "Lưới 2pz hiện hai thùy khác dấu và vùng thưa qua mặt phẳng z = 0; các điểm vẫn xếp thành hàng.",
      files: ["include/atom_catalog.hpp", "shaders/cloud.vert", "include/atom_app.hpp"],
      steps: [
        {
          title: "Khởi động bộ khung",
          explanation:
            "Tạo work/ bằng COURSE_WORKBOOK, chạy cửa sổ trống rồi mới sửa. Cửa sổ và camera được cung cấp, không cần viết lại.",
        },
        {
          title: "Hỏi hàm ở một vị trí",
          explanation:
            "Ở (0,0,2) và (0,0,−2), 2pz phải trả cùng mật độ, khác dấu. Tại (2,0,0), biên độ bằng 0.",
        },
        {
          title: "Nối lệnh vẽ vào cửa sổ",
          explanation:
            "Cho shader lượt qua 48³ tâm ô cố định trong khối giữa cảnh. Các chấm là vị trí khảo sát, chưa phải các lần rút ngẫu nhiên.",
        },
      ],
    },
    "p45-l02": {
      focus: "Chọn điểm thường xuyên hơn ở nơi cả mật độ lẫn thể tích đều lớn.",
      expected:
        "Hai bảng cộng dồn đi từ 0 đến 1; nửa bán kính chỉ chứa 1/8 thể tích của một quả cầu đều.",
      files: ["include/atom_sampler.hpp", "include/atom_app.hpp"],
      steps: [
        {
          title: "Cân một vỏ",
          explanation:
            "Bề dày dr cố định nhưng diện tích của vỏ tăng theo r². Quên phần này làm vùng gần tâm nhận quá nhiều điểm.",
        },
        {
          title: "Cân một hướng",
          explanation:
            "Chia μ = cos θ và φ, nhân với bề rộng hai ô. Không đưa sin θ vào lần thứ hai.",
        },
        {
          title: "Chuẩn hóa sau khi cộng",
          explanation:
            "Dùng double để cộng trọng số rồi viết bảng float. Từ chối tổng bằng 0 hoặc trọng số lỗi trước khi chia; tổng đã chuẩn hóa không nói gì về phần ngoài Rmax.",
        },
      ],
    },
    "p45-l03": {
      focus: "Xác định tọa độ của từng ID mà không phụ thuộc thứ tự vẽ.",
      expected:
        "Đám mây CPU nhỏ lặp lại với cùng seed; đổi seed làm đổi tọa độ cụ thể nhưng không làm mất hai thùy.",
      files: ["include/atom_sampler.hpp", "include/atom_app.hpp", "include/atom_events.hpp"],
      steps: [
        {
          title: "Cho mỗi tọa độ lượt rút riêng",
          explanation:
            "Gắn giá trị ngẫu nhiên với ID, seed và số chiều. Dùng giá trị trong khoảng mở (0,1), tránh rơi đúng hai đầu bảng CDF.",
        },
        {
          title: "Tìm ô rồi rút ở bên trong",
          explanation:
            "Dùng upper_bound để bỏ qua ô có khối lượng bằng không; đừng đặt mọi điểm tại tâm ô rồi vô tình vẽ lại hàng và vòng.",
        },
        {
          title: "Đưa điểm về không gian 3D",
          explanation:
            "Từ r, μ và φ tính XYZ. Thử R và S để phân biệt việc dựng lại cùng dữ liệu với việc chọn một tập mẫu khác.",
        },
      ],
    },
    "p45-l04": {
      focus: "Cho mỗi luồng GPU tự ghi một vị trí vào buffer mà renderer sẽ đọc.",
      expected:
        "N = 4.099 gửi đủ 4.099 bản ghi, không bị làm tròn lên theo kích thước nhóm; CPU không tạo danh sách vị trí cho GPU.",
      files: ["shaders/sample.comp", "include/atom_gpu.hpp", "include/atom_app.hpp"],
      steps: [
        {
          title: "Thống nhất bố cục",
          explanation:
            "Hai vec4 chiếm 32 byte; C++ và GLSL phải thống nhất vị trí, mật độ và dấu nằm ở đâu.",
        },
        {
          title: "Chặn luồng ngoài N",
          explanation:
            "Nhóm cuối có nhiều luồng hơn số ID còn lại. Tính chỉ số trước rồi thoát nếu luồng không có việc.",
        },
        {
          title: "Chờ đúng lúc",
          explanation:
            "Dispatch gửi việc; barrier làm dữ liệu ghi khả dụng cho bước sau; fence cho CPU biết công việc hoàn tất. Đừng dùng vòng chờ đứng cửa sổ.",
        },
      ],
    },
    "p45-l05": {
      focus: "Tạo một triệu mẫu mà ứng dụng vẫn nhận phím.",
      expected:
        "Bấm hủy trong lúc sinh không biến hình cũ thành orbital có tên mới; chỉ bộ đệm hoàn chỉnh được đưa lên màn hình.",
      files: ["include/atom_gpu.hpp", "include/atom_scene.hpp", "include/atom_sampler.hpp"],
      steps: [
        {
          title: "Tính trước dung lượng",
          explanation:
            "Nhân số bản ghi với 32 byte. Cộng cả hình đang xem và vùng đang viết chứ không chỉ đếm một buffer.",
        },
        {
          title: "Dừng ở ranh giới lô",
          explanation:
            "Mỗi lượt chỉ phát một phần công việc và hỏi fence; trả quyền cho SDL để camera và nút hủy tiếp tục phản hồi.",
        },
        {
          title: "Đổi kết quả cùng nhãn",
          explanation:
            "Chỉ công bố kết quả mới sau khi số sinh và số hợp lệ đều đạt yêu cầu, không có bản ghi lỗi. Nếu không, tiếp tục vẽ kết quả đã hoàn tất.",
        },
      ],
    },
    "p45-l06": {
      focus: "Giữ vành và hai cực dễ đọc trong ảnh một triệu điểm.",
      expected:
        "Cực trên và cực dưới của 3dz2 cùng dấu; vành giữa khác dấu. Đổi độ đậm làm đổi ảnh nhưng không sinh lại tọa độ.",
      files: [
        "shaders/cloud.frag",
        "shaders/tone.frag",
        "include/atom_render.hpp",
        "include/atom_events.hpp",
      ],
      steps: [
        {
          title: "Làm mềm từng chấm",
          explanation:
            "Giảm trọng số từ tâm ra rìa đốm. Cỡ chấm và độ đậm là thông số của cách vẽ, không phải bán kính hoặc xác suất của một electron.",
        },
        {
          title: "Tách sắc màu và phần che phủ",
          explanation:
            "Cộng ánh sáng vào đích HDR, nén tổng trọng số rồi tính sắc màu trung bình. Khi vùng dày hơn, hai dấu vẫn phải đọc được.",
        },
        {
          title: "Cố làm mất vành",
          explanation:
            "Tăng cỡ chấm hoặc độ đậm; nếu khoảng tối bị lấp nhưng accepted không đổi, nguyên nhân thuộc cách vẽ chứ không phải mật độ.",
        },
      ],
    },
    "p45-l07": {
      focus: "Vén lớp ngoài của 2s mà không chạm vào bộ lấy mẫu.",
      expected:
        "Bật lần lượt toàn khối, nửa không gian và lát mỏng qua tâm. Lát lộ vùng thưa mà ảnh toàn khối dễ che mất.",
      files: [
        "shaders/section.glsl",
        "shaders/cloud.vert",
        "include/atom_events.hpp",
        "include/atom_app.hpp",
      ],
      steps: [
        {
          title: "Chọn trục và vị trí mặt phẳng",
          explanation:
            "So p[axis] với offset trước phép chiếu. Lát chỉ nhận những điểm cách mặt phẳng không quá nửa độ dày.",
        },
        {
          title: "Nối ba nấc của F5",
          explanation:
            "Nửa khối giữ cả một phía; lát mỏng bỏ điểm ở cả hai phía ngoài lát. X đổi trục; [ và ] dịch mặt cắt.",
        },
        {
          title: "Xoay để kiểm tọa độ thế giới",
          explanation:
            "Khi xoay camera, lát phải nghiêng đi trong ảnh. Góc nhìn và phép cắt không làm thay đổi seed hoặc số vị trí đã sinh.",
        },
      ],
    },
    "p45-l08": {
      focus: "Đếm từ tọa độ trong SSBO, không đếm từ ảnh.",
      expected:
        "Mẫu trong vùng, mẫu còn thấy và mẫu thuộc cả hai được báo riêng; tổng 16 cột histogram vẫn bằng số điểm hợp lệ.",
      files: ["shaders/probe.comp", "include/atom_probe.hpp", "include/atom_statistics.hpp"],
      steps: [
        {
          title: "Hỏi hai câu độc lập",
          explanation:
            "Một điểm có nằm trong quả cầu không? Nó có còn thấy sau cắt không? Kiểm cả hai trên cùng bản ghi trước khi cộng số.",
        },
        {
          title: "Dùng mẫu số đúng",
          explanation:
            "Số trong quả cầu trên toàn đám mây chia cho toàn bộ accepted. Đếm giao chia cho số còn thấy là một tỷ lệ có điều kiện khác.",
        },
        {
          title: "Biết lúc nào không có đáp số giải tích",
          explanation:
            "Quả cầu tâm ở gốc có tích phân theo bán kính. Với đầu dò đã lệch tâm, chỉ báo số đo và độ dao động; không dùng lại cùng số tham chiếu.",
        },
      ],
    },
    "p45-l09": {
      focus: "So hai orbital mà không bí mật kéo giãn một hình.",
      expected:
        "2s có mặt cầu nút còn 2pz có mặt phẳng nút; hai ngăn giữ dữ liệu riêng và thước có cùng đơn vị a₀.",
      files: ["include/atom_app.hpp", "include/atom_events.hpp", "include/atom_options.hpp"],
      steps: [
        {
          title: "Mỗi ngăn có hình riêng",
          explanation:
            "Không vẽ cùng một buffer dưới hai nhãn. F2 mở ngăn thứ hai; Tab chọn nơi nhận thao tác.",
        },
        {
          title: "Kiểm thước trước khi so",
          explanation:
            "Cùng thang dùng chung camera; tự căn khung điều chỉnh theo kích thước từng orbital. Chỉ chế độ thứ nhất thích hợp để so kích thước trực tiếp.",
        },
        {
          title: "Thử đổi riêng một bên",
          explanation:
            "Giữ một bên ở 2s rồi chuyển bên kia sang 4fxyz. Đợi lần sinh hoàn tất; so tên, N và seed theo từng ngăn.",
        },
      ],
    },
    "p45-l10": {
      focus: "Ghi công thức dựng lại thí nghiệm thay vì lưu một tệp chứa triệu tọa độ.",
      expected:
        "Mở lại tệp hợp lệ cho đúng seed, số mẫu, mặt cắt và vùng đo. Tệp thiếu trường hoặc có dữ liệu thừa bị từ chối.",
      files: ["include/atom_config.hpp", "include/atom_events.hpp", "include/atom_options.hpp"],
      steps: [
        {
          title: "Giữ đủ chữ số",
          explanation:
            "Ghi version, cấu hình cả hai ngăn, phép cắt, đầu dò và cách vẽ. Tư thế camera không thuộc tệp cấu hình.",
        },
        {
          title: "Đọc trọn trước khi áp dụng",
          explanation:
            "Bản 1 không có lát mỏng; chỉ bản 2 đọc nửa độ dày. Kiểm toàn bộ trước khi thay trạng thái của ứng dụng.",
        },
        {
          title: "Thử cả cách dùng lẫn cách hỏng",
          explanation:
            "F6 lưu, F7 mở lại. Thêm một token lạ vào bản sao tệp; việc từ chối tệp không được xóa hình đang hiện.",
        },
      ],
    },
    "p45-l11": {
      focus: "Chứng minh hình, số mẫu và phép đo của bản tự viết đều có căn cứ.",
      expected:
        "CTest kiểm work/include; verifier kiểm trên GPU thật và đọc đủ dữ liệu cả khi N = 1.000.003. Năm triệu là tùy chọn.",
      files: [
        "tests/atlas_observations.cpp",
        "include/atom_verify.hpp",
        "shaders/evaluate.comp",
        "include/atom_evaluate.hpp",
      ],
      steps: [
        {
          title: "So với kết quả biết trước",
          explanation:
            "Ở cùng bán kính, cực của 3dz2 có mật độ gấp bốn lần xích đạo. Ngoài hình đúng, bộ kiểm còn xét dấu, các thùy và phân bố ở nhiều seed.",
        },
        {
          title: "Kiểm ít tọa độ, đếm toàn bộ",
          explanation:
            "Đọc vài ID để đối chiếu CPU/GPU; dùng shader kiểm cả đám mây và tổng histogram để phát hiện thừa, thiếu hoặc dữ liệu sai.",
        },
        {
          title: "Đo có điều kiện lặp lại",
          explanation:
            "Dùng build Release, ghi máy, seed, N, viewport, warm-up, median và p95. Thời gian cả công việc không phải thời gian một lệnh GPU.",
        },
      ],
    },
  },
  references: {
    "p45-l01": [
      term("atom-density", "Density không phải một electron"),
      term("atom-real-basis", "Real orbital và vùng nút"),
    ],
    "p45-l02": [
      term("atom-volume-measure", "Phần tử thể tích"),
      term("atom-tail-domain", "Miền hữu hạn và tail"),
    ],
    "p45-l03": [
      term("atom-cdf", "PDF/CDF và bin zero-mass"),
      term("atom-counter-rng", "Counter RNG và seed"),
    ],
    "p45-l04": [storage, barrier, term("atom-gpu-generation", "GPU generation và counters")],
    "p45-l05": [
      term("atom-candidate", "Candidate và last-good"),
      term("atom-gpu-generation", "GPU generation và counters"),
    ],
    "p45-l06": [term("atom-transfer-function", "Transfer function của cloud")],
    "p45-l07": [term("atom-clip-probability", "Clipping khác normalization")],
    "p45-l08": [
      term("atom-region-estimate", "Tỷ lệ và uncertainty"),
      term("atom-table-error", "Sampling error khác table error"),
    ],
    "p45-l09": [
      term("atom-common-scale", "Comparison cùng thang"),
      term("atom-candidate", "Budget của active/candidate"),
    ],
    "p45-l10": [
      term("atom-counter-rng", "Seed tái lập"),
      term("atom-candidate", "Kiểm candidate trước handoff"),
    ],
    "p45-l11": [
      barrier,
      term("atom-table-error", "Các nguồn sai số"),
      term("atom-gpu-generation", "Counters thực"),
    ],
  },
} satisfies ProjectLearningAssets;

export default learning;
