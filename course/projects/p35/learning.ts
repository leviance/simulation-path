import type { ProjectLearningAssets } from "../../learning/types";

const learning = {
  guides: {
    "p35-l01": {
      focus:
        "Đem đúng mẫu tàu từ Project 34 sang. Ta sẽ kê tàu lên một bệ thấp, đủ để nhìn ra mũi nhọn, hai cánh và cặp động cơ trước khi bật bóng.",
      expected:
        "Từ góc chéo thấy mũi nhọn, hai cánh xuôi về sau và buồng lái nhô lên. Tàu đặt trên bệ, không chôn trong sàn. Đổi góc nhìn vẫn thấy cùng một thân tàu; không có bóng ở mốc này là đúng.",
      files: ["include/shadow_stage.hpp", "include/stage_drawing.hpp", "include/stage_mesh.hpp"],
      steps: [
        {
          title: "Đọc hình và giữ màu các mặt",
          explanation:
            "Mở ZIP, tìm `assets/low-poly-rocket.obj`. Dòng `v` là một đỉnh; dòng `f` ghép các đỉnh thành mặt. Loader đã có từ bài trước. Phần bạn thêm là chuyển kết quả của loader sang đỉnh vẽ sân khấu. Đừng bỏ chỉ số mặt nguồn: nhờ nó mà kính buồng lái không bị tô giống vỏ tàu.",
        },
        {
          title: "Kê đúng đáy tàu",
          explanation:
            "Tại chỗ dựng `model`, cộng chiều cao mặt bệ với độ nâng. Ban đầu độ nâng bằng 0. Hãy để tỉ lệ ở ba trục bằng nhau: hạ riêng trục Y có thể làm tàu trông như đã đứng đúng chỗ nhưng buồng lái bị bẹp.",
        },
        {
          title: "Đưa các bộ phận vào lượt vẽ",
          explanation:
            "Gửi ma trận model của từng vật rồi vẽ đúng dải đỉnh. Sàn, bệ và tàu có tọa độ riêng nhưng cùng dùng một camera. Bóng chưa xuất hiện ở checkpoint này; đừng vẽ một vệt đen để bù vào.",
        },
      ],
    },
    "p35-l02": {
      focus:
        "Cho đèn đi một vòng quanh bệ. Sau đó giữ đèn tại chỗ và nâng tàu thẳng đứng. Hai thao tác trông khác nhau vì chúng sửa hai phần khác nhau của cảnh.",
      expected:
        "Kéo đèn một vòng thì nó về chỗ cũ; nâng rồi hạ tàu không đổi góc đèn. Tàu dừng tại bệ khi hạ hết cỡ. Sàn chưa có bóng ở checkpoint 2.",
      files: [
        "include/shader_application.hpp",
        "include/shader_input.hpp",
        "include/shader_renderer.hpp",
        "include/shadow_stage.hpp",
        "include/stage_drawing.hpp",
        "shaders/stage.frag",
      ],
      steps: [
        {
          title: "Đưa đèn đi quanh bệ",
          explanation:
            "Viết vị trí đèn từ một góc duy nhất. Ở góc 0 đèn nằm về phía +Z; ở 90° nó nằm về +X. Hàm lượng giác nhận radian, còn người dùng đọc độ, vì thế cần đổi đơn vị trước khi gọi.",
        },
        {
          title: "Nâng tàu mà không đẩy nó sang bên",
          explanation:
            "Giới hạn lift để đáy tàu không xuyên bệ, trong khi góc đèn có thể quay hết vòng. Không đưa tọa độ camera vào hai thao tác này.",
        },
        {
          title: "Gắn phím vào đúng trạng thái",
          explanation:
            "Để điều khiển đèn và độ nâng sửa trạng thái sân khấu, không sửa ma trận camera. Trong bản C++, thử lần lượt ←/→ rồi ↑/↓. Trên Canvas dùng thanh có nhãn hoặc chọn thao tác kéo tương ứng.",
        },
      ],
    },
    "p35-l03": {
      focus:
        "Nếu nhìn từ đèn xuống sàn, ta gặp nóc buồng lái trước hay gặp sàn trước? Ghi câu trả lời vào một texture độ sâu trên GPU.",
      expected:
        "Xem được vùng trống lẫn hình tàu trong chế độ depth. Kéo đèn hoặc nâng tàu làm ảnh đổi. Giữ đèn và tàu, chỉ xoay camera: ảnh độ sâu không đổi.",
      files: [
        "include/shader_application.hpp",
        "include/shader_input.hpp",
        "include/shadow_stage.hpp",
        "include/shadow_target.hpp",
        "include/stage_drawing.hpp",
        "shaders/depth.frag",
        "shaders/depth.vert",
      ],
      steps: [
        {
          title: "Đặt góc nhìn tại nguồn sáng",
          explanation:
            "Tạo `view` từ vị trí đèn hướng vào giữa sân khấu. Ghép với phép chiếu vuông ứng với texture vuông. Hàm này không nhận yaw, pitch hay zoom của người xem làm đầu vào cho phép tính.",
        },
        {
          title: "Gắn texture độ sâu vào framebuffer",
          explanation:
            "Cần dữ liệu đọc lại được trong shader, nên dùng depth texture thay vì chỉ lấy depth buffer của cửa sổ. Kiểm framebuffer đã đầy đủ trước khi thử tìm lỗi ở model hoặc camera.",
        },
        {
          title: "Vẽ lại đúng các mặt từ phía đèn",
          explanation:
            "Chuyển sang framebuffer và viewport của shadow map; xóa độ sâu cũ trước khi vẽ. Dùng lại model của tàu ở bài trước. Nếu chỉ vẽ sàn hoặc quên độ nâng, bản đồ vẫn có dữ liệu nhưng không thể cho bóng đúng.",
        },
      ],
    },
    "p35-l04": {
      focus:
        "Lấy một điểm trên sàn, tìm nó trong ảnh độ sâu của đèn rồi so hai giá trị. Từ đó hiện ra bóng có mũi và hai cánh, không cần vẽ đường viền bóng.",
      expected:
        "Có bóng mang hình dáng của tàu, đổi phía khi đèn đổi phía. Chọn hai điểm cùng nằm trên mặt sàn: một điểm có đường nhìn thẳng tới đèn, điểm kia bị cánh tàu che. Tắt H phải làm mất khác biệt do che khuất.",
      files: [
        "include/shader_application.hpp",
        "include/shader_input.hpp",
        "include/shader_renderer.hpp",
        "include/stage_drawing.hpp",
        "shaders/stage.frag",
        "shaders/stage.vert",
      ],
      steps: [
        {
          title: "Đặt điểm sàn vào đúng texel",
          explanation:
            "Biến tọa độ clip nhìn từ đèn thành tọa độ texture: chia cho w trước, rồi mới đổi miền từ −1…1 sang 0…1. Điểm ngoài vùng phủ không được lấy mẫu ở mép rồi kết luận có bóng.",
        },
        {
          title: "Quyết định tia có bị chặn không",
          explanation:
            "Đọc độ sâu gần nhất. Kết quả so sánh điều khiển phần ánh sáng trực tiếp, chứ không xóa màu vật liệu. Vì vậy trong bóng tối ta vẫn phân biệt được gờ bệ và các đường kẻ trên sàn.",
        },
        {
          title: "Đưa kết quả lượt đèn sang lượt mắt",
          explanation:
            "Ngay trước khi vẽ cảnh từ camera, gắn texture vừa ghi và gửi đúng ma trận của đèn. Điểm đưa lên màn hình dùng ma trận camera; địa chỉ dùng để hỏi xem có bóng phải dùng ma trận đèn.",
        },
      ],
    },
    "p35-l05": {
      focus:
        "Giữ tàu trên bệ để chỉnh bias, rồi mới nhấc tàu lên. Hai cách đều có thể làm hở chân bóng, nhưng chỉ một cách là chuyển động thật.",
      expected:
        "Bạn chỉ ra được một thay đổi làm tàu thực sự cao hơn, một thay đổi chỉ làm phép so dễ vượt qua hơn và một thay đổi chỉ làm mềm đường biên. Cả ba đều có thể hoàn tác để so ở cùng góc.",
      files: [
        "include/shader_input.hpp",
        "include/shader_renderer.hpp",
        "include/stage_drawing.hpp",
        "shaders/stage.frag",
      ],
      steps: [
        {
          title: "Tìm chỗ bias tham gia phép so",
          explanation:
            "Theo dấu giá trị độ sâu của điểm nhận bóng. Bias chỉ nới điều kiện so, không đổi vị trí đèn, không nhấc tàu và cũng không đẩy các đỉnh của mesh ra xa.",
        },
        {
          title: "So từng mẫu rồi lấy trung bình",
          explanation:
            "Lấy chín quyết định sáng/tối ở lân cận 3×3. Nếu chỉ ba mẫu nhìn thấy đèn, phần ánh sáng trực tiếp lấy hệ số 3/9. Trung bình chín độ sâu trước khi so là một thuật toán khác.",
        },
        {
          title: "Chỉnh bias mà không sửa chiều cao",
          explanation:
            "Tách phím chỉnh bias ra khỏi phím nâng tàu. Sau mỗi thay đổi hãy nhìn sát chỗ đáy tàu kê lên bệ, rồi mới nhìn đường viền xa bệ.",
        },
      ],
    },
    "p35-l06": {
      focus:
        "Giữ tàu đang lơ lửng, sửa shader ngay trong lúc chạy. Thử cố ý viết sai GLSL: ảnh cũ phải còn đó để bạn còn biết mình đang sửa điều gì.",
      expected:
        "Sửa GLSL hợp lệ làm ảnh đổi, sửa sai báo log mà ảnh cũ vẫn vẽ được; khi sửa đúng lại, ảnh cập nhật. Tàu, góc đèn và camera không bị đưa về trạng thái mặc định.",
      files: [
        "include/shader_application.hpp",
        "include/shader_files.hpp",
        "include/shader_input.hpp",
        "include/shader_overlay.hpp",
      ],
      steps: [
        {
          title: "Đợi file được ghi xong",
          explanation:
            "Một lần nhấn Save có thể cập nhật file qua nhiều bước. Gom chúng lại trước khi đọc; nếu không, thỉnh thoảng trình biên dịch gặp một shader mới ghi được một nửa.",
        },
        {
          title: "Thử program mới mà vẫn giữ bản cũ",
          explanation:
            "Theo dõi thời điểm handle đang dùng được thay. Nếu ứng viên không link được hoặc có uniform sai kiểu, quay về vòng lặp vẽ bằng program cũ; không xóa program cũ ngay khi phát hiện file thay đổi.",
        },
        {
          title: "Nối thao tác nạp vào vòng chạy",
          explanation:
            "Nạp lại từ thư mục shader mà target đang dùng. Người sửa `work/` phải sửa `work/shaders/stage.frag`, không sửa shader của `final/`. Phần giao diện cần báo lỗi đủ để lần về đúng file.",
        },
      ],
    },
    "p35-l07": {
      focus:
        "Dùng chính mũi tàu làm mốc: đánh dấu chỗ tia từ đèn qua mũi chạm sàn, rồi đi vòng sang bên kia. So tọa độ trên sàn thay vì so hai pixel trên màn hình.",
      expected:
        "Giữ đèn và tàu: mốc trên sàn và depth map không đổi, ảnh từ mắt thay đổi. Giữ camera mà kéo đèn: mốc bóng dịch sang chỗ khác. Có thể chạy bản cuối từ ZIP độc lập và lặp lại cả hai phép thử.",
      files: [
        "include/shader_application.hpp",
        "include/shader_input.hpp",
        "include/shader_overlay.hpp",
        "include/shader_renderer.hpp",
        "include/shader_validation.hpp",
        "include/shadow_stage.hpp",
        "include/stage_drawing.hpp",
        "shaders/stage.frag",
      ],
      steps: [
        {
          title: "Tính mốc ngay trên sàn",
          explanation:
            "Dùng vị trí thế giới của mũi sau khi đã đặt tàu, không dùng số đo trong OBJ thô. Công thức áp dụng khi điểm nằm thấp hơn đèn; giới hạn độ nâng trong sân khấu giữ điều kiện ấy.",
        },
        {
          title: "Đọc lại dữ liệu của đèn",
          explanation:
            "Vẽ cùng trạng thái đèn và tàu ở hai góc camera. Đọc lại depth framebuffer, không phải chỉ đọc ảnh màu của cửa sổ: dữ liệu của lượt đèn phải không đổi.",
        },
        {
          title: "Kiểm riêng chuyển động thật và đổi chỗ đứng",
          explanation:
            "Lấy cảnh tàu đã nâng làm mốc. Đầu tiên chỉ đổi camera; sau đó giữ camera và đổi đèn. Phép kiểm tốt phải phân biệt được trường hợp nào cần giữ nguyên kết quả và trường hợp nào phải làm bóng đổi. Bản kiểm GPU chọn thêm một mốc bên trong bóng thân tàu: ngay trên viền mũi, chỉ nửa pixel cũng có thể làm kết quả đổi.",
        },
      ],
    },
  },
  references: {
    "p35-l01": [
      {
        label: "Vertex shader",
        href: "/glossary#vertex-shader",
        kind: "Thuật ngữ",
      },
    ],
    "p35-l02": [
      {
        label: "Tích vô hướng",
        href: "/glossary#dot-product",
        kind: "Thuật ngữ",
      },
    ],
    "p35-l03": [
      {
        label: "Depth buffer",
        href: "/glossary#depth-buffer",
        kind: "Thuật ngữ",
      },
    ],
    "p35-l04": [
      {
        label: "Fragment shader",
        href: "/glossary#fragment-shader",
        kind: "Thuật ngữ",
      },
    ],
    "p35-l05": [
      {
        label: "Depth buffer",
        href: "/glossary#depth-buffer",
        kind: "Thuật ngữ",
      },
    ],
    "p35-l06": [
      {
        label: "Nạp lại shader",
        href: "/glossary#shader-hot-reload",
        kind: "Thuật ngữ",
      },
    ],
    "p35-l07": [
      {
        label: "Shader program",
        href: "/glossary#shader-program",
        kind: "Thuật ngữ",
      },
    ],
  },
} satisfies ProjectLearningAssets;

export default learning;
