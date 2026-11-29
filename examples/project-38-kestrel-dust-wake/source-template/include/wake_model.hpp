#pragma once
#include <algorithm>
#include <cmath>
#include <cstddef>
#include <cstdint>

namespace wake {

struct Vec3 {
    float x{}, y{}, z{};
};

struct Vec4 {
    float x{}, y{}, z{}, w{};
};

inline Vec3 operator+(Vec3 a, Vec3 b) {
    return {a.x + b.x, a.y + b.y, a.z + b.z};
}

inline Vec3 operator-(Vec3 a, Vec3 b) {
    return {a.x - b.x, a.y - b.y, a.z - b.z};
}

inline Vec3 operator*(Vec3 a, float k) {
    return {a.x * k, a.y * k, a.z * k};
}

inline float dot(Vec3 a, Vec3 b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

inline float length(Vec3 v) {
    return std::sqrt(dot(v, v));
}

inline Vec3 unit(Vec3 v) {
    const float n = length(v);
    if (n < 0.000001F)
        return {};
    return v * (1.0F / n);
}

inline Vec3 cross(Vec3 a, Vec3 b) {
    return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}

inline Vec3 xyz(Vec4 a) {
    return {a.x, a.y, a.z};
}

inline Vec4 pack(Vec3 a, float w) {
    return {a.x, a.y, a.z, w};
}

// Two vec4 records map to std430 without compiler- or driver-specific padding.
struct alignas(16) Particle {
    Vec4 position{}, velocity{};
};

static_assert(sizeof(Particle) == 32 && offsetof(Particle, velocity) == 16);

struct Segment {
    Vec3 from{}, to{};
};

inline constexpr float fixedDt = 1.0F / 120.0F;
inline constexpr float drag = 1.35F;
inline constexpr float radius = 0.98F;
inline constexpr float push = 7.2F;

inline float sample(unsigned id, unsigned lane, unsigned seed) {
    std::uint32_t h = id * 747796405u + lane * 2891336453u + seed;
    h = ((h >> ((h >> 28u) + 4u)) ^ h) * 277803737u;
    return static_cast<float>(((h >> 22u) ^ h) >> 8u) / 16777216.0F;
}

inline Particle grain(unsigned id, unsigned seed) {
    // Two visible reference grains and one exact-axis fixture; all other slots sample the same bank.
    if (id == 0)
        return {{0, 0.16F, 0.26F, 1}, {}};
    if (id == 1)
        return {{0, 0.16F, 1.90F, 1}, {}};
    if (id == 2)
        return {{0, 0, 0, 1}, {}};
    // [snippet wake-seed-layer]
    const float along = 2.0F * sample(id, 0, seed) - 1.0F;
    const float width = std::sqrt(1.0F - along * along);
    const float x = 3.05F * along + 0.42F * (sample(id, 5, seed) - 0.5F);
    const float across = 1.3F * (sample(id, 1, seed) - 0.5F) + 0.7F * (sample(id, 6, seed) - 0.5F);
    const float z = 2.35F * width * across + 0.17F * std::sin(1.2F * x);
    const float ridge = 0.12F * std::sin(1.2F * x + 2.1F * z);
    const float y = ridge + (0.28F + 0.26F * width) * (sample(id, 2, seed) + sample(id, 3, seed) - 1.0F);
    return {{x, y, z, sample(id, 4, seed)}, {}};
    // [/snippet wake-seed-layer]
}

inline void coast(Particle& p, float dt) {
#if LAB_CHECKPOINT >= 2
    // [snippet wake-coast-step]
    const Vec3 velocity = xyz(p.velocity);
    const float decay = std::exp(-drag * dt);
    const float travelTime = (1.0F - decay) / drag;
    p.position = pack(xyz(p.position) + velocity * travelTime, p.position.w);
    p.velocity = pack(velocity * decay, p.velocity.w);
    // [/snippet wake-coast-step]
#else
    (void)p;
    (void)dt;
#endif
}

inline Vec3 kick(Vec3 point, Segment swept) {
#if LAB_CHECKPOINT >= 4
    // [snippet wake-swept-push]
    const Vec3 path = swept.to - swept.from;
    const float distance = length(path);
    if (distance < 0.000001F)
        return {};
    const Vec3 forward = path * (1.0F / distance);
    const float along = std::clamp(dot(point - swept.from, forward), 0.0F, distance);
    const Vec3 offset = point - (swept.from + forward * along);
    const float separation = length(offset);
    if (separation >= radius)
        return {};
    Vec3 side = offset - forward * dot(offset, forward);
    if (length(side) < 0.00001F) {
        side = cross(forward, {0, 0, 1});
        if (length(side) < 0.00001F)
            side = cross(forward, {0, 1, 0});
    }
    const float weight = 1.0F - separation / radius;
    return unit(side) * (push * distance * weight * weight);
    // [/snippet wake-swept-push]
#else
    (void)point;
    (void)swept;
    return {};
#endif
}

inline void advance(Particle& p, Segment swept, float dt) {
    const Vec3 impulse = kick(xyz(p.position), swept);
    float touched = p.velocity.w;
    if (dot(impulse, impulse) > 0.0F)
        touched = 1.0F;
    p.velocity = pack(xyz(p.velocity) + impulse, touched);
    coast(p, dt);
}

} // namespace wake
