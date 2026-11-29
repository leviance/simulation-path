#version 430 core
in vec4 tint;
out vec4 outputColor;
void main() {
    // Small square grains echo the Kestrel's flat facets; no simulated glow or painted wake.
    outputColor = tint;
}
