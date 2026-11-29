#pragma once

#include "bulb_trace.hpp"
#include <optional>

namespace bulb {

enum class ExpeditionStop { overview, ridge, fold };

#if LAB_CHECKPOINT >= 5
struct Landmark {
    Vec3 point;
    double range;
};

// u và v nằm trong khung ảnh, không tính phần dành cho bảng điều khiển.
// [snippet pick-landmark]
inline std::optional<Landmark> pickLandmark(const Camera& camera, const Settings& settings, double u, double v) {
    if (settings.slice || !std::isfinite(u) || !std::isfinite(v) || u < 0 || u > 1 || v < 0 || v > 1)
        return std::nullopt;
    const Vec3 direction = camera.ray(u * imageWidth, v * imageHeight, imageWidth, imageHeight);
    const RaySample hit = march(camera.eye(), direction, settings);
    if (hit.state != hitFlag || hit.t < 0.04 || hit.t > 18.0)
        return std::nullopt;
    return Landmark{camera.eye() + direction * hit.t, hit.t};
}
// [/snippet pick-landmark]

// Chọn điểm tựa chỉ đổi hướng nhìn. Mắt giữ nguyên vị trí; con lăn mới đưa mắt đến gần.
// [snippet focus-landmark]
inline Camera focusLandmark(const Camera& original, const Landmark& landmark) {
    Camera result = original;
    const Vec3 delta = original.eye() - landmark.point;
    const double range = length(delta);
    if (!finite(landmark.point) || !(range >= 0.04 && range <= 18.0))
        throw std::invalid_argument("Focus is outside the camera's finite range");
    result.target = landmark.point;
    result.distance = range;
    result.yaw = std::atan2(delta.z, delta.x);
    result.pitch = std::asin(std::clamp(delta.y / range, -1.0, 1.0));
    validateCamera(result);
    return result;
}
// [/snippet focus-landmark]

// Hai điểm dừng dùng cùng một tia của toàn cảnh. Không có tọa độ bề mặt vẽ sẵn.
inline Camera expeditionCamera(ExpeditionStop stop, const Settings& settings) {
    Camera overview;
    if (stop == ExpeditionStop::overview)
        return overview;
    // [snippet same-landmark]
    const auto landmark = pickLandmark(overview, settings, 0.56, 0.41);
    if (!landmark)
        throw std::invalid_argument("Landmark ray did not reach the surface at this budget");
    Camera next = focusLandmark(overview, *landmark);
    next.distance = 0.96;
    if (stop == ExpeditionStop::fold)
        next.distance = 0.36;
    return next;
    // [/snippet same-landmark]
}
#endif

} // namespace bulb
