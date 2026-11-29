#version 430 core
in vec3 pointColor;
in float energy;
#if LAB_CHECKPOINT >= 6
uniform float opacity;
#else
uniform float previewGain;
#endif
layout(location=0) out vec4 color;
void main() {
    vec2 q=gl_PointCoord*2.0-1.0;
    float radiusSquared=dot(q,q);
    if(radiusSquared>1.0) discard;
#if LAB_CHECKPOINT >= 6
    // [snippet atlas-splat]
    // Fade each sample at its edge; alpha stores its optical weight, not probability.
    float footprint = exp(-3.0 * radiusSquared) * (1.0 - smoothstep(0.62, 1.0, radiusSquared));
    float weight = footprint * opacity * energy;
    // [/snippet atlas-splat]
#else
    // A flat disk is the baseline. Keep sparse sets visible in an 8-bit window;
    // this display gain is not a probability or a change to the sampler.
    float weight = previewGain * energy;
#endif
    color=vec4(pointColor*weight,weight);
}
