#pragma once
#include "wake_gpu.hpp"
#include "wake_ship.hpp"
#include <array>
#include <vector>

namespace wake {

struct View {
    float yaw = 0.21F, pitch = 0.84F, distance = 7.7F;

    void bind(GL& gl, GLuint shader, int width, int height) const {
        const Vec3 target{0, 0.05F, 0};
        const Vec3 ray{std::sin(yaw) * std::cos(pitch), std::sin(pitch), std::cos(yaw) * std::cos(pitch)};
        const Vec3 forward = ray * -1.0F;
        const Vec3 right = unit(cross(forward, {0, 1, 0}));
        uniform(gl, shader, "eye", target + ray * distance);
        uniform(gl, shader, "forwardAxis", forward);
        uniform(gl, shader, "rightAxis", right);
        uniform(gl, shader, "upAxis", cross(right, forward));
        gl.Uniform1f(gl.GetUniformLocation(shader, "aspect"), static_cast<float>(width) / height);
    }

    void orbit(float dx, float dy) {
        yaw -= dx * 0.008F;
        pitch = std::clamp(pitch + dy * 0.008F, -1.25F, 1.48F);
    }

    void zoom(float wheel) {
        distance = std::clamp(distance * std::exp(-0.12F * wheel), 3.2F, 17.0F);
    }
};

struct Scene {
    GL& gl;
    GLuint solid{}, dustProgram{}, vao{}, geometry{};
    GLsizei gridVertices{}, shipCount{};
    unsigned drawn{};

    explicit Scene(GL& api)
        : gl(api) {
        solid = program(gl, {{GL_VERTEX_SHADER, "solid.vert"}, {GL_FRAGMENT_SHADER, "solid.frag"}});
        dustProgram = program(gl, {{GL_VERTEX_SHADER, "dust.vert"}, {GL_FRAGMENT_SHADER, "dust.frag"}});
        std::vector<float> vertices;
        auto line = [&](Vec3 a, Vec3 b, Vec3 color) {
            for (Vec3 p : {a, b})
                vertices.insert(vertices.end(), {p.x, p.y, p.z, color.x, color.y, color.z});
        };
        for (int i = -10; i <= 10; ++i) {
            const float k = i * 0.6F;
            const Vec3 ink{0.058F, 0.104F, 0.14F};
            line({-6, -0.76F, k}, {6, -0.76F, k}, ink);
            line({k, -0.76F, -6}, {k, -0.76F, 6}, ink);
        }
        gridVertices = static_cast<GLsizei>(vertices.size() / 6);
        const auto hull = shipVertices(std::filesystem::path(SDL_GetBasePath()) / "assets");
        shipCount = static_cast<GLsizei>(hull.size() / 6);
        vertices.insert(vertices.end(), hull.begin(), hull.end());
        gl.GenVertexArrays(1, &vao);
        gl.BindVertexArray(vao);
        gl.GenBuffers(1, &geometry);
        gl.BindBuffer(GL_ARRAY_BUFFER, geometry);
        gl.BufferData(GL_ARRAY_BUFFER, vertices.size() * sizeof(float), vertices.data(), GL_STATIC_DRAW);
        for (GLuint attr = 0; attr < 2; ++attr) {
            gl.EnableVertexAttribArray(attr);
            gl.VertexAttribPointer(attr, 3, GL_FLOAT, GL_FALSE, 6 * sizeof(float), reinterpret_cast<const void*>(static_cast<std::uintptr_t>(attr * 3 * sizeof(float))));
        }
    }

    ~Scene() {
        gl.DeleteBuffers(1, &geometry);
        gl.DeleteVertexArrays(1, &vao);
        gl.DeleteProgram(solid);
        gl.DeleteProgram(dustProgram);
    }

    void draw(Dust& dust, Vec3 ship, Vec3 heading, const View& view, int width, int height) {
        gl.Viewport(0, 0, width, height);
        gl.ClearColor(0.025F, 0.047F, 0.075F, 1);
        gl.Clear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT);
#if LAB_CHECKPOINT >= 1
        gl.BindVertexArray(vao);
        gl.Enable(GL_DEPTH_TEST);
        gl.UseProgram(solid);
        view.bind(gl, solid, width, height);
        uniform(gl, solid, "origin", {});
        uniform(gl, solid, "nose", {1, 0, 0});
        uniform(gl, solid, "wing", {0, 0, 1});
        gl.Uniform1f(gl.GetUniformLocation(solid, "shadeHull"), 0.0F);
        gl.DrawArrays(GL_LINES, 0, gridVertices);
        gl.Uniform1f(gl.GetUniformLocation(solid, "shadeHull"), 1.0F);
        // [snippet wake-hull]
        uniform(gl, solid, "origin", ship);
        Vec3 wing = unit(cross(heading, {0, 1, 0}));
        if (length(wing) < 0.01F)
            wing = {0, 0, 1};
        uniform(gl, solid, "nose", heading);
        uniform(gl, solid, "wing", wing);
        gl.DrawArrays(GL_TRIANGLES, gridVertices, shipCount);
        // [/snippet wake-hull]
        // [snippet wake-static-layer]
        gl.UseProgram(dustProgram);
        view.bind(gl, dustProgram, width, height);
        gl.BindBufferBase(GL_SHADER_STORAGE_BUFFER, 0, dust.buffer);
        gl.Enable(GL_PROGRAM_POINT_SIZE);
        gl.Enable(GL_BLEND);
        gl.BlendFunc(GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA);
        gl.DepthMask(GL_FALSE);
        const float density = std::clamp(60000.0F / static_cast<float>(dust.count), 0.009F, 1.0F);
        gl.Uniform1f(gl.GetUniformLocation(dustProgram, "density"), density);
        gl.Uniform1f(gl.GetUniformLocation(dustProgram, "framebufferScale"), static_cast<float>(height) / 640.0F);
        gl.DrawArrays(GL_POINTS, 0, static_cast<GLsizei>(dust.count));
        // [/snippet wake-static-layer]
        gl.DepthMask(GL_TRUE);
        gl.Disable(GL_BLEND);
        drawn = dust.count;
#else
        (void)dust;
        (void)ship;
        (void)heading;
        (void)view;
#endif
    }
};
} // namespace wake
