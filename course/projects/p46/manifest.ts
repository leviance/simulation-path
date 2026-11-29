import type { PublishedProjectEditorial } from "../../types";

const project = {
  summary:
    "Một bên khay chứa nước, bên kia có một đống cát. Bạn tự viết các luật để cát rơi, nước lan ngang và cả hai đổi chỗ cho nhau. Sau đó mở cửa xả, hoặc dùng bút vẽ thêm tường để thử một lối chảy khác.",
  duration: "Khoảng 12 giờ qua 9 bài, chưa tính thời gian cài công cụ",
  prerequisites: [
    "Từ Project 01–02: bạn từng tạo cửa sổ SDL3 và chạy vòng lặp sự kiện. Bài đầu đã có khung chạy được để đọc lại.",
    "Từ Project 03–04: từng vẽ theo chuột sẽ có lợi khi làm bút. Bài 02 giải thích lại cách nối hai lần lấy mẫu.",
    "Biết dùng vòng lặp, std::vector và enum class trong C++20. Không cần OpenGL, phương trình chất lưu hay mã nguồn Project 45.",
  ],
  objectives: [
    "Dựng thành khay và cửa bằng các ô tường; biết phải sửa ô nào để nước đi qua.",
    "Vẽ và tẩy bằng chuột hoặc bàn phím, giữ chuột để rót cát hay nước. Khi đổi kích thước cửa sổ, bút vẫn trỏ đúng ô.",
    "Tự viết và lý giải một lần đổi chỗ: hạt nào đã đi, ô nào vừa trống, vì sao cát có thể chìm qua nước.",
    "Nhận ra hai nguồn thiên lệch khác nhau: thứ tự duyệt lưới và hướng thử khi cả hai đường chéo đều trống.",
    "Giữ 30 tick/giây độc lập với tốc độ vẽ trong giới hạn cho phép, biết lúc nào mô hình phải bỏ bớt thời gian.",
    "Đưa 163.840 ô lên một streaming texture rồi kiểm cửa xả bằng hai lượt chạy đối chứng trước khi đo thời gian CPU.",
  ],
  challenge: {
    timebox: "Thử sức 90–120 phút trên lưới nhỏ trước khi xem hướng dẫn",
    mission:
      "Dùng C++ và SDL3 làm một khay cát và nước có cửa xả. Đặt nước bên trái cửa và một đống cát trong ngăn thấp bên phải. Nhấn mở cửa khi đang dừng: nước phải đứng yên. Nhấn cho chạy: nước mới chảy qua các bậc. Dùng bút vẽ một bức tường ngang dòng rồi thử xóa vài ô trên tường xem điều gì xảy ra.",
    outcome:
      "Một ứng dụng độc lập trên lưới 512×320 = 163.840 ô. Nhìn màu là biết ô nào trống, ô nào là tường, cát hay nước. Chạy hai lượt từ cùng chiếc khay: giữ cửa đóng thì bể dưới vẫn khô; mở cửa thì nước tới bể dù bạn không vẽ thêm giọt nào.",
    requirements: [
      "Mỗi ô là Empty, Wall, Sand hoặc Water. Bắt đầu bằng một ít cát trên bệ; sau đó dùng chính bốn loại ô này để dựng cả khay có cửa và bể hứng.",
      "Chuột trái vẽ, chuột phải tẩy, bán kính bút từ 0 đến 24 ô. Kéo nhanh vẫn liền nét; không nối nét qua ngoài lưới. Có cách chọn ô và chấm bút bằng phím.",
      "Có chạy/dừng, tiến một tick, năm mức tốc độ, xóa và đặt lại. Cửa xả mở một lần; lần nhấn thứ hai không được xóa bức tường mới mà bạn vừa đắp.",
      "Có năm cảnh: khay có cửa, phễu, vỡ đập, hỗn hợp có seed và lưới trống. Ghi lại seed và thứ tự quét để dựng lại cùng phép thử.",
      "Vẽ cả 512×320 ô bằng một texture. Khi cần, bật dấu những ô vừa đổi chỗ hoặc đọc bảng số liệu để biết đã có bao nhiêu ô nước tới bể dưới.",
      "Gói mã tải xuống gồm starter, chín mốc chạy độc lập, final và tests; người học bắt đầu từ work/ và không cần ghép source từ project khác.",
    ],
    constraints: [
      "Tự viết lưới và luật. SDL chỉ phụ trách cửa sổ, nhập liệu, đồng hồ và trình bày; không dùng physics engine hay GPU compute.",
      "Cát thử xuống rồi hai chéo; nước còn được thử hai bên ngang. Empty vừa được nhường có thể dùng ngay; muốn đổi vào ô Water thì hạt nước ở đó chưa được đi trong tick.",
      "Cập nhật tại chỗ, mặc định duyệt từ dưới lên và đảo chiều ngang qua từng tick. Ưu tiên chéo theo x+y+tick; điều này không bảo đảm hình đối xứng.",
      "Nhịp chuẩn 30 tick/giây. Mỗi khung nhận tối đa 0,25 giây thực, nhân tốc độ rồi chạy tối đa bốn tick. Phải báo phần giây mô hình đã bỏ, không tích nợ trong lúc pause.",
      "Đây không phải nghiệm chất lưu: nước có thể nhích ngang trên chỗ phẳng; không mô phỏng áp suất, xói mòn hay cuốn cát theo dòng.",
      "Chỉ xét bảo toàn khi không paint/erase/reset/mở cửa. Riêng tại thời điểm mở, chỉ được đổi ô Wall thuộc cánh cửa thành Empty; không được xóa nước/cát hoặc nền dưới cửa.",
    ],
    definitionOfDone: [
      "Một hạt cát rơi tối đa một hàng/tick. Hai hạt cùng cột vẫn dùng được hai vị trí kế tiếp nhau. Hạt nước bị cát đẩy lên không được đi thêm một lần nữa.",
      "Dừng ở cảnh khay có cửa: mở cửa không tăng tick, lượng nước/cát không đổi. Bấm mở hai lần hoặc thử ở cảnh phễu không được xóa thêm tường.",
      "Sau cùng số tick, bể ở lượt cửa đóng còn khô; ở lượt mở có ô Water thật trong bể. R để tái hiện cả hồ và cửa; sửa bờ, đổi cách xem và resize không làm lệch bút.",
      "Có ca nhỏ biết trước kết quả, đối chiếu theo ID và kiểm bảo toàn. Mixture 512×320, seed 46, order 0, sau 120 tick có checksum 524100528, mỗi tick xét 163.840 ô.",
      "Trong hai giây ở tốc độ 1, chuỗi 15/30/120 FPS đều cho 60 tick nếu không chạm giới hạn bù. Tạm dừng hoặc mất focus không làm vật liệu nhảy cóc khi chạy lại.",
      "Build và chạy bản work từ các bài; CTest Debug/Release phải phát hiện được khi cố ý làm sai luật. Benchmark Release ghi thời gian cập nhật CPU, tách khỏi upload và vẽ.",
    ],
  },
  lessonAliases: {
    "07-kiem-chung-va-hoan-thien": "09-kiem-chung-va-hoan-thien",
  },
  lessons: [
    {
      id: "p46-l01",
      slug: "01-ve-luoi-vat-lieu",
      order: 1,
      title: "Dựng lưới đầu tiên: cát vàng nằm trên bệ đá",
      summary:
        "Mở starter SDL3, rồi tự nối dữ liệu ô với lệnh vẽ để thấy 135 ô cát trên một bệ 80 ô.",
      estimatedMinutes: 75,
      demoId: "falling-sand",
    },
    {
      id: "p46-l02",
      slug: "02-ve-bang-chuot",
      order: 2,
      title: "Vẽ bờ và tẩy lỗ bằng chuột",
      summary: "Đổi tọa độ con trỏ thành ô, nối các dấu bút thành nét và ngắt nét khi rời lưới.",
      estimatedMinutes: 75,
      demoId: "falling-sand",
    },
    {
      id: "p46-l03",
      slug: "03-cat-roi-tung-tick",
      order: 3,
      title: "Một lần bấm N, một hàng cát rơi",
      summary:
        "Theo dõi hai hạt trong một cột để thấy vì sao hạt đã đi cần cờ, còn ô được nhường thì không.",
      estimatedMinutes: 70,
      demoId: "falling-sand",
    },
    {
      id: "p46-l04",
      slug: "04-cat-truot-va-thu-tu-duyet",
      order: 4,
      title: "Cho cát trượt qua mép và vun thành đống",
      summary:
        "Thử ba đường đi quanh một gờ đá; dùng hai hạt tranh một chỗ để nhận ra ảnh hưởng của thứ tự duyệt.",
      estimatedMinutes: 60,
      demoId: "falling-sand",
    },
    {
      id: "p46-l05",
      slug: "05-nuoc-va-doi-cho",
      order: 5,
      title: "Cho nước lan ngang và cát chìm qua nước",
      summary:
        "Thả cát vào máng nước rồi lần theo một lần đổi chỗ: nước phải đi lên, không được biến mất.",
      estimatedMinutes: 70,
      demoId: "falling-sand",
    },
    {
      id: "p46-l06",
      slug: "06-nhip-mo-phong-co-dinh",
      order: 6,
      title: "Cho cát rơi cùng tốc độ trên hai màn hình khác nhau",
      summary:
        "Chia giây mô hình thành tick; thử cả một khung dài để giữ chuột còn đáp ứng khi máy chậm.",
      estimatedMinutes: 75,
      demoId: "falling-sand",
    },
    {
      id: "p46-l07",
      slug: "07-texture-va-luoi-lon",
      order: 7,
      title: "Vẽ cả khay 163.840 ô bằng một texture",
      summary:
        "Xếp thành khay, cho nước và cát vào hai ngăn rồi ghi màu từng hàng vào texture. Dùng bút khoét một lỗ để thử chính cái khay vừa dựng.",
      estimatedMinutes: 90,
      demoId: "falling-sand",
    },
    {
      id: "p46-l08",
      slug: "08-bang-dieu-khien-va-canh-mau",
      order: 8,
      title: "Nhấc cửa xả, cho nước đi rồi làm lại",
      summary:
        "Nhấp vào cửa hay nhấn G đều phải mở cùng cánh cửa, không xóa đáy khay. Đặt lại để so hai lượt chạy.",
      estimatedMinutes: 85,
      demoId: "falling-sand",
    },
    {
      id: "p46-l09",
      slug: "09-kiem-chung-va-hoan-thien",
      order: 9,
      title: "Nước xuống bể từ đâu? Kiểm và chạy bản hoàn chỉnh",
      summary:
        "Cho cửa đóng và mở chạy cùng số tick, kiểm bài làm của bạn bằng CTest rồi đo riêng một bước CPU.",
      estimatedMinutes: 100,
      demoId: "falling-sand",
    },
  ],
} satisfies PublishedProjectEditorial;

export default project;
