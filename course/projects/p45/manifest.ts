import type { PublishedProjectEditorial } from "../../types";

const project = {
  summary:
    "Tự dựng một bàn soi orbital 3D. Xoay hình 3dz2 để thấy vành nằm giữa hai thùy, cắt ngang 2s để tìm một vùng gần như không có điểm, rồi dùng đầu dò trả lời bằng số. Các hàm mật độ được cho sẵn; việc của bạn là lấy mẫu đúng, để GPU sinh một triệu vị trí và vẽ chúng sao cho mắt đọc được cấu trúc.",
  duration:
    "Khoảng 20 giờ 30 phút cho 11 bài; dành thêm thời gian nếu cần cài công cụ hoặc thử bài mở rộng.",
  prerequisites: [
    "Đã dùng C++20, vector 3D và camera. Gói có sẵn cửa sổ SDL, GL loader, camera và catalog; không phải chép renderer từ các project trước.",
    "Biết công việc cơ bản của compute shader, SSBO và barrier. Cách lập CDF, kiểm phân bố và tính ngân sách cho triệu điểm sẽ được học ở đây.",
    "Cần CMake 3.24+, SDL 3.4.8 và driver OpenGL 4.3 Core. Không yêu cầu học trước cơ học lượng tử.",
  ],
  objectives: [
    "Phân biệt mật độ tại một vị trí, xác suất trong một vùng và độ sáng của một pixel.",
    "Lập trọng số có tính thể tích, rút được tọa độ từ CDF và làm lại cùng tập mẫu từ seed.",
    "Tự sinh ít nhất một triệu vị trí trên GPU và vẽ trực tiếp từ cùng buffer; hủy một lần sinh dở mà không mất kết quả đang xem.",
    "Xoay, đi gần, cắt nửa không gian hoặc giữ một lát mỏng để thấy thùy, vành và vùng nút.",
    "Đo vùng, đọc histogram và so hai orbital cùng thang. Phân biệt lỗi phân bố với hiệu ứng phơi sáng hay camera.",
    "Lưu thí nghiệm, chạy kiểm tra trên chính bản tự viết và báo riêng chi phí lấy mẫu, vẽ và đo.",
  ],
  challenge: {
    timebox:
      "Dành 90–120 phút thử tự dựng một orbital nhỏ trước khi đọc lời giải; mốc một triệu đến sau khi bạn kiểm được bộ lấy mẫu.",
    mission:
      "Hãy làm một bàn soi để bạn học có thể tự trả lời hai câu hỏi: vành ở giữa hai thùy của 3dz2 có thật sự bao quanh trục không? Vì sao một lát qua tâm của 2s lộ vùng tối mà ảnh toàn khối lại che mất? Cho họ xoay, cắt và đo; đừng giải quyết bằng hai ảnh dựng sẵn.",
    outcome:
      "Một ứng dụng C++/SDL3/OpenGL tự chạy, trong đó GPU sinh ít nhất một triệu mẫu vị trí cho đám mây chính. Người xem chuyển từ hình cầu 1s, lớp của 2s, các hướng 2p tới thùy và vành của 3d/4f, giữ một lát mỏng rồi so hai orbital bằng cùng thước. Đó là mẫu xác suất cho một electron, không phải một triệu electron.",
    requirements: [
      "Bắt đầu với lưới thăm dò một hàm đã biết; sau đó thay lưới bằng vị trí lấy ngẫu nhiên có trọng số. Hai cách phải nhìn ra được và có đúng tên.",
      "Cho xoay, dịch, phóng vào giữa đám mây, đổi bảng màu và độ đậm; tách chế độ xem hình khỏi chế độ đọc số.",
      "Cho chọn toàn khối, nửa khối hoặc lát mỏng theo X/Y/Z. Đầu dò phải trả lời được cả 'bao nhiêu điểm nằm trong vùng?' lẫn 'bao nhiêu điểm trong vùng còn nhìn thấy?'.",
      "Đặt hai orbital cạnh nhau; nếu camera tự căn từng ngăn, phải ghi rõ không được so kích thước trực tiếp. N và seed thuộc riêng từng bên.",
      "Cho đổi preset/N/seed trong lúc ứng dụng vẫn nhận phím, chia lần sinh thành từng lô có thể hủy. Không đổi nhãn hình cũ trước khi kết quả mới hoàn tất.",
      "Giữ được cấu hình nhỏ để đồng môn lặp lại. Có chế độ cố tình rút sai bán kính/góc với N hữu hạn để phân biệt lỗi thuật toán với màu quá đậm.",
    ],
    constraints: [
      "Mô hình là hydrogen một electron; dùng hàm mật độ được cung cấp. Không cần viết bộ giải lượng tử, lực giữa các mẫu hoặc diễn hoạt quỹ đạo.",
      "CPU chỉ làm bảng nhỏ và mẫu đối chiếu; GPU phải tự rút vị trí của cloud chính. Không nạp sẵn một triệu tọa độ từ CPU, cũng không thêm điểm trùng cho đủ N.",
      "Khoảng cách đo bằng a₀. Tách phần ngoài Rmax, sai số chia bảng và sự dao động giữa các seed; cắt lớp chỉ đổi phần nhìn thấy, không chuẩn hóa lại cả hệ.",
      "Số điểm đã thể hiện phân bố; độ đậm và màu là cách vẽ. Chỉ đọc xác suất từ phép đếm có mẫu số rõ ràng, không đo độ sáng của màn hình.",
      "Kiểm khả năng GPU và dung lượng còn lại trước khi cấp phát; có giới hạn cho số lần lặp, kích thước lô và thời gian kiểm. Ảnh trên web lấy từ chương trình thật, không thay ứng dụng tương tác.",
    ],
    definitionOfDone: [
      "Mặt phẳng nút 2pz, mặt cầu nút 2s, hai cực/vành 3dz2 và dấu theo các mặt phẳng của 4fxyz phù hợp với hàm đã cho. Có phép thử độc lập chứ không chỉ nhìn ảnh.",
      "Với quả cầu mật độ đều, nửa bán kính chứa xấp xỉ 1/8 số mẫu; đổi seed vẫn dao động quanh tham chiếu đúng. Đầu dò và histogram được kiểm với miền đã cắt hữu hạn.",
      "GPU sinh và gửi vẽ đủ một triệu mẫu hợp lệ; kiểm thêm 1.000.003 để bắt lỗi phần dư ở nhóm luồng cuối. Báo số yêu cầu, đã sinh, hợp lệ, gửi vẽ, bộ nhớ và thời gian. Năm triệu chỉ là thử thêm.",
      "Giữ cùng seed rồi cắt lát 1s: số nằm trong quả cầu đo không đổi, số còn nhìn thấy giảm. Xoay, chỉnh sáng, cắt không làm sinh lại vị trí.",
      "Đổi ngăn trong so sánh, hủy giữa lần sinh, save/load và reset đều làm đúng việc được ghi trên điều khiển; tệp cấu hình hỏng không làm mất hình hợp lệ.",
      "Bản trong work/ qua CTest nhãn learner sau khi hoàn thành; cố tình bỏ r² trong phép cân vỏ cầu phải khiến test thất bại. Gói có starter, 11 checkpoint và mã nguồn hoàn chỉnh.",
    ],
  },
  lessons: [
    {
      id: "p45-l01",
      slug: "01-doc-field-orbital",
      title: "Nhìn thấy hai thùy trước khi lấy mẫu",
      summary:
        "Nối khung SDL/OpenGL với hàm mật độ 2pz; hỏi từng tâm ô trên một lưới cố định để tìm mặt phẳng nút.",
      order: 1,
      estimatedMinutes: 80,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l02",
      slug: "02-trong-so-theo-the-tich",
      title: "Vì sao nửa bán kính không chứa nửa số điểm?",
      summary:
        "Cân từng vỏ cầu và từng hướng theo thể tích, rồi cộng trọng số thành hai bảng từ 0 đến 1.",
      order: 2,
      estimatedMinutes: 100,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l03",
      slug: "03-cdf-va-seed",
      title: "Rút một tọa độ từ hai bảng cộng dồn",
      summary:
        "Viết bộ rút vị trí nhỏ trên CPU. Mỗi ID có kết quả riêng, có thể tìm lại từ cùng seed mà không phụ thuộc thứ tự xử lý.",
      order: 3,
      estimatedMinutes: 110,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l04",
      slug: "04-lay-mau-tren-gpu",
      title: "Để compute shader tự sinh tọa độ",
      summary:
        "Gửi bảng CDF thay vì gửi cả đám mây. Mỗi luồng GPU tự chọn một vị trí và ghi cho đúng ID, kể cả khi N lẻ.",
      order: 4,
      estimatedMinutes: 120,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l05",
      slug: "05-mot-trieu-mau-theo-batch",
      title: "Một triệu điểm mà vẫn xoay được hình",
      summary:
        "Chia lần sinh thành từng lô; bấm hủy giữa chừng và kiểm tra hình đang xem vẫn giữ đúng dữ liệu lẫn tên.",
      order: 5,
      estimatedMinutes: 130,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l06",
      slug: "06-splat-va-do-sang",
      title: "Vẽ rõ hai thùy và vành xích đạo",
      summary:
        "Vẽ mỗi mẫu thành một đốm mềm, điều chỉnh màu và độ đậm mà không sửa phân bố của 3dz2.",
      order: 6,
      estimatedMinutes: 100,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l07",
      slug: "07-camera-va-mat-cat",
      title: "Cắt một lát qua tâm orbital 2s",
      summary:
        "Giữ cùng vị trí mẫu, lần lượt xem toàn khối, nửa khối và lát mỏng để tìm mặt cầu nút bị che.",
      order: 7,
      estimatedMinutes: 100,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l08",
      slug: "08-do-vung-va-histogram",
      title: "Đếm số mẫu trong một quả cầu",
      summary:
        "Đặt đầu dò lên 1s. Đọc số ở trong vùng, số còn nhìn thấy và phần giao; biết khi nào có thể đối chiếu với tích phân.",
      order: 8,
      estimatedMinutes: 130,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l09",
      slug: "09-so-sanh-hai-orbital",
      title: "Đặt hai orbital cạnh cùng một cây thước",
      summary:
        "So 2s với 2pz để phân biệt nút cầu và nút phẳng. Tách chế độ cùng tỷ lệ khỏi việc tự căn vừa khung.",
      order: 9,
      estimatedMinutes: 120,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l10",
      slug: "10-luu-cau-hinh-va-reset",
      title: "Lưu thí nghiệm để người khác mở lại",
      summary:
        "Lưu seed, hai ngăn và lát cắt vào một tệp nhỏ; thử cấu hình sai mà không đánh mất đám mây hiện tại.",
      order: 10,
      estimatedMinutes: 90,
      demoId: "atomic-playground",
    },
    {
      id: "p45-l11",
      slug: "11-hoan-thien-atomic-playground",
      title: "Kiểm bản tự viết với một triệu mẫu",
      summary:
        "Dựng bản hoàn chỉnh từ work/, chạy CTest của người học, đối chiếu một nhóm ID và kiểm toàn đám mây bằng GPU.",
      order: 11,
      estimatedMinutes: 150,
      demoId: "atomic-playground",
    },
  ],
} satisfies PublishedProjectEditorial;

export default project;
