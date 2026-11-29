#pragma once

#include "morph_mesh_types.hpp"

namespace morph {

// La bàn ánh sáng không quay theo camera. Hai mặt nghiêng vì thế vẫn khác màu khi orbit.
inline Vec3 lightSurface(Vec3 pigment, Vec3 normal) {
    static const Vec3 lamp = unit({-0.38, 0.79, -0.48});
    static const Vec3 bounce = unit({0.75, 0.18, 0.68});
    const double key = std::max(0.0, dot(normal, lamp));
    const double fill = std::max(0.0, dot(normal, bounce));
    const double light = 0.40 + 0.57 * (std::round(key * 6.0) / 6.0) + 0.12 * fill;
    return pigment * light + Vec3{0.0, 0.018, 0.034} * (1.0 - key);
}

// RGB666 và 4 bit histogram cần 22 bit, vẫn nằm trong phần nguyên chính xác của float.
inline float surfaceCode(Vec3 color, std::size_t bin) {
    const auto channel = [](double value) {
        return static_cast<unsigned>(std::lround(63.0 * std::clamp(value, 0.0, 1.0)));
    };
    const unsigned rgb = (channel(color.x) * 64U + channel(color.y)) * 64U + channel(color.z);
    return static_cast<float>(rgb * 16U + static_cast<unsigned>(bin));
}

inline std::size_t surfaceBin(float code) {
    return static_cast<std::uint32_t>(code) & 15U;
}

} // namespace morph
