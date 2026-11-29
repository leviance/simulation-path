#pragma once

#include "wake_ship.hpp"

#include <array>
#include <cmath>
#include <set>
#include <stdexcept>

// Check the packaged mesh, not a test-only rendering of the spacecraft.
inline void checkWakeShipAsset() {
    const auto vertices = wake::shipVertices();
    if (vertices.size() != 102 * 3 * 6)
        throw std::runtime_error("Kestrel must have the 102 triangles from Project 34");

    float tail = vertices.front();
    float nose = tail;
    float lowest = vertices[1];
    float highest = lowest;
    float wing = 0.0F;
    std::set<std::array<float, 3>> palette;
    for (std::size_t i = 0; i < vertices.size(); i += 6) {
        const float x = vertices[i];
        const float y = vertices[i + 1];
        const float z = vertices[i + 2];
        tail = std::min(tail, x);
        nose = std::max(nose, x);
        lowest = std::min(lowest, y);
        highest = std::max(highest, y);
        wing = std::max(wing, std::abs(z));
        palette.insert({vertices[i + 3], vertices[i + 4], vertices[i + 5]});
        if (x > 0.549F && std::abs(z) > 0.001F)
            throw std::runtime_error("Kestrel nose should point along +X");
    }
    if (std::abs(tail + 0.55F) > 0.001F || std::abs(nose - 0.55F) > 0.001F ||
        std::abs(wing - 0.505F) > 0.001F || highest - lowest < 0.23F) {
        throw std::runtime_error("Kestrel dimensions or orientation changed");
    }
    const std::array<float, 3> nozzle{1.0F, 142.0F / 255.0F, 68.0F / 255.0F};
    if (palette.size() != 6 || !palette.contains(nozzle))
        throw std::runtime_error("Kestrel material palette changed");
}
