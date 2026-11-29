#pragma once

#include "grid.hpp"

namespace sand {

using Rgba = std::array<std::uint8_t, 4>;

inline Rgba colorFor(Cell material) {
    if (material == Cell::Wall) {
        return {80, 96, 116, 255};
    }
    if (material == Cell::Sand) {
        return {229, 192, 123, 255};
    }
    if (material == Cell::Water) {
        return {65, 157, 220, 255};
    }
    return {11, 17, 28, 255};
}

#if LAB_CHECKPOINT >= 7
// destination chỉ là vùng ghi. Không đọc lại dữ liệu cũ từ texture vừa lock.
inline void writeRgbaRow(const Grid& grid, int y, std::uint8_t* destination, bool showMoved = false) {
    for (int x = 0; x < grid.width; ++x) {
        // [snippet sand-pixel-palette]
        const std::size_t cell = grid.index(x, y);
        Rgba color = colorFor(grid.cells[cell]);
        if (showMoved && grid.moved[cell] != 0) {
            color = {240, 112, 142, 255};
        }
        // [/snippet sand-pixel-palette]
        const std::size_t offset = static_cast<std::size_t>(x) * 4;
        for (std::size_t channel = 0; channel < 4; ++channel) {
            destination[offset + channel] = color[channel];
        }
    }
}
#endif

} // namespace sand
