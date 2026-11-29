#version 430 core
out vec4 fragColor;

struct Pixel {
    vec4 color;
    uvec4 work;
    vec4 surface;
};

layout(std430, binding = 0) readonly buffer FullImage {
    Pixel fullPixels[];
};

layout(std430, binding = 1) readonly buffer PreviewImage {
    Pixel previewPixels[];
};

uniform vec2 viewportSize;
uniform vec2 viewportOrigin;
uniform uint generation;
uniform int viewMode;
uniform int useFinal;
uniform int maximumSteps;
uniform int maximumIterations;

#if LAB_CHECKPOINT >= 6
vec3 workInk(float amount) {
    vec3 low = vec3(0.047, 0.094, 0.153);
    vec3 teal = vec3(0.086, 0.541, 0.565);
    vec3 copper = vec3(0.949, 0.573, 0.224);
    vec3 pale = vec3(1.000, 0.922, 0.686);
    vec3 color = mix(low, teal, smoothstep(0.0, 0.52, amount));
    color = mix(color, copper, smoothstep(0.52, 0.80, amount));
    return mix(color, pale, smoothstep(0.80, 1.0, amount));
}
#endif

void main() {
    vec2 uv = (gl_FragCoord.xy - viewportOrigin) / viewportSize;
    uv.y = 1.0 - uv.y;
    ivec2 p = clamp(ivec2(uv * vec2(120, 68)), ivec2(0), ivec2(119, 67));
    Pixel record = previewPixels[p.y * 120 + p.x];
    bool refined = false;
#if LAB_CHECKPOINT >= 7
    if (useFinal == 1) {
        ivec2 f = clamp(ivec2(uv * vec2(960, 540)), ivec2(0), ivec2(959, 539));
        // [snippet current-generation]
        Pixel candidate = fullPixels[f.y * 960 + f.x];
        if (candidate.work.w == generation && candidate.color.w > 0.0) {
            record = candidate;
            refined = true;
        }
        // [/snippet current-generation]
    }
#endif
    if (record.work.w != generation || record.color.w <= 0.0) {
        fragColor = vec4(0.025, 0.04, 0.06, 1);
        return;
    }
    // [snippet average-samples]
    vec3 color = record.color.rgb / record.color.w;
    // [/snippet average-samples]
#if LAB_CHECKPOINT >= 6
    int stepCap = 40;
    int orbitCap = min(8, maximumIterations);
    int extraProbes = 15;
    if (refined) {
        stepCap = maximumSteps;
        orbitCap = maximumIterations;
        extraProbes = 35;
    }
    if (viewMode == 1) {
        float load = float(record.work.x) / record.color.w / float(stepCap);
        color = workInk(sqrt(clamp(load, 0.0, 1.0)));
    }
    if (viewMode == 2) {
        float t = log(1.0 + float(record.work.y) / record.color.w) / log(1.0 + float((stepCap + extraProbes) * orbitCap));
        color = workInk(clamp(t, 0.0, 1.0));
    }
    if (viewMode == 3) {
        color = vec3(0.03, 0.07, 0.13);
        if ((record.work.z & 1u) != 0u)
            color = vec3(0.2, 0.85, 0.66);
        if ((record.work.z & 4u) != 0u)
            color = vec3(0.85, 0.28, 0.08);
        if ((record.work.z & 8u) != 0u)
            color = vec3(0.35, 0.45, 1.0);
        if ((record.work.z & 16u) != 0u)
            color = vec3(0.9, 0.02, 0.6);
    }
    if (viewMode == 4)
        color = record.surface.yzw * 0.5 + 0.5;
    if (viewMode == 0)
#endif
        color = pow(color / (vec3(1.0) + color), vec3(1.0 / 2.2));
    fragColor = vec4(color, 1.0);
}
