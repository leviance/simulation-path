#pragma once

#include "sluice.hpp"

namespace sand {

using Rgba = std::array<std::uint8_t, 4>;

#if LAB_CHECKPOINT >= 7
// One cell still occupies one pixel in the streaming texture. These static
// pigments and the distant skyline never add a wall, a water cell or a force.
inline Rgba blendInk(Rgba low, Rgba high, int n, int span) {
    n = std::clamp(n, 0, span);
    for (int channel = 0; channel < 3; ++channel) {
        low[channel] = static_cast<std::uint8_t>(low[channel] + (high[channel] - low[channel]) * n / span);
    }
    return low;
}

inline Rgba tintInk(Rgba color, int light) {
    for (int channel = 0; channel < 3; ++channel) {
        color[channel] = static_cast<std::uint8_t>(std::clamp(color[channel] + light, 0, 255));
    }
    return color;
}

inline unsigned rockGrain(int x, int y) {
    unsigned bits = static_cast<unsigned>(x) * 2246822519U + static_cast<unsigned>(y) * 3266489917U;
    bits ^= bits >> 15U;
    return bits * 2654435761U >> 24U;
}

inline int ridge(int x, int period) {
    return std::abs((x % period) - period / 2);
}

// A distant mesa is a low-contrast backdrop, not a solid obstacle.
inline int mesa(int x, int footLeft, int rimLeft, int rimRight, int footRight, int height) {
    if (x < footLeft || x >= footRight) {
        return 0;
    }
    if (x < rimLeft) {
        return height * (x - footLeft) / (rimLeft - footLeft);
    }
    if (x > rimRight) {
        return height * (footRight - x) / (footRight - rimRight);
    }
    return height;
}

inline Rgba canyonSky(int x, int y) {
    const int farRim = 115 + ridge(x + 8, 88) / 5 - mesa(x, 29, 51, 84, 124, 27) -
        mesa(x, 162, 209, 230, 257, 22) - mesa(x, 302, 336, 369, 407, 40) -
        mesa(x, 413, 438, 466, 499, 28);
    const int nearRim = 160 + ridge(x + 31, 131) / 6 - mesa(x, 4, 56, 97, 151, 34) -
        mesa(x, 179, 210, 234, 264, 31) - mesa(x, 322, 375, 401, 434, 32) -
        mesa(x, 423, 455, 483, 520, 64);
    if (y >= nearRim) {
        const int beds = (y + ridge(x + 83, 123) / 10) % 23;
        return tintInk({130, 103, 116, 255}, (beds < 3) * 4 - (beds > 19) * 3);
    }
    if (y >= farRim) {
        return tintInk({169, 132, 139, 255}, (y - farRim < 2) * 5);
    }
    const int dx = x - 394;
    const int dy = y - 62;
    const int sunDistance = dx * dx + dy * dy;
    if (sunDistance <= 19 * 19) {
        return blendInk({255, 240, 184, 255}, {255, 206, 136, 255}, dy + 19, 38);
    }
    Rgba sky = blendInk({96, 144, 163, 255}, {244, 192, 152, 255}, y, 118);
    if (sunDistance < 80 * 80) {
        sky = blendInk(sky, {250, 197, 146, 255}, 80 * 80 - sunDistance, 2 * 80 * 80);
    }
    // A handful of high, broken cloud bands; these never move with the water.
    if ((y >= 37 && y <= 38 && x > 252 && x < 297) ||
        (y == 39 && x > 240 && x < 282) || (y >= 55 && y <= 56 && x > 416 && x < 453) ||
        (y == 57 && x > 429 && x < 473)) {
        return blendInk(sky, {252, 216, 180, 255}, 1, 2);
    }
    return sky;
}

inline Rgba canyonPigment(const Grid& grid, int x, int y, Cell material) {
    const int mx = x * 512 / grid.width;
    const int my = y * 320 / grid.height;
    if (material == Cell::Empty) {
        Rgba sky = canyonSky(mx, my);
        // The hoist frame is behind the cut, beside the gate. Paint it only
        // in air: water can pass in front, and flat view shows the true cells.
        if (my >= 57 && my < 144 && mx >= 174 && mx <= 179) {
            if (mx == 175 || mx == 179 || (my - 57) % 13 == 0 || (my - 57) % 13 == (mx - 174) * 2) {
                sky = blendInk(sky, {60, 68, 75, 255}, 7, 10);
            }
        }
        return sky;
    }
    const bool airAbove = grid.at(x, y - 1) == Cell::Empty;
    const int grain = static_cast<int>(rockGrain(mx, my));
    if (material == Cell::Sand) {
        if (airAbove) {
            return {255, 224, 145, 255};
        }
        const int bedding = (my + ridge(mx + 5, 79) / 3) % 11;
        return tintInk({217, 160, 77, 255}, grain / 10 - 12 - (bedding < 2) * 13);
    }
    if (material == Cell::Water) {
        if (airAbove) {
            return {161, 243, 224, 255};
        }
        if (grid.at(x, y - 3) == Cell::Empty) {
            return {57, 196, 196, 255};
        }
        const int depthShade = std::clamp((my - 76) / 3, 0, 40);
        const Rgba deep = blendInk({31, 157, 171, 255}, {18, 96, 135, 255}, depthShade, 40);
        const int ribbons = (my + ridge(mx + 12, 83) / 21) % 13;
        return tintInk(deep, (ribbons < 2) * 5 + (grain / 82 - 1));
    }
    if (sluiceGantry(mx, my)) {
        if (my == 53 || mx == 153 || mx == 178) {
            return {246, 192, 103, 255};
        }
        return {64, 69, 76, 255};
    }
    if (sluiceGateCell(mx, my) && my < cliffFloor(mx)) {
        if (mx == 163 || (my - 57) % 15 == 0) {
            return {255, 194, 94, 255};
        }
        if (mx == 169 || (my - 57) % 15 == 1) {
            return {46, 58, 68, 255};
        }
        return {130, 92, 64, 255};
    }
    if (airAbove) {
        return {251, 184, 123, 255};
    }
    const int fold = ridge(mx + 22, 175) / 6 + ridge(mx + my / 7, 69) / 13;
    const int bedding = (my + fold) % 40;
    const Rgba rockBeds[] = {{185, 106, 77, 255}, {156, 83, 73, 255}, {180, 96, 72, 255},
        {168, 88, 72, 255}, {143, 74, 68, 255}, {182, 103, 82, 255}, {164, 88, 74, 255}, {173, 91, 73, 255}};
    int light = grain / 43 - 3 - std::max(0, my - 200) / 8;
    if (grid.at(x - 1, y) == Cell::Empty) {
        light += 27;
    }
    if (bedding == 0 || bedding == 16 || bedding == 31) {
        light += 18;
    }
    if ((mx + my / 5) % 61 == 0 && bedding >= 17 && bedding <= 34) {
        light -= 22;
    }
    return tintInk(rockBeds[bedding / 5], light);
}
#endif

} // namespace sand
