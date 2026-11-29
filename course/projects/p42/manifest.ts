import type { PublishedProjectEditorial } from "../../types";

const project = {
  summary:
    "Dùng những hạt nằm trên vỏ ốc xoắn của Project 41 để dựng lại chiếc tàu Kestrel của Project 34. Kéo thanh thời gian, theo một hạt từ miệng vỏ đến cánh tàu rồi đổi cách ghép: hai đầu vẫn nguyên, nhưng cảnh ở giữa thay đổi hẳn. Bản C++ tính và vẽ hơn một triệu hạt trên GPU.",
  duration: "11–15 giờ thực hành, chưa tính cài đặt SDL và build lần đầu",
  prerequisites: [
    "Biết dùng std::vector, tam giác, tích có hướng và camera 3D. Gói bài tập đã có cửa sổ SDL, camera, mô hình OBJ và công thức dựng vỏ ốc; không cần tự tải source của Project 34 hoặc 41.",
    "Đã từng vẽ bằng OpenGL và gặp compute shader ở Project 37–38. Ở đây ta viết phép nội suy trên CPU trước, giữ nó làm lời giải tham chiếu khi chuyển sang GPU.",
    "C++20, CMake 3.24 trở lên, SDL 3.4.8 và driver OpenGL 4.3. OpenGL 4.1 trên macOS không chạy được phần compute.",
  ],
  objectives: [
    "Rải hạt theo diện tích thật của mặt tam giác, chẩn đoán chỗ dồn mẫu bằng dữ liệu thay vì đoán qua độ sáng của ảnh.",
    "Lập hai hoán vị cho cùng một bộ hạt; giải thích bằng một đường đi vì sao hai hình đầu/cuối giống hệt nhưng cảnh ở giữa khác nhau.",
    "Cho từng hạt rời mặt vỏ và nhập vào tàu lệch nhịp, không mất hình ở hai đầu khi kéo lùi hay tạm dừng.",
    "Cập nhật và vẽ thật N=1.000.003 trên GPU; lập ngân sách buffer, giữ cảnh cũ khi hủy và đo riêng chi phí chuẩn bị, tính và vẽ.",
  ],
  challenge: {
    timebox: "Dành 60–90 phút cho bản nhỏ trước khi mở lời giải.",
    mission:
      "Bạn có hai mô hình không chung số đỉnh: một vỏ ốc có miệng loe và một chiếc tàu có hai cánh. Hãy tìm cách cho cùng một tập hạt dựng nên cả hai. Người xem phải kéo được từ đầu đến cuối, ngừng ở bất kỳ chỗ nào, xoay quanh hình rồi kéo ngược trở về.",
    outcome:
      "Một xưởng điêu khắc 3D viết bằng C++/SDL3 và OpenGL. Ở đầu hành trình thấy vòng xoắn; ở cuối đọc được mũi, buồng lái và cánh Kestrel. Ở giữa, người xem có thể chọn một ID, đổi cách ghép và thấy chính đường đi của nó thay đổi.",
    requirements: [
      "Bắt đầu bằng vài trăm điểm, đường thẳng và một thanh thời gian. Viết phép tính cho một hạt trước khi tối ưu một triệu hạt.",
      "Hỗ trợ vỏ ốc, Kestrel, cầu, xuyến và nút thắt làm nguồn hoặc đích. Đổi góc nhìn không rải lại hạt; đổi seed, N hay kiểu rải phải Apply.",
      "Cho so rải đều theo diện tích với cố tình chọn mặt đồng xác suất. Giải thích một vùng thừa/thiếu bằng observed/expected.",
      "Giữ nguyên hai bộ mẫu khi chuyển Random ↔ Spatial. Thêm easing và đường Flow sao cho hạt rời mặt có trước có sau, trở về đúng hai hình khi scrub tới biên.",
      "Hiển thị cấu hình đang sửa và cấu hình đang vẽ riêng rẽ. Trong khi chuẩn bị bộ mới, còn có thể quan sát và hủy; không thay nhãn lên cảnh cũ.",
      "Final native dùng compute shader cập nhật và DrawArrays vẽ ít nhất một triệu hạt; có đường kiểm ID, vị trí, số hạt được vẽ và ô canh ở cuối.",
    ],
    constraints: [
      "Không dựng chiếc tàu mới, không hòa hai ảnh, không dùng particle engine. Dùng lại hình học được cung cấp và tự viết sampler, phép ghép và phần cập nhật vị trí.",
      "Đây là biến hình đồ họa có chủ đích, không cần lực hút hay hệ va chạm. Spatial order không bảo toàn mọi vùng lân cận và không phải optimal transport.",
      "Canvas giải thích bằng nhiều nhất 4.096 điểm tính trên CPU. Năm triệu ở bản C++ là mở rộng tùy bộ nhớ/driver, không phải mức FPS được bảo đảm.",
    ],
    definitionOfDone: [
      "Nhìn được cả hai vật từ nhiều góc; chụp t=0, 0.5, 1 cùng seed/camera. A/B làm đổi giữa đường chứ không thay hai bộ vị trí đầu/cuối.",
      "Fixture diện tích 1:4, trọng tâm và nhiều seed xác nhận cách rải; cả hai mapping đều dùng mỗi ID đích đúng một lần.",
      "Cùng t cho cùng vị trí, kể cả khi đảo chiều. Pause giữ model time; đổi camera không đổi generation.",
      "Với N=1.000.003, kiểm các record thật trên GPU, đối chiếu vị trí với CPU và bảo đảm ô canh nguyên. Tách thời gian chuẩn bị/upload, GPU update/draw và frame.",
      "Từ starter, áp dụng các thay đổi từng bài vào work/ cho ra bản final; CTest kiểm chính work/. Hủy hoặc input sai không làm mất cảnh hợp lệ.",
    ],
  },
  lessons: [
    {
      id: "p42-l01",
      slug: "01-tu-hai-hinh-den-chuyen-dong",
      title: "Cho vỏ ốc chuyển thành tàu bằng vài dòng nội suy",
      summary:
        "Đặt cùng một hạt ở hai vị trí khác nhau. Khi kéo thanh thời gian, nhìn nó rời vỏ ốc và bay tới chỗ của mình trên chiếc tàu.",
      order: 1,
      estimatedMinutes: 55,
      demoId: "particle-morph-studio",
    },
    {
      id: "p42-l02",
      slug: "02-lay-mau-theo-dien-tich",
      title: "Vì sao cánh tàu rộng mà lại ít hạt?",
      summary:
        "Đặt hai tam giác cạnh nhau, một mặt rộng gấp bốn lần mặt kia. Dùng ví dụ đó để rải điểm kín cả những mặt ít tam giác.",
      order: 2,
      estimatedMinutes: 65,
      demoId: "particle-morph-studio",
    },
    {
      id: "p42-l03",
      slug: "03-id-seed-va-mat-do",
      title: "Phân biệt một vùng nhiều hạt với một vùng bị rải quá dày",
      summary:
        "Giữ bộ điểm đứng yên rồi so số hạt đếm được với phần diện tích tương ứng. Nhờ thế, dải rộng của vỏ ốc không tự nhiên bị kết luận là sai.",
      order: 3,
      estimatedMinutes: 55,
      demoId: "particle-morph-studio",
    },
    {
      id: "p42-l04",
      slug: "04-ghep-diem-random-va-spatial",
      title: "Cùng hai hình ở hai đầu, khác hẳn ở giữa",
      summary:
        "Dừng nửa đường rồi so ghép ngẫu nhiên với ghép theo vị trí. Chỉ thay đích của từng ID; hai đám điểm ban đầu vẫn giữ nguyên.",
      order: 4,
      estimatedMinutes: 65,
      demoId: "particle-morph-studio",
    },
    {
      id: "p42-l05",
      slug: "05-model-time-easing-va-duong-cong",
      title: "Để từng hạt rời vỏ ốc, không kéo cả mảng đi",
      summary:
        "Tách thời lượng của toàn cảnh khỏi nhịp của từng ID. Hạt có thể rời hình sớm hoặc muộn mà vẫn scrub được, đảo chiều được và tới đúng đích.",
      order: 5,
      estimatedMinutes: 70,
      demoId: "particle-morph-studio",
    },
    {
      id: "p42-l06",
      slug: "06-bo-nho-va-buffer-gpu",
      title: "Làm chỗ cho một triệu hạt trước khi bật compute",
      summary:
        "Tính ra từng byte mà bộ điểm thực sự cần. Chuyển khâu vẽ sang đọc buffer trên GPU, giữ phần tính vị trí trên CPU để kiểm từng thay đổi.",
      order: 6,
      estimatedMinutes: 75,
      demoId: "particle-morph-studio",
    },
    {
      id: "p42-l07",
      slug: "07-compute-cap-nhat-tung-id",
      title: "Giao mỗi hạt cho một lượt chạy của compute shader",
      summary:
        "Đưa phép tính đã kiểm trên CPU sang GPU. Thử N=257 để thấy vì sao nhóm 256 phần tử cuối có những lượt chạy phải dừng sớm.",
      order: 7,
      estimatedMinutes: 80,
      demoId: "particle-morph-studio",
    },
    {
      id: "p42-l08",
      slug: "08-chuan-bi-theo-batch-va-huy",
      title: "Dựng một cặp hình mới mà không làm đứng cửa sổ",
      summary:
        "Cho phép sửa N, seed và hai hình trong khi tác phẩm cũ vẫn ở trước mắt. Chỉ đổi cảnh khi bộ mẫu, phép ghép và tất cả buffer mới đều sẵn sàng.",
      order: 8,
      estimatedMinutes: 85,
      demoId: "particle-morph-studio",
    },
    {
      id: "p42-l09",
      slug: "09-doc-duong-di-va-do-chi-phi",
      title: "Theo chân một hạt rồi đo đúng công việc làm chậm khung hình",
      summary:
        "Dùng một số ít đường đi, lớp mật độ và hai đồng hồ GPU để phân biệt đường bay rối, vùng lấy mẫu lệch và tốc độ vẽ.",
      order: 9,
      estimatedMinutes: 70,
      demoId: "particle-morph-studio",
    },
    {
      id: "p42-l10",
      slug: "10-studio-mot-trieu-hat",
      title: "Bàn giao xưởng điêu khắc một triệu hạt",
      summary:
        "Chạy bản C++ hoàn chỉnh, chụp ba mốc của cùng một tác phẩm và kiểm mọi ID của buffer thật ở lô cuối, nơi một hình đẹp vẫn có thể giấu lỗi.",
      order: 10,
      estimatedMinutes: 85,
      demoId: "particle-morph-studio",
    },
  ],
} satisfies PublishedProjectEditorial;

export default project;
