#pragma once

#include "obj21/obj-parser.hpp"
#include "ship-palette.hpp"

#include <algorithm>
#include <filesystem>
#include <fstream>
#include <stdexcept>
#include <vector>

namespace wake {

// Runtime installs have an assets/ directory next to the executable. Source builds
// and learner tests can use the same OBJ directly from the extracted project.
inline std::filesystem::path shipAsset(const std::filesystem::path& runtimeAssets) {
    const std::filesystem::path name = "low-poly-rocket.obj";
    if (!runtimeAssets.empty() && std::filesystem::is_regular_file(runtimeAssets / name)) {
        return runtimeAssets / name;
    }
#ifdef COURSE_ASSET_DIRECTORY
    const std::filesystem::path source = std::filesystem::path(COURSE_ASSET_DIRECTORY) / name;
    if (std::filesystem::is_regular_file(source))
        return source;
#endif
    return std::filesystem::path("assets") / name;
}

// Pack the triangles once. The simulation moves this mesh without reloading it.
inline std::vector<float> shipVertices(const std::filesystem::path& runtimeAssets = {}) {
    const auto file = shipAsset(runtimeAssets);
    std::ifstream input(file);
    if (!input)
        throw std::runtime_error("Cannot open the Kestrel OBJ: " + file.string());
    const auto model = obj21::parseObj(input);
    if (!model.hasRenderableMesh())
        throw std::runtime_error("Invalid Kestrel OBJ: " + file.string());

    input.clear();
    input.seekg(0);
    const auto colors = ship::readFaceColors(input);
    const auto& positions = model.mesh.positions;
    auto low = positions.front();
    auto high = low;
    for (const auto& vertex : positions) {
        low.x = std::min(low.x, vertex.x);
        low.y = std::min(low.y, vertex.y);
        low.z = std::min(low.z, vertex.z);
        high.x = std::max(high.x, vertex.x);
        high.y = std::max(high.y, vertex.y);
        high.z = std::max(high.z, vertex.z);
    }
    if (high.z <= low.z)
        throw std::runtime_error("Kestrel has no length: " + file.string());

    const auto center = (high + low) * 0.5;
    const double scale = 1.10 / (high.z - low.z);
    std::vector<float> vertices;
    vertices.reserve(model.mesh.triangles.size() * 3 * 6);
    for (const auto& triangle : model.mesh.triangles) {
        if (triangle.sourceFace >= colors.size() || !colors[triangle.sourceFace]) {
            throw std::runtime_error("Missing Kestrel face color: " + file.string());
        }
        const auto& tint = *colors[triangle.sourceFace];
        for (const auto index : triangle.indices) {
            // In Project 34 the nose faces -Z. Rotate about Y to face +X;
            // the wing span, height, triangle winding and palette stay intact.
            const auto p = (positions[index] - center) * scale;
            vertices.insert(vertices.end(), {float(-p.z), float(p.y), float(p.x), tint[0], tint[1], tint[2]});
        }
    }
    return vertices;
}

} // namespace wake
