#pragma once
#include "wake_gl.hpp"
#include <array>

namespace wake {
struct Meter {
    GL& gl;
    std::array<GLuint, 8> queries{};
    std::array<bool, 4> pending{};
    unsigned slot{};
    bool recording{};
    double updateMs{}, drawMs{};

    explicit Meter(GL& api)
        : gl(api) {
        gl.GenQueries(static_cast<GLsizei>(queries.size()), queries.data());
    }

    ~Meter() {
        gl.DeleteQueries(static_cast<GLsizei>(queries.size()), queries.data());
    }

    void begin() {
#if LAB_CHECKPOINT >= 6
        slot = (slot + 1) % 4;
        recording = !pending[slot];
        if (pending[slot]) {
            // [snippet wake-timer]
            GLint ready{};
            gl.GetQueryObjectiv(queries[2 * slot + 1], GL_QUERY_RESULT_AVAILABLE, &ready);
            if (!ready)
                return;
            collect();
            recording = true;
            // [/snippet wake-timer]
        }
        gl.BeginQuery(GL_TIME_ELAPSED, queries[2 * slot]);
#endif
    }

    void drawing() {
        if (!recording)
            return;
        gl.EndQuery(GL_TIME_ELAPSED);
        gl.BeginQuery(GL_TIME_ELAPSED, queries[2 * slot + 1]);
    }

    void end() {
        if (!recording)
            return;
        gl.EndQuery(GL_TIME_ELAPSED);
        pending[slot] = true;
        recording = false;
    }

    void collect() {
        // Only the one-shot verifier waits explicitly; the interactive loop checks availability first.
        // [snippet wake-query-units]
        GLuint64 update{}, draw{};
        gl.GetQueryObjectui64v(queries[2 * slot], GL_QUERY_RESULT, &update);
        gl.GetQueryObjectui64v(queries[2 * slot + 1], GL_QUERY_RESULT, &draw);
        updateMs = static_cast<double>(update) / 1000000.0;
        drawMs = static_cast<double>(draw) / 1000000.0;
        // [/snippet wake-query-units]
        pending[slot] = false;
    }
};
} // namespace wake
