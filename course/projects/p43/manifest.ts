import type { PublishedProjectEditorial } from "../../types";

const demoId = "mandelbulb-explorer";

const project = {
  summary:
    "Trong Đài quan sát Mandelbulb, một đốm xanh trên khối màu đất hiện ra thành một khe có hai gờ sáng khi bạn tiến sát. Không có mô hình dựng sẵn: chính bạn viết phép lặp sinh ra hình, cách tìm bề mặt cho từng pixel và bộ đếm cho biết GPU đã vất vả nhất ở đâu.",
  duration: "11–14 giờ, chưa tính thời gian cài công cụ",
  prerequisites: [
    "Biết dựng tia từ camera và tìm mặt đầu tiên dọc tia (Project 36). Gói bài học đã có cửa sổ SDL3, không cần chép mã từ project trước.",
    "Đã dùng compute shader, SSBO và hàng rào bộ nhớ ở Phần VII. Nếu chưa quen GPU query, đến bài 06 bạn sẽ đặt và đọc một query ngay quanh lệnh cần đo.",
    "Để chạy và điều khiển Mandelbulb, cần compiler C++20, CMake 3.24+ và driver OpenGL 4.3 Core. Nếu máy chưa hỗ trợ compute shader, bạn vẫn có thể đọc bài và xem ảnh do chính chương trình xuất ra.",
  ],
  objectives: [
    "Từ một lát cắt dựng được cả bề mặt Mandelbulb. Giải thích được vì sao một điểm chưa thoát sau 12 vòng lặp không nhất thiết thuộc fractal vô hạn.",
    "Tự chọn bước tia bằng distance estimator; dùng normal và ánh sáng trong hệ tọa độ thế giới để lộ gờ, hõm và khoảng trống.",
    "Chọn được một chi tiết rồi theo nó từ toàn cảnh đến cận cảnh; so hai góc hoặc hai cấu hình mà biết mình chỉ thay đổi điều gì.",
    "Đếm công việc thực, chia ảnh thành từng ô để cửa sổ vẫn nhận thao tác, rồi kiểm và xuất đúng ảnh 960×540 của mình.",
  ],
  challenge: {
    timebox: "Dành 60–90 phút cho bản thử đầu tiên; các yêu cầu còn lại là đích của cả học phần.",
    mission:
      "Hãy dựng một đài quan sát để người khác khám phá một khối Mandelbulb chưa từng thấy. Từ xa, họ chọn một chấm trong khe giữa hai gờ sáng. Khi tiến sát, chấm ấy phải mở ra thành địa hình có chiều sâu, không vỡ thành ô vuông của bức ảnh ban đầu.",
    outcome:
      "Bàn giao chương trình C++ và một bộ ảnh có thể chụp lại được: toàn cảnh, lưng gờ, nếp gấp cận, hai bản đồ chi phí của nếp ấy và toàn cảnh power 6. Người xem có thể dùng cùng công cụ để tìm một nếp khác.",
    requirements: [
      "Bắt đầu với một lát cắt nhìn thấy được. Từ mỗi pixel của ảnh 3D, tìm bề mặt bằng phép lặp chứ không nạp mesh hoặc phóng to một ảnh có sẵn.",
      "Cho người xem xoay, dịch và tiến camera; chỉ lấy một điểm làm tâm khi tia thật sự chạm mặt. So power 8 và 6 ở cùng góc toàn cảnh.",
      "Tạo hai lớp quan sát dùng cùng kết quả render: một lớp đếm số bước tia, lớp kia đếm tất cả vòng lặp fractal. Phân biệt hết lượt với trượt ra ngoài.",
      "Hiện bản xem nhanh lúc đang di chuyển; khi dừng, tính đủ 960×540. Cho tạm dừng, hủy và làm lại mà không ghép hai góc máy vào cùng một ảnh.",
    ],
    constraints: [
      "Tự viết phép nâng lũy thừa theo tọa độ cầu, vòng quỹ đạo, distance estimator, vòng bước tia, normal và bộ điều phối ảnh. Khung SDL3/OpenGL cùng cách đưa ảnh lên màn hình đã có trong starter.",
      "Công bố giới hạn của độ chính xác, epsilon và số lượt tính. DE là ước lượng; màu của các gờ gợi bề mặt khoáng vật, không phải dữ liệu địa chất.",
      "Giới hạn công việc của một lượt gửi GPU dưới bốn triệu vòng quỹ đạo. Đo thời gian GPU bằng timer query; thời gian CPU gửi lệnh không cho biết GPU đã tính xong lúc nào.",
    ],
    definitionOfDone: [
      "Ba góc toàn cảnh → lưng gờ → nếp gấp dẫn tới cùng một điểm trên mặt. Bấm vào nền không kéo tâm nhìn ra khoảng trống. Nhấn 4 chỉ đổi power, kể cả khi đang ở sát nếp.",
      "Trong cùng ảnh cận, đổi Beauty → Steps → Orbits không đổi hình hoặc góc nhìn. Đọc được số mẫu, số bước tia, số vòng quỹ đạo và lý do dừng.",
      "Mỗi pixel của ảnh 960×540 có đúng thế hệ và đủ 1 hoặc 4 mẫu thật. Sửa camera trong khi đang dựng, rồi thử Pause/Cancel: không có ô từ góc cũ lọt vào ảnh mới.",
      "Chạy CTest trên work/, kiểm các điểm và tia mẫu bằng phép tính độc lập. Xuất được PNG đúng lớp đang xem, không lấy ảnh nháp hoặc ghi đè ảnh đã lưu.",
    ],
  },
  lessons: [
    {
      id: "p43-l01",
      slug: "01-hinh-dau-tien-tu-phep-lap",
      title: "Vẽ đường viền đầu tiên bằng một phép lặp",
      summary: "Đổi số mũ trên lát cắt XZ rồi tự viết phép lặp sinh ra đường viền ấy.",
      order: 1,
      estimatedMinutes: 65,
      demoId,
    },
    {
      id: "p43-l02",
      slug: "02-tu-mat-cat-den-ray-3d",
      title: "Đường viền ấy có độ dày không?",
      summary:
        "Từ mỗi pixel, gửi một tia qua vùng khảo sát để tìm bề mặt đầu tiên thay vì tô một mặt phẳng.",
      order: 2,
      estimatedMinutes: 70,
      demoId,
    },
    {
      id: "p43-l03",
      slug: "03-uoc-luong-khoang-cach",
      title: "Tiến nhanh qua khoảng trống, chậm lại gần mặt",
      summary:
        "Lấy kết quả của phép lặp làm thước đo cho bước tiếp theo; phân biệt tia trượt với tia hết lượt.",
      order: 3,
      estimatedMinutes: 90,
      demoId,
    },
    {
      id: "p43-l04",
      slug: "04-normal-va-anh-sang",
      title: "Rọi đèn để những nếp gấp hiện ra",
      summary:
        "So sánh sáu điểm quanh một vết chạm để tìm hướng mặt và giải thích vì sao một bên gờ sáng hơn.",
      order: 4,
      estimatedMinutes: 60,
      demoId,
    },
    {
      id: "p43-l05",
      slug: "05-camera-kham-pha",
      title: "Chọn một nếp gấp rồi tiến sát vào đó",
      summary:
        "Chọn đúng một điểm trên vỏ, giữ nó làm mốc ở cả góc toàn cảnh, lưng gờ và cận cảnh.",
      order: 5,
      estimatedMinutes: 80,
      demoId,
    },
    {
      id: "p43-l06",
      slug: "06-doc-chi-phi-va-doi-chieu",
      title: "Tìm ra những pixel khiến GPU bận nhất",
      summary:
        "Đọc hai bản đồ của cùng một góc máy: số bước tia và tổng số vòng lặp không trả lời cùng một câu hỏi.",
      order: 6,
      estimatedMinutes: 75,
      demoId,
    },
    {
      id: "p43-l07",
      slug: "07-preview-va-anh-tinh-dan",
      title: "Dựng ảnh lớn mà vẫn xoay được camera",
      summary:
        "Hiện ngay ảnh nháp rồi thay dần bằng các ô 960×540; bỏ lượt tính cũ khi người xem đổi góc máy.",
      order: 7,
      estimatedMinutes: 95,
      demoId,
    },
    {
      id: "p43-l08",
      slug: "08-mau-sac-bong-va-khu-rang-cua",
      title: "Làm rõ khe sâu và làm mịn đường viền",
      summary:
        "Dùng màu để phân biệt nếp, dùng ánh sáng để thấy độ nổi và dùng bốn tia thật để làm mịn mép.",
      order: 8,
      estimatedMinutes: 80,
      demoId,
    },
    {
      id: "p43-l09",
      slug: "09-hoan-thien-mandelbulb-explorer",
      title: "Bàn giao một đài quan sát có thể kiểm chứng",
      summary:
        "Kiểm bài làm trong work/, đối chiếu vài tia bằng cách dò độc lập, rồi xuất một cặp ảnh so sánh.",
      order: 9,
      estimatedMinutes: 80,
      demoId,
    },
  ],
} satisfies PublishedProjectEditorial;

export default project;
