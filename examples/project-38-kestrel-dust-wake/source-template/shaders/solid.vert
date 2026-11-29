#version 430 core
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 material;
uniform vec3 eye, rightAxis, upAxis, forwardAxis, origin, nose, wing;
uniform float aspect;
out vec3 color;
out vec3 surfacePoint;
void main() {
    vec3 world = origin + vertex.x * nose + vertex.y * cross(wing,nose) + vertex.z * wing;
    vec3 offset = world - eye;
    surfacePoint = world;
    float depth = dot(offset,forwardAxis);
    gl_Position = vec4(2.2*dot(offset,rightAxis)/aspect,2.2*dot(offset,upAxis),depth*1.002-0.10,depth);
    color = material;
}
