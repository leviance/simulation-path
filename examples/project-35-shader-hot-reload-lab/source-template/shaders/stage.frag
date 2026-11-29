#version 330 core
in vec3 vWorld;
in vec3 vNormal;
in vec3 vTint;
out vec4 fragColor;
uniform vec3 uColor;
uniform int uMaterial;
#if LAB_CHECKPOINT >= 2
uniform vec3 uLamp;
#endif
#if LAB_CHECKPOINT >= 4
in vec4 vLightClip;
uniform sampler2D uShadow;
uniform int uShadows;
#endif
#if LAB_CHECKPOINT >= 5
uniform float uBias;
uniform int uFilter;
#endif
#if LAB_CHECKPOINT >= 7
uniform int uMode;
#endif

// Sơn vạch theo x,z của sàn. Đổi camera không thể kéo những vạch này theo.
vec3 deckPaint(vec3 color, vec2 p) {
    vec2 cell = abs(fract(p + 0.5) - 0.5);
    if (min(cell.x, cell.y) < 0.015) color *= 0.79;
    if (cell.x < 0.044 && cell.y < 0.044) color *= 0.79;

    vec2 corners = abs(p) - vec2(1.66, 1.78);
    bool alongX = abs(corners.y) < 0.032 && corners.x < 0.0 && corners.x > -0.42;
    bool alongZ = abs(corners.x) < 0.032 && corners.y < 0.0 && corners.y > -0.42;
    if (alongX || alongZ) color = vec3(0.90, 0.74, 0.46);
    float edge = max(abs(p.x), abs(p.y));
    if (abs(edge - 4.35) < 0.028) color = vec3(0.40, 0.54, 0.59);
    if (edge > 4.40) color *= 0.82;
#if LAB_CHECKPOINT >= 2
    // Mũi tên màu hổ phách chỉ về phía đèn khi bóng đèn nằm ngoài khung hình.
    vec2 direction = normalize(uLamp.xz);
    float along = dot(p, direction);
    float across = abs(dot(p, vec2(-direction.y, direction.x)));
    if (along > 2.17 && along < 2.42 && across < (along - 2.12) * 0.77) color = vec3(1.00, 0.66, 0.24);
#endif
    return color;
}

#if LAB_CHECKPOINT >= 4
// [snippet shadow-compare]
float compareDepth(vec2 uv, float receiverDepth, float bias) {
    float firstSurface = texture(uShadow, uv).r;
    if (receiverDepth - bias > firstSurface) return 0.0;
    return 1.0;
}
// [/snippet shadow-compare]
#if LAB_CHECKPOINT >= 5
// [snippet pcf-filter]
float filteredVisibility(vec3 samplePoint, float bias) {
    vec2 texel = 1.0 / vec2(textureSize(uShadow, 0));
    float sum = 0.0;
    for (int y = -1; y <= 1; ++y) {
        for (int x = -1; x <= 1; ++x) {
            sum += compareDepth(samplePoint.xy + vec2(x, y) * texel, samplePoint.z, bias);
        }
    }
    return sum / 9.0;
}
// [/snippet pcf-filter]
#endif
// [snippet light-coordinates]
float visibility(float lambert) {
    if (uShadows == 0 || vLightClip.w <= 0.0) return 1.0;
    vec3 samplePoint = vLightClip.xyz / vLightClip.w * 0.5 + 0.5;
    if (any(lessThanEqual(samplePoint, vec3(0))) || any(greaterThanEqual(samplePoint, vec3(1)))) return 1.0;
#if LAB_CHECKPOINT >= 5
    float bias = uBias * (1.0 + 1.5 * (1.0 - lambert));
    if (uFilter != 0) return filteredVisibility(samplePoint, bias);
#else
    float bias = 0.0014;
#endif
    return compareDepth(samplePoint.xy, samplePoint.z, bias);
}
// [/snippet light-coordinates]
#endif

void main() {
    vec3 normal = normalize(vNormal);
    vec3 color = uColor * vTint;
    if (uMaterial == 0 && normal.y > 0.5) color = deckPaint(color, vWorld.xz);
    if (uMaterial == 3) { fragColor = vec4(color, 1); return; }

#if LAB_CHECKPOINT >= 2
    vec3 light = normalize(uLamp - vWorld);
#else
    vec3 light = normalize(vec3(-3.6, 4.7, -1.7) - vWorld);
#endif
    float lambert = clamp(dot(normal, light), 0.0, 1.0);
#if LAB_CHECKPOINT >= 4
    float lit = visibility(lambert);
#else
    float lit = 1.0;
#endif
#if LAB_CHECKPOINT >= 7
    if (uMode == 1) { fragColor = vec4(vec3(lit), 1); return; }
    if (uMode == 2) { fragColor = vec4(vec3(lambert), 1); return; }
#endif
    vec3 ambient = vec3(0.27, 0.32, 0.40);
    float diffuse = lambert;
    if (uMaterial == 2) {
        // Mặt tàu hướng lên hứng ánh trời. Chỉ chia bậc sắc độ trên tàu để sàn không có các vòng đồng tâm.
        ambient = mix(vec3(0.37, 0.43, 0.51), vec3(0.60, 0.67, 0.74), max(normal.y, 0.0));
        diffuse = floor(lambert * 6.0 + 0.5) / 6.0;
    }
    vec3 lightColor = ambient + lit * diffuse * vec3(0.88, 0.82, 0.73);
    vec3 shaded = color * lightColor;
    if (uMaterial == 2 && vTint.g > vTint.r * 1.8) shaded = mix(shaded, color, 0.28);
    if (uMaterial == 2 && vTint.r > 0.92 && vTint.g < 0.65) shaded = mix(shaded, color, 0.72);
    fragColor = vec4(shaded, 1);
}
