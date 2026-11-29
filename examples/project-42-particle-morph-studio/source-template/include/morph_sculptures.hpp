#pragma once

#include "morph_mesh_types.hpp"
#include "geometry41/sweep_frames.hpp"
#include "obj21/obj-parser.hpp"
#include "ship-palette.hpp"
#include <filesystem>
#include <fstream>

namespace morph {

// Cùng một phép co giãn cho ba trục: thân tàu không bị phồng khi đưa lên bàn trưng bày.
inline void fitSculpture(Mesh &mesh, double span) {
    if (mesh.vertices.empty())
        throw std::invalid_argument("Cannot frame an empty sculpture");
    Vec3 low = mesh.vertices.front();
    Vec3 high = low;
    for (const Vec3 point : mesh.vertices) {
        low = {std::min(low.x, point.x), std::min(low.y, point.y), std::min(low.z, point.z)};
        high = {std::max(high.x, point.x), std::max(high.y, point.y), std::max(high.z, point.z)};
    }
    const Vec3 center = (low + high) * 0.5;
    const Vec3 extent = high - low;
    const double width = std::max({extent.x, extent.y, extent.z});
    if (!(width > 1e-9))
        throw std::invalid_argument("Cannot frame a zero-size sculpture");
    for (Vec3 &point : mesh.vertices)
        point = (point - center) * (span / width);
}

// Giữ nguyên đường xoắn và tiết diện từ Project 41. Hai góc chỉ đặt vật lên giá.
inline Mesh shellSculpture() {
    auto settings = geometry::presetSettings(geometry::SurfaceKind::shell);
    settings.uSegments = 96;
    settings.vSegments = 32;
    const auto frames = geometry::buildSweepFrames(settings);
    Mesh mesh;
    for (int row = 0; row <= settings.uSegments; ++row) {
        for (int column = 0; column < settings.vSegments; ++column) {
            const auto p = geometry::sampleSweep(frames, row, tau * column / settings.vSegments, false).position;
            const double y = std::cos(-0.85) * p.y - std::sin(-0.85) * p.z;
            const double z = std::sin(-0.85) * p.y + std::cos(-0.85) * p.z;
            mesh.vertices.push_back({std::cos(-0.41) * p.x - std::sin(-0.41) * y,
                                     std::sin(-0.41) * p.x + std::cos(-0.41) * y, z});
        }
    }
    for (int row = 0; row < settings.uSegments; ++row) {
        const double u = (row + 0.5) / settings.uSegments;
        const double rib = 0.5 + 0.5 * std::cos(tau * 11.0 * u);
        Vec3 pigment{1.0, 0.86, 0.62};
        if (rib > 0.87)
            pigment = {0.76, 0.39, 0.20};
        else if (rib > 0.68)
            pigment = {0.95, 0.65, 0.36};
        if (row >= settings.uSegments - 2)
            pigment = {1.0, 0.91, 0.73};
        for (int column = 0; column < settings.vSegments; ++column) {
            const auto a = static_cast<std::uint32_t>(row * settings.vSegments + column);
            const auto b = static_cast<std::uint32_t>(row * settings.vSegments + (column + 1) % settings.vSegments);
            const auto step = static_cast<std::uint32_t>(settings.vSegments);
            mesh.triangles.push_back({a, b, a + step});
            mesh.triangles.push_back({b, b + step, a + step});
            mesh.facePigments.push_back(pigment);
            mesh.facePigments.push_back(pigment);
        }
    }
    fitSculpture(mesh, 3.75);
    return mesh;
}

// Ưu tiên assets đi kèm file chạy; CMake cũng cung cấp đường dẫn cho CTest không mở cửa sổ.
inline std::filesystem::path &sculptureDirectory() {
#ifdef COURSE_ASSET_DIRECTORY
    static std::filesystem::path directory = COURSE_ASSET_DIRECTORY;
#else
    static std::filesystem::path directory = "assets";
#endif
    return directory;
}

inline Mesh kestrelSculpture() {
    const auto path = sculptureDirectory() / "low-poly-rocket.obj";
    std::ifstream geometryFile(path);
    std::ifstream pigmentFile(path);
    if (!geometryFile || !pigmentFile)
        throw std::runtime_error("Missing Project 34 asset: " + path.string());
    // [snippet borrowed-kestrel]
    const auto loaded = obj21::parseObj(geometryFile);
    if (!loaded.hasRenderableMesh())
        throw std::runtime_error("Kestrel OBJ has invalid geometry");
    const auto pigments = ship::readFaceColors(pigmentFile);
    // [/snippet borrowed-kestrel]
    Mesh mesh;
    for (const auto p : loaded.mesh.positions)
        mesh.vertices.push_back({p.x, p.y, p.z});
    for (const auto &triangle : loaded.mesh.triangles) {
        const auto &vertices = triangle.indices;
        mesh.triangles.push_back({static_cast<std::uint32_t>(vertices[0]),
                                  static_cast<std::uint32_t>(vertices[1]),
                                  static_cast<std::uint32_t>(vertices[2])});
        if (triangle.sourceFace >= pigments.size() || !pigments[triangle.sourceFace])
            throw std::runtime_error("Kestrel triangle lacks its authored material");
        const auto color = *pigments[triangle.sourceFace];
        mesh.facePigments.push_back({color[0], color[1], color[2]});
    }
    fitSculpture(mesh, 4.30);
    return mesh;
}
} // namespace morph
