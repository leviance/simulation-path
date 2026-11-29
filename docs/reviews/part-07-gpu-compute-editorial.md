# Phần VII — Bốn cách dùng GPU

Cập nhật ngày 29/11/2026. [Đặc tả v4, Phần VII](../specifications/cpp-sdl3-simulation-roadmap-agent-product-spec-v4-complete.md#phần-vii--gpu-compute-và-hàng-triệu-phần-tử) là nguồn chuẩn. Bản ghi này giải thích vì sao đổi Project 38; nó không thay thế kết quả kiểm thử trên chương trình C++.

| Project | Sản phẩm | Điều người học cần tự giải thích |
| --- | --- | --- |
| 37 | Máy tính vector trên CPU/GPU | Kết quả có đúng không? Khi nào thời gian truyền dữ liệu đáng kể hơn thời gian tính? |
| 38 | [Tàu rẽ màn bụi](../../examples/project-38-kestrel-dust-wake/README.md) | Tàu đã dừng mà bụi vẫn trôi: vận tốc được giữ ở đâu giữa hai khung hình? |
| 39 | [Thành phố một triệu vật thể](../../examples/project-39-million-object-city/README.md) | Khi người học rẽ qua góc phố, GPU chọn các vật thể cần vẽ và lập lệnh vẽ thế nào? |
| 40 | [Xưởng vải 3D](../../examples/project-40-cloth-workshop/README.md) | Kéo một góc vải thì phần còn lại cũng biến dạng. Làm sao cập nhật những đỉnh phụ thuộc nhau? |

### Vì sao chọn lại Project 38?

Đài phun ở phiên bản đầu trùng trải nghiệm phun hạt của Project 32, vốn dùng để học cách bố trí dữ liệu trên CPU. Tháng 10/2026, buồng hạt tích điện thay đài phun. Hướng đó có giá trị riêng: từ điện trường, từ trường và thuật toán Boris, người học có thể dự đoán quỹ đạo rồi so với kết quả tính. Nhưng bài về compute phải dành khá nhiều thời gian cho điện từ học trước khi người học tự nối bước cập nhật với bước vẽ. Project 39 và 40 không cần kiến thức điện từ ấy.

Với Kestrel, người học đã biết hình dáng con tàu từ Project 34. Chỉ cần một lớp bụi đứng yên để đặt thí nghiệm: cho tàu đi qua, dừng lại, rồi nhìn hạt nào còn trôi. Hạt gần đường bay nhận một cú hích và giữ vận tốc; hạt xa vẫn đứng yên. Không cần dựng lại model, thêm nguồn phun, tính lực giữa các hạt hay giải dòng khí. Một triệu là số hạt GPU phải **cập nhật và vẽ thật**, không phải số chấm dùng để trang trí. Năm triệu vẫn là thử nghiệm tùy phần cứng.

### Phân biệt tư liệu cũ và kết quả của bài mới

- Muốn học tiếp về quỹ đạo hạt mang điện, xem [chuyên đề buồng hạt: mã C++ và hướng dẫn chạy](https://github.com/leviance/simulation-path/tree/83af96695f56b6499f4dc8e5557032ab3599e484/examples/project-38-charged-particle-chamber) và [12 bài thực hành ở cùng phiên bản](https://github.com/leviance/simulation-path/tree/83af96695f56b6499f4dc8e5557032ab3599e484/content/charged-particle-chamber). Các liên kết này trỏ tới bản lưu trong Git, không phải bài đang dạy ở vị trí 38.
- [Số đo và ảnh nghiệm thu của buồng hạt](https://github.com/leviance/simulation-path/blob/83af96695f56b6499f4dc8e5557032ab3599e484/docs/reviews/project-38-rebuild-acceptance.md) **không** phải bằng chứng cho màn bụi. Với bài mới, hãy dùng hướng dẫn của Kestrel: kiểm hạt gần/xa và quán tính trước, sau đó chạy bản GPU, so cùng seed và đo riêng cập nhật/vẽ. Ảnh trên web cho thấy hiện tượng, không xác nhận phần cứng của người xem đạt mốc nào.
- Phạm vi Project 37, 39 và 40 không đổi trong lần thay này. Kết quả đã ghi của hai bài sau nằm trong [hồ sơ thành phố](project-39-rebuild-acceptance.md) và [hồ sơ xưởng vải](project-40-rebuild-acceptance.md); không suy ra việc hoàn thành cả phần chỉ từ một lần build.
