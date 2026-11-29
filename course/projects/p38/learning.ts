import type { ProjectLearningAssets } from "../../learning/types";

const learning = {
  guides: {
    "p38-l01": {
      focus: "Nhìn được thân tàu và độ dày của màn bụi trước khi bàn tới chuyển động.",
      expected:
        "Cùng một seed cho cùng một cảnh. Đổi camera có thể làm hai hạt chồng lên nhau trong ảnh nhưng không đổi vị trí 3D.",
      files: ["include/wake_scene.hpp", "include/wake_ship.hpp"],
      steps: [
        {
          title: "Chạy starter",
          explanation:
            "Cấu hình COURSE_WORKBOOK để tạo work/ một lần. Chạy cửa sổ trống và đóng bằng nút cửa sổ trước khi thêm lệnh vẽ.",
        },
        {
          title: "Giữ mỗi hạt ở một chỗ",
          explanation:
            "Sinh vị trí khi khởi tạo; vận tốc ban đầu bằng không. Khi vẽ cảnh tiếp theo, đừng sinh lại các vị trí.",
        },
        {
          title: "Dùng lại Kestrel",
          explanation:
            "Đọc các mặt và màu của tàu từ asset trong ZIP. Dùng cùng góc nhìn với bụi để chúng cùng nằm trong một thế giới.",
        },
      ],
    },
    "p38-l02": {
      focus: "Một hạt có hai thứ cần nhớ: nó đang ở đâu và nó còn đà theo hướng nào.",
      expected:
        "Hạt đã nhận vận tốc tiếp tục đi khi không có cú hích mới, còn hạt có vận tốc bằng không vẫn đứng yên.",
      files: ["include/wake_model.hpp"],
      steps: [
        {
          title: "Chọn hai hạt",
          explanation:
            "Cho hai hạt ở cùng vị trí ban đầu nhưng chỉ truyền vận tốc cho một hạt. Vị trí ban đầu không quyết định được kết quả bước sau.",
        },
        {
          title: "Giữ vận tốc giữa hai bước",
          explanation:
            "Gọi cùng hàm cập nhật thêm một lần khi tàu không di chuyển. So cả vị trí lẫn vận tốc trước và sau.",
        },
        {
          title: "Phân biệt đơn vị",
          explanation:
            "Vận tốc có đơn vị quãng đường/giây. Độ dài một bước thời gian phải tham gia vào độ dời của hạt.",
        },
      ],
    },
    "p38-l03": {
      focus: "Giữ một bản dữ liệu trên GPU cho cả bước tính lẫn bước vẽ.",
      expected:
        "Hạt vừa được compute shader cập nhật nằm đúng vị trí đó khi vertex shader vẽ. Không cần đọc cả buffer ra CPU.",
      files: ["include/wake_gpu.hpp", "shaders/update.comp"],
      steps: [
        {
          title: "Nối ID với một bản ghi",
          explanation:
            "Lấy chỉ số toàn cục. So với số hạt trước lần đọc đầu tiên vì nhóm cuối có thể thừa luồng.",
        },
        {
          title: "Cho mỗi luồng sửa đúng một hạt",
          explanation:
            "Đọc vị trí và vận tốc, cập nhật chúng rồi ghi về cùng chỉ số. Không đọc phần tử do luồng khác đang ghi.",
        },
        {
          title: "Nối compute với graphics",
          explanation:
            "Ra lệnh đồng bộ phù hợp với lần đọc SSBO kế tiếp rồi vẽ đủ số hạt. Bộ nhớ đã cấp vẫn còn ở frame sau.",
        },
      ],
    },
    "p38-l04": {
      focus:
        "Khoảng cách cần tìm là tới đường tàu vừa đi, không phải chỉ tới mũi tàu ở khung hiện tại.",
      expected:
        "Hạt ở giữa hai đầu đường bay nhận cú hích. Sau khi thôi lái, tàu không bơm thêm vận tốc vào bụi quanh nó.",
      files: ["include/wake_model.hpp", "shaders/update.comp"],
      steps: [
        {
          title: "Nhớ hai đầu đoạn",
          explanation:
            "Chụp vị trí cũ trước khi áp dụng phím lái. Nếu ghi đè nó, mọi đoạn sẽ co lại còn một điểm.",
        },
        {
          title: "Chiếu lên đúng đoạn",
          explanation:
            "Đo theo hướng đơn vị của tàu, rồi kẹp từ 0 đến độ dài đoạn. Không lấy phần kéo dài trước mũi hoặc sau đuôi làm đường mà tàu vừa bay.",
        },
        {
          title: "Buông lái để kiểm",
          explanation:
            "Khi hai đầu trùng nhau, bỏ cú hích, không bỏ bước trôi. Camera và quỹ đạo ở hai hệ độc lập.",
        },
      ],
    },
    "p38-l05": {
      focus: "Tạo lại chuyến bay thay vì ước lượng bằng thời gian giữ phím ngoài đời.",
      expected:
        "Ở cùng tick, với cùng seed và cùng lệnh lái, vị trí hạt có thể đối chiếu được. Xoay camera lúc dừng không tăng tick.",
      files: ["include/wake_flight.hpp"],
      steps: [
        {
          title: "Đổi thời gian thành số tick",
          explanation:
            "Tích lũy thời gian, chỉ chạy khi đủ một bước 1/120 giây và giữ phần dư cho lần vẽ kế tiếp.",
        },
        {
          title: "Tách Pause và nhả phím",
          explanation:
            "Khi Pause, ngừng cả việc dời tàu lẫn hạt. Khi nhả phím ngoài Pause, thời gian vẫn trôi.",
        },
        {
          title: "So cùng thời điểm",
          explanation:
            "Đặt lại cùng seed, dùng cùng đường bay mẫu rồi so hai kết quả ở cùng số tick; đếm số ảnh vẽ không thay được tick.",
        },
      ],
    },
    "p38-l06": {
      focus: "Biết GPU mất thời gian vì cập nhật vị trí hay vì vẽ các hạt lên màn hình.",
      expected:
        "Đọc được thời gian cập nhật và thời gian vẽ riêng, có số hạt, cấu hình chạy và góc nhìn đi kèm.",
      files: ["include/wake_meter.hpp", "include/wake_gpu.hpp"],
      steps: [
        {
          title: "Chốt điều kiện",
          explanation:
            "Chạy Release; dùng cùng seed, đường bay, kích thước cửa sổ và camera khi so hai số lượng hạt.",
        },
        {
          title: "Đặt phép đo ở GPU",
          explanation:
            "Bọc phần cập nhật riêng với phần vẽ. Lúc CPU gửi xong lệnh không có nghĩa GPU đã làm xong.",
        },
        {
          title: "Thử mảng có đuôi",
          explanation:
            "1.000.003 không chia hết cho cỡ nhóm thường dùng. Kiểm số hạt vẽ là N, không phải số luồng đã làm tròn.",
        },
      ],
    },
    "p38-l07": {
      focus: "Kiểm lại bằng số trước khi chọn một góc chụp đẹp cho cảnh hoàn chỉnh.",
      expected:
        "Bản work độc lập tái hiện được bụi gần, bụi xa và đoạn trôi sau khi tàu dừng; có thể đối chiếu với final trong ZIP.",
      files: ["include/wake_verify.hpp", "tests/tests.cpp", "src/main.cpp"],
      steps: [
        {
          title: "Chuẩn bị đáp án khi ít hạt",
          explanation:
            "Hạt ở xa không bị tác động; hạt đã có vận tốc vẫn đi thêm. Đặt kết quả mong đợi trước khi xem ảnh.",
        },
        {
          title: "So dữ liệu với đúng nguồn",
          explanation:
            "Kiểm CPU trên work/include, so GPU ở cùng thời điểm. Ảnh hoặc thông báo build thành công không thay được hai phép thử đó.",
        },
        {
          title: "Chạy lại cả chuyến",
          explanation:
            "Đặt lại, cho tàu đi qua rồi đứng yên. Giữ nguyên camera để so khoảng trống gần đường bay; sau đó mới xoay nhìn từ phía khác.",
        },
      ],
    },
  },
  references: {
    "p38-l01": [
      {
        label: "Vertex shader và vị trí trong cảnh",
        href: "/glossary#vertex-shader",
        kind: "Thuật ngữ",
      },
    ],
    "p38-l02": [
      { label: "Bước thời gian cố định", href: "/glossary#fixed-timestep", kind: "Thuật ngữ" },
    ],
    "p38-l03": [
      {
        label: "Đồng bộ các lần truy cập bộ nhớ trong OpenGL",
        href: "https://github.com/KhronosGroup/OpenGL-Refpages/blob/main/gl4/glMemoryBarrier.xml",
        kind: "OpenGL API",
      },
    ],
    "p38-l04": [
      {
        label: "So khoảng cách bằng bình phương",
        href: "/glossary#squared-distance",
        kind: "Thuật ngữ",
      },
    ],
    "p38-l05": [{ label: "Fixed timestep", href: "/glossary#fixed-timestep", kind: "Thuật ngữ" }],
    "p38-l06": [
      { label: "Đo thời gian trên GPU", href: "/glossary#gpu-timer-query", kind: "Thuật ngữ" },
    ],
    "p38-l07": [
      {
        label: "Hướng dẫn CMake của SDL3",
        href: "https://wiki.libsdl.org/SDL3/README-cmake",
        kind: "CMake",
      },
    ],
  },
} satisfies ProjectLearningAssets;

export default learning;
