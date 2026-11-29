#version 430 core

#if LAB_CHECKPOINT >= 6
// [snippet vertex-buffers]
layout(std430, binding = 0) readonly buffer Source { vec4 source[]; };
layout(std430, binding = 1) readonly buffer Target { vec4 target[]; };
layout(std430, binding = 2) readonly buffer Current { vec4 current[]; };
layout(std430, binding = 3) readonly buffer Paths { vec4 paths[]; };
layout(std430, binding = 4) readonly buffer Correspondence { uvec2 mapping[]; };
// [/snippet vertex-buffers]
uniform int matchingMode;
uniform int pathMode;
#include "release.glsl"
uniform float phase;
#else
layout(location = 0) in vec4 particle;
layout(location = 1) in vec4 trajectory;
layout(location = 2) in vec4 inks;
#endif
uniform mat4 transform;
uniform float viewportHeight;
uniform float pointScale;
out float density;
out vec3 material;

// Mỗi màu đã tính một lần theo pháp tuyến của chính tam giác được lấy mẫu.
vec3 unpackInk(float ink) {
    uint rgb = uint(ink) >> 4u;
    return vec3(float((rgb >> 12u) & 63u), float((rgb >> 6u) & 63u), float(rgb & 63u)) / 63.0;
}

void main() {
#if LAB_CHECKPOINT >= 6
    uint id = uint(gl_VertexID);
    uint targetId = mapping[id].x;
    if (matchingMode == 1) targetId = mapping[id].y;
    vec4 point = current[id];
    vec2 ink = vec2(source[id].w, target[targetId].w);
    density = paths[id].w;
    float local = phase;
    if (pathMode == 2) {
        vec3 a = source[id].xyz - vec3(0.74, 0.0, 0.67) * 1.32;
        local = flowPhase(phase, id, a);
    }
#else
    vec4 point = particle;
    vec2 ink = inks.xy;
    uint targetId = uint(inks.z);
    float local = inks.w;
    density = trajectory.w;
#endif
    float blend = smoothstep(0.16, 0.84, local);
    material = mix(unpackInk(ink.x), unpackInk(ink.y), blend);
    float sourceGrain = float(uint(point.w) * 2654435761u >> 8u) / 16777216.0;
    float targetGrain = float(targetId * 2654435761u >> 8u) / 16777216.0;
    float grain = mix(sourceGrain, targetGrain, blend);
    material *= 0.91 + 0.12 * grain;
    gl_Position = transform * vec4(point.xyz, 1.0);
    gl_PointSize = clamp(pointScale * viewportHeight / max(0.05, gl_Position.w), 1.0, 7.0);
}
