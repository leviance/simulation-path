#pragma once

#include "grid.hpp"

namespace sand {

#if LAB_CHECKPOINT >= 7
// Author the cross-section in one 512 x 320 coordinate system. A different
// grid samples the same landscape; neither window pixels nor colors enter it.
struct CliffPoint {
    int x;
    int floorY;
};

inline constexpr CliffPoint cliffProfile[] = {
    {0, 45}, {14, 45}, {25, 67}, {33, 75}, {44, 125}, {54, 136},
    {104, 147}, {149, 142}, {167, 139}, {180, 142}, {200, 151}, {210, 152},
    {211, 170}, {227, 171}, {247, 184}, {254, 184}, {255, 211}, {271, 213},
    {292, 224}, {301, 224}, {302, 248}, {321, 250}, {344, 264}, {371, 275},
    {410, 276}, {434, 269}, {451, 251}, {461, 228}, {476, 222}, {477, 194},
    {492, 181}, {501, 165}, {511, 164}
};

inline int cliffFloor(int x) {
    for (std::size_t i = 1; i < std::size(cliffProfile); ++i) {
        const auto left = cliffProfile[i - 1];
        const auto right = cliffProfile[i];
        if (x <= right.x) {
            return left.floorY + (right.floorY - left.floorY) * (x - left.x) / (right.x - left.x);
        }
    }
    return cliffProfile[std::size(cliffProfile) - 1].floorY;
}

inline bool sluiceGateCell(int mapX, int mapY) {
    return mapX >= 163 && mapX < 170 && mapY >= 57 && mapY < 142;
}

inline bool sluiceGantry(int mapX, int mapY) {
    return mapX >= 153 && mapX < 179 && mapY >= 53 && mapY < 57;
}

inline void fillSluice(Grid& grid) {
    grid.canyonBackdrop = true;
    for (int x = 0; x < grid.width; ++x) {
        const int mapX = x * 512 / grid.width;
        const int floorY = cliffFloor(mapX);
        const int duneY = 201 + std::abs(mapX - 381) * 3 / 4;
        for (int y = 0; y < grid.height; ++y) {
            const int mapY = y * 320 / grid.height;
            // [snippet sluice-cross-section]
            if (mapY >= floorY || sluiceGateCell(mapX, mapY) || sluiceGantry(mapX, mapY)) {
                grid.set(x, y, Cell::Wall);
            } else if (mapX < 163 && mapY >= 76) {
                grid.set(x, y, Cell::Water);
            } else if (mapX >= 300 && mapX < 471 && mapY >= duneY) {
                grid.set(x, y, Cell::Sand);
            }
            // [/snippet sluice-cross-section]
        }
    }
}

#if LAB_CHECKPOINT >= 8
// Replace only walls above bedrock. This makes a second release harmless even
// if sand or water has since occupied the opening; edited walls elsewhere stay.
inline int openSluiceGate(Grid& grid) {
    int removed = 0;
    // [snippet sluice-open-gate]
    for (int x = 0; x < grid.width; ++x) {
        const int mapX = x * 512 / grid.width;
        if (mapX < 163 || mapX >= 170) {
            continue;
        }
        const int floorY = cliffFloor(mapX);
        for (int y = 0; y < grid.height; ++y) {
            const int mapY = y * 320 / grid.height;
            if (mapY < floorY && sluiceGateCell(mapX, mapY) && grid.at(x, y) == Cell::Wall) {
                grid.set(x, y, Cell::Empty);
                ++removed;
            }
        }
    }
    // [/snippet sluice-open-gate]
    return removed;
}

inline unsigned waterInReceivingBasin(const Grid& grid) {
    unsigned count = 0;
    for (int y = 0; y < grid.height; ++y) {
        for (int x = 0; x < grid.width; ++x) {
            if (x * 512 / grid.width >= 302 && y * 320 / grid.height >= 224 && grid.at(x, y) == Cell::Water) {
                ++count;
            }
        }
    }
    return count;
}
#endif
#endif

} // namespace sand
