import type { ProjectLabMeta } from "../../labs/types";

const lab = {
  native: {
    directory: "/field-notes/shadow-stage",
    withDemo: true,
    overview: ["grounded", "raised", "relit", "orbit"],
    lessons: {
      "stage-depth": ["depth"],
      "stage-shadow": ["grounded", "raised", "relit"],
      "stage-bias": ["grounded", "raised"],
      "stage-camera": ["raised", "orbit", "depth"],
    },
    takes: {
      grounded: {
        title: "Tàu chạm bệ",
        alt: "Tàu vũ trụ có hai cánh quét về sau, đặt trên bệ giữa sàn kẻ ô.",
        caption: "Nhìn phần tiếp giáp với bệ. Đây là mốc để so với lúc nâng tàu.",
        poster: "grounded.png",
        source: "Project 35 · C++/SDL3/OpenGL · framebuffer Release",
      },
      raised: {
        title: "Nhấc tàu, giữ nguyên đèn",
        alt: "Tàu lơ lửng; bên dưới là khoảng hở và hình bóng lệch trên lưới.",
        caption: "Chỉ thay đổi độ cao. Hãy lần từ mũi tàu tới phần bóng nhô ra trên sàn.",
        poster: "raised.png",
        source: "Project 35 · C++/SDL3/OpenGL · framebuffer Release",
      },
      relit: {
        title: "Kéo đèn sang phía khác",
        alt: "Cùng tàu đang lơ lửng, bóng trải sang phía khác của bệ.",
        caption: "So với ảnh Nhấc tàu: độ cao và góc nhìn giữ nguyên. Chính đèn đã đổi chỗ.",
        poster: "relit.png",
        source: "Project 35 · C++/SDL3/OpenGL · framebuffer Release",
      },
      orbit: {
        title: "Đi vòng quanh tàu",
        alt: "Cùng sân khấu nhìn từ góc khác; bóng vẫn in xuống các ô sàn cũ.",
        caption:
          "So với ảnh Nhấc tàu: đây là cùng một trạng thái đèn và tàu. Chỉ vị trí người xem khác.",
        poster: "orbit.png",
        source: "Project 35 · C++/SDL3/OpenGL · framebuffer Release",
      },
      depth: {
        title: "Bản đồ độ sâu của đèn",
        alt: "Ảnh xám biểu diễn bề mặt gần đèn nhất trên từng hướng nhìn.",
        caption:
          "Đây là dữ liệu độ sâu của lượt vẽ thứ nhất, không phải ảnh thành phẩm được chuyển sang đen trắng.",
        poster: "depth.png",
        source: "Project 35 · C++/SDL3/OpenGL · framebuffer Release",
      },
    },
  },
  base: {
    label: "ÁNH SÁNG VÀ BÓNG ĐỔ",
    title: "Sân khấu bóng đổ",
    description:
      "Thử từng thao tác một: kéo đèn, nâng tàu rồi xoay góc nhìn. Dùng các ô trên sàn làm mốc. Canvas minh họa hình học bằng CPU; các ảnh phía trên được chụp riêng từ ứng dụng OpenGL.",
  },
  modes: {
    "stage-ship": {
      title: "Đặt con tàu lên sân khấu",
      description:
        "Đem đúng mẫu tàu từ Project 34 sang. Ta sẽ kê tàu lên một bệ thấp, đủ để nhìn ra mũi nhọn, hai cánh và cặp động cơ trước khi bật bóng.",
    },
    "stage-lamp": {
      title: "Kéo đèn quanh tàu, nhấc tàu khỏi bệ",
      description:
        "Cho đèn đi một vòng quanh bệ. Sau đó giữ đèn tại chỗ và nâng tàu thẳng đứng. Hai thao tác trông khác nhau vì chúng sửa hai phần khác nhau của cảnh.",
    },
    "stage-depth": {
      title: "Đứng vào chỗ của đèn",
      description:
        "Nếu nhìn từ đèn xuống sàn, ta gặp nóc buồng lái trước hay gặp sàn trước? Ghi câu trả lời vào một texture độ sâu trên GPU.",
    },
    "stage-shadow": {
      title: "Để cánh tàu in bóng xuống sàn",
      description:
        "Lấy một điểm trên sàn, tìm nó trong ảnh độ sâu của đèn rồi so hai giá trị. Từ đó hiện ra bóng có mũi và hai cánh, không cần vẽ đường viền bóng.",
    },
    "stage-bias": {
      title: "Bóng tách ra vì tàu bay lên hay vì bias sai?",
      description:
        "Giữ tàu trên bệ để chỉnh bias, rồi mới nhấc tàu lên. Hai cách đều có thể làm hở chân bóng, nhưng chỉ một cách là chuyển động thật.",
    },
    "stage-reload": {
      title: "Sửa shader mà không mất góc đang xem",
      description:
        "Giữ tàu đang lơ lửng, sửa shader ngay trong lúc chạy. Thử cố ý viết sai GLSL: ảnh cũ phải còn đó để bạn còn biết mình đang sửa điều gì.",
    },
    "stage-camera": {
      title: "Đổi chỗ đứng, bóng vẫn ở nguyên ô sàn",
      description:
        "Dùng chính mũi tàu làm mốc: đánh dấu chỗ tia từ đèn qua mũi chạm sàn, rồi đi vòng sang bên kia. So tọa độ trên sàn thay vì so hai pixel trên màn hình.",
    },
  },
} satisfies ProjectLabMeta;

export default lab;
