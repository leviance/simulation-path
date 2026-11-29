#pragma once
#include "wake_flight.hpp"
#include "wake_meter.hpp"
#include "wake_scene.hpp"
#include <iostream>

namespace wake {
inline bool verify(Dust& dust, Scene& scene, unsigned seed) {
#if LAB_CHECKPOINT >= 7
    GL& gl = dust.gl;
    const Segment pass{{-0.30F, 0, 0}, {0.30F, 0, 0}};
    const Segment parked{pass.to, pass.to};
    Meter sampleMeter(gl);
    sampleMeter.begin();
    dust.tick(pass);
    sampleMeter.drawing();
    scene.draw(dust, pass.to, {1, 0, 0}, {}, 960, 600);
    sampleMeter.end();
    sampleMeter.collect();
    // [snippet wake-observe]
    const Particle hit = dust.probe(0);
    dust.tick(parked);
    const Particle drifting = dust.probe(0);
    const Particle outside = dust.probe(1);
    // [/snippet wake-observe]
    const float residual = length(xyz(drifting.velocity)) / std::max(length(xyz(hit.velocity)), 0.000001F);
    bool valid = length(xyz(hit.velocity)) > 0 && length(xyz(drifting.position) - xyz(hit.position)) > 0;
    valid = valid && std::abs(residual - std::exp(-drag * fixedDt)) < 0.00005F;
    valid = valid && length(xyz(outside.position) - xyz(grain(1, seed).position)) == 0 && length(xyz(outside.velocity)) == 0;
    std::vector<Particle> batch(4096);
    unsigned checked = 0, touched = 0;
    float worst = 0;
    gl.MemoryBarrier(GL_BUFFER_UPDATE_BARRIER_BIT);
    gl.BindBuffer(GL_SHADER_STORAGE_BUFFER, dust.buffer);
    while (checked < dust.count) {
        const unsigned n = std::min(4096u, dust.count - checked);
        gl.GetBufferSubData(GL_SHADER_STORAGE_BUFFER, sizeof(Particle) * checked, sizeof(Particle) * n, batch.data());
        for (unsigned i = 0; i < n; ++i) {
            // [snippet wake-reference]
            Particle expected = grain(checked + i, seed);
            advance(expected, pass, fixedDt);
            advance(expected, parked, fixedDt);
            const Particle& actual = batch[i];
            const float dp = length(xyz(actual.position) - xyz(expected.position));
            const float dv = length(xyz(actual.velocity) - xyz(expected.velocity));
            if (!std::isfinite(dp) || !std::isfinite(dv) || std::max(dp, dv) > 0.0002F)
                valid = false;
            // [/snippet wake-reference]
            worst = std::max(worst, std::max(dp, dv));
            if (actual.velocity.w != expected.velocity.w || actual.position.w != expected.position.w)
                valid = false;
            if (actual.velocity.w > 0)
                ++touched;
        }
        checked += n;
    }
    const unsigned updated = dust.updated;
    valid = valid && touched > 0 && touched < checked && updated == dust.count && scene.drawn == dust.count;
    dust.reset(dust.count, seed);
    const Particle restarted = dust.probe(0);
    valid = valid && length(xyz(restarted.position) - xyz(grain(0, seed).position)) == 0 && length(xyz(restarted.velocity)) == 0;
    valid = valid && gl.GetError() == GL_NO_ERROR;
    std::cout << "GPU=" << gl.GetString(GL_RENDERER) << " N=" << dust.count << " bytes=" << sizeof(Particle) * dust.count
        << " allocated=" << dust.count << " updated=" << updated << " checked=" << checked << " drawn=" << scene.drawn
        << " touched=" << touched << " maxError=" << worst << " update_ms=" << sampleMeter.updateMs
        << " draw_ms=" << sampleMeter.drawMs << " coast_ratio=" << residual << '\n';
    return valid;
#else
    (void)dust;
    (void)scene;
    (void)seed;
    return false;
#endif
}
} // namespace wake
