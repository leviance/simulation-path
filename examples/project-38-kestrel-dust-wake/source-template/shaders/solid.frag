#version 430 core
in vec3 color;
in vec3 surfacePoint;
uniform float shadeHull;
out vec4 outputColor;
void main() {
    vec3 lit = color;
    if (shadeHull > 0.5) {
        vec3 normal = normalize(cross(dFdx(surfacePoint),dFdy(surfacePoint)));
        float sunlight = max(dot(normal,normalize(vec3(-0.35,1.0,0.55))),0.0);
        lit = color*(0.64+0.43*sunlight);
    }
    outputColor = vec4(lit,1.0);
}
