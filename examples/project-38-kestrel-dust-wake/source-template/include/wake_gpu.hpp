#pragma once
#include "wake_gl.hpp"
#include "wake_model.hpp"
#include <vector>

namespace wake {
inline constexpr unsigned smallCount = 16384, fullCount = 1000003, maxCount = 5000000;

inline void uniform(GL& gl, GLuint shader, const char* name, Vec3 value) {
    gl.Uniform3f(gl.GetUniformLocation(shader, name), value.x, value.y, value.z);
}

struct Dust {
    GL& gl;
    GLuint buffer{}, update{};
    unsigned count{}, updated{};
    Particle teachingGrain{};

    explicit Dust(GL& api)
        : gl(api) {
#if LAB_CHECKPOINT >= 3
        update = program(gl, {{GL_COMPUTE_SHADER, "update.comp"}});
#endif
    }

    ~Dust() {
        gl.DeleteBuffers(1, &buffer);
        gl.DeleteProgram(update);
    }

    void reset(unsigned requested, unsigned seed) {
        GLint64 maxBytes{};
        GLint groups{};
        gl.GetInteger64v(GL_MAX_SHADER_STORAGE_BLOCK_SIZE, &maxBytes);
        gl.GetIntegeri_v(GL_MAX_COMPUTE_WORK_GROUP_COUNT, 0, &groups);
        const auto bytes = static_cast<GLsizeiptr>(sizeof(Particle)) * requested;
        if (requested == 0 || requested > maxCount || bytes > maxBytes || (requested + 255u) / 256u > static_cast<unsigned>(groups))
            throw std::runtime_error("Requested dust count exceeds the buffer or dispatch budget");
        std::vector<Particle> initial(requested);
        for (unsigned id = 0; id < requested; ++id)
            initial[id] = grain(id, seed);
#if LAB_CHECKPOINT >= 2
#if LAB_CHECKPOINT < 4
        initial[0].velocity = {0, 1.6F, 0, 1};
#endif
#endif
        GLuint next{};
        gl.GenBuffers(1, &next);
        gl.BindBuffer(GL_SHADER_STORAGE_BUFFER, next);
        gl.BufferData(GL_SHADER_STORAGE_BUFFER, bytes, initial.data(), GL_DYNAMIC_COPY);
        if (gl.GetError() != GL_NO_ERROR) {
            gl.DeleteBuffers(1, &next);
            throw std::runtime_error("Cannot allocate the requested SSBO; previous dust retained");
        }
        gl.BindBufferBase(GL_SHADER_STORAGE_BUFFER, 0, next);
        gl.DeleteBuffers(1, &buffer);
        buffer = next;
        count = requested;
        updated = 0;
        teachingGrain = initial[0];
    }

    void tick(Segment swept) {
#if LAB_CHECKPOINT >= 3
        gl.UseProgram(update);
        gl.Uniform1ui(gl.GetUniformLocation(update, "count"), count);
        gl.Uniform1f(gl.GetUniformLocation(update, "dt"), fixedDt);
        gl.Uniform1f(gl.GetUniformLocation(update, "radius"), radius);
        gl.Uniform1f(gl.GetUniformLocation(update, "drag"), drag);
        gl.Uniform1f(gl.GetUniformLocation(update, "push"), push);
        uniform(gl, update, "startPoint", swept.from);
        uniform(gl, update, "endPoint", swept.to);
        // [snippet wake-compute-draw]
        gl.BindBufferBase(GL_SHADER_STORAGE_BUFFER, 0, buffer);
        gl.DispatchCompute((count + 255u) / 256u, 1, 1);
        gl.MemoryBarrier(GL_SHADER_STORAGE_BARRIER_BIT);
        updated = count;
        // [/snippet wake-compute-draw]
#elif LAB_CHECKPOINT >= 2
        (void)swept;
        // [snippet wake-teaching-grain]
        coast(teachingGrain, fixedDt);
        gl.BindBuffer(GL_SHADER_STORAGE_BUFFER, buffer);
        gl.BufferSubData(GL_SHADER_STORAGE_BUFFER, 0, sizeof(Particle), &teachingGrain);
        updated = 1;
        // [/snippet wake-teaching-grain]
#else
        (void)swept;
#endif
    }

    Particle probe(unsigned id) {
        if (id >= count)
            throw std::out_of_range("Dust probe ID");
        Particle p{};
        gl.MemoryBarrier(GL_BUFFER_UPDATE_BARRIER_BIT);
        gl.BindBuffer(GL_SHADER_STORAGE_BUFFER, buffer);
        gl.GetBufferSubData(GL_SHADER_STORAGE_BUFFER, sizeof(Particle) * id, sizeof(Particle), &p);
        return p;
    }
};
} // namespace wake
