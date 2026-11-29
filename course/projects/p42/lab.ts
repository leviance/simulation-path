import type { ProjectLabMeta } from "../../labs/types";

const lab = {
  base: {
    label: "XƯỞNG ĐIÊU KHẮC BẰNG HẠT",
    title: "Từ vỏ ốc đến tàu Kestrel",
    description:
      "Kéo chậm thanh thời gian. Bên trái, các hạt màu hổ phách rời vỏ ốc; bên phải, mũi tàu và đôi cánh dần hiện ra. Bạn có thể xoay và thử trực tiếp với tối đa 4.096 hạt trên Canvas. Đoạn phim phía trên ghi lại cùng thí nghiệm với 1.000.003 hạt trong chương trình C++.",
  },
  modes: {
    first: {
      title: "Kéo một hạt từ vỏ ốc tới cánh tàu",
      description:
        "Nhìn hai mốc đầu và cuối trước. Giữ nguyên góc nhìn rồi kéo t: cùng một hạt rời mặt này để nằm trên mặt kia, không xuất hiện một bộ hạt thứ hai.",
    },
    area: {
      title: "Hai miếng có diện tích khác nhau",
      description:
        "Một tam giác lớn gấp bốn tam giác bên cạnh. Rải thử rồi đếm: nếu hai miếng nhận số hạt ngang nhau thì bên nào sẽ đặc hơn?",
    },
    sampling: {
      title: "Vì sao trên cùng một vỏ ốc lại có chỗ đặc, chỗ thưa?",
      description:
        "Giữ hình và seed. Chỉ đổi cách chọn tam giác, áp dụng rồi nhìn lớp màu và cột số đếm. Mỗi tam giác một phiếu không có nghĩa mỗi mét vuông một số hạt như nhau.",
    },
    matching: {
      title: "Cùng hai mô hình, vì sao đường bay lại khác?",
      description:
        "Dừng ở giữa và so ngẫu nhiên với ghép theo vị trí. Cả hai dùng cùng các hạt ở hai đầu; đường đi khác nhau vì mỗi ID nhận một điểm đích khác.",
    },
    timeline: {
      title: "Cho từng hạt rời mặt vỏ, không nhấc cả mảng lên",
      description:
        "So đường thẳng và đường uốn ở cùng t. Kéo lùi một chút rồi trở lại mốc cũ: đường cong phải lặp lại, không có nhiễu ngẫu nhiên mới ở mỗi frame.",
    },
    buffers: {
      title: "Một triệu ID cần những vùng nhớ nào?",
      description:
        "Thay N trong phép tính để xem bộ nhớ cho nguồn, đích, vị trí đang vẽ và hai phép ghép. Số hạt Canvas thực sự vẽ được ghi riêng.",
    },
    compute: {
      title: "Hạt cuối cùng của lượt tính",
      description:
        "Thử N không chia hết cho 256. Tìm invocation nào còn ID hợp lệ, invocation nào phải dừng trước khi ghi. Canvas minh họa cách đánh số; ứng dụng C++ mới thực sự dispatch.",
    },
    generation: {
      title: "Đổi vật mẫu mà không đánh rơi bộ đang xem",
      description:
        "Chuẩn bị một seed mới rồi hủy giữa chừng. Hình đang vẽ và nhãn của nó phải giữ nguyên cho đến khi bộ mới sẵn sàng.",
    },
    inspector: {
      title: "Theo một ID, rồi nhìn lại cả đàn hạt",
      description:
        "Đường của một hạt cho biết nguồn và đích của riêng nó. Nhìn thêm một nhóm đường và histogram trước khi kết luận về cả bề mặt.",
    },
    showcase: {
      title: "Bàn điêu khắc: vỏ ốc → Kestrel",
      description:
        "Chọn một góc thấy rõ miệng vỏ và sải cánh. Tua đến giữa, giữ t rồi đổi cách ghép. Đối chiếu Canvas với bản ghi GPU; số hạt ở hai bản không giống nhau.",
    },
  },
  native: {
    directory: "/field-notes/particle-sculpture",
    withDemo: true,
    overview: ["flow", "shell", "kestrel", "random"],
    lessons: {
      first: ["shell", "kestrel"],
      matching: ["spatial", "random"],
      timeline: ["flow"],
      showcase: ["flow", "shell", "kestrel", "random"],
    },
    takes: {
      flow: {
        title: "Xem lượt biến hình",
        alt: "Các hạt rời cuộn vỏ ốc và tụ dần thành thân, mũi và hai cánh tàu.",
        caption:
          "Cùng 1.000.003 ID đi từ mặt vỏ ốc tới các tam giác của tàu. Camera đứng yên; bạn có thể dừng hoặc tua để soi đoạn giữa.",
        source: "C++20 / SDL3 / OpenGL compute · 1.000.003 hạt · ghép theo vị trí",
        poster: "chuyen-hinh.png",
        video: "vo-oc-den-kestrel.webm",
      },
      shell: {
        title: "Vỏ ốc · t = 0",
        alt: "Vỏ ốc dựng bằng hạt, có các vòng xoắn nổi và miệng vỏ ở đầu lớn.",
        caption:
          "Các hạt đang nằm đúng trên mặt vỏ ốc lấy từ Project 41. Đây là hình nguồn của chính lượt biến hình bên cạnh.",
        source: "C++20 / SDL3 / OpenGL compute · framebuffer · seed 42",
        poster: "vo-oc.png",
      },
      kestrel: {
        title: "Tàu Kestrel · t = 1",
        alt: "Cùng các hạt ở đầu kia của timeline tạo thành tàu với mũi nhọn và hai cánh xuôi.",
        caption:
          "Vẫn số hạt và góc nhìn ban đầu. Lúc này các hạt đã nằm trên mặt chiếc Kestrel của Project 34: nhìn từ mũi tàu ra hai bên, bạn có thể lần theo mép buồng lái và cánh.",
        source: "C++20 / SDL3 / OpenGL compute · framebuffer · seed 42",
        poster: "kestrel.png",
      },
      spatial: {
        title: "Nửa đường · ghép theo vị trí",
        alt: "Ở giữa đường, phần vỏ còn nguyên bên trái; một dải hạt dẫn sang mũi và cánh tàu đang hiện ra bên phải.",
        caption:
          "Dừng cả hai lượt ở t = 0,5. Trong lượt này các hạt gần nhau trên vỏ thường bay về những vùng gần nhau trên tàu. Chuyển sang ảnh ghép ngẫu nhiên để so ngay ở cùng thời điểm.",
        source: "C++20 / SDL3 / OpenGL compute · framebuffer · 1.000.003 hạt",
        poster: "chuyen-hinh.png",
      },
      random: {
        title: "Cùng điểm giữa, ghép ngẫu nhiên",
        alt: "Ảnh giữa lượt biến hình khi mỗi hạt được ghép ngẫu nhiên với một điểm trên tàu.",
        caption:
          "So với ảnh giữa lượt ghép theo vị trí: giữ hình, seed, N, t, đường cong và camera. Chỉ hoán đổi điểm đích mà từng ID nhận được.",
        source: "C++20 / SDL3 / OpenGL compute · framebuffer · 1.000.003 hạt",
        poster: "ngau-nhien.png",
      },
    },
  },
} satisfies ProjectLabMeta;

export default lab;
