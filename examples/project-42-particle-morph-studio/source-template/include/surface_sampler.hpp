#pragma once

#include "morph_mesh.hpp"
#include "morph_material.hpp"

namespace morph {

constexpr std::size_t histogramBins = 16;
enum class Sampling { area,
                      triangleBiased };

// [snippet face-area]
inline double triangleArea(Vec3 a, Vec3 b, Vec3 c) {
    return 0.5 * length(cross(b - a, c - a));
}
// [/snippet face-area]

// Two independent uniforms become three non-negative weights whose sum is one.
// [snippet triangle-weights]
inline std::array<double, 3> barycentric(double u, double v) {
    if (!std::isfinite(u) || !std::isfinite(v) || u < 0.0 || u > 1.0 || v < 0.0 || v > 1.0)
        throw std::invalid_argument("Barycentric random inputs must lie in [0,1]");
#if LAB_CHECKPOINT >= 2
    const double root = std::sqrt(u);
    return {1.0 - root, root * (1.0 - v), root * v};
#else
    // Mốc đầu cố ý dồn mẫu về đỉnh A. Bài 02 sửa lỗi này bằng căn bậc hai.
    return {1.0 - u, u * (1.0 - v), u * v};
#endif
}
// [/snippet triangle-weights]

struct SurfacePoint {
    Vec3 position;
    std::uint32_t triangle{};
    std::size_t bin{};
    float ink{};
};

class AreaDistribution {
    public:
    explicit AreaDistribution(const Mesh &mesh) {
        if (mesh.triangles.empty() || mesh.triangles.size() > 20000)
            throw std::invalid_argument("A distribution needs a bounded non-empty triangle mesh");
        triangleInks_.resize(mesh.triangles.size());
        for (std::size_t index = 0; index < mesh.triangles.size(); ++index) {
            const auto &triangle = mesh.triangles[index];
            for (const auto vertex : triangle) {
                if (vertex >= mesh.vertices.size() || !finite(mesh.vertices[vertex]))
                    throw std::invalid_argument("Mesh contains an invalid vertex or index");
            }
            const double area = triangleArea(mesh.vertices[triangle[0]], mesh.vertices[triangle[1]], mesh.vertices[triangle[2]]);
            if (!std::isfinite(area))
                throw std::invalid_argument("Triangle area is non-finite");
            // [snippet area-intervals]
            if (area <= 1e-12)
                continue;
            total_ += area;
            triangles_.push_back(static_cast<std::uint32_t>(index));
            cumulative_.push_back(total_);
            // [/snippet area-intervals]
            const double centroidY = (mesh.vertices[triangle[0]].y + mesh.vertices[triangle[1]].y + mesh.vertices[triangle[2]].y) / 3.0;
            const double band = std::floor((centroidY + 2.2) / 4.4 * static_cast<double>(histogramBins));
            const auto bin = static_cast<std::size_t>(std::clamp(band, 0.0, static_cast<double>(histogramBins - 1)));
            Vec3 pigment{0.69, 0.83, 0.82};
            if (!mesh.facePigments.empty())
                pigment = mesh.facePigments.at(index);
            const Vec3 a = mesh.vertices[triangle[0]];
            const Vec3 normal = unit(cross(mesh.vertices[triangle[1]] - a, mesh.vertices[triangle[2]] - a));
            triangleInks_[index] = surfaceCode(lightSurface(pigment, normal), bin);
            binArea_[bin] += area;
        }
        if (total_ <= 0.0 || !std::isfinite(total_))
            throw std::invalid_argument("Mesh has no finite positive surface area");
        for (double &value : binArea_)
            value /= total_;
    }

    std::uint32_t choose(double u, Sampling mode) const {
        if (!std::isfinite(u) || u < 0.0 || u >= 1.0)
            throw std::invalid_argument("Triangle selection expects a uniform in [0,1)");
#if LAB_CHECKPOINT >= 2
        // [snippet weighted-choice]
        if (mode == Sampling::area) {
            const double threshold = u * total_;
            const auto found = std::upper_bound(cumulative_.begin(), cumulative_.end(), threshold);
            const std::size_t index = static_cast<std::size_t>(found - cumulative_.begin());
            return triangles_[std::min(index, triangles_.size() - 1)];
        }
        // [/snippet weighted-choice]
#else
        (void)mode;
#endif
        // Deliberately biased comparison: every valid triangle receives the same probability.
        const std::size_t index = static_cast<std::size_t>(u * static_cast<double>(triangles_.size()));
        return triangles_[std::min(index, triangles_.size() - 1)];
    }

    SurfacePoint sample(const Mesh &mesh, Random &random, Sampling mode) const {
        const std::uint32_t index = choose(random.uniform(), mode);
        const double u = random.uniform();
        const double v = random.uniform();
        const auto weights = barycentric(u, v);
        const auto &triangle = mesh.triangles[index];
        const Vec3 point = mesh.vertices[triangle[0]] * weights[0] + mesh.vertices[triangle[1]] * weights[1] + mesh.vertices[triangle[2]] * weights[2];
        const float ink = triangleInks_[index];
        return {point, index, surfaceBin(ink), ink};
    }
    const std::array<double, histogramBins> &expected() const {
        return binArea_;
    }
    double totalArea() const {
        return total_;
    }

    private:
    std::vector<std::uint32_t> triangles_;
    std::vector<double> cumulative_;
    std::vector<float> triangleInks_;
    std::array<double, histogramBins> binArea_{};
    double total_{};
};

} // namespace morph
