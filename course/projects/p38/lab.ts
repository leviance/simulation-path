import type { ProjectLabMeta } from "../../labs/types";

const lab = {
  base: {
    label: "TÀU RẼ MÀN BỤI",
    title: "Nhìn lại đường Kestrel vừa đi qua",
    description:
      "Ba ảnh chụp trong chương trình C++ cùng góc nhìn: trước chuyến bay, lúc tàu vừa dừng và sau khi để bụi trôi thêm. Chọn hai ảnh cuối rồi so mép dải bụi, không chỉ nhìn vị trí con tàu. Để tự lái và xoay cảnh, hãy chạy bản C++.",
  },
  modes: {
    scene: {
      title: "Trước khi tàu đi qua",
      description:
        "Nhìn vị trí và độ dày của màn bụi so với thân tàu. Đây là ảnh tham khảo của bản C++, không phải một cảnh mô phỏng trong trình duyệt.",
    },
    impulse: {
      title: "Tàu dừng, hạt còn đà",
      description:
        "Đối chiếu hai ảnh cuối chuyến bay. Một ảnh tĩnh không cho biết vận tốc của riêng từng hạt; phép thử một hạt trong bài sẽ trả lời câu đó.",
    },
    buffer: {
      title: "Điểm sáng nào đã dời chỗ?",
      description:
        "So hai trạng thái của cùng một màn bụi. Ảnh cho biết hình trông ra sao, còn shader cho biết vị trí vừa vẽ đến từ đâu.",
    },
    flight: {
      title: "Đường bay xuyên qua bụi",
      description:
        "Tìm nơi mật độ bụi thay đổi dọc đường tàu vừa đi. Chạy ứng dụng để tự lái một đường khác.",
    },
    replay: {
      title: "Cùng camera, hai thời điểm",
      description:
        "Giữ một mốc trên thân Kestrel rồi quan sát bụi gần đường bay. Tự lặp lại trong chương trình để phân biệt thời gian mô phỏng với thời gian ngắm cảnh.",
    },
    measure: {
      title: "Phân biệt hình ảnh và phép đo",
      description:
        "Ảnh cho thấy mục đích của lượt vẽ, không thay biểu đồ thời gian GPU. Hãy đo bản Release trên máy mình.",
    },
    final: {
      title: "Một chuyến bay từ đầu đến cuối",
      description:
        "So ba mốc rồi tự tái hiện đường rẽ bụi. Ảnh không thay việc buông phím, tiến từng bước hoặc đọc kết quả kiểm trong bản C++.",
    },
  },
  native: {
    directory: "/field-notes/kestrel-dust-wake",
    overview: ["before", "passage", "coast"],
    lessons: {
      scene: ["before"],
      impulse: ["passage", "coast"],
      buffer: ["before", "passage"],
      flight: ["before", "passage", "coast"],
      replay: ["passage", "coast"],
      measure: ["passage"],
      final: ["before", "passage", "coast"],
    },
    takes: {
      before: {
        title: "Trước khi bay",
        source: "Ảnh từ chương trình C++ / OpenGL · trước bước đầu",
        poster: "before.png",
        alt: "Kestrel ở bên trái, hướng mũi về một màn bụi xanh nhạt chưa có đường rẽ.",
        caption:
          "Nhìn từ mũi tàu sang cạnh phải: màn bụi xanh còn liền một dải. Lấy ảnh này làm mốc để không nhầm một khoảng thưa sẵn có với đường tàu sẽ rẽ.",
      },
      passage: {
        title: "Vừa đi qua",
        source: "Ảnh từ chương trình C++ / OpenGL · bước 212",
        poster: "passage.png",
        alt: "Kestrel đã tới bên phải. Phía sau đuôi có một dải tối giữa hai mép bụi ánh vàng.",
        caption:
          "Tàu vừa đi hết quãng bay. Phần bụi từng bị đẩy được tô ánh vàng; đó không phải lửa động cơ. Chọn một đoạn mép bụi ngay sau đuôi rồi chuyển sang ảnh kế.",
      },
      coast: {
        title: "Tàu dừng, bụi trôi thêm",
        source: "Ảnh từ chương trình C++ / OpenGL · bước 272",
        poster: "coast.png",
        alt: "Tàu vẫn đứng bên phải; hai mép bụi sau đuôi tản rộng hơn so với ảnh ở bước 212.",
        caption:
          "Đã trôi thêm nửa giây mô phỏng. Mũi tàu vẫn nằm ở đúng chỗ cũ trên lưới, nhưng mép bụi sát đuôi đã đổi hình. Nếu chỉ dời camera, cả thân tàu và lưới cũng phải đổi theo.",
      },
    },
  },
} satisfies ProjectLabMeta;

export default lab;
