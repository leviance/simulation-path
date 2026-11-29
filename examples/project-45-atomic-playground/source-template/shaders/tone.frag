#version 430 core
in vec2 uv;
uniform sampler2D accumulation;
uniform float exposure;
out vec4 color;
void main() {
    // Compress total light once. Compressing R/G/B independently turns dense
    // positive and negative lobes alike into white and erases the sign legend.
    vec4 sum = texture(accumulation, uv);
    float tau = max(sum.a, 0.0) * exposure;
    float coverage = 1.0 - exp(-tau);
    vec3 averageHue = sum.rgb / max(sum.a, 0.00001);
    vec3 paper = mix(vec3(0.025, 0.042, 0.063), vec3(0.009, 0.016, 0.029),
                     smoothstep(0.0, 0.73, distance(uv, vec2(0.5))));
    // Convert the hue once; applying display gamma to the weight too would make
    // every isolated sample in the tail as conspicuous as part of a dense lobe.
    vec3 displayHue = pow(clamp(averageHue, 0.0, 1.0), vec3(1.0 / 2.2));
    vec3 ink = displayHue * pow(coverage, 0.80);
    color = vec4(paper * (1.0 - coverage) + ink, 1.0);
}
