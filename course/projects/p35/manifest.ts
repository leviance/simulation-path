import type { PublishedProjectEditorial } from "../../types";

const project = {
  summary:
    "Kéo đèn qua mạn trái: bóng mũi tàu chạy sang phía đối diện. Nhấc tàu khỏi bệ, rồi đi vòng quanh nó. Bạn sẽ viết hai lượt vẽ OpenGL để bóng nằm đúng trên sàn dù người xem đứng ở đâu.",
  duration: "7–10 giờ",
  prerequisites: [
    "Project 17: biết Z-buffer giữ mặt gần nhất.",
    "Project 19: từng tô sáng một mặt từ pháp tuyến và hướng tới đèn.",
    "Project 33–34: đã có OBJ tàu, camera và cách chuyển mesh lên GPU.",
  ],
  objectives: [
    "Dùng lại mẫu tàu pixel của Project 34 thay vì dựng thêm mô hình.",
    "Ghi độ sâu từ đèn vào shadow map và đọc lại nó ở lượt camera.",
    "Phân biệt khe hở do nâng tàu với sai lệch do bias; so bóng cứng và PCF 3×3.",
    "Nạp lại GLSL an toàn; chứng minh bóng bám sàn bằng cả tọa độ thế giới lẫn dữ liệu GPU.",
  ],
  challenge: {
    timebox: "20–30 phút tự dựng thử trước khi mở bài 1",
    mission:
      "Đặt tàu của Project 34 lên một bệ thấp giữa sàn ô vuông. Bạn thử đoán xem bóng mũi tàu sẽ chạy về đâu khi kéo đèn sang trái. Nhấc tàu lên rồi đi vòng quanh: làm sao biết bóng đang nằm yên trên sàn chứ không đi theo mắt?",
    outcome:
      "Một sân khấu pixel chạy bằng C++20/SDL3/OpenGL 3.3: một tàu, một bệ, một đèn kéo được và một bóng thay đổi theo hình dáng thật của tàu.",
    requirements: [
      "Cho người xem điều khiển riêng vị trí đèn, độ cao tàu và camera; có cách làm cả ba bằng bàn phím.",
      "Vẽ cùng mesh và model matrix ở cả hai lượt. Bóng phải có dáng mũi và cánh, không dùng hình bầu dục hoặc decal.",
      "Xem được độ sâu phía đèn, visibility và Lambert; có bias, so sánh bóng cứng/PCF và nạp lại shader ngoài file.",
    ],
    constraints: [
      "Một đèn luôn nhắm vào sân khấu, một shadow map phối cảnh. Không cần sáu mặt cubemap, hệ thống bay, texture chi tiết hay nhiều đèn.",
      "Giữ hình khối ít mặt và điểm ảnh rõ. Phân biệt ảnh lấy từ ứng dụng native với Canvas minh họa.",
    ],
    definitionOfDone: [
      "Tàu trên bệ: chân chạm mặt bệ; khi nâng tàu, phần bóng bên ngoài bệ dịch ra trên sàn. Khi kéo đèn, bóng đổi sang phía đối diện.",
      "Chỉ xoay camera: vị trí mốc trên lưới sàn và dữ liệu độ sâu từ đèn không đổi, dù hình chiếu trên màn hình khác.",
      "Tắt bóng vẫn thấy tàu và sàn. GLSL sai không làm đen màn hình hoặc đặt lại cảnh; sửa xong có thể nạp tiếp.",
      "Chạy CTest trên cây mã đang học. Dùng --verify trên GPU thật và đối chiếu hai ảnh chỉ khác camera.",
    ],
  },
  lessons: [
    {
      id: "p35-l01",
      slug: "01-dat-tau-len-san-khau",
      title: "Đặt con tàu lên sân khấu",
      summary:
        "Đem đúng mẫu tàu từ Project 34 sang. Ta sẽ kê tàu lên một bệ thấp, đủ để nhìn ra mũi nhọn, hai cánh và cặp động cơ trước khi bật bóng.",
      order: 1,
      estimatedMinutes: 55,
      demoId: "shader-hot-reload",
    },
    {
      id: "p35-l02",
      slug: "02-keo-den-va-nang-tau",
      title: "Kéo đèn quanh tàu, nhấc tàu khỏi bệ",
      summary:
        "Cho đèn đi một vòng quanh bệ. Sau đó giữ đèn tại chỗ và nâng tàu thẳng đứng. Hai thao tác trông khác nhau vì chúng sửa hai phần khác nhau của cảnh.",
      order: 2,
      estimatedMinutes: 60,
      demoId: "shader-hot-reload",
    },
    {
      id: "p35-l03",
      slug: "03-ve-do-sau-tu-phia-den",
      title: "Đứng vào chỗ của đèn",
      summary:
        "Nếu nhìn từ đèn xuống sàn, ta gặp nóc buồng lái trước hay gặp sàn trước? Ghi câu trả lời vào một texture độ sâu trên GPU.",
      order: 3,
      estimatedMinutes: 75,
      demoId: "shader-hot-reload",
    },
    {
      id: "p35-l04",
      slug: "04-bong-tau-tren-mat-san",
      title: "Để cánh tàu in bóng xuống sàn",
      summary:
        "Lấy một điểm trên sàn, tìm nó trong ảnh độ sâu của đèn rồi so hai giá trị. Từ đó hiện ra bóng có mũi và hai cánh, không cần vẽ đường viền bóng.",
      order: 4,
      estimatedMinutes: 85,
      demoId: "shader-hot-reload",
    },
    {
      id: "p35-l05",
      slug: "05-phan-biet-do-cao-va-bias",
      title: "Bóng tách ra vì tàu bay lên hay vì bias sai?",
      summary:
        "Giữ tàu trên bệ để chỉnh bias, rồi mới nhấc tàu lên. Hai cách đều có thể làm hở chân bóng, nhưng chỉ một cách là chuyển động thật.",
      order: 5,
      estimatedMinutes: 60,
      demoId: "shader-hot-reload",
    },
    {
      id: "p35-l06",
      slug: "06-sua-shader-giu-nguyen-canh",
      title: "Sửa shader mà không mất góc đang xem",
      summary:
        "Giữ tàu đang lơ lửng, sửa shader ngay trong lúc chạy. Thử cố ý viết sai GLSL: ảnh cũ phải còn đó để bạn còn biết mình đang sửa điều gì.",
      order: 6,
      estimatedMinutes: 70,
      demoId: "shader-hot-reload",
    },
    {
      id: "p35-l07",
      slug: "07-kiem-chung-bong-bam-san",
      title: "Đổi chỗ đứng, bóng vẫn ở nguyên ô sàn",
      summary:
        "Dùng chính mũi tàu làm mốc: đánh dấu chỗ tia từ đèn qua mũi chạm sàn, rồi đi vòng sang bên kia. So tọa độ trên sàn thay vì so hai pixel trên màn hình.",
      order: 7,
      estimatedMinutes: 60,
      demoId: "shader-hot-reload",
    },
  ],
  lessonAliases: {
    "01-dua-glsl-ra-file-rieng": "01-dat-tau-len-san-khau",
    "02-compile-shader-va-doc-info-log": "06-sua-shader-giu-nguyen-canh",
    "03-link-candidate-va-khoa-interface": "06-sua-shader-giu-nguyen-canh",
    "04-reload-theo-giao-dich-giu-last-good": "06-sua-shader-giu-nguyen-canh",
    "05-theo-doi-file-va-debounce": "06-sua-shader-giu-nguyen-canh",
    "06-truyen-time-resolution-va-mouse": "02-keo-den-va-nang-tau",
    "07-viet-fragment-shader-procedural": "04-bong-tau-tren-mat-san",
    "08-mandelbrot-trong-fragment-shader": "07-kiem-chung-bong-bam-san",
    "09-noise-va-chuyen-dong-procedural": "05-phan-biet-do-cao-va-bias",
    "10-hoan-thien-shader-gallery": "07-kiem-chung-bong-bam-san",
    "01-dung-goc-phong-tu-mot-mesh": "01-dat-tau-len-san-khau",
    "02-nghieng-la-chop-va-day-hop": "02-keo-den-va-nang-tau",
    "03-nhin-can-phong-tu-phia-nguon-sang": "03-ve-do-sau-tu-phia-den",
    "04-hai-diem-san-mot-diem-co-nang": "04-bong-tau-tren-mat-san",
    "05-giu-bong-bam-chan-hop": "05-phan-biet-do-cao-va-bias",
    "06-sua-shader-khi-cua-so-dang-mo": "06-sua-shader-giu-nguyen-canh",
    "07-kiem-chung-nang-qua-cua-chop": "07-kiem-chung-bong-bam-san",
  },
} satisfies PublishedProjectEditorial;

export default project;
