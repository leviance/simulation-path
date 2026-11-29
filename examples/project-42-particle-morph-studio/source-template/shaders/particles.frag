#version 430 core

in float density;
in vec3 material;
uniform int heatmap;
out vec4 color;

void main() {
    // Một hạt là một dấu vuông đục. Depth test quyết định mặt nào nằm trước.
    vec3 ink = material;
    if (heatmap == 1)
        ink = mix(vec3(0.12, 0.66, 0.91), vec3(1.0, 0.25, 0.16), clamp((density - 0.5) / 1.5, 0.0, 1.0));
    color = vec4(ink, 1.0);
}
