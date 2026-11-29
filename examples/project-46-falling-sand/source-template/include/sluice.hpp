#pragma once

#include "grid.hpp"

namespace sand {

#if LAB_CHECKPOINT >= 7
// Đọc khay từ trái sang phải. Giá trị trả về là hàng đầu tiên chứa tường.
inline int trayFloor(int x) {
    if (x < 16) {
        return 64; // Thành trái.
    }
    if (x < 210) {
        return 140; // Đáy hồ.
    }
    if (x < 256) {
        return 180;
    }
    if (x < 302) {
        return 220;
    }
    if (x < 492) {
        return 272; // Đáy bể hứng.
    }
    return 204; // Thành phải.
}

inline bool sluiceGateCell(int x, int y) {
    return x >= 163 && x < 170 && y >= 57 && y < 140;
}

inline void fillSluice(Grid& grid) {
    for (int x = 0; x < grid.width; ++x) {
        const int mapX = x * 512 / grid.width;
        const int floorY = trayFloor(mapX);
        const int pileTop = 222 + std::abs(mapX - 410);
        for (int y = 0; y < grid.height; ++y) {
            const int mapY = y * 320 / grid.height;
            // [snippet sluice-cross-section]
            if (mapY >= floorY || sluiceGateCell(mapX, mapY)) {
                grid.set(x, y, Cell::Wall);
            } else if (mapX < 163 && mapY >= 76) {
                grid.set(x, y, Cell::Water);
            } else if (mapX >= 302 && mapY >= pileTop) {
                grid.set(x, y, Cell::Sand);
            }
            // [/snippet sluice-cross-section]
        }
    }
}

#if LAB_CHECKPOINT >= 8
// Chỉ tháo tường bên trong cửa. Giữ nguyên sàn và cả cát/nước người học đã vẽ.
inline int openSluiceGate(Grid& grid) {
    int removed = 0;
    // [snippet sluice-open-gate]
    for (int x = 0; x < grid.width; ++x) {
        const int mapX = x * 512 / grid.width;
        if (mapX < 163 || mapX >= 170) {
            continue;
        }
        for (int y = 0; y < grid.height; ++y) {
            const int mapY = y * 320 / grid.height;
            if (sluiceGateCell(mapX, mapY) && grid.at(x, y) == Cell::Wall) {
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
