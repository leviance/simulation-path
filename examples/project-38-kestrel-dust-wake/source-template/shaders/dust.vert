#version 430 core
struct Particle { vec4 position; vec4 velocity; };
layout(std430,binding=0) readonly buffer Dust { Particle dust[]; };
uniform vec3 eye, rightAxis, upAxis, forwardAxis;
uniform float aspect, density, framebufferScale;
out vec4 tint;
void main() {
    // [snippet wake-vertex-fetch]
    Particle p = dust[gl_VertexID];
    vec3 delta = p.position.xyz - eye;
    float depth = dot(delta,forwardAxis);
    gl_Position = vec4(2.2*dot(delta,rightAxis)/aspect,2.2*dot(delta,upAxis),depth*1.002-0.10,depth);
    // [/snippet wake-vertex-fetch]
    float grit = p.position.w;
    float height = clamp(p.position.y+0.5,0.0,1.0);
    vec3 quiet = mix(vec3(0.23,0.42,0.53),vec3(0.68,0.86,0.88),grit*0.72+height*0.28);
    vec3 edge = mix(vec3(0.82,0.48,0.22),vec3(1.0,0.88,0.57),grit);
    float stirred = p.velocity.w * (0.52+0.48*clamp(length(p.velocity.xyz),0.0,1.0));
    float opacity = (0.22+0.68*grit*grit) * density;
    tint = vec4(mix(quiet,edge,stirred),clamp(opacity*(1.0+0.7*stirred),0.005,0.93));
    gl_PointSize = clamp((1.0+1.1*grit)*framebufferScale*8.0/max(depth,0.1),1.0,4.0);
#if LAB_CHECKPOINT >= 2
#if LAB_CHECKPOINT < 4
    // [snippet wake-reference-glyph]
    if (gl_VertexID == 0) {
        gl_PointSize = 12.0;
        tint = vec4(1.0,0.66,0.25,1.0);
    }
    // [/snippet wake-reference-glyph]
#endif
#endif
}
