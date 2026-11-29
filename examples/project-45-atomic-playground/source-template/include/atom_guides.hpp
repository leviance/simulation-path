#pragma once

#include "atom_camera.hpp"
#include "atom_overlay.hpp"
#include <optional>

namespace atom {

struct ScreenPoint {
    float x, y;
};

inline std::optional<ScreenPoint> projectGuide(Vec3 point, const Camera& camera, float left, float width, float height) {
    const Vec3 relative = point - camera.eye();
    const float depth = dot(relative, camera.forward());
    if (depth <= 0.02F)
        return {};
    const float x = dot(relative, camera.right()) / (depth * camera.tanHalfFov * width / height);
    const float y = dot(relative, camera.up()) / (depth * camera.tanHalfFov);
    if (std::abs(x) > 1 || std::abs(y) > 1)
        return {};
    return ScreenPoint{left + (x + 1) * width / 2, (1 - y) * height / 2};
}

// A physical ruler at the camera target; the small axes rotate with the view.
// Both remain annotations in the margin, never points in the measured cloud.
inline void atlasRuler(Overlay& overlay, const Camera& camera, float left, float width, float height, bool inspect) {
    const float pixelsPerUnit = height / (2.0F * camera.distance * camera.tanHalfFov);
    const float x = left + width - 116;
    const float y = height - 51;
    const Vec3 ticks{0.48F, 0.63F, 0.68F};
    const std::array<float, 10> units{0.005F, 0.02F, 0.05F, 0.1F, 0.25F, 0.5F, 1, 2, 5, 10};
    const std::array<const char*, 10> labels{"0.005", "0.02", "0.05", "0.1", "0.25", "0.5", "1", "2", "5", "10"};
    for (std::size_t i = units.size(); i-- > 0;) {
        const float span = units[i] * pixelsPerUnit;
        if (span > 90)
            continue;
        overlay.line(x, y, x + span, y, ticks);
        overlay.line(x, y - 3, x, y + 3, ticks);
        overlay.line(x + span, y - 3, x + span, y + 3, ticks);
        overlay.text(x, y + 7, std::string(labels[i]) + " A0 / FOCUS", ticks, 1, 110);
        break;
    }
    if (inspect || width < 410)
        return;
    const float cx = left + width - 64, cy = height - 103;
    const std::array<Vec3, 3> axes{Vec3{1,0,0}, Vec3{0,1,0}, Vec3{0,0,1}};
    const std::array<const char*, 3> names{"X", "Y", "Z"};
    for (std::size_t i = 0; i < axes.size(); ++i) {
        const float dx = 23 * dot(axes[i], camera.right());
        const float dy = -23 * dot(axes[i], camera.up());
        if (std::hypot(dx, dy) < 6)
            continue;
        overlay.line(cx, cy, cx + dx, cy + dy, ticks);
        overlay.text(cx + dx * 1.25F - 2, cy + dy * 1.25F - 3, names[i], ticks, 1, 7);
    }
}

// Wire guides describe a measurement volume. They are not electron paths.
inline void sphereGuide(Overlay& overlay, Vec3 center, float radius, const Camera& camera, float left, float width, float height) {
    for (int plane = 0; plane < 3; ++plane) {
        std::optional<ScreenPoint> previous;
        for (int step = 0; step <= 96; ++step) {
            const float angle = static_cast<float>(2 * pi * step / 96);
            Vec3 local{radius * std::cos(angle), radius * std::sin(angle), 0};
            if (plane == 1)
                local = {local.x, 0, local.y};
            if (plane == 2)
                local = {0, local.x, local.y};
            const auto point = projectGuide(center + local, camera, left, width, height);
            if (point && previous)
                overlay.line(previous->x, previous->y, point->x, point->y, {0.12F, 0.45F, 0.35F});
            previous = point;
        }
    }
}

} // namespace atom
