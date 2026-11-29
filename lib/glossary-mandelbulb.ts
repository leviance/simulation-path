import type { GlossaryTerm } from "./glossary";
export const mandelbulbGlossaryTerms: GlossaryTerm[] = [
  {
    id: "bulb-spherical-map",
    term: "Phép nâng lũy thừa trong tọa độ cầu",
    definition:
      "Mỗi điểm c có một phép thử riêng. Bắt đầu ở z = 0, nâng bán kính lên lũy thừa p, nhân hai góc với p, đổi lại sang XYZ rồi cộng c. Trục cực ở đây là Z. Nếu chưa vượt ngưỡng thoát khi hết số vòng, ta chỉ biết điểm chưa thoát trong lần thử này.",
    keywords: "Mandelbulb fractal spherical power recurrence escape bailout tọa độ cầu",
  },
  {
    id: "bulb-ray-bounds",
    term: "Đoạn tia cần khảo sát",
    definition:
      "Một tia đi từ mắt theo một hướng đơn vị. Ta chỉ thử những điểm trên đoạn tia đi qua quả cầu bán kính 2 bao quanh Mandelbulb và nằm trong tầm nhìn 32 đơn vị. Không cắt quả cầu là một lần hụt chắc chắn; hết lượt dò mà chưa chạm mặt thì chưa thể kết luận như vậy.",
    keywords: "Mandelbulb ray bounding sphere clipping far bound fixed steps",
  },
  {
    id: "bulb-distance-estimator",
    term: "Ước lượng khoảng cách tới fractal (DE)",
    definition:
      "Sau khi quỹ đạo vượt ngưỡng thoát, lấy ½·log(r)·r/dr để ước lượng khoảng cách. Ở đây dr bắt đầu bằng 1 và được cập nhật bằng p·r^(p−1)·dr+1. Khác khoảng cách chính xác tới một quả cầu, số này không bảo đảm tia không bước qua một gờ mỏng. Vì vậy cần cả hệ số an toàn, ngưỡng chạm và phép kiểm độc lập.",
    keywords: "Mandelbulb DE distance estimator derivative epsilon shell SDF overshoot",
  },
  {
    id: "bulb-field-normal",
    term: "Ước lượng pháp tuyến bằng sai phân trung tâm",
    definition:
      "Hỏi trường ở hai phía của một điểm, lần lượt theo X, Y, Z. Chuẩn hóa ba hiệu thu được để tìm hướng mặt. Khoảng dịch h quá lớn làm trơn mất nếp; quá nhỏ khiến hai giá trị gần bằng nhau đến mức khó phân biệt. h không phải ngưỡng mà tia dùng để báo chạm mặt.",
    keywords: "Mandelbulb normals central differences gradient normal step fallback",
  },
  {
    id: "bulb-camera-inside",
    term: "Chọn tâm xoay và nhận biết camera nằm bên trong",
    definition:
      "Orbit xoay mắt quanh tâm, pan dời cả tâm, còn dolly thay khoảng cách đến tâm mà không đổi góc mở. Chỉ dùng một điểm tia thật sự chạm làm tâm mới. Nếu phép thử ngay tại mắt chưa thoát, bộ vẽ báo inside để bạn lùi ra; nó không dựng một bề mặt giả ngay trước mắt.",
    keywords: "Mandelbulb camera orbit pan dolly inside target pitch precision",
  },
  {
    id: "bulb-work-oracle",
    term: "Đếm công việc của tia và kiểm bằng cách độc lập",
    definition:
      "Mỗi lần tia tiến là một bước; mỗi lần chạy thân phép lặp Mandelbulb là một vòng. Tính pháp tuyến và bóng cũng tốn vòng lặp nên hai số không đồng nghĩa. Có thể so với một cách tính khác trên CPU để phát hiện sai. Muốn biết thời gian GPU, hãy đọc truy vấn thời gian sau khi nó sẵn sàng, không lấy thời gian CPU gửi lệnh.",
    keywords: "Mandelbulb work counters oracle independent evaluator GPU query enqueue timing",
  },
  {
    id: "bulb-image-generation",
    term: "Giữ các mảnh ảnh thuộc cùng một lượt dựng",
    definition:
      "Mỗi góc nhìn và bộ tham số được gắn một mã generation. Ảnh xem nhanh và từng ô của ảnh nét đều mang mã đó: ô của góc cũ không thể lấp vào góc mới. Tạm dừng giữ phần đã tính; khi hủy, bộ điều phối không gửi thêm lô mới nhưng cũng không thể thu hồi lệnh GPU đang chạy.",
    keywords: "Mandelbulb generation progressive tiled refinement preview cancel last good",
  },
  {
    id: "bulb-progressive-sampling",
    term: "Lấy nhiều mẫu trong một pixel và chọn màu theo quỹ đạo",
    definition:
      "Có thể bắn một tia qua tâm pixel hoặc bốn tia qua bốn vị trí lệch tâm, rồi lấy trung bình màu trong không gian tuyến tính trước khi đưa lên màn hình. Orbit trap dùng đặc điểm của quỹ đạo để chọn màu bề mặt. Những sắc sáng tối ấy không phải nhiệt độ hay bản đồ chi phí.",
    keywords: "Mandelbulb anti aliasing subpixel samples accumulation orbit trap palette",
  },
  {
    id: "bulb-precision-policy",
    term: "Giới hạn của một phép kiểm Mandelbulb",
    definition:
      "GPU tính bằng float32. Bản đối chiếu trên CPU quét chậm hơn và kiểm sai lệch trên những tia đã chọn; riêng long double trên MSVC không có thêm bit chính xác so với double. Một ca đạt chỉ xác nhận mức sai số ở các tia đó, không bảo đảm mọi chi tiết nhỏ hơn bước quét sẽ được thấy khi phóng gần.",
    keywords: "Mandelbulb float precision long double error tolerance silhouette validation",
  },
];
