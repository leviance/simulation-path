import type { ProjectLabMeta } from "../../labs/types";

const lab = {
  base: {
    label: "FALLING SAND WORKSHOP",
    title: "Khay cát và nước: mở cửa xả",
    description:
      "Ba ảnh ghi lại cùng chiếc khay trong chương trình C++. Hãy nhìn mảng nước xanh: lúc đầu nó bị giữ bên trái, sau đó những ô nước đầu tiên vượt bậc và tới bể chứa cát.",
  },
  modes: {
    "sand-1": {
      title: "Nhìn từng ô vật liệu",
      description: "Chọn một ô cát rồi chọn một ô đá. So vị trí của chúng trên lưới với chỉ số trong mảng. Ở bài này vật liệu vẫn đứng yên.",
    },
    "sand-2": {
      title: "Vẽ một lối đi",
      description:
        "Kéo bút thật nhanh để vẽ một bờ đê. Đưa bút ra ngoài mép lưới rồi quay lại: hai đoạn bờ có bị nối nhầm không?",
    },
    "sand-3": {
      title: "Một tick, một hàng",
      description:
        "Xếp hai hạt cát chồng lên nhau rồi tiến một nhịp. Hạt dưới vừa nhường chỗ; hạt trên có rơi vào đó được không?",
    },
    "sand-4": {
      title: "Cát bắt đầu tạo đống",
      description:
        "Cát thử xuống rồi hai ô chéo; theo dõi hướng ưu tiên và chiều duyệt thay đổi theo tick.",
    },
    "sand-5": {
      title: "Cát đi qua nước",
      description:
        "Vẽ một vũng nước rồi thả cát từ trên xuống. Khi cát chìm, hãy tìm ô nước vừa bị đẩy lên. Hai vật liệu đổi chỗ, không ô nào biến mất.",
    },
    "sand-6": {
      title: "Tick không phải frame",
      description:
        "Giữ tốc độ mô phỏng ở 1× rồi đổi FPS. Mỗi giây vẫn có 30 nhịp. Sau đó hạ FPS thật thấp để thấy khi nào chương trình không còn chạy bù kịp.",
    },
    "sand-7": {
      title: "Cả lưới 163.840 ô",
      description:
        "Tẩy một lỗ xuyên cửa rồi tiến một nhịp. Nước xanh có đi qua đúng chỗ bạn vừa tẩy không? Bật dấu ô vừa đổi chỗ để nhìn kỹ hơn.",
    },
    "sand-8": {
      title: "Mở cửa xả rồi thử đắp lại con đê",
      description:
        "Khi đang dừng, mở cửa xả rồi cho thời gian chạy. Đếm nước bên dưới, đắp thử một bức tường và đặt lại cùng cảnh để so kết quả.",
    },
    "sand-9": {
      title: "Kiểm trước khi tin hình ảnh",
      description:
        "Giữ cửa đóng trong lượt đầu; lượt sau mở cửa và chạy đúng số nhịp ấy. So lượng nước trong bể với số liệu C++ ở ngay bên dưới.",
    },
  },
  native: {
    directory: "/field-notes/sand-sluice",
    overview: ["closed", "stream", "basin"],
    lessons: {},
    takes: {
      closed: {
        title: "Cửa đóng",
        source: "C++ / SDL3 · trước khi mở cửa",
        poster: "cua-dong.png",
        alt: "Dải tường xám giữ nước xanh ở bên trái; đống cát vàng nằm trong ngăn thấp bên phải.",
        caption:
          "Tìm dải tường xám sát mép nước. Nếu mở cửa khi đang dừng, dải ấy sẽ biến mất. Nước chỉ bắt đầu đổi chỗ khi bạn cho mô phỏng tiến thêm một nhịp.",
      },
      stream: {
        title: "Nước qua cửa",
        source: "C++ / SDL3 · sau khi mở cửa",
        poster: "dong-chay.png",
        alt: "Dải tường đã mở. Nước xanh tràn qua bậc đầu tiên nhưng chưa tới bể chứa cát bên phải.",
        caption:
          "So mép nước với ảnh trước. Ngay sau cửa, nước gặp chỗ trống và đi qua. Bạn không phải vẽ dòng chảy: mỗi ô chỉ thử đi xuống, chéo hoặc ngang theo luật của nó.",
      },
      basin: {
        title: "Nước đến bể dưới",
        source: "C++ / SDL3 · cùng cảnh, chạy thêm nhiều nhịp",
        poster: "be-lang.png",
        alt: "Một phần nước xanh đã theo các bậc xuống ngăn thấp có đống cát vàng.",
        caption:
          "Bể dưới đã có nước dù không ai đổ thêm. Đặt lại khay, tự vẽ một đoạn tường trên đường đi rồi mở cửa lần nữa: nước có còn tới bể theo lối cũ không?",
      },
    },
  },
} satisfies ProjectLabMeta;

export default lab;
