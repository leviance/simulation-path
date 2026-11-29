# Tài liệu tham khảo và quy ước của Atomic Playground

Các hàm mật độ là **dữ liệu đầu vào đã được cung cấp**. Người học không cần suy phương trình Schrödinger hoặc viết bộ giải lượng tử. Phần cần tự xây là biến một hàm trong không gian thành các vị trí đúng phân bố, vẽ được chúng và đo lại kết quả.

- [OpenStax, University Physics Volume 3, `8.1 — The Hydrogen Atom](https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom): ý nghĩa mật độ xác suất của hydrogen và hàm sóng trong tọa độ cầu. Học phần dùng cách hiểu này để phân biệt một điểm lấy mẫu với một electron.
- [NIST DLMF, phương trình 18.39.37](https://dlmf.nist.gov/18.39.E37): phần bán kính của orbital hydrogen. Phải tính cả `r² dr` khi tính khối lượng của một vỏ cầu. Catalog dùng các trạng thái `n = l+1` cho 1s/2p/3d/4f và công thức riêng cho 2s.
- [NIST DLMF `14.30 — Spherical and Spheroidal Harmonics](https://dlmf.nist.gov/14.30): phần phụ thuộc hướng. Catalog dùng các tổ hợp **thực** theo ba trục, không tự suy rằng mọi trạng thái đều có hai màu dấu như nhau.
- [Simulating Atoms in C++ — video](https://www.youtube.com/watch?v=OSAOh4L41Wg) và [Atoms — dự án của tác giả](https://github.com/kavan010/Atoms): tham khảo trải nghiệm khám phá một đám mây điểm bằng camera, không dùng hình trong video làm đáp án toán học. Mã C++/GLSL và ảnh của học phần được tạo riêng; không lấy mã, thư viện biên dịch sẵn hay ảnh của tác giả.

## Cách đọc một điểm

Quy ước `a₀ = 1`: tọa độ và độ dày mặt cắt được đo theo bán kính Bohr. Trong mô hình hydrogen **một electron**, `density = |R(r) Y(direction)|²`. Một triệu vị trí là một triệu lần lấy mẫu có thể gặp của **cùng loại trạng thái**, không phải một triệu electron tương tác. Sắc cam/xanh mặc định chỉ dấu của biên độ thực, không phải điện tích, xác suất âm hoặc vận tốc.

- **2s:** phần bán kính chứa thừa số `(2 − r)` nên mật độ bằng 0 trên mặt cầu `r = 2`. Xác suất bên trong mặt cầu nút là `1 − 7 exp(−2)` trên miền vô hạn, khoảng 5,27%; khi kiểm các điểm trong miền hữu hạn phải chia cho khối lượng được giữ tới `Rmax`.
- **3dz2:** phần theo hướng tỷ lệ với `3μ² − 1`, với `μ = z/r`. Hai cực cùng dấu, vành xích đạo khác dấu, hai nón nút ở `|μ| = 1/√3`. Hai điểm cùng bán kính ở cực và xích đạo có tỷ số mật độ `4:1`; đây không phải tỷ số độ sáng pixel.
- **4fxyz:** phần theo hướng tỷ lệ với tích ba thành phần của hướng. Một thành phần bằng không là rơi trên một mặt phẳng nút. Dấu đổi khi phản xạ qua một mặt phẳng tọa độ; các thùy có thể chồng nhau trong ảnh chiếu.

## Phép xấp xỉ trong mã

Bảng lấy mẫu dùng giá trị giữa ô: trọng số bán kính `r² R(r)² Δr` và trọng số theo hướng `Y² Δμ Δφ`, với `μ = cos θ`. Sau khi chọn ô theo CDF, thuật toán rút vị trí bên trong ô. Phân bố trong từng ô được xấp xỉ bằng hằng số theo các tọa độ này. Tổng CDF bằng 1 chỉ có nghĩa trọng số **trong miền đang giữ** đã được chuẩn hóa; ngoài `Rmax` vẫn còn một phần xác suất.

`seed`, ID và số chiều cần rút quyết định giá trị ngẫu nhiên. Hash số nguyên dùng 23 bit cao và cộng nửa khoảng để giá trị `float` trong khoảng mở `(0,1)`. Bộ lấy mẫu đảo CDF không cần lặp thử rồi loại mẫu; một bản ghi NaN hoặc thiếu ID phải khiến ứng dụng từ chối kết quả sai, không chèn điểm tại gốc để đủ N.

Clipping chỉ quyết định điểm nào nhìn thấy. Đầu dò công bố cả số nằm trong vùng, số nhìn thấy và số thuộc giao hai tập; tỷ lệ toàn đám mây luôn lấy **tất cả** mẫu hợp lệ trong miền làm mẫu số.
