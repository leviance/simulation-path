#pragma once
#include "gl_api.hpp"
#include <algorithm>

namespace lab {
// Tàu, lưới và bóng cùng nằm trên một ảnh nhỏ. Phóng ảnh bằng nearest để giữ cạnh pixel.
struct PixelTarget {
    static constexpr int width = 384, height = 216;
    GLuint fbo{}, color{}, depth{};

    bool initialize(GlApi& gl, std::string& error) {
        gl.GenFramebuffers(1, &fbo);
        gl.BindFramebuffer(GL_FRAMEBUFFER, fbo);
        auto attach = [&](GLuint& texture, GLint internal, GLenum format, GLenum type, GLenum attachment) {
            gl.GenTextures(1, &texture);
            gl.BindTexture(GL_TEXTURE_2D, texture);
            gl.TexImage2D(GL_TEXTURE_2D, 0, internal, width, height, 0, format, type, nullptr);
            gl.TexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_NEAREST);
            gl.TexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_NEAREST);
            gl.FramebufferTexture2D(GL_FRAMEBUFFER, attachment, GL_TEXTURE_2D, texture, 0);
        };
        attach(color, GL_RGBA8, GL_RGBA, GL_UNSIGNED_BYTE, GL_COLOR_ATTACHMENT0);
        attach(depth, GL_DEPTH_COMPONENT24, GL_DEPTH_COMPONENT, GL_FLOAT, GL_DEPTH_ATTACHMENT);
        gl.DrawBuffer(GL_COLOR_ATTACHMENT0);
        gl.ReadBuffer(GL_COLOR_ATTACHMENT0);
        const GLenum status = gl.CheckFramebufferStatus(GL_FRAMEBUFFER);
        gl.BindFramebuffer(GL_FRAMEBUFFER, 0);
        if (status == GL_FRAMEBUFFER_COMPLETE)
            return true;
        error = "Pixel framebuffer incomplete";
        return false;
    }

    void present(GlApi& gl, int windowWidth, int windowHeight) const {
        const float scale = std::min(float(windowWidth) / width, float(windowHeight) / height);
        const int w = std::max(1, int(width * scale + 0.5F));
        const int h = std::max(1, int(height * scale + 0.5F));
        const int x = (windowWidth - w) / 2, y = (windowHeight - h) / 2;
        gl.BindFramebuffer(GL_DRAW_FRAMEBUFFER, 0);
        gl.ClearColor(0.045F, 0.075F, 0.105F, 1);
        gl.Clear(GL_COLOR_BUFFER_BIT);
        gl.BindFramebuffer(GL_READ_FRAMEBUFFER, fbo);
        gl.BlitFramebuffer(0, 0, width, height, x, y, x + w, y + h, GL_COLOR_BUFFER_BIT, GL_NEAREST);
        gl.BindFramebuffer(GL_FRAMEBUFFER, 0);
    }

    void destroy(GlApi& gl) {
        if (color)
            gl.DeleteTextures(1, &color);
        if (depth)
            gl.DeleteTextures(1, &depth);
        if (fbo)
            gl.DeleteFramebuffers(1, &fbo);
    }
};
} // namespace lab
