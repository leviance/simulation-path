import type { ProjectLabMeta } from "../../labs/types";

const lab = {
  base: {
    label: "ĐÀI QUAN SÁT MANDELBULB",
    title: "Từ toàn khối đến một nếp gấp",
    description:
      "Theo vòng tròn trên ảnh toàn cảnh đến hai ảnh cận, rồi so hình màu với hai bản đồ chi phí. Tất cả đều do ứng dụng C++ dựng trên GPU. Muốn tự chọn một gờ khác, hãy tải và chạy chương trình.",
  },
  modes: {
    power: {
      title: "Lát cắt đầu tiên trông như thế nào?",
      description:
        "So đường viền bạn vẽ được với cửa sổ của mốc 01. Phần chưa thoát sau số lượt lặp cho phép không nhất thiết nằm trong fractal vô hạn.",
    },
    rays: {
      title: "Từ một lát cắt đến đường bao nhìn qua camera",
      description:
        "Đối chiếu lát cắt ở mốc 01 với vùng tia chạm mặt ở mốc 02. Ở bước này mặt chưa có ánh sáng.",
    },
    distance: {
      title: "Lấy bước vừa đủ, nhưng đủ là bao nhiêu?",
      description:
        "Giữ nguyên góc toàn cảnh và so đường bao. Khi tự thay hệ số an toàn trong chương trình, hãy đọc lý do tia dừng thay vì chỉ nhìn màu cuối cùng.",
    },
    normals: {
      title: "Vệt sáng này nằm trên gờ hay trong hõm?",
      description:
        "So hướng mặt ở ảnh pháp tuyến với vùng sáng và tối ở cùng nếp gấp. Để xoay camera quanh gờ, hãy chạy bản C++.",
    },
    camera: {
      title: "Đánh dấu một gờ và tiến sát",
      description:
        "Đốm nhỏ trong vòng tròn của ảnh toàn cảnh là điểm tựa cho hai ảnh cận. Chạy ứng dụng để tự chọn một điểm khác.",
    },
    work: {
      title: "Giữa gờ sáng và khe tối, vùng nào tốn công hơn?",
      description:
        "Giữ nguyên camera. So số bước tiến của tia với tổng số vòng lặp Mandelbulb: hai bản đồ có thể khác màu tại cùng một pixel, vì mỗi lần hỏi trường không nhất thiết tốn cùng số vòng.",
    },
    refine: {
      title: "Vì sao ảnh nét dần sau khi bạn buông chuột?",
      description:
        "Đọc kích thước bản xem nhanh trên bảng thông số rồi so mép gờ với ảnh đã dựng đủ. Phải chạy chương trình mới thử được tạm dừng và hủy khi đổi góc.",
    },
    quality: {
      title: "Tính bốn tia qua một pixel thay vì một",
      description:
        "Giữ nguyên camera và nhìn dọc theo một đường viền xiên. Lấy thêm mẫu có thể làm rìa bớt răng cưa; nó không tự sửa bước ray hoặc phép ước lượng khoảng cách bị sai.",
    },
    explorer: {
      title: "Tự khảo sát một nếp trên Mandelbulb",
      description:
        "Chọn một gờ bạn nhận ra từ xa, ghi lại điểm chạm rồi tiến vào. Trước khi mở bản đồ chi phí, thử đoán pixel nào khó dựng nhất và tìm một con số để kiểm tra.",
    },
  },
  native: {
    directory: "/field-notes/mandelbulb-expedition",
    overview: ["overview", "ridge", "fold", "steps", "orbits", "power6"],
    lessons: {
      power: ["slice"],
      rays: ["fixedRay", "slice"],
      distance: ["distanceRay", "fixedRay"],
      normals: ["normalMap", "fold"],
      camera: ["overview", "ridge", "fold"],
      work: ["fold", "steps", "orbits"],
      refine: ["preview", "overview"],
      quality: ["single", "ridge"],
      explorer: ["overview", "ridge", "fold", "steps", "orbits", "power6"],
    },
    takes: {
      slice: {
        title: "Mốc 01 · lát cắt XZ",
        alt: "Đường viền màu đồng uốn thành nhiều thùy giữa các dải xanh trên lát cắt qua tâm.",
        caption:
          "Chưa có camera hay tia nhìn. Mỗi pixel ứng với một điểm trên mặt phẳng y = 0; phần màu đồng chưa thoát sau số lượt lặp cho phép. Thử chạy mốc 01 với power 6 để xem đường viền đổi ra sao.",
        source: "Cửa sổ C++ · checkpoint 01 · power 8 · vùng tính 120 × 68",
        poster: "lat-cat-xz.png",
      },
      fixedRay: {
        title: "Mốc 02 · tia đi từng bước đều",
        alt: "Bóng khối màu xanh nhạt trên nền tối. Các chỗ tia gặp mặt có cùng một màu.",
        caption:
          "Khác lát cắt ở mốc 01, mỗi pixel bây giờ nhìn dọc theo một tia. Ta chỉ tô nơi tia tìm được mặt đầu tiên; nhìn đường bao, đừng tìm bóng đổ ở bước này.",
        source: "Cửa sổ C++ · checkpoint 02 · power 8 · vùng tính 120 × 68",
        poster: "tia-buoc-deu.png",
      },
      distanceRay: {
        title: "Mốc 03 · bước theo khoảng cách ước lượng",
        alt: "Đường bao của khối nhìn từ cùng camera khi tia bắt đầu thay đổi độ dài mỗi bước.",
        caption:
          "So với mốc 02 ở cùng góc và độ phân giải. Khi so đường bao, hãy đọc cả số tia gặp mặt và số tia hết lượt trong bảng bên cạnh; một vệt trống không đủ để kết luận tia nào đã trượt.",
        source: "Cửa sổ C++ · checkpoint 03 · power 8 · vùng tính 120 × 68",
        poster: "tia-uoc-luong.png",
      },
      normalMap: {
        title: "Sát nếp gấp · hướng pháp tuyến",
        alt: "Ở góc cận, một mặt gờ hiện màu hồng cam; qua bên kia nếp, màu chuyển sang lam tím.",
        caption:
          "Ba kênh đỏ, lục và lam biểu diễn ba thành phần của vector pháp tuyến. Chọn ảnh màu ở cùng góc máy để tìm lại hai sườn đó. Ảnh này từ bản hoàn chỉnh, minh họa đại lượng bạn đang viết ở bài 04.",
        source: "C++ / OpenGL · góc sát nếp gấp · 960 × 540 · 1 mẫu/pixel",
        poster: "phap-tuyen-nep-gap.png",
      },
      preview: {
        title: "Bản xem nhanh · 120 × 68",
        alt: "Các gờ nâu và rãnh xanh còn nổi ô vuông lớn, bên cạnh là bảng trạng thái trong cửa sổ C++.",
        caption:
          "Cửa sổ lớn nhưng chỉ có 8.160 pixel được tính. Đây là ảnh ở cuối mốc 06, trước khi thêm bước dựng dần ở bài 07. Ở ảnh toàn cảnh hoàn chỉnh, hãy nhìn đường viền thay vì so màu: bản cuối còn có thêm bóng và khử răng cưa.",
        source: "Cửa sổ C++ · checkpoint 06 · toàn cảnh · preview 120 × 68",
        poster: "anh-xem-nhanh.png",
      },
      single: {
        title: "Cùng gờ · 1 mẫu/pixel",
        alt: "Cận cảnh gờ màu đất và khe xanh với mép xiên sát phần nền ở góc trên bên phải.",
        caption:
          "Nhìn đường biên nghiêng ở góc trên bên phải, rồi chuyển sang bản bốn mẫu của cùng gờ. Hai ảnh có cùng góc nhìn, lũy thừa và kích thước; chỉ các vị trí lấy mẫu trong pixel là khác nhau.",
        source: "C++ / OpenGL · gờ đã chọn · 960 × 540 · 1 mẫu/pixel",
        poster: "go-mot-mau.png",
      },
      overview: {
        title: "Toàn khối · lũy thừa 8",
        alt: "Toàn cảnh Mandelbulb: ánh sáng xiên làm nổi những sống gờ, những khe ở giữa chìm vào bóng.",
        caption:
          "Vòng tròn nhỏ đánh dấu một gờ ngay bên phải và phía trên tâm ảnh (56% chiều ngang, 41% chiều cao, tính từ góc trên trái). Hai góc cận trong chuyến khảo sát đều lấy đúng gờ ấy làm tâm. Mở ảnh gốc để xem toàn khối không có dấu tròn.",
        landmark: { u: 0.56, v: 0.41 },
        source: "C++ / SDL3 / OpenGL · 960 × 540 · 4 mẫu/pixel",
        poster: "toan-canh.png",
      },
      ridge: {
        title: "Tiến đến gờ đã chọn",
        alt: "Camera tiến gần bề mặt Mandelbulb, làm rõ các nếp nhỏ trên gờ lớn.",
        caption:
          "Camera lấy điểm mà một tia từ góc toàn cảnh thật sự chạm làm mốc. Bạn có thể thực hiện lại thao tác này trên một gờ khác trong ứng dụng.",
        source: "C++ / SDL3 / OpenGL · gờ đã chọn · 960 × 540 · 4 mẫu/pixel",
        poster: "go-da-chon.png",
      },
      fold: {
        title: "Sát nếp gấp",
        alt: "Ảnh cận cảnh cho thấy nhiều rãnh và gờ nhỏ trong cùng vùng bề mặt.",
        caption:
          "Vẫn mốc vừa chọn, nhưng đây là một lần dựng mới ở cự ly gần. Hãy nhớ một rãnh cụ thể rồi chọn hai bản đồ kế bên để xem vùng ấy cần bao nhiêu phép tính.",
        source: "C++ / SDL3 / OpenGL · 960 × 540 · 4 mẫu/pixel",
        poster: "nep-gap.png",
      },
      steps: {
        title: "Cùng góc nhìn · bước tia",
        alt: "Bản đồ biểu diễn số bước của vòng ray marching tại từng pixel của ảnh cận.",
        caption:
          "Xanh sẫm là ít bước; từ xanh ngọc sang cam, vàng nhạt là nhiều bước hơn. Nhìn khe cong ở nửa dưới bức ảnh rồi so với ảnh màu: không phải chỗ sáng nhất cũng cần nhiều bước nhất.",
        source: "C++ / SDL3 / OpenGL · dữ liệu đếm từ shader · cùng ảnh cận",
        poster: "buoc-tia.png",
      },
      orbits: {
        title: "Cùng góc nhìn · vòng lặp",
        alt: "Bản đồ đếm tổng số vòng lặp fractal tại từng pixel, vẫn ở đúng góc nhìn ảnh cận.",
        caption:
          "Từ xanh đến vàng nhạt là ít đến nhiều vòng lặp, kể cả các lần hỏi trường để tìm pháp tuyến và tạo bóng. Thang này dùng log để hiện được cả vùng rất tốn công. Cùng một màu ở hai bản đồ không có nghĩa là bằng nhau về số phép tính.",
        source: "C++ / SDL3 / OpenGL · dữ liệu đếm từ shader · cùng ảnh cận",
        poster: "vong-lap.png",
      },
      power6: {
        title: "Toàn khối · lũy thừa 6",
        alt: "Đường bao và cách các nhánh xếp quanh khối Mandelbulb thay đổi khi hạ lũy thừa từ 8 xuống 6.",
        caption:
          "Trở về camera toàn cảnh. Chỉ thay lũy thừa 8 bằng 6, rồi đối chiếu đường bao với ảnh đầu tiên. Thay đổi nằm ở hình học, không phải ở bảng màu.",
        source: "C++ / SDL3 / OpenGL · camera toàn cảnh · 4 mẫu/pixel",
        poster: "power-6.png",
      },
    },
  },
} satisfies ProjectLabMeta;

export default lab;
