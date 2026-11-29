#pragma once
#include "wake_gl.hpp"
#include <cstdint>
#include <vector>

namespace wake {
// glReadPixels starts at the bottom; PNG rows start at the top. Save the actual back buffer before swap.
inline void capture(GL& gl, int width, int height, const std::string& filename) {
    std::vector<std::uint8_t> pixels(static_cast<std::size_t>(width) * height * 4);
    gl.PixelStorei(GL_PACK_ALIGNMENT, 1);
    gl.ReadPixels(0, 0, width, height, GL_RGBA, GL_UNSIGNED_BYTE, pixels.data());
    const auto stride = static_cast<std::size_t>(width) * 4;
    for (int y = 0; y < height / 2; ++y) {
        auto low = pixels.begin() + stride * y;
        auto high = pixels.begin() + stride * (height - 1 - y);
        std::swap_ranges(low, low + stride, high);
    }
    SDL_Surface* surface = SDL_CreateSurfaceFrom(width, height, SDL_PIXELFORMAT_RGBA32, pixels.data(), width * 4);
    if (!surface)
        throw std::runtime_error(SDL_GetError());
    const bool saved = SDL_SavePNG(surface, filename.c_str());
    SDL_DestroySurface(surface);
    if (!saved)
        throw std::runtime_error(SDL_GetError());
}
} // namespace wake
