#pragma once

#include "atom_math.hpp"

namespace atom {

// Supplied camera scaffold; it changes the view, never the scalar field or mesh job.
struct Camera {
    Vec3 target, panAnchor;
    float yaw{0.85F}, pitch{0.32F}, distance{4.3F};
    float tanHalfFov{std::tan(0.42F)};

    Vec3 eye() const {
        const float horizontal = distance * std::cos(pitch);
        // The vertical axis in the atlas is the Z used by the orbital catalog.
        return target + Vec3{horizontal * std::cos(yaw), horizontal * std::sin(yaw), distance * std::sin(pitch)};
    }

    Vec3 forward() const {
        return normalized(target - eye());
    }

    Vec3 right() const {
        return {-std::sin(yaw), std::cos(yaw), 0};
    }

    Vec3 up() const {
        return cross(right(), forward());
    }

    void centerOn(Vec3 center) {
        if (!finite(center))
            throw std::invalid_argument("Camera center must be finite");
        target = center;
        panAnchor = center;
    }

    void orbit(float dx, float dy) {
        yaw = std::remainder(yaw - dx * 0.006F, 6.28318530718F);
        pitch = std::clamp(pitch + dy * 0.006F, -1.48F, 1.48F);
    }

    void pan(float dx, float dy) {
        target = target + right() * (-dx * distance * 0.0012F) + up() * (dy * distance * 0.0012F);
        target.x = std::clamp(target.x, panAnchor.x - 200.0F, panAnchor.x + 200.0F);
        target.y = std::clamp(target.y, panAnchor.y - 200.0F, panAnchor.y + 200.0F);
        target.z = std::clamp(target.z, panAnchor.z - 200.0F, panAnchor.z + 200.0F);
    }

    void zoom(float wheel) {
        distance = std::clamp(distance * std::exp(-wheel * 0.12F), 0.1F, 500.0F);
    }

    Vec3 ray(float x, float y, float width, float height) const {
        const float u = (2 * x / width - 1) * (width / height) * tanHalfFov;
        const float v = (1 - 2 * y / height) * tanHalfFov;
        return normalized(forward() + right() * u + up() * v);
    }
};

} // namespace atom
