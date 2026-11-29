import type { GlossaryTerm } from "./glossary";

export const chargedParticleGlossaryTerms: GlossaryTerm[] = [
  {
    id: "lorentz-force",
    term: "Lorentz force",
    definition:
      "Lực q(E + v × B) tác dụng lên một hạt mang điện. Điện trường E góp phần ngay cả khi hạt đứng yên; phần do từ trường B phụ thuộc vào vận tốc v. Đảo thứ tự v và B trong tích có hướng sẽ đảo chiều của phần lực này.",
    keywords: "lực điện từ điện trường từ trường charged particle q mass",
  },
  {
    id: "boris-pusher",
    term: "Boris pusher",
    definition:
      "Phương pháp cập nhật vận tốc của hạt mang điện: nhận một nửa xung do điện trường, quay vận tốc do từ trường, rồi nhận nửa xung điện còn lại. Khi chỉ có từ trường, giữ đúng độ lớn vận tốc chưa đủ: sau nhiều bước, hạt vẫn có thể lệch góc so với vị trí đúng trên quỹ đạo.",
    keywords: "integrator full time half step Boris dt convergence",
  },
  {
    id: "gyro-phase-error",
    term: "Gyro phase error",
    definition:
      "Độ lệch góc quay tích lũy so với nghiệm từ trường đều ở cùng thời điểm. Một integrator có thể giữ độ lớn vận tốc nhưng đưa hạt tới sai vị trí trên đường tròn. Kiểm giảm dt tại cùng T và so cả vector vị trí/vận tốc giúp phát hiện lỗi này.",
    keywords: "cyclotron tần số chu kỳ sai số pha quỹ đạo",
  },
  {
    id: "particle-probe",
    term: "Particle probe",
    definition:
      "Bản chụp có giới hạn của một số record GPU để đọc state hoặc vệt quỹ đạo. Probe phải đi kèm ID, generation và simulation time để dữ liệu về trễ không bị gắn nhầm vào state hiện tại. Probe nhỏ không thay phép validation toàn N.",
    keywords: "gather snapshot readback trail history",
  },
];
