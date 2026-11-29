import type { ProjectLearningAssets } from "../../learning/types";

const learning = {
  guides: {
    "p46-l01": {
      focus: "Từ cửa sổ trống tới cát và bệ đá; bước này chưa cho hạt rơi.",
      expected: "Nhìn thấy một mảng 135 ô cát và một bệ 80 ô đá trên lưới 96×64.",
      files: [
        "src/main.cpp",
        "include/grid.hpp",
        "include/view.hpp",
        "include/presets.hpp",
        "include/workshop.hpp",
      ],
      steps: [
        {
          title: "Chạy cửa sổ trước khi đổi mã",
          explanation:
            "CMake tạo work/ khi cấu hình lần đầu. Chạy project_46_work, đọc chỗ tạo window/renderer rồi đóng cửa sổ trước khi build lại.",
        },
        {
          title: "Địa chỉ khác màu",
          explanation:
            "Vị trí (x,y) nằm ở phần tử y*width+x. Đặt Sand và Wall trong makeScene; đổi màu ở đường vẽ không được làm thay vật liệu.",
        },
        {
          title: "Đưa lưới vào vòng vẽ",
          explanation:
            "Gọi drawGrid sau khi xóa khung và trước khi present. Nếu bệ biến mất, hãy kiểm tra thứ tự ba thao tác trước khi sửa tọa độ.",
        },
      ],
    },
    "p46-l02": {
      focus: "Từ con trỏ tới một nét tường không đứt đoạn.",
      expected:
        "Tô, tẩy được ngay lúc mô hình dừng; kéo ra ngoài rồi vào lại không vẽ một vệt ngang lưới.",
      files: [
        "include/input.hpp",
        "include/layout.hpp",
        "include/grid.hpp",
        "include/workshop.hpp",
      ],
      steps: [
        {
          title: "Tìm ô dưới chuột",
          explanation:
            "Đổi tọa độ cửa sổ sang tọa độ vẽ rồi mới tìm ô. Điểm trên dải đen không bị ép vào hàng biên.",
        },
        {
          title: "Nối các tâm bút",
          explanation:
            "paintDisk chấm một đĩa; paintStroke đưa tâm qua các ô trung gian để chuột đi nhanh vẫn có một bờ kín.",
        },
        {
          title: "Bỏ điểm cũ đúng lúc",
          explanation:
            "Khi nhả chuột, rời lưới hoặc mất focus, ngắt nét. Phím Enter có thể dùng cùng thao tác chấm mà không cần giả sự kiện chuột.",
        },
      ],
    },
    "p46-l03": {
      focus: "Theo một hạt cát trong đúng một tick.",
      expected:
        "Nhấn N làm hai hạt cùng cột đi xuống từng hàng; ô dưới không bị đánh dấu giữ chỗ sau khi được nhường.",
      files: ["include/rules.hpp", "include/grid.hpp", "include/commands.hpp", "src/main.cpp"],
      steps: [
        {
          title: "Chọn đích trước khi ghi",
          explanation:
            "Biên ngoài bị chặn. Chỉ đổi ô nguồn và đích nếu nguồn là Sand, đích là Empty và vật liệu chưa đi trong bước này.",
        },
        {
          title: "Quét từ đáy lên",
          explanation:
            "Hạt dưới nhường ô trước. Hạt trên được đi vào chỗ trống ấy, mặc dù vừa có vật liệu rời khỏi vị trí đó.",
        },
        {
          title: "Chỉ một nơi chạy bước",
          explanation:
            "Phím N gọi Action::Step để dừng và đặt cờ singleStep. Vòng lặp chính tiêu thụ cờ, gọi stepGrid đúng một lần rồi mới vẽ.",
        },
      ],
    },
    "p46-l04": {
      focus: "Đặt một chướng ngại dưới hạt, lần theo hai đường chéo còn lại.",
      expected:
        "Cát trượt xuống cạnh gờ thay vì chồng thành cột; giải thích được vì sao hai đống không nhất thiết đối xứng.",
      files: ["include/rules.hpp"],
      steps: [
        {
          title: "Giữ đường rơi thẳng trước",
          explanation:
            "Chỉ khi ô dưới bị chặn mới thử hai ô chéo. Dừng tìm ngay ở đích đầu tiên nhận được hạt.",
        },
        {
          title: "Cho hai bên cơ hội",
          explanation:
            "Dùng x+y+tick để chọn phía thử trước. Khác với tung đồng xu, cùng một lưới và tick luôn có cùng hướng ưu tiên.",
        },
        {
          title: "Xem ai giành được ô trống",
          explanation:
            "Hai nguồn có thể tranh một đích; hạt được duyệt trước có lợi. Hướng thử đích và chiều quét nguồn là hai việc khác nhau.",
        },
      ],
    },
    "p46-l05": {
      focus: "Tạo một máng kín rồi so cách cát và nước lấp máng.",
      expected:
        "Nước lan ngang ở nơi cát sẽ đứng; cát chìm vào nước mà không làm biến mất ô nước bị đẩy.",
      files: ["include/rules.hpp", "include/commands.hpp", "src/main.cpp"],
      steps: [
        {
          title: "Thêm vật liệu vào bút",
          explanation:
            "Phím 3 chỉ chọn Cell::Water. Bút tròn và việc đổi tọa độ con trỏ không cần viết lại.",
        },
        {
          title: "Viết phép đổi có hướng",
          explanation:
            "Sand được đổi với Water chưa đi, không có chiều ngược lại. Hoán đổi hai ô để nước về đúng chỗ cát vừa nhường.",
        },
        {
          title: "Dò ngang sau cùng",
          explanation:
            "Nước chỉ dò ngang khi ba đường xuống không dùng được; mô hình không giải áp suất và có thể tiếp tục nhích ngang trên bờ phẳng.",
        },
      ],
    },
    "p46-l06": {
      focus: "Tách số khung trình bày khỏi số bước vật liệu.",
      expected:
        "Hai giây chia thành khung 15 hoặc 120 FPS vẫn cho 60 tick ở tốc độ 1; khung bị nghẽn không hút hết thời gian xử lý.",
      files: ["include/timing.hpp", "include/commands.hpp", "src/main.cpp"],
      steps: [
        {
          title: "Đọc đồng hồ",
          explanation:
            "Giữ khoảng cách giữa hai lần SDL_GetTicksNS bằng giây; khi vừa tiếp tục, bỏ qua đoạn thời gian đang dừng.",
        },
        {
          title: "Chỉ giữ phần chưa đủ tick",
          explanation:
            "Cộng số giây sau khi nhân speed. Cứ đủ 1/30 giây mô hình lại có một bước đến hạn.",
        },
        {
          title: "Thử khung 0,20 giây",
          explanation:
            "Ở tốc độ 1, sáu bước đến hạn nhưng chỉ chạy bốn. Báo hai bước bị bỏ; không để lại thành nợ phải trả mãi về sau.",
        },
      ],
    },
    "p46-l07": {
      focus: "Xếp khay bằng các ô tường rồi vẽ cả lưới lên một texture.",
      expected:
        "Nước đứng sau cửa. Khi tẩy một lỗ xuyên cửa và tiến từng nhịp, có thể theo dõi các ô nước đi qua chỗ vừa mở.",
      files: [
        "include/sluice.hpp",
        "include/presets.hpp",
        "include/view.hpp",
        "include/pixels.hpp",
        "src/main.cpp",
      ],
      steps: [
        {
          title: "Đặt tường, nước và cát",
          explanation:
            "Dựa vào cột x để chọn độ cao đáy của mỗi bậc. Đặt thành khay và cửa trước, rồi chỉ đổ nước hoặc cát vào những ô còn trống.",
        },
        {
          title: "Ghi trọn từng hàng texture",
          explanation:
            "Một pixel RGBA biểu diễn một ô. Dùng pitch từ SDL_LockTexture để tìm đầu hàng; không suy ra pitch từ chiều rộng.",
        },
        {
          title: "Nhìn một nhịp đổi chỗ",
          explanation:
            "Mỗi vật liệu có một màu. Sau một lần nhấn N, bật F2 để tìm những ô vừa đổi chỗ. Dấu này chỉ giúp đọc kết quả, không khiến hạt đi thêm.",
        },
      ],
    },
    "p46-l08": {
      focus: "Tách lệnh mở cửa khỏi lệnh cho chạy.",
      expected:
        "Nhấn G khi đang dừng: cửa mở nhưng nước chưa di chuyển. R đặt lại đúng cảnh để lặp thử.",
      files: [
        "include/sluice.hpp",
        "include/commands.hpp",
        "include/input.hpp",
        "include/workshop.hpp",
        "src/main.cpp",
      ],
      steps: [
        {
          title: "Mở cửa, chưa cho nước chảy",
          explanation:
            "Đổi các ô Wall của cửa thành Empty. Giữ nguyên đáy khay và không xóa tường người học dựng sau khi cửa đã mở.",
        },
        {
          title: "Chung lệnh cho nút và phím",
          explanation:
            "Nhấp thẳng vào cửa và nhấn G cùng gọi Action::OpenGate. N chỉ cho tiến một tick; giữ bút khi chạy mới rót thêm vật liệu từng tick.",
        },
        {
          title: "Muốn so hai lượt, đặt lại",
          explanation:
            "P chọn cảnh, B đổi seed, O đổi thứ tự. Chỉ Mixture dùng seed để xếp ban đầu; dùng R để hai lượt bắt đầu từ cùng lưới.",
        },
      ],
    },
    "p46-l09": {
      focus: "Từ nhìn dòng chảy tới chứng minh và đo nó.",
      expected:
        "CTest kiểm chính work/include. Có thể tự gây lỗi để thấy test đỏ, sửa lại rồi nhận đúng kết quả.",
      files: [
        "include/validation.hpp",
        "include/benchmark.hpp",
        "tests/tests.cpp",
        "tests/sluice_checks.hpp",
      ],
      steps: [
        {
          title: "Chỉ thay đổi vị trí cửa",
          explanation:
            "Tách hai bản sao cùng cảnh 128×80, chạy 160 tick, độc lập đếm nước trong bể. Cửa đóng phải giữ bể khô.",
        },
        {
          title: "Đừng dùng cùng một lỗi làm đáp án",
          explanation:
            "Oracle đánh dấu ID theo hạt, không gọi tryMove; ca biết trước kiểm cả nguồn và đích. Target project_46_check_work biên dịch lại chính mã người học đang sửa.",
        },
        {
          title: "Đo riêng một bước CPU",
          explanation:
            "Sau warm-up, lặp cùng cảnh và số tick; ghi seed/order/cấu hình cùng các mẫu. Không gộp ảnh chụp, upload, kiểm đếm hay thời gian present.",
        },
      ],
    },
  },
  references: {
    "p46-l01": [
      {
        label: "SDL_RenderFillRect",
        href: "https://wiki.libsdl.org/SDL3/SDL_RenderFillRect",
        kind: "SDL API",
      },
      {
        label: "SDL_SetRenderLogicalPresentation",
        href: "https://wiki.libsdl.org/SDL3/SDL_SetRenderLogicalPresentation",
        kind: "SDL API",
      },
    ],
    "p46-l02": [
      {
        label: "SDL_RenderCoordinatesFromWindow",
        href: "https://wiki.libsdl.org/SDL3/SDL_RenderCoordinatesFromWindow",
        kind: "SDL API",
      },
    ],
    "p46-l03": [
      { label: "Cellular automaton", href: "/glossary#cellular-automaton", kind: "Thuật ngữ" },
    ],
    "p46-l04": [
      { label: "Cập nhật tại chỗ", href: "/glossary#in-place-cell-update", kind: "Thuật ngữ" },
    ],
    "p46-l05": [{ label: "Moved mask", href: "/glossary#moved-mask", kind: "Thuật ngữ" }],
    "p46-l06": [
      {
        label: "SDL_GetTicksNS",
        href: "https://wiki.libsdl.org/SDL3/SDL_GetTicksNS",
        kind: "SDL API",
      },
    ],
    "p46-l07": [
      {
        label: "SDL_LockTexture",
        href: "https://wiki.libsdl.org/SDL3/SDL_LockTexture",
        kind: "SDL API",
      },
    ],
    "p46-l08": [
      { label: "Cập nhật tại chỗ", href: "/glossary#in-place-cell-update", kind: "Thuật ngữ" },
    ],
    "p46-l09": [
      {
        label: "Bảo toàn vật liệu",
        href: "/glossary#cell-material-conservation",
        kind: "Thuật ngữ",
      },
      { label: "SDL3 với CMake", href: "https://wiki.libsdl.org/SDL3/README-cmake", kind: "CMake" },
    ],
  },
} satisfies ProjectLearningAssets;

export default learning;
