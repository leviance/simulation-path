#pragma once
#include "bulb_app.hpp"
#include <filesystem>
#include <iostream>

namespace bulb {

#if LAB_CHECKPOINT >= 9
inline void exportImage(App& app, GlApi& gl, const std::filesystem::path& path) {
    // [snippet export-gate]
    if (!app.idle() || !app.plan().active() || app.plan().active()->settings.slice || std::filesystem::exists(path))
        throw std::invalid_argument("Export needs a complete 3D image and a new output path");
    const auto generation = app.plan().active()->generation;
    const int samples = app.plan().active()->settings.samples;
    // [/snippet export-gate]
    const auto deadline = std::chrono::steady_clock::now() + std::chrono::seconds(5);
    for (std::size_t first = 0; first < static_cast<std::size_t>(imageWidth) * imageHeight; first += 4096) {
        if (std::chrono::steady_clock::now() > deadline)
            throw std::runtime_error("Image export deadline");
        const auto count = std::min<std::size_t>(4096, static_cast<std::size_t>(imageWidth) * imageHeight - first);
        const auto pixels = app.gpu().readPixels(first, count);
        for (std::size_t index = 0; index < count; ++index) {
            // [snippet export-record]
            const auto& pixel = pixels[index];
            if (pixel.work.w != generation || pixel.color.w != static_cast<float>(samples))
                throw std::runtime_error("Cannot export incomplete or mixed-generation image");
            // [/snippet export-record]
            if (!finite({pixel.color.x, pixel.color.y, pixel.color.z}) || std::min({pixel.color.x, pixel.color.y, pixel.color.z}) < 0)
                throw std::runtime_error("Non-finite or negative output color");
        }
    }
    // Ảnh sạch và ảnh chi phí đều qua đúng display shader trên cửa sổ.
    const int x = imageWidth / 2, y = imageHeight / 2;
    const Pixel centre = app.gpu().readPixels(static_cast<std::size_t>(y) * imageWidth + x, 1).front();
    std::cout << "PROBE x=" << x << " y=" << y << " samples=" << static_cast<unsigned>(centre.color.w)
              << " raySteps=" << centre.work.x << " orbitIterations=" << centre.work.y << " stopMask=" << centre.work.z << '\n';
    app.drawCleanFrame();
    captureFrame(gl, imageWidth, imageHeight, path);
}
#endif

} // namespace bulb
