import type { PublishedProjectEditorial } from "../../types";

const project = {
  summary:
    "Lái tàu Kestrel xuyên qua một lớp bụi rồi buông phím. Tàu đứng lại nhưng những hạt vừa bị gạt sang hai bên vẫn trôi. Bạn sẽ tự viết cách đẩy một hạt, giao cả màn bụi cho GPU và vẽ từ chính dữ liệu vừa được cập nhật.",
  duration: "Khoảng 12 giờ qua 7 bài, chưa tính thời gian cài công cụ",
  prerequisites: [
    "Biết cộng hai vector, lấy tích vô hướng và dùng dt để đổi vận tốc thành quãng đường. Bài 02 làm lại phép tính trên một hạt.",
    "Đã từng dùng camera 3D và vẽ một mesh như ở Project 34. Tàu Kestrel nằm sẵn trong ZIP; không cần tự vẽ một con tàu mới.",
    "Từ Project 37: hiểu công việc của một compute shader, biết cấp buffer và chia mảng thành các nhóm xử lý. Cần GPU và driver hỗ trợ OpenGL 4.3 compute để chạy bản C++.",
  ],
  objectives: [
    "Tách việc đổi góc nhìn khỏi việc di chuyển tàu và hạt trong thế giới 3D.",
    "Từ hai vị trí liên tiếp của tàu, xác định hạt nào đủ gần đường đi để nhận một cú hích, hạt nào phải đứng yên.",
    "Để GPU giữ vị trí và vận tốc của từng hạt qua nhiều bước. Vẽ từ cùng buffer thay vì chép cả đám bụi về CPU sau mỗi khung hình.",
    "Dừng tàu, tạm dừng mô phỏng và tiến một bước: ba thao tác khác nhau, với ba kết quả quan sát được.",
    "So với bản CPU ở quy mô nhỏ trước khi chạy hơn một triệu hạt và đo riêng thời gian GPU cập nhật với thời gian GPU vẽ.",
  ],
  challenge: {
    timebox: "Thử với vài chục hạt trong 60–90 phút trước khi xem hướng dẫn",
    mission:
      "Đặt tàu Kestrel trước một màn bụi đang đứng yên. Lái xuyên qua, buông phím rồi xoay camera nhìn dọc theo đường vừa bay. Hãy để bụi hé ra gần hai cánh tàu và tiếp tục trôi sau khi tàu đã dừng. Một hạt ở xa phải ở nguyên chỗ cũ.",
    outcome:
      "Một cảnh 3D chạy độc lập bằng C++/SDL3/OpenGL, dùng lại chiếc tàu pixel của Project 34. Ở mốc lớn, chính GPU cập nhật và vẽ 1.000.003 hạt. Khoảng trống sau đuôi tàu phải do các hạt dời chỗ, không phải do tô một dải tối lên ảnh.",
    requirements: [
      "Hạt có vị trí và vận tốc riêng. Sinh lại từ cùng seed phải có đúng màn bụi ban đầu, kể cả sau khi đổi góc nhìn.",
      "Tàu đi tới, lùi và rẽ qua vùng bụi trong không gian ba chiều. Hạt sát đường đi bị đẩy; hạt ở giữa một đoạn bay dài không bị bỏ sót chỉ vì hai đầu đoạn đều ở xa.",
      "Buông phím lái chỉ làm tàu dừng. Tạm dừng mới giữ nguyên cả tàu lẫn bụi; ở trạng thái ấy vẫn có thể xoay camera và tiến một bước.",
      "Giữ trạng thái hạt trên GPU suốt chuyến bay. Báo số hạt thật và tách chi phí cập nhật khỏi chi phí vẽ ở mốc một triệu.",
    ],
    constraints: [
      "Không viết lại OBJ của Kestrel, dựng buồng lái hay thêm lửa động cơ. Mô hình đủ nhỏ để người xem nhận ra tàu và đọc được đường bụi ở phía sau.",
      "Mỗi hạt phản ứng với đường đi của tàu, không đẩy hạt bên cạnh. Đây là hiệu ứng bụi cho một cảnh game, không phải mô phỏng khí động học.",
      "Không đổi vị trí hạt trong shader vẽ để làm giả quán tính; không dùng đồng hồ CPU bọc quanh lệnh dispatch để công bố thời gian GPU.",
    ],
    definitionOfDone: [
      "Cảnh trước khi bay đứng yên. Lái qua một lượt rồi thả phím: có vùng bụi tách phía sau, hạt gần vẫn đi thêm và hạt xa không tự chuyển động.",
      "Hạt nằm giữa hai đầu đoạn nhận cú hích; đoạn có độ dài bằng 0 không tạo cú hích mới. Không có giá trị không hữu hạn ở hạt nằm đúng trên trục.",
      "Cùng seed và cùng chuỗi bước lái cho kết quả lặp lại. Tạm dừng rồi đổi camera không làm vị trí trong thế giới thay đổi.",
      "CPU và GPU được đối chiếu trên cùng trạng thái đầu và cùng số bước; mốc 1.000.003 được cập nhật và vẽ bằng GPU, không đọc ngược cả mảng sau mỗi lần vẽ.",
      "Tự ghép được bản chạy trong work/, chạy bộ kiểm tra trên bài mình viết và phân biệt số đo trên máy mình với ảnh chụp minh họa trên web.",
    ],
  },
  lessons: [
    {
      id: "p38-l01",
      slug: "01-dung-tau-va-man-bui",
      title: "Đặt Kestrel trước màn bụi",
      summary:
        "Chạy khung cửa sổ, đưa tàu và lớp bụi đứng yên vào cùng một cảnh 3D. Chưa đẩy hạt nào.",
      order: 1,
      estimatedMinutes: 80,
      demoId: "kestrel-dust-wake",
    },
    {
      id: "p38-l02",
      slug: "02-cu-hich-dau-tien",
      title: "Đẩy một hạt rồi để nó tự trôi",
      summary:
        "Tách lúc tàu truyền vận tốc cho hạt khỏi đoạn đường hạt tự đi khi không còn bị đẩy.",
      order: 2,
      estimatedMinutes: 90,
      demoId: "kestrel-dust-wake",
    },
    {
      id: "p38-l03",
      slug: "03-cap-nhat-roi-ve",
      title: "Vẽ ngay từ bộ đệm GPU vừa cập nhật",
      summary:
        "Mỗi lượt chạy shader chỉ sửa một hạt. Bước tính sau và lệnh vẽ đều đọc lại kết quả trong cùng SSBO.",
      order: 3,
      estimatedMinutes: 120,
      demoId: "kestrel-dust-wake",
    },
    {
      id: "p38-l04",
      slug: "04-lai-tau-qua-bui",
      title: "Lái tàu xuyên bụi mà không bỏ sót quãng giữa",
      summary:
        "Tìm điểm gần hạt nhất trên cả đoạn tàu vừa bay. Buông phím rồi nhìn lại khoảng trống sau đuôi.",
      order: 4,
      estimatedMinutes: 115,
      demoId: "kestrel-dust-wake",
    },
    {
      id: "p38-l05",
      slug: "05-lap-lai-chuyen-bay",
      title: "Bay lại đúng đường để đối chiếu",
      summary:
        "Đưa cùng seed và cùng lộ trình vào các bước 1/120 giây. Phân biệt dừng tàu, dừng thời gian và đổi góc nhìn.",
      order: 5,
      estimatedMinutes: 85,
      demoId: "kestrel-dust-wake",
    },
    {
      id: "p38-l06",
      slug: "06-do-mot-trieu-hat",
      title: "Một triệu hạt: tốn thời gian ở đâu?",
      summary:
        "Giữ cùng chuyến bay và kích thước cửa sổ, đo trên GPU riêng lúc cập nhật và lúc vẽ.",
      order: 6,
      estimatedMinutes: 100,
      demoId: "kestrel-dust-wake",
    },
    {
      id: "p38-l07",
      slug: "07-hoan-thien-tau-re-bui",
      title: "Tự kiểm chuyến bay và chạy bản hoàn chỉnh",
      summary:
        "Đối chiếu hạt gần, hạt xa và hạt vừa rời đường bay; build bản của bạn rồi so với final trong ZIP.",
      order: 7,
      estimatedMinutes: 115,
      demoId: "kestrel-dust-wake",
    },
  ],
} satisfies PublishedProjectEditorial;

export default project;
