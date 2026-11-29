#pragma once

#include "morph_math.hpp"
#include <string_view>
#include <vector>

namespace morph {

// Vỏ ốc và tàu là hai vật mẫu; ba mesh còn lại giúp cô lập từng thí nghiệm.
enum class Shape { sphere, torus, knot, shell, kestrel };
inline constexpr std::array<std::string_view, 5> shapeNames{"SPHERE", "TORUS", "KNOT", "SHELL", "KESTREL"};

struct Mesh {
    std::vector<Vec3> vertices;
    std::vector<std::array<std::uint32_t, 3>> triangles;
    std::vector<Vec3> facePigments{};
};

inline std::string_view shapeName(Shape shape) {
    return shapeNames.at(static_cast<std::size_t>(shape));
}

} // namespace morph
