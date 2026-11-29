#version 430 core
#define WATER_SCENE
#include "shared/camera.glsl"
#include "water/lighting.glsl"
uniform sampler2D surfaceMap;
#if LAB_CHECKPOINT >= 9
uniform sampler2D localPath;
uniform float spacing;
#endif
uniform bool fluidVisible;
layout(location = 0) out vec4 result;

// A dry texel is not a point at the camera. Use a tangent at the centre depth as fallback.
float depthSlope(float low, float z, float high) {
#if LAB_CHECKPOINT >= 9
    // Two sheets may overlap on screen. Their separation is not the slope of either sheet.
    if (abs(low - z) > 2.0 * spacing)
        low = 0.0;
    if (abs(high - z) > 2.0 * spacing)
        high = 0.0;
    if (low > 0.0 && high > 0.0)
        return .5 * (high - low);
#endif
    if (high > 0.0 && (low == 0.0 || abs(high - z) <= abs(z - low)))
        return high - z;
    if (low > 0.0)
        return z - low;
    return 0.0;
}

#if LAB_CHECKPOINT >= 9
// [snippet wave-contour]
float waveContour(ivec2 cell, ivec2 last, int stepPixels) {
    // A deep column gets one vote, just like a shallow wet column. Air votes zero.
    float wet = 0.0;
    for (int y = -1; y <= 1; ++y) {
        for (int x = -1; x <= 1; ++x) {
            ivec2 q = clamp(cell + ivec2(x, y) * stepPixels, ivec2(0), last);
            float weight = float((2 - abs(x)) * (2 - abs(y)));
            float amount = texelFetch(localPath, q, 0).r / (.65 * spacing);
            wet += weight * clamp(amount, 0.0, 1.0);
        }
    }
    return smoothstep(.22, .58, wet / 16.0);
}
// [/snippet wave-contour]
#endif

void main() {
    vec2 pixel = gl_FragCoord.xy;
    vec2 uv = pixel / viewport;
    vec3 color = backgroundAt(pixel);
    ivec2 last = textureSize(surfaceMap, 0) - 1;
    ivec2 cell = clamp(ivec2(uv * vec2(last + 1)), ivec2(0), last);
    float z = texelFetch(surfaceMap, cell, 0).r;
    if (fluidVisible && z > 0.0) {
        vec2 pixelStep = viewport / vec2(last + 1);
        float left = texelFetch(surfaceMap, max(cell - ivec2(1, 0), ivec2(0)), 0).r;
        float rightDepth = texelFetch(surfaceMap, min(cell + ivec2(1, 0), last), 0).r;
        float bottom = texelFetch(surfaceMap, max(cell - ivec2(0, 1), ivec2(0)), 0).r;
        float top = texelFetch(surfaceMap, min(cell + ivec2(0, 1), last), 0).r;
        vec3 p = pointAt(pixel, z);
        vec3 ray = rayAt(pixel);
        vec3 dx = right * (z * pixelStep.x / focal) + ray * depthSlope(left, z, rightDepth);
        vec3 dy = up * (z * pixelStep.y / focal) + ray * depthSlope(bottom, z, top);
        // [snippet water-normal]
        vec3 view = normalize(eye - p);
        vec3 normal = cross(dx, dy);
        if (dot(normal, normal) < 1e-16)
            normal = view;
        else
            normal = normalize(normal);
        if (dot(normal, view) < 0.0)
            normal = -normal;
        // [/snippet water-normal]
        float path = max(0.0, texture(surfaceMap, uv).g);
        float cosine = max(0.0, dot(normal, view));
        // [snippet water-optics]
        float fresnel = .0204 + .9796 * pow(1.0 - cosine, 5.0);
        vec3 reflected = reflect(-view, normal);
        vec3 sky = waterEnvironment(reflected);
        vec2 bend = vec2(dot(normal, right), dot(normal, up)) * path * focal * .32 / z;
        vec3 behind = backgroundAt(clamp(pixel - bend, vec2(0), viewport - 1.0));
        vec3 transmission = exp(-vec3(.45, .12, .06) * path);
        vec3 scatter = vec3(.015, .08, .12);
        color = mix(behind * transmission + scatter * (1.0 - transmission), sky, fresnel);
        vec3 halfVector = normalize(view + normalize(vec3(-.36, .85, .38)));
        color += vec3(.045) * pow(max(dot(normal, halfVector), 0.0), 128.0);
        // Subpixel spray has partial coverage. This changes display only, not N or SPH.
        float coverage = 1.0 - exp(-65.0 * path);
#if LAB_CHECKPOINT >= 9
        // Draw one outline from the amount of water nearby, not one outline per sphere.
        int stepPixels = int(clamp(round(.65 * spacing * focal / (z * pixelStep.y)), 1.0, 8.0));
        coverage *= waveContour(cell, last, stepPixels);
#endif
        color = mix(backgroundAt(pixel), color, coverage);
        // [/snippet water-optics]
    }
    // Lighting is linear; encode once for the default non-sRGB framebuffer.
    result = vec4(pow(max(color, vec3(0)), vec3(1.0 / 2.2)), 1);
}
