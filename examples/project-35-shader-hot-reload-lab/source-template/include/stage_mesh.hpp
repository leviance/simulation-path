#pragma once
#include "pipeline.hpp"
#include <array>
#if LAB_CHECKPOINT >= 1
#include "obj21/obj-parser.hpp"
#include "ship-palette.hpp"
#include <filesystem>
#include <fstream>
#include <stdexcept>
#endif

namespace lab {
struct StageVertex {
    Vec3 position, normal, tint{1, 1, 1};
};

using TriangleList = std::vector<StageVertex>;

// Dùng lại một khối hộp cho bệ và sàn. Mỗi mặt có một pháp tuyến riêng.
inline TriangleList makeBoxMesh() {
    const Vec3 normal[] = {{1, 0, 0}, {-1, 0, 0}, {0, 1, 0}, {0, -1, 0}, {0, 0, 1}, {0, 0, -1}};
    const Vec3 right[] = {{0, 0, -1}, {0, 0, 1}, {1, 0, 0}, {1, 0, 0}, {1, 0, 0}, {-1, 0, 0}};
    const Vec3 up[] = {{0, 1, 0}, {0, 1, 0}, {0, 0, -1}, {0, 0, 1}, {0, 1, 0}, {0, 1, 0}};
    constexpr int signs[4][2] = {{-1, -1}, {1, -1}, {1, 1}, {-1, 1}};
    constexpr int triangle[6] = {0, 1, 2, 0, 2, 3};
    TriangleList vertices;
    for (int face = 0; face < 6; ++face) {
        for (const int corner : triangle) {
            const auto u = scale(right[face], float(signs[corner][0]));
            const auto v = scale(up[face], float(signs[corner][1]));
            vertices.push_back({scale(add(normal[face], add(u, v)), 0.5F), normal[face]});
        }
    }
    return vertices;
}

#if LAB_CHECKPOINT >= 1
inline TriangleList loadShipMesh(const std::filesystem::path& file) {
    std::ifstream input(file);
    if (!input)
        throw std::runtime_error("Cannot open shared ship: " + file.string());
    const auto parsed = obj21::parseObj(input);
    if (!parsed.hasRenderableMesh())
        throw std::runtime_error("Invalid ship geometry: " + file.string());

    input.clear();
    input.seekg(0);
    const auto faceColors = ship::readFaceColors(input);
    const auto& mesh = parsed.mesh;
    auto minimum = mesh.positions.front();
    auto maximum = minimum;
    for (const auto& point : mesh.positions) {
        minimum.x = std::min(minimum.x, point.x);
        maximum.x = std::max(maximum.x, point.x);
        minimum.y = std::min(minimum.y, point.y);
        minimum.z = std::min(minimum.z, point.z);
        maximum.z = std::max(maximum.z, point.z);
    }
    const double length = maximum.z - minimum.z;
    if (length <= 0)
        throw std::runtime_error("The ship must have a nose and a tail");

    // [snippet ship-mesh]
    const obj21::Vec3 origin{(minimum.x + maximum.x) * 0.5, minimum.y, (minimum.z + maximum.z) * 0.5};
    const double factor = shipLength / length;
    TriangleList vertices;
    for (const auto& triangle : mesh.triangles) {
        const auto a = mesh.positions[triangle.indices[0]];
        const auto b = mesh.positions[triangle.indices[1]];
        const auto c = mesh.positions[triangle.indices[2]];
        const auto n = obj21::normalized(obj21::cross(b - a, c - a));
        if (!n)
            throw std::runtime_error("Degenerate triangle in ship");
        if (triangle.sourceFace >= faceColors.size() || !faceColors[triangle.sourceFace]) {
            throw std::runtime_error("Missing ship face color");
        }
        const auto& tint = *faceColors[triangle.sourceFace];
        for (const auto index : triangle.indices) {
            const auto p = (mesh.positions[index] - origin) * factor;
            vertices.push_back({{float(p.x), float(p.y), float(p.z)}, {float(n->x), float(n->y), float(n->z)}, {tint[0], tint[1], tint[2]}});
        }
    }
    return vertices;
    // [/snippet ship-mesh]
}
#endif
} // namespace lab
