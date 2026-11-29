#pragma once
#include "pixel_target.hpp"
#include "shadow_target.hpp"
#include "stage_mesh.hpp"
#include <cstddef>

namespace lab {
struct MeshRange {
    GLint first{};
    GLsizei count{};
};

struct Piece {
    MeshRange geometry;
    Mat4 model;
    Vec3 tint;
    int material{};
    bool castsShadow{true};
};

struct StageDrawing {
    GLuint vao{}, vb{};
    MeshRange box{}, ship{};
    StageProgram material;
    PixelTarget pixels;
#if LAB_CHECKPOINT >= 3
    ShadowTarget shadow;
#endif
    bool initialize(GlApi& gl, const std::filesystem::path& dir, [[maybe_unused]] const std::filesystem::path& obj, std::string& error) {
        TriangleList vertices = makeBoxMesh();
        box = {0, GLsizei(vertices.size())};
#if LAB_CHECKPOINT >= 1
        const auto hull = loadShipMesh(obj);
        ship = {GLint(vertices.size()), GLsizei(hull.size())};
        vertices.insert(vertices.end(), hull.begin(), hull.end());
#endif
        gl.GenVertexArrays(1, &vao);
        gl.BindVertexArray(vao);
        gl.GenBuffers(1, &vb);
        gl.BindBuffer(GL_ARRAY_BUFFER, vb);
        gl.BufferData(GL_ARRAY_BUFFER, GLsizeiptr(vertices.size() * sizeof(StageVertex)), vertices.data(), GL_STATIC_DRAW);
        gl.EnableVertexAttribArray(0);
        gl.VertexAttribPointer(0, 3, GL_FLOAT, GL_FALSE, sizeof(StageVertex), nullptr);
        gl.EnableVertexAttribArray(1);
        gl.VertexAttribPointer(1, 3, GL_FLOAT, GL_FALSE, sizeof(StageVertex), reinterpret_cast<const void*>(offsetof(StageVertex, normal)));
        gl.EnableVertexAttribArray(2);
        gl.VertexAttribPointer(2, 3, GL_FLOAT, GL_FALSE, sizeof(StageVertex), reinterpret_cast<const void*>(offsetof(StageVertex, tint)));
        gl.BindVertexArray(0);

        ShaderSources files;
        if (!readShaderFiles(dir, files, error) || !pixels.initialize(gl, error))
            return false;
        if (!material.replace(gl, files)) {
            error = material.reload.diagnostics;
            return false;
        }
#if LAB_CHECKPOINT >= 3
        if (!shadow.initialize(gl, dir, error))
            return false;
#endif
        return gl.GetError() == GL_NO_ERROR;
    }

    std::vector<Piece> makeStage([[maybe_unused]] const StageState& state) const {
        std::vector<Piece> parts;
        parts.push_back({box, translateScale({0, -0.12F, 0}, {12, 0.24F, 12}), {0.48F, 0.56F, 0.60F}, 0});
#if LAB_CHECKPOINT >= 1
        parts.push_back({box, translateScale({0, padHeight * 0.5F, 0}, {1.18F, padHeight, 1.38F}), {0.27F, 0.34F, 0.39F}, 1});
        parts.push_back({ship, shipModel(state), {1, 1, 1}, 2});
#endif
#if LAB_CHECKPOINT >= 2
        // Khối sáng đánh dấu bóng đèn. Chính đèn không được chặn ánh sáng của nó.
        parts.push_back({box, translateScale(lampPosition(state), {0.22F, 0.22F, 0.22F}), {1.0F, 0.75F, 0.32F}, 3, false});
#endif
        return parts;
    }

#if LAB_CHECKPOINT >= 3
    void recordDepth(GlApi& gl, const Mat4& light, const std::vector<Piece>& parts) const {
        // [snippet shadow-pass]
        gl.BindFramebuffer(GL_FRAMEBUFFER, shadow.fbo);
        gl.Viewport(0, 0, ShadowTarget::side, ShadowTarget::side);
        gl.Enable(GL_DEPTH_TEST);
        gl.Clear(GL_DEPTH_BUFFER_BIT);
        gl.UseProgram(shadow.writer);
        gl.UniformMatrix4fv(shadow.light, 1, GL_FALSE, light.m.data());
        gl.BindVertexArray(vao);
        for (const Piece& part : parts) {
            if (!part.castsShadow)
                continue;
            gl.UniformMatrix4fv(shadow.model, 1, GL_FALSE, part.model.m.data());
            gl.DrawArrays(GL_TRIANGLES, part.geometry.first, part.geometry.count);
        }
        // [/snippet shadow-pass]
    }
#endif
    void draw(GlApi& gl, const StageState& s, int w, int h) const {
        const auto parts = makeStage(s);
        gl.Enable(GL_DEPTH_TEST);
        gl.Disable(GL_CULL_FACE);
#if LAB_CHECKPOINT >= 3
        const auto light = lightVP(s);
        recordDepth(gl, light, parts);
#endif
        gl.BindFramebuffer(GL_FRAMEBUFFER, pixels.fbo);
        gl.Viewport(0, 0, pixels.width, pixels.height);
        gl.ClearColor(0.062F, 0.105F, 0.145F, 1);
        gl.Clear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT);
#if LAB_CHECKPOINT >= 3
        if (s.mode == 1) {
            shadow.show(gl, pixels.width, pixels.height);
            pixels.present(gl, w, h);
            return;
        }
#endif
        gl.UseProgram(material.active);
        const auto& u = material.locations;
        const auto camera = cameraVP(s, float(pixels.width) / pixels.height);
        gl.UniformMatrix4fv(u.camera, 1, GL_FALSE, camera.m.data());
#if LAB_CHECKPOINT >= 2
        const Vec3 lamp = lampPosition(s);
        gl.Uniform3f(u.lamp, lamp.x, lamp.y, lamp.z);
#endif
#if LAB_CHECKPOINT >= 4
        // [snippet receive-map]
        gl.UniformMatrix4fv(u.light, 1, GL_FALSE, light.m.data());
        gl.ActiveTexture(GL_TEXTURE0);
        gl.BindTexture(GL_TEXTURE_2D, shadow.texture);
        gl.Uniform1i(u.shadow, 0);
        gl.Uniform1i(u.shadows, int(s.shadows));
        // [/snippet receive-map]
#endif
#if LAB_CHECKPOINT >= 5
        gl.Uniform1f(u.bias, s.bias);
        gl.Uniform1i(u.filter, int(s.filtering));
#endif
#if LAB_CHECKPOINT >= 7
        int layer = 0;
        if (s.mode >= 2)
            layer = s.mode - 1;
        gl.Uniform1i(u.mode, layer);
#endif
        gl.BindVertexArray(vao);
        // [snippet draw-pieces]
        for (const Piece& part : parts) {
            gl.UniformMatrix4fv(u.model, 1, GL_FALSE, part.model.m.data());
            gl.Uniform3f(u.color, part.tint.x, part.tint.y, part.tint.z);
            gl.Uniform1i(u.material, part.material);
            gl.DrawArrays(GL_TRIANGLES, part.geometry.first, part.geometry.count);
        }
        // [/snippet draw-pieces]
        gl.BindVertexArray(0);
        pixels.present(gl, w, h);
    }

    void destroy(GlApi& gl) {
        material.destroy(gl);
        pixels.destroy(gl);
#if LAB_CHECKPOINT >= 3
        shadow.destroy(gl);
#endif
        if (vb)
            gl.DeleteBuffers(1, &vb);
        if (vao)
            gl.DeleteVertexArrays(1, &vao);
    }
};
} // namespace lab
