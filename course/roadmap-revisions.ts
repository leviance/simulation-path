import type { ProjectRevision } from "./types";

// Keep the revision until the replacement has been built and accepted.
// Replacement slugs preserve links; optional acceptance notes are internal to the editorial team.
const previousMolecularPart = "MÔ PHỎNG PHÂN TỬ TỪ 2 HẠT TỚI HÀNG TRIỆU HẠT";

function landscapeRevision(
  previousTitle: string,
  outcome: string,
  question: string,
  action: string,
  concept: string,
  workload: string,
): ProjectRevision {
  return {
    previousTitle,
    previousPart: "VOXEL WORLD KIỂU MINECRAFT",
    summary: outcome,
    outcome,
    question,
    interactions: [action],
    concepts: [concept],
    prerequisites:
      "C++/SDL3, camera và mesh. Mỗi mốc giải thích phần mới trên cùng chuyến đi trong thế giới voxel.",
    workload,
  };
}

export const roadmapRevisions: Readonly<Record<string, ProjectRevision>> = {
  "38": {
    previousTitle: "Buồng hạt tích điện 3D",
    previousSlug: "charged-particle-chamber",
    replacement: { slug: "kestrel-dust-wake" },
    summary: "Lái Kestrel xuyên qua một màn bụi đứng yên, dừng tàu rồi nhìn lại.",
    outcome: "Đám bụi mở thành một lối đi. Khi tàu dừng lại, hạt đã bị đẩy vẫn tiếp tục trôi.",
    question: "GPU phải giữ lại điều gì để bụi còn trôi khi tàu đã đi khỏi?",
    interactions: ["Lái tàu, dừng lại rồi xoay camera.", "Chạy lại cùng seed, tạm dừng và bước từng nhịp."],
    concepts: ["Vị trí và vận tốc qua nhiều khung hình.", "Compute và renderer cùng dùng một SSBO."],
    prerequisites: "Vector, camera và compute shader ở Project 37; ZIP đã kèm tàu của Project 34.",
    workload: "Ít nhất một triệu hạt độc lập được cập nhật và vẽ thật trên GPU.",
  },
  "40": {
    previousTitle: "“Thành phố hạt” trên GPU: xây grid và tìm hàng xóm song song",
    replacement: {
      slug: "cloth-workshop",
    },
    summary:
      "Kéo một góc vải, ghim nó lại rồi thả tấm vải phủ lên vật thể; quan sát nếp gấp và tiếp xúc trong không gian 3D.",
    outcome:
      "Một xưởng vải 3D có bề mặt liền mạch, topology đọc được và tương tác kéo/ghim/thả. Debug constraint, contact và grid bổ trợ cho cảnh vải.",
    question: "Làm sao một lưới điểm trở thành tấm vải có thể gấp, kéo và phủ lên vật thể?",
    interactions: [
      "Kéo, ghim, bỏ ghim và thả vải lên vật thể.",
      "Chọn preset, chỉnh độ mềm và đối chiếu trước/sau.",
      "Pause, Reset, single-step; xem mesh, contact và sai số constraint.",
    ],
    concepts: [
      "Constraint solver, compliance, lịch cập nhật song song và residual.",
      "Spatial grid 3D, tiếp xúc và GPU rendering của một bề mặt.",
    ],
    prerequisites:
      "Vector, camera, timestep và compute; constraint được chuẩn bị tại chỗ hoặc nối từ Project 25, grid từ Project 28 được mở rộng rõ sang 3D.",
    workload:
      "Mục tiêu: ít nhất 100.000 đỉnh vải động và toàn bộ constraints được xử lý trên GPU; 1 triệu đỉnh là mở rộng. Đếm riêng đỉnh ghim, contacts và các pass.",
  },
  "41": {
    previousTitle: "Hai “nguyên tử” hút và đẩy nhau: trực quan hóa Lennard–Jones",
    previousPart: previousMolecularPart,
    replacement: {
      slug: "geometry-workshop",
      acceptanceNote:
        "Bạn có thể học, thử Canvas và tải mã nguồn Xưởng hình học 3D. Thao tác kéo và buông chuột ngoài cửa sổ C++ vẫn chờ kiểm trực tiếp.",
    },
    summary:
      "Kéo tham số để tạo vỏ ốc, dải Möbius và nút thắt; soi wireframe, normals rồi xuất mesh do chính bạn sinh ra.",
    outcome:
      "Một xưởng tạo hình 3D: công thức thay đổi thì bề mặt đang có ánh sáng cũng thay đổi. Có preset, kiểm đường nối và xuất OBJ hoặc mesh đơn giản.",
    question: "Một công thức biến thành bề mặt có ánh sáng như thế nào?",
    interactions: [
      "Chọn torus, vỏ ốc/ống xoắn, dải Möbius hoặc torus knot.",
      "Chỉnh tham số và resolution; xem UV, wireframe, tangent/normal.",
      "Xoay, pan, zoom và xuất mô hình.",
    ],
    concepts: [
      "Tham số u/v, lấy mẫu curve/surface, seam, winding và topology.",
      "Frame dọc curve, tangent/normal, dirty flags và giữ mesh hợp lệ gần nhất.",
    ],
    prerequisites:
      "Vector, camera và nền graphics; frame dọc curve được giải thích, không bắt học quaternion trước.",
    workload:
      "Mục tiêu: một preset có ít nhất 65.536 vertices thật; hiển thị số vertex, triangle và dung lượng mesh.",
  },
  "42": {
    previousTitle: "Hộp khí 1.000 hạt: Molecular Dynamics CPU đầu tiên",
    previousPart: previousMolecularPart,
    replacement: {
      slug: "particle-morph-studio",
    },
    summary:
      "Cho hơn một triệu hạt rời vỏ ốc xoắn của Project 41 để dựng lại tàu Kestrel của Project 34. Bạn có thể dừng, tua ngược hoặc thay cả hai mô hình.",
    outcome:
      "Một xưởng điêu khắc bằng hạt. Giữ nguyên hai mô hình và dừng ở giữa lượt biến hình: chỉ cần đổi đích đến của từng hạt là đường bay giữa hai hình đã khác.",
    question: "Làm sao dàn đều hạt trên cánh tàu, và vì sao hai lượt có cùng hình đầu, hình cuối mà trông vẫn khác nhau?",
    interactions: [
      "Chọn hai mô hình, N và seed; scrub, đảo chiều hoặc lặp quá trình.",
      "Đổi cách sampling, ghép điểm và đường nội suy để đối chiếu A/B.",
      "Chạy/hủy bước chuẩn bị mà không làm mất kết quả hợp lệ trước đó.",
    ],
    concepts: [
      "Triangle area, weighted CDF và barycentric sampling.",
      "Correspondence, interpolation/easing, GPU update/draw và chi phí chuẩn bị dữ liệu.",
    ],
    prerequisites:
      "Mesh/camera và compute; có thể dùng mesh từ Project 41 nhưng mỗi gói vẫn chạy độc lập.",
    workload:
      "Mục tiêu: ít nhất 1 triệu hạt được cập nhật và vẽ thật trên GPU; 5 triệu là mở rộng.",
  },
  "43": {
    previousTitle: "Hộp phân tử tuần hoàn: hạt đi ra một phía và quay lại phía đối diện",
    previousPart: previousMolecularPart,
    replacement: {
      slug: "mandelbulb-explorer",
    },
    summary:
      "Chọn một nếp gấp trên Mandelbulb, tiến sát rồi xoay quanh chỗ vừa chọn. Từ toàn khối tới những gờ nhỏ bên trong, mỗi khung hình đều được tính lại từ cùng một phép lặp.",
    outcome:
      "Một đài quan sát fractal 3D: ngắm hình dưới ánh sáng xiên, rồi giữ nguyên camera và xem từng tia phải tính bao nhiêu bước mới dựng được bức ảnh ấy.",
    question: "Giữa một gờ sáng và một khe tối, vùng nào khiến GPU phải tính nhiều hơn? Làm sao kiểm tra mà không đoán qua màu sắc?",
    interactions: [
      "Orbit, pan, zoom và đổi power, bailout, iteration/step budget.",
      "So sánh chất lượng hình với heatmap số bước và chi phí.",
      "Hủy refinement khi đổi camera; phân biệt preview với ảnh tính hoàn chỉnh.",
    ],
    concepts: [
      "Spherical-power recurrence, escape và distance estimate, khác SDF chính xác.",
      "Precision, epsilon, bảo vệ NaN và progressive tiled refinement.",
    ],
    prerequisites:
      "Vector/camera và ray marching từ Project 36; recurrence và distance estimate được giải thích qua hình đang dựng.",
    workload:
      "Mục tiêu: ảnh tính đầy đủ ít nhất 960×540; công bố pixels, ray steps và iterations, không hứa chi tiết vô hạn.",
  },
  "44": {
    previousTitle: "Danh sách hàng xóm có vùng đệm: không tìm lại mọi cặp ở mỗi bước",
    previousSlug: "neighbor-list-skin",
    previousPart: previousMolecularPart,
    replacement: {
      slug: "volume-sculptor",
    },
    summary:
      "Dùng cọ 3D để nặn, khoét lỗ và ghép khối; xem lát cắt bên trong rồi xuất bề mặt thành mesh.",
    outcome:
      "Một công cụ điêu khắc thể tích có cọ thêm/bớt vật liệu, undo/redo và bề mặt được dựng lại từ dữ liệu vừa chỉnh; không chỉ là đổi vài primitive có sẵn.",
    question: "Làm sao một mảng số biến thành vật thể có lỗ và bề mặt cong?",
    interactions: [
      "Chỉnh bán kính/độ mạnh của cọ; nặn, khoét và nối khối.",
      "Undo/redo, xem slice, wireframe và gradient normals.",
      "Xuất mesh; hủy tác vụ và giữ kết quả hợp lệ khi vượt capacity.",
    ],
    concepts: [
      "Scalar grid, world-grid mapping, brush/falloff và dirty regions.",
      "Edge interpolation, topology, gradient normals và GPU count/scan/emit.",
    ],
    prerequisites:
      "Graphics, camera và compute/scan; gradient và picking được hướng dẫn tại chỗ, không giấu prerequisite ở Project 48/52.",
    workload:
      "Mục tiêu: ít nhất 128×128×128 scalar samples; đếm riêng samples, cells và triangles, kiểm capacity trước khi xuất mesh.",
  },
  "45": {
    previousTitle: "Molecular Lab GPU: tăng từ 100.000 tới mục tiêu 5 triệu hạt",
    previousSlug: "molecular-lab-gpu",
    previousPart: previousMolecularPart,
    replacement: {
      slug: "atomic-playground",
    },
    summary:
      "Trong Bàn soi orbital, bắt đầu từ hai thùy và vành xích đạo của 3dz², rồi cắt qua tâm 2s để tìm vùng nút. Cả hai hình đều được lấy mẫu và dựng trực tiếp trên GPU.",
    outcome:
      "Tự dựng và điều khiển đám mây một triệu mẫu. Nhìn cùng một lát ở hai góc, kiểm bằng đầu dò và so hai orbital ở cùng thang. Công thức mật độ đã có; phần bạn viết là lấy mẫu, dựng hình và đo phân bố.",
    question: "Khoảng tối này thật sự là vùng nút, hay chỉ do cách ta chiếu cả đám mây lên màn hình?",
    interactions: [
      "Chọn orbital, N/seed và cách hiển thị; orbit, pan, zoom.",
      "Cắt lớp, đặt vùng đo và so histogram/phân bố với reference.",
      "Lưu/mở cấu hình nhỏ; hủy sampling mà vẫn giữ cloud hợp lệ trước đó.",
    ],
    concepts: [
      "Generic weighted sampling, chuẩn hóa PDF/CDF và kiểm sai số phân bố.",
      "GPU buffers/job lifecycle, rendering, memory và performance; không suy lý thuyết lượng tử.",
    ],
    prerequisites:
      "Camera/graphics, compute và sampling được chuẩn bị tại chỗ hoặc từ Project 42; catalog density C++/GLSL có nguồn và fixtures được cung cấp.",
    workload:
      "Mục tiêu: ít nhất 1 triệu mẫu vị trí hợp lệ; đây không phải 1 triệu electron tương tác. 5 triệu mẫu là mở rộng.",
  },
  "46": {
    previousTitle: "Hộp cát số: cát rơi, nước giả và cellular automata",
    replacement: {
      slug: "falling-sand",
    },
    summary: "Mở cửa xả trong khay, nhìn nước xanh qua từng bậc rồi dùng bút chặn dòng hoặc thả cát. Từ bốn loại ô và vài luật đổi chỗ, bạn có một mô phỏng chơi được ngay.",
    outcome:
      "Một khay C++/SDL3 512×320 có cửa ngăn nước bên trái và bể chứa cát bên phải. Bạn có thể thay đổi thành khay, tiến từng nhịp và đếm nước trong bể.",
    question: "Khi nhấn N, ô nước sát cửa sẽ đi đâu? Nếu mở rồi chặn lại cửa ấy, trong khay có mất đi ô nước nào không?",
    interactions: [
      "Vẽ hoặc tẩy tường, thả cát và nước. Cho chạy, dừng, tiến một nhịp hoặc đổi tốc độ.",
      "Mở cửa, xem ô vừa đổi chỗ; đặt lại cùng cảnh và cùng thứ tự quét để so sánh.",
    ],
    concepts: [
      "Grid, material rules, moved mask và cập nhật tại chỗ có thứ tự.",
      "Fixed tick, RGBA/pitch, streaming texture, fixtures và benchmark hữu hạn.",
    ],
    prerequisites: "Window/renderer/input từ Project 01–04; không cần OpenGL hoặc Project 45.",
    workload: "Final 512×320 = 163.840 ô thực sự được cập nhật/vẽ; 96×64 chỉ là bước học ban đầu.",
  },
  "47": {
    previousTitle: "Tấm kim loại nóng: nhiệt lan từ nơi bạn click ra toàn mặt phẳng",
    replacement: {
      slug: "heat-plate",
    },
    summary:
      "Tô nóng/lạnh lên tấm, chọn nguồn giữ nhiệt và dùng slider D/dt để quan sát khuếch tán hoặc bất ổn số.",
    outcome:
      "Công cụ C++/SDL3 192×192 ô có hai kiểu biên, heater, probe, gallery, thí nghiệm có giới hạn và chế độ xem sạch.",
    question:
      "Một công thức trao đổi giữa các ô tạo ra quá trình lan nhiệt thế nào, và vì sao dt quá lớn làm nghiệm sai?",
    interactions: [
      "Tô bằng chuột/phím, chỉnh D/dt, pause/step/reset/clear.",
      "Chọn biên, heater, cảnh mẫu, độ phân giải và probe; chủ động bật thí nghiệm bất ổn.",
    ],
    concepts: [
      "Laplacian, explicit Euler, double buffer và điều kiện ổn định.",
      "Nguồn/biên, nghiệm rời rạc/PDE, refinement, texture/pitch và đo chi phí hữu hạn.",
    ],
    prerequisites:
      "Window/input/grid từ Project 01–04; sai phân và mô hình nhiệt được giải thích tại chỗ, không cần OpenGL.",
    workload:
      "Final 192×192 = 36.864 ô cập nhật/vẽ thật; 128/192/256 cùng miền cách nhiệt 96×96, 32×32 chỉ là lưới học.",
  },
  "48": {
    previousTitle: "Bản đồ gió: nhìn thấy gradient, divergence và curl",
    replacement: {
      slug: "wind-map",
    },
    summary:
      "Đọc một trường gió bằng mũi tên, các toán tử số và tracer cùng đi theo dữ liệu trên lưới.",
    outcome:
      "Công cụ C++/SDL3 có preset, gradient riêng, divergence/curl, inspector, legend, vệt tracer và xoáy tương tác.",
    question: "Độ dốc của scalar, dòng ra ròng và xu hướng quay cục bộ khác nhau ở đâu?",
    interactions: [
      "Chọn overlay/preset, kéo xoáy hoặc đặt bằng bàn phím.",
      "Pause/step/reset, bật tắt tracer, xem sạch và tinh lưới.",
    ],
    concepts: [
      "Gradient, divergence, curl và sai phân hai phía/một phía.",
      "Bilinear, midpoint RK2, thời gian mô hình và oracle giải tích.",
    ],
    prerequisites:
      "SDL/input/vector 2D; sai phân và nội suy được giải thích tại chỗ. Không cần OpenGL hoặc solver chất lưu.",
    workload:
      "Final 65×49 = 3.185 mẫu thật, có 129×97; 221 glyph và 128 tracer. 33×25 chỉ là lưới học.",
  },
  "49": {
    previousTitle: "Khói bị chuột khuấy: Stable Fluids 2D từng bước",
    replacement: {
      slug: "stable-fluids",
    },
    summary:
      "Từ vệt khói đứng yên tới hai luồng khói trắng cuộn trong hộp, với MAC, advection và pressure solver tự viết.",
    outcome:
      "Buồng khói C++/SDL3 có click thêm khói, drag khuấy, brush riêng, các lớp debug và xem sạch. Mặc định 128×128; tùy chọn 256×256 giữ dải khói mảnh hơn.",
    question:
      "Vì sao một vệt khói uốn thành dòng khi kéo chuột, và pressure thực sự sửa vận tốc thế nào?",
    interactions: [
      "Click thêm khói, drag chỉ khuấy; Paint/Erase/Probe và bàn phím tương đương.",
      "Pause/step/reset, preset/lưới, tracer màu, so Jacobi/CG/PCG và kiểm ca chuẩn riêng.",
    ],
    concepts: [
      "MAC, bilinear/RK2, viscosity và pressure Poisson với boundary nhất quán.",
      "Jacobi/CG/multigrid, MacCormack có limiter, confinement, residual và ngân sách timestep/work.",
    ],
    prerequisites:
      "SDL/input/grid từ 01–05, trường và sai phân từ 47–48; Poisson/CG được giải thích tại chỗ, không cần GPU.",
    workload:
      "128² = 16.384 ô/33.024 cạnh; 256² = 65.536 ô/131.584 cạnh thật. Dt=1/60, PCG≤384 vòng; báo thời gian bỏ qua khi quá tải.",
  },
  "50": {
    previousTitle: "Bể nước bằng hạt: SPH 2D có thể đổ và va vào thành",
    replacement: {
      slug: "sph-water",
    },
    summary: "Xây bể nước 5.000 hạt SPH thật, đổ nước, tạo sóng và kéo vật cản.",
    outcome:
      "Ứng dụng C++/SDL3 có dam-break, mặt nước từ hạt, vòi, vật cản kinematic, slider và các lớp density/pressure/speed.",
    question:
      "Các hạt làm thế nào để cùng tạo thành một khối nước chảy được, thay vì chỉ là bóng nảy?",
    interactions: [
      "Pour/spawn, kéo vật cản bằng chuột hoặc keyboard.",
      "Pause/step/reset, đổi N và tham số; đọc dữ liệu/kiểm ca chuẩn riêng.",
    ],
    concepts: [
      "Cubic spline 2D, summation density, EOS và lực pressure/viscosity từ hàng xóm.",
      "Uniform grid, timestep thích nghi, boundary samples, mass và sai số mô hình.",
    ],
    prerequisites:
      "SDL/input/world space, vector và integration; kernel/grid được giải thích tại chỗ, không buộc học projection ở 49.",
    workload:
      "Bản chuẩn 5.000 hạt; 1.000 để học, 10.000 mở rộng. Capacity 12.000, dt≤0,001 s; không hạ dữ liệu để giả FPS.",
  },
  "51": {
    previousTitle: "Khối nước 3D trên GPU: SPH hàng trăm nghìn tới hàng triệu hạt",
    replacement: {
      slug: "sph-water-gpu",
    },
    summary: "Dựng bể nước SPH 3D thật trên GPU, nhìn dòng chảy từ nhiều phía và đo từng pass.",
    outcome:
      "Bể nước C++/SDL3/OpenGL có mặt nước dựng từ depth/thickness của hạt SPH, camera orbit, quả cầu có thể kéo, profiler và thống kê mô hình tách riêng.",
    question:
      "Làm sao hàng trăm nghìn hạt vừa tạo thành khối nước, vừa được tính lực và vẽ mà không đưa state về CPU mỗi frame?",
    interactions: [
      "Orbit/zoom, pause/step/reset và chọn N.",
      "Chuyển lớp quan sát sạch/density/pressure/speed, xem profiler và kiểm ca chuẩn nhỏ.",
    ],
    concepts: [
      "Kernel SPH 3D, SSBO/std430, density/force/integration và boundary.",
      "CSR grid, scan/reduction nhiều workgroup, barrier/fence và giới hạn tài nguyên.",
    ],
    prerequisites:
      "SPH 2D ở 50, nền camera và OpenGL/compute; giải thích lại kernel/đơn vị 3D và dữ liệu qua các pass tại chỗ.",
    workload:
      "Tối thiểu 100.000 hạt thật; 500.000/một triệu là mở rộng theo phần cứng, không dùng oracle nhỏ để thay mốc nghiệm thu.",
  },
  "52": {
    previousTitle: "Bắn tia vào hình học: chọn điểm chạm plane, sphere, box và triangle",
    replacement: {
      slug: "ray-intersections",
    },
    summary:
      "Ngắm bắn vào bốn primitive, đổi góc nhìn và kiểm tra điểm chạm cùng pháp tuyến trong không gian 3D.",
    outcome:
      "Công cụ C++/SDL3 có bề mặt và chiều sâu, camera quan sát độc lập, cửa sổ ngắm và bảng giao điểm ngay trong ứng dụng.",
    question:
      "Làm sao xác định bề mặt đầu tiên mà tia chạm, và biết kết quả ấy đúng ngay cả khi tia bắt đầu bên trong vật thể?",
    interactions: [
      "Orbit/pan/zoom, ngắm tia và dịch nguồn.",
      "Chọn và dịch từng primitive, đọc hit/normal/entry/exit.",
      "Pause/reset, preset và kiểm các ca biên.",
    ],
    concepts: [
      "Camera ray, interval, plane/quadratic/slab/Möller–Trumbore.",
      "Nearest surface hit, outward normal, frontFace và kiểm phương trình bề mặt.",
    ],
    prerequisites:
      "SDL/input, vector và camera; renderer CPU được cung cấp, không phụ thuộc volume, CT hoặc GPU compute.",
    workload:
      "Một cảnh tương tác đủ plane, sphere, AABB và triangle; mọi phép giao tự viết và có tests Debug/Release.",
  },
  "53": {
    previousTitle: "Máy cắt lát khối 3D: xem từng lớp mật độ như ảnh CT giả",
    replacement: {
      slug: "volume-slicer",
    },
    summary:
      "Mở một khối scalar thật, cắt theo ba hướng và tìm hiểu mỗi pixel đang đọc từ những voxel nào.",
    outcome:
      "Khối mẫu 128³ có lớp vỏ, các lõi đặc và lỗ khoan; cắt mở trong 3D, ba ảnh XY/XZ/YZ liên kết và inspector tám voxel thật.",
    question: "Một ảnh 2D có thể cho ta biết điều gì về bên trong khối dữ liệu 3D?",
    interactions: [
      "Chọn Mẫu vật/Sphere/Gaussian/Layers/Ramp, đổi 64³/128³ và kéo ba mặt cắt.",
      "Dời điểm chung, so nearest/trilinear, chỉnh window/level, quét/dừng/đặt lại và kiểm dữ liệu.",
    ],
    concepts: [
      "Volume storage, voxel centre, physical spacing và ánh xạ pixel–world–grid.",
      "Nearest/trilinear, chính sách biên, display mapping và oracle độc lập.",
    ],
    prerequisites:
      "SDL texture/input, hệ tọa độ và nội suy; không cần DICOM, OpenGL hoặc kiến thức chụp CT.",
    workload:
      "C++ cuối mặc định 128³ = 2.097.152 Float32 / 8 MiB; 64³ để so sánh. Canvas 64³/128³ thật, không thay ứng dụng C++.",
  },
  "54": {
    previousTitle: "Nhìn xuyên khối sương 3D: Volume Ray Marching bằng fragment shader",
    replacement: {
      slug: "volume-ray-marching",
      acceptanceNote: "Đang làm lại đồ họa; bản hiện tại chưa được nghiệm thu.",
    },
    summary:
      "Đọc volume 128³ bằng shader thật, chuyển ba cách tích lũy và đo cái giá của bước lấy mẫu nhỏ hơn.",
    outcome:
      "Volume Lightbox có viewport lớn, MIP/average/alpha, camera orbit/inside, transfer controls, ray inspector và bảng sai số–thời gian GPU.",
    question: "Cùng một khối dữ liệu, vì sao ba cách gộp mẫu dọc tia tạo ba ảnh khác nhau?",
    interactions: [
      "Orbit/zoom/inside, chọn dataset 64³/128³ và MIP/average/alpha.",
      "Đổi step/sigma/cutoff/palette, chọn ray và tiến từng mẫu; đo/hủy job và mở Showcase.",
    ],
    concepts: [
      "Perspective ray, ray-box interval, texture 3D và sampling tại tâm mẫu.",
      "Length-weighted average, transmittance/front-to-back, transfer, GPU timing và convergence.",
    ],
    prerequisites:
      "SDL/OpenGL từ 33–36, ray từ 52 và scalar volume từ 53; không cần DICOM, CT hoặc solver ánh sáng vật lý.",
    workload:
      "Final mặc định 128³ Float32 / 8 MiB, viewport theo drawable. Kernel benchmark cố định 320×240; Canvas CPU không thay bản C++.",
  },
  "58": {
    ...landscapeRevision(
      "Khối đất 16×16×16: dựng voxel chunk đầu tiên",
      "Một mảnh đất có cỏ, đá, cát và thân cây với họa tiết pixel tự thiết kế; nhìn từ tầm mắt người đi bộ.",
      "Nhìn sát một bờ cỏ, bạn đang thấy một tấm hình hay hàng trăm viên đất thật?",
      "Đi quanh bờ suối, tiến sát vách rồi bật lớp cắt để đọc các ô bên trong.",
      "Mảng 16³, mặt cube, UV và camera phối cảnh.",
      "Một chunk thật; kiểm 4.096 ô, 12 tam giác mỗi block đặc.",
    ),
    replacement: {
      slug: "voxel-chunk",
      acceptanceNote:
        "Bản C++ đã kiểm đủ 4.096 địa chỉ, sáu mặt một block và đường nước qua đủ 16 hàng. Ảnh bờ suối trong bài được chụp từ bản chạy thật.",
    },
  },
  "59": {
    ...landscapeRevision(
      "Ẩn các mặt nằm trong đất: giảm mạnh số tam giác voxel",
      "Đổi cách dựng cùng một vách đá, đếm các mặt biến mất mà không làm thủng bờ suối.",
      "Tại sao bỏ hàng nghìn tam giác mà vách đá không mất một viên nào?",
      "Giữ nguyên camera, đổi cách dựng mặt; đi vòng vào hốc đá và xem mép nước.",
      "Sáu ô kề, biên chunk và đối chiếu tập mặt.",
      "Khối đặc cô lập: 49.152 → 3.072 tam giác; kiểm thêm hốc và hai chunk kề.",
    ),
    replacement: {
      slug: "voxel-hidden-faces",
      acceptanceNote:
        "Kiểm hai chunk đặc ghép nhau: còn 2.560 mặt đơn vị. Hốc đá có cả trần và vách để tự đi vào kiểm từ phía trong.",
    },
  },
  "60": {
    ...landscapeRevision(
      "Chọn, phá và đặt block bằng tia từ camera",
      "Nhìn vào cảnh để đọc vật liệu, tọa độ và khoảng cách; mẫu dò không làm thay đổi thế giới.",
      "Bạn đang nhìn vào thân cây nào, cách mắt bao nhiêu block?",
      "Ngắm vách và trời; bật đường đi của tia, đọc vật liệu và khoảng cách.",
      "Tia phối cảnh, giao hộp, bước 3D DDA và normal mặt đầu tiên.",
      "Đi vài chục block; đối chiếu với ray/AABB trên fixture, hash địa hình bất biến.",
    ),
    replacement: {
      slug: "voxel-ray-editor",
      acceptanceNote:
        "Đã đối chiếu kết quả DDA với phép cắt tia–hộp độc lập, kể cả tia nằm đúng biên. Xoay và ngắm không sửa dữ liệu cũng không dựng lại mesh.",
    },
  },
  "61": {
    ...landscapeRevision(
      "Gộp tường voxel thành mảng lớn: Greedy Meshing",
      "Greedy meshing giảm hình học tĩnh; một cơn gió chung đi qua ngọn cỏ và từng tán cây.",
      "Vì sao gộp được cả vách đá nhưng không nên gộp luôn hai bụi cỏ?",
      "So lưới trước/sau, tăng gió rồi dừng giờ để nhìn gốc và ngọn.",
      "Greedy meshing, UV lặp, neo rễ và trường gió trong tọa độ world.",
      "Hàng nghìn block, 6 quad ở khối đặc; so bộ đếm mesh và độ lệch gốc/ngọn.",
    ),
    replacement: {
      slug: "voxel-greedy-meshing",
      acceptanceNote:
        "Trên khối đặc, sáu quad sau khi gộp phủ đúng các mặt đơn vị ban đầu. Phép kiểm gió đo gốc đứng yên và ngọn lệch theo vị trí.",
    },
  },
  "62": {
    ...landscapeRevision(
      "Thế giới “vô tận”: tải và gỡ chunk khi người chơi di chuyển",
      "Đi hàng trăm block qua vùng được nạp và gỡ; mây vẫn trôi liên tục khi camera qua biên.",
      "Vì sao đi mãi vẫn gặp đất mới mà đám mây kia không nhảy theo từng chunk?",
      "Đi xa, đổi hướng, quay lại; dừng giờ và xoay đầu nhìn mây.",
      "Tọa độ âm, hàng đợi hữu hạn, vòng giữ chunk và gió tầng cao.",
      "Ít nhất 5×5 cột chunk hoạt động; đi hàng trăm block; ghi tài nguyên qua nhiều vòng.",
    ),
    replacement: {
      slug: "voxel-chunk-streaming",
      acceptanceNote:
        "Đã kiểm đi xa, đảo hướng khi hàng đợi còn việc rồi quay về đúng dữ liệu cũ; cửa sổ cần 25 cột và vành giữ không vượt 49.",
    },
  },
  "63": {
    ...landscapeRevision(
      "Đồi núi tự sinh: tạo terrain procedural không seam giữa chunks",
      "Theo một con sông từ hẻm núi qua rừng, bãi cát đến vùng nước mở có sóng nhìn được từ bờ.",
      "Theo con sông này, liệu ta có đến được biển?",
      "Đi từ hẻm núi tới cửa sông; đứng bên một tảng đá để phân biệt dòng chảy và sóng.",
      "Noise theo seed, vùng khí hậu, neo cây, tiếp tuyến dòng và pháp tuyến sóng.",
      "Sinh hàng chục chunk; kiểm đường nối cả địa hình, tán cây lẫn nước ở cùng giờ.",
    ),
    replacement: {
      slug: "voxel-procedural-terrain",
      acceptanceNote:
        "Đã kiểm lòng sông liền qua cửa biển trên seed mẫu, cây và địa hình sinh lại như cũ, normal khớp độ dốc thật của mặt sóng.",
    },
  },
  "64": {
    ...landscapeRevision(
      "Minecraft-like sandbox tối giản của riêng bạn",
      "Đi bộ trong một thế giới do C++/SDL3 dựng; nhìn tuyết rơi theo gió, mây trôi, sóng chạy và ánh sáng đổi theo Mặt Trời.",
      "Nếu buông chuột và đứng yên, điều gì cho biết thế giới vẫn đang sống?",
      "Đi bộ, nhìn tuyết qua tán thông, đổi hướng gió, dừng giờ và so ánh sáng sớm/chiều.",
      "Va chạm voxel, pool hạt trong world-space, đồng hồ cảnh và hướng Mặt Trời.",
      "Đi bộ 10–20 phút trên cùng seed; ghi chunk/hạt/thời gian vẽ và giới hạn máy.",
    ),
    replacement: {
      slug: "voxel-sandbox",
      acceptanceNote:
        "Chuyến đi tự động 10 phút trong bản C++ qua cả năm mốc, sáu vòng và hơn 2.400 block. Số đo không thay cho việc tự thử cảm giác đi bộ.",
    },
  },
};

export const rebuildRevisions = Object.fromEntries(
  Object.entries(roadmapRevisions).filter(([, revision]) => !revision.replacement),
);
