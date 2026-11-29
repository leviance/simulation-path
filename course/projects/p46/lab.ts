import type { ProjectLabMeta } from "../../labs/types";

const lab = {
  base: {
    label: "FALLING SAND WORKSHOP",
    title: "Cửa xả qua khe đá",
    description:
      "Nhìn cùng một đoạn khe đá trước và sau khi mở cửa xả. Trên trang bài học bạn có thể tự vẽ một bức tường và thử từng luật; ảnh ở đây được ghi từ cửa sổ C++.",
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
        "Bật rồi tắt chế độ chỉ xem vật liệu. Các vân đá biến mất nhưng bờ hồ không đổi: 512×320 ô vẫn nằm ở đúng chỗ cũ.",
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
        title: "1. Nước còn ở thượng nguồn",
        source: "C++ / SDL3 · trước khi mở cửa",
        poster: "cua-dong.png",
        alt: "Mặt cắt khe đá: cửa chắn giữ hồ nước ở bên trái; phía dưới là lòng bể và doi cát.",
        caption:
          "Lần theo đáy hồ đến cửa chắn. Hãy đoán giọt nước đầu tiên sẽ phải vượt qua những bậc nào trước khi đến bể. Trong ứng dụng, nhấn G khi đang dừng để mở cửa; lúc đó nước vẫn chưa đi thêm một ô.",
      },
      stream: {
        title: "2. Nước vượt các bậc đá",
        source: "C++ / SDL3 · sau khi mở cửa",
        poster: "dong-chay.png",
        alt: "Nước rời hồ qua khe đã mở và đi theo đáy kênh về phía hạ lưu.",
        caption:
          "Chỉ những ô tường thuộc cánh cửa mới được tháo. Các ô nước tự tìm đường theo luật xuống, chéo hoặc ngang; không có đường chuyển động nào được vẽ trước.",
      },
      basin: {
        title: "3. Nước đến bể hạ lưu",
        source: "C++ / SDL3 · cùng cảnh, chạy thêm nhiều nhịp",
        poster: "be-lang.png",
        alt: "Ở một nhịp muộn hơn, nước đã tụ bên dưới các bậc đá, cạnh vật liệu cát.",
        caption:
          "So với ảnh đầu, nước nay đã có mặt trong bể dù không thêm ô nước nào. Hãy thử lại rồi tự vẽ một con đê giữa đường. Nước ở đây là các ô đổi chỗ, không phải nghiệm của phương trình chất lưu.",
      },
    },
  },
} satisfies ProjectLabMeta;

export default lab;
