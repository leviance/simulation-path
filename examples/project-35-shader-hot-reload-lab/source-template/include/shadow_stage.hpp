#pragma once

#include <algorithm>
#include <array>
#include <cmath>
#include <numbers>
#include <vector>

#ifndef LAB_CHECKPOINT
#define LAB_CHECKPOINT 7
#endif

namespace lab {

// Không giữ VAO/texture ở đây: hai lượt vẽ phải dùng đúng cùng một cảnh.
struct Vec3 {
    float x{}, y{}, z{};
};

inline Vec3 add(Vec3 a, Vec3 b) {
    return {a.x + b.x, a.y + b.y, a.z + b.z};
}

inline Vec3 sub(Vec3 a, Vec3 b) {
    return {a.x - b.x, a.y - b.y, a.z - b.z};
}

inline Vec3 scale(Vec3 v, float k) {
    return {v.x * k, v.y * k, v.z * k};
}

inline float dot(Vec3 a, Vec3 b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

inline Vec3 cross(Vec3 a, Vec3 b) {
    return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}

inline Vec3 unit(Vec3 v) {
    const float lengthSquared = dot(v, v);
    if (lengthSquared < 1.0e-12F)
        return {};
    return scale(v, 1.0F / std::sqrt(lengthSquared));
}

inline float radians(float degrees) {
    return degrees * std::numbers::pi_v<float> / 180.0F;
}

// Column-major như GLSL: một điểm đi qua model, view, projection theo thứ tự đó.
// Cột thứ tư lưu phép tịnh tiến; glUniformMatrix4fv dùng transpose = GL_FALSE.
struct Mat4 {
    std::array<float, 16> m{};
};

inline Mat4 mul(const Mat4& a, const Mat4& b) {
    Mat4 out{};
    for (int column = 0; column < 4; ++column) {
        for (int row = 0; row < 4; ++row) {
            for (int k = 0; k < 4; ++k) {
                out.m[column * 4 + row] += a.m[k * 4 + row] * b.m[column * 4 + k];
            }
        }
    }
    return out;
}

inline std::array<float, 4> transformHomogeneous(const Mat4& a, Vec3 p) {
    std::array<float, 4> result{};
    for (int row = 0; row < 4; ++row) {
        result[row] = a.m[row] * p.x + a.m[4 + row] * p.y + a.m[8 + row] * p.z + a.m[12 + row];
    }
    return result;
}

inline Vec3 transformPoint(const Mat4& a, Vec3 p) {
    const auto clip = transformHomogeneous(a, p);
    if (std::abs(clip[3]) < 1.0e-7F)
        return {};
    return {clip[0] / clip[3], clip[1] / clip[3], clip[2] / clip[3]};
}

inline Mat4 lookAt(Vec3 eye, Vec3 target, Vec3 up = {0, 1, 0}) {
    const Vec3 forward = unit(sub(target, eye));
    const Vec3 right = unit(cross(forward, up));
    const Vec3 top = cross(right, forward);
    return {{right.x, top.x, -forward.x, 0, right.y, top.y, -forward.y, 0, right.z, top.z, -forward.z, 0, -dot(right, eye), -dot(top, eye), dot(forward, eye), 1}};
}

inline Mat4 perspective(float verticalFovDegrees, float aspect, float nearPlane, float farPlane) {
    const float focal = 1.0F / std::tan(radians(verticalFovDegrees) * 0.5F);
    Mat4 projection{};
    projection.m[0] = focal / std::max(aspect, 0.01F);
    projection.m[5] = focal;
    projection.m[10] = -(farPlane + nearPlane) / (farPlane - nearPlane);
    projection.m[11] = -1;
    projection.m[14] = -2.0F * nearPlane * farPlane / (farPlane - nearPlane);
    return projection;
}

// Mặt sàn nằm ở y = 0. Chiều cao nâng tàu tính từ mặt trên của bệ.
inline constexpr float padHeight = 0.14F;
inline constexpr float maxLift = 1.65F;
inline constexpr float shipLength = 3.20F;

struct StageState {
    float lampAngle{-115.0F}, lift{};
    float yaw{143.0F}, pitch{28.0F}, zoom{1.0F};
    float bias{0.0014F};
    bool shadows{true}, filtering{true}, paused{true}, inspect{};
    int mode{};
};

#if LAB_CHECKPOINT >= 2
inline void setPreset(StageState& state, int preset) {
    state = {};
    if (preset >= 2)
        state.lift = 1.15F;
    if (preset == 3)
        state.lampAngle = 38;
    if (preset == 4) {
        state.yaw = -150;
        state.pitch = 34;
    }
}

#endif

inline Mat4 cameraVP(const StageState& state, float aspect) {
    const Vec3 focus{0, 0.55F, 0};
    const float yaw = radians(state.yaw), pitch = radians(state.pitch);
    const Vec3 orbit{std::cos(pitch) * std::sin(yaw), std::sin(pitch), std::cos(pitch) * std::cos(yaw)};
    const Vec3 eye = add(focus, scale(orbit, 6.9F / state.zoom));
    return mul(perspective(43.0F, aspect, 0.10F, 45.0F), lookAt(eye, focus));
}

#if LAB_CHECKPOINT >= 2
// [snippet lamp-position]
inline Vec3 lampPosition(const StageState& state) {
    const float angle = radians(state.lampAngle);
    return {4.0F * std::sin(angle), 4.7F, 4.0F * std::cos(angle)};
}

// [/snippet lamp-position]
#endif

#if LAB_CHECKPOINT >= 3
// [snippet light-view]
inline Mat4 lightVP(const StageState& state) {
    const Mat4 view = lookAt(lampPosition(state), {0, 0.30F, 0});
    return mul(perspective(78.0F, 1.0F, 1.30F, 15.0F), view);
}

// [/snippet light-view]
#endif

inline Mat4 translateScale(Vec3 center, Vec3 size) {
    return {{size.x, 0, 0, 0, 0, size.y, 0, 0, 0, 0, size.z, 0, center.x, center.y, center.z, 1}};
}

#if LAB_CHECKPOINT >= 1
// [snippet ship-placement]
inline Mat4 shipModel(const StageState& state) {
    // Khi nạp OBJ, đáy tàu đã được đưa về y=0. Chỉ tịnh tiến, không kéo giãn hình.
    return translateScale({0, padHeight + state.lift, 0}, {1, 1, 1});
}

// [/snippet ship-placement]
#endif

#if LAB_CHECKPOINT >= 7
// [snippet floor-anchor]
inline Vec3 floorAnchor(Vec3 light, Vec3 point) {
    // Xét điểm nằm giữa đèn và sàn. Giao của tia L + t(P-L) với sàn có y=0.
    const float t = light.y / (light.y - point.y);
    return add(light, scale(sub(point, light), t));
}

// [/snippet floor-anchor]
#endif
} // namespace lab
