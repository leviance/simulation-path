import type { ProjectLabMeta } from "../../labs/types";

// Only camera records from the C++ viewer. The web never approximates a million samples.
const lab = {
  base: {
    label: "ATOMIC PLAYGROUND",
    title: "Bàn soi orbital: hai thùy và một vành xích đạo",
    description:
      "Đi từ một lưới thử đến đám mây thực sự được lấy mẫu trên GPU. Trên web bạn chọn ảnh để so; trong chương trình C++ bạn có thể xoay khối, di chuyển lát cắt và đặt đầu dò.",
  },
  modes: {
    field: {
      title: "Điểm nào trên lưới sẽ sáng?",
      description:
        "Ở mốc đầu, mỗi điểm trên lưới cố định được tô theo giá trị hàm. Đây chưa phải các mẫu ngẫu nhiên.",
    },
    measure: {
      title: "Cùng độ dày nhưng hai lớp vỏ có đáng nhận cùng số mẫu?",
      description: "So tâm với rìa và thử lại trên trường có mật độ đều trong ứng dụng.",
    },
    cdf: {
      title: "Khi điểm không còn nằm trên lưới",
      description: "So ảnh lưới đầu tiên với kết quả sau khi chọn ô và lấy vị trí theo trọng số.",
    },
    gpu: {
      title: "Từ mẫu CPU nhỏ đến một đám mây trên GPU",
      description:
        "Ảnh cho xem kết quả; số lượng đã sinh, hợp lệ và gửi đi vẽ mới cho biết ứng dụng xử lý bao nhiêu mẫu.",
    },
    batches: {
      title: "Khi nào một triệu điểm được phép lên màn hình?",
      description:
        "Mở bảng đo trong bản C++ để theo dõi lúc sinh theo lô và thử hủy trước khi hoàn tất.",
    },
    splats: {
      title: "Đọc hai thùy và vành bao quanh",
      description:
        "Ranh giới không phải một bề mặt cứng. Mỗi điểm đóng góp ánh sáng, còn số mẫu trong một vùng được đếm riêng.",
    },
    clip: {
      title: "Cắt qua tâm để tìm vùng nút của 2s",
      description: "Cùng seed, số mẫu và góc máy: so toàn khối với một lát mỏng xuyên qua tâm.",
    },
    probe: {
      title: "Đếm điểm bên trong đầu dò",
      description:
        "Vùng đo thuộc không gian 3D. Đổi phần đang nhìn không được thay mẫu số khi tính xác suất toàn đám mây.",
    },
    compare: {
      title: "Đặt hai orbital cạnh nhau trên cùng một thang",
      description: "So 2s với 2pz theo cùng đơn vị a₀, không để mỗi bên tự phóng to cho vừa khung.",
    },
    config: {
      title: "Cùng cấu hình có tìm lại được lát cắt cũ?",
      description: "Giữ orbital và seed, lưu cấu hình trong bản C++ rồi mở lại để đối chiếu.",
    },
    validation: {
      title: "Đối chiếu bản bạn vừa dựng với bàn soi hoàn chỉnh",
      description:
        "Kiểm hình, số mẫu GPU và số đo riêng rẽ. Một hình có vẻ đúng chưa đủ để kết luận bộ lấy mẫu đúng.",
    },
  },
  native: {
    directory: "/field-notes/orbital-atlas",
    overview: ["ring", "dipole", "shell", "slice", "octants", "compare", "probe"],
    lessons: {
      field: ["lattice", "dipole"],
      measure: ["lattice", "cpu"],
      cdf: ["cpu", "lattice"],
      gpu: ["cpu", "ring"],
      batches: ["ring", "probe"],
      splats: ["ring", "dipole", "octants"],
      clip: ["shell", "slice"],
      probe: ["probe", "slice"],
      compare: ["compare", "dipole", "shell"],
      config: ["slice", "shell"],
      validation: ["ring", "slice", "octants", "compare", "probe"],
    },
    takes: {
      ring: {
        title: "3dz² · hai thùy và một vành",
        source: "C++ / SDL3 / OpenGL · lấy mẫu trên GPU",
        poster: "vanh-3dz2.png",
        alt: "Hai thùy cùng màu ở hai phía của trục z. Giữa chúng là một vành pha khác chạy quanh xích đạo.",
        caption:
          "Tìm vành xích đạo trước, rồi lần theo hai thùy ở hai đầu trục. Hai màu phân biệt dấu của hàm orbital, không phải hai loại điện tích. Vành không phải quỹ đạo bay: mỗi chấm là một vị trí lấy mẫu độc lập.",
      },
      dipole: {
        title: "2pz · hai thùy hai dấu",
        source: "C++ / SDL3 / OpenGL · lấy mẫu trên GPU",
        poster: "hai-thuy-2pz.png",
        alt: "Hai vùng mẫu nằm về hai phía của mặt phẳng nút vuông góc với trục z.",
        caption:
          "Giữa hai thùy của 2pz có một mặt phẳng mà mật độ bằng không. Nhìn xiên, những chấm nằm trước và sau mặt phẳng vẫn có thể chiếu vào cùng pixel. Một vùng tối trên ảnh và một vùng nút trong không gian không phải một.",
      },
      shell: {
        title: "2s · nhìn xuyên toàn khối",
        source: "C++ / SDL3 / OpenGL · 2s · toàn khối",
        poster: "lop-2s.png",
        alt: "Đám mây 2s nhìn thẳng, có vùng tâm và lớp mẫu bao quanh.",
        caption:
          "Mỗi pixel nhận đóng góp từ nhiều độ sâu, vì vậy lớp phía trước và phía sau có thể che mất khoảng trống ở giữa. Chuyển sang ảnh lát cắt để nhìn cùng đám mây ở đúng góc này.",
      },
      slice: {
        title: "2s · lát mỏng qua tâm",
        source: "C++ / SDL3 / OpenGL · 2s · lát vuông góc với z",
        poster: "lat-cat-2s.png",
        alt: "Lát cắt 2s cho thấy vùng gần tâm và lớp ngoài tách nhau bởi một vành thưa mẫu.",
        caption:
          "Dải thưa nằm giữa tâm và lớp ngoài là dấu vết của mặt cầu nút r = 2a₀. Chỉ độ dày phần được vẽ thay đổi. Cả đám mây vẫn nằm trong buffer; ảnh của một lát có độ dày hữu hạn không buộc phải đen tuyệt đối tại từng pixel của vành.",
      },
      octants: {
        title: "4fxyz · tám thùy",
        source: "C++ / SDL3 / OpenGL · lấy mẫu trên GPU",
        poster: "tam-thuy-4f.png",
        alt: "Các cụm mẫu của 4fxyz có pha xen kẽ ở các góc phần tám của không gian.",
        caption:
          "4fxyz đổi dấu khi đổi dấu một trong ba tọa độ. Ba mặt phẳng nút chia không gian thành tám vùng; ở góc nhìn này vài vùng có thể chồng lên nhau. Xoay trong bản C++ để tách phần ở trước và ở sau.",
      },
      compare: {
        title: "2s và 2pz · cùng thang đo",
        source: "C++ / SDL3 / OpenGL · hai khung nhìn · cùng thang thế giới",
        poster: "so-sanh-cung-thang.png",
        alt: "Hai khung quan sát cạnh nhau để so đám mây có lớp vỏ của 2s với hai thùy của 2pz.",
        caption:
          "Hai bên dùng cùng đơn vị và thang camera. Câu hỏi ở đây không phải bên nào lấp đầy khung hơn, mà là vùng ít mẫu nằm trên một mặt cầu hay trên một mặt phẳng.",
      },
      probe: {
        title: "1s · vùng đo và histogram",
        source: "C++ / SDL3 / OpenGL · bảng đo của chương trình",
        poster: "dau-do-1s.png",
        alt: "Vùng đo hình cầu nằm trong đám mây 1s. Bảng kiểm và biểu đồ đi kèm với hình.",
        caption:
          "Đầu dò đếm các vị trí nằm trong một quả cầu, còn histogram chia toàn bộ mẫu thành từng khoảng bán kính. Tăng độ sáng làm ảnh đổi nhưng không thể thêm một mẫu vào quả cầu đo.",
      },
      lattice: {
        title: "Mốc 01 · hỏi mật độ trên lưới",
        source: "Ảnh cửa sổ C++ · checkpoint 01 · chưa lấy mẫu theo xác suất",
        poster: "luoi-mat-do.png",
        alt: "Hình orbital hiện ra từ những nút của một lưới đều trước khi viết bộ lấy mẫu.",
        caption:
          "Các điểm có vị trí cách đều, giá trị hàm chỉ quyết định cách chúng được vẽ. Đừng đếm điểm ở đây để suy ra xác suất: ta chưa dùng mật độ để chọn vị trí.",
      },
      cpu: {
        title: "Mốc 03 · đám mẫu đầu tiên",
        source: "Ảnh cửa sổ C++ · checkpoint 03 · lấy mẫu nhỏ trên CPU",
        poster: "mau-cpu.png",
        alt: "Các chấm lấy mẫu trên CPU tạo thành vùng dày và thưa, không còn là các hàng lưới cách đều.",
        caption:
          "So với ảnh mốc 01, thông tin bây giờ nằm cả ở nơi các chấm xuất hiện. Bản nhỏ này dùng để theo được một lượt chọn ô và kiểm seed; nó không đại diện cho mốc một triệu mẫu của GPU.",
      },
    },
  },
} satisfies ProjectLabMeta;
export default lab;
