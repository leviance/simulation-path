#pragma once
#include "wake_model.hpp"

namespace wake {

inline constexpr Vec3 launch{-3.85F, 0, 0};
inline constexpr unsigned endOfPass = 212;
inline constexpr unsigned coastFrame = 272;
inline constexpr float flightSpeed = 4.4F;

struct Flight {
    Vec3 ship = launch;
    unsigned ticks{};
    bool replay{}, paused{};

    Segment step(Vec3 input) {
        // [snippet wake-flight-path]
        const Vec3 from = ship;
        Vec3 course = unit(input);
        if (replay) {
            course = {};
            if (ticks < endOfPass)
                course = {1, 0, 0};
        }
        ship = ship + course * (fixedDt * flightSpeed);
        // [/snippet wake-flight-path]
        ship.x = std::clamp(ship.x, -4.6F, 4.6F);
        ship.y = std::clamp(ship.y, -1.2F, 1.5F);
        ship.z = std::clamp(ship.z, -2.4F, 2.4F);
        ++ticks;
        return {from, ship};
    }
};

struct Clock {
    double remainder{};

    int due(double elapsed) {
#if LAB_CHECKPOINT >= 5
        // [snippet wake-clock]
        constexpr double step = 1.0 / 120.0;
        remainder += std::clamp(elapsed, 0.0, 8.0 * step);
        const int count = std::min(8, static_cast<int>((remainder + 1e-12) / step));
        remainder = std::max(0.0, remainder - count * step);
        return count;
        // [/snippet wake-clock]
#else
        (void)elapsed;
        return 1;
#endif
    }
};

} // namespace wake
