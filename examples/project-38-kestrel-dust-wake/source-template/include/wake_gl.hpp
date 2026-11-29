#pragma once
#include <SDL3/SDL.h>
#define SDL_OPENGL_1_FUNCTION_TYPEDEFS
#include <SDL3/SDL_opengl.h>
#include <algorithm>
#include <filesystem>
#include <fstream>
#include <initializer_list>
#include <iterator>
#include <stdexcept>
#include <string>

namespace wake {

// SDL owns the context. Only request entry points that this example actually calls.
// clang-format off
#define WAKE_GL(X) \
    X(GetString, GETSTRING) \
    X(GetError, GETERROR) \
    X(GetIntegerv, GETINTEGERV) \
    X(GetInteger64v, GETINTEGER64V) \
    X(GetIntegeri_v, GETINTEGERI_V) \
    X(CreateShader, CREATESHADER) \
    X(ShaderSource, SHADERSOURCE) \
    X(CompileShader, COMPILESHADER) \
    X(GetShaderiv, GETSHADERIV) \
    X(GetShaderInfoLog, GETSHADERINFOLOG) \
    X(DeleteShader, DELETESHADER) \
    X(CreateProgram, CREATEPROGRAM) \
    X(AttachShader, ATTACHSHADER) \
    X(LinkProgram, LINKPROGRAM) \
    X(GetProgramiv, GETPROGRAMIV) \
    X(GetProgramInfoLog, GETPROGRAMINFOLOG) \
    X(DeleteProgram, DELETEPROGRAM) \
    X(UseProgram, USEPROGRAM) \
    X(GetUniformLocation, GETUNIFORMLOCATION) \
    X(Uniform1ui, UNIFORM1UI) \
    X(Uniform1f, UNIFORM1F) \
    X(Uniform3f, UNIFORM3F) \
    X(GenBuffers, GENBUFFERS) \
    X(BindBuffer, BINDBUFFER) \
    X(BufferData, BUFFERDATA) \
    X(BufferSubData, BUFFERSUBDATA) \
    X(BindBufferBase, BINDBUFFERBASE) \
    X(GetBufferSubData, GETBUFFERSUBDATA) \
    X(DeleteBuffers, DELETEBUFFERS) \
    X(DispatchCompute, DISPATCHCOMPUTE) \
    X(MemoryBarrier, MEMORYBARRIER) \
    X(GenVertexArrays, GENVERTEXARRAYS) \
    X(BindVertexArray, BINDVERTEXARRAY) \
    X(DeleteVertexArrays, DELETEVERTEXARRAYS) \
    X(EnableVertexAttribArray, ENABLEVERTEXATTRIBARRAY) \
    X(VertexAttribPointer, VERTEXATTRIBPOINTER) \
    X(DrawArrays, DRAWARRAYS) \
    X(Viewport, VIEWPORT) \
    X(ClearColor, CLEARCOLOR) \
    X(Clear, CLEAR) \
    X(Enable, ENABLE) \
    X(Disable, DISABLE) \
    X(DepthMask, DEPTHMASK) \
    X(BlendFunc, BLENDFUNC) \
    X(ReadPixels, READPIXELS) \
    X(PixelStorei, PIXELSTOREI) \
    X(GenQueries, GENQUERIES) \
    X(DeleteQueries, DELETEQUERIES) \
    X(BeginQuery, BEGINQUERY) \
    X(EndQuery, ENDQUERY) \
    X(GetQueryObjectiv, GETQUERYOBJECTIV) \
    X(GetQueryObjectui64v, GETQUERYOBJECTUI64V)
// clang-format on

struct GL {
#define WAKE_FIELD(name, type) PFNGL##type##PROC name{};
    WAKE_GL(WAKE_FIELD)
#undef WAKE_FIELD

    GL() {
#define WAKE_LOAD(name, type)                                                      \
    name = reinterpret_cast<PFNGL##type##PROC>(SDL_GL_GetProcAddress("gl" #name)); \
    if (!name)                                                                     \
        throw std::runtime_error("OpenGL 4.3 required: gl" #name);
        WAKE_GL(WAKE_LOAD)
#undef WAKE_LOAD
    }
};

#undef WAKE_GL

inline std::filesystem::path shaderFile(const char* name) {
    std::filesystem::path file = std::filesystem::path(COURSE_SHADER_DIRECTORY) / name;
    if (std::filesystem::exists(file))
        return file;
    return std::filesystem::path(SDL_GetBasePath()) / COURSE_SHADER_FALLBACK_SUBDIRECTORY / name;
}

inline GLuint program(GL& gl, std::initializer_list<std::pair<GLenum, const char*>> files) {
    const GLuint result = gl.CreateProgram();
    for (const auto& [type, name] : files) {
        const auto path = shaderFile(name);
        std::ifstream input(path, std::ios::binary);
        if (!input)
            throw std::runtime_error("Missing shader: " + path.string());
        const std::string source{std::istreambuf_iterator<char>(input), {}};
        const char* code = source.c_str();
        const GLuint shader = gl.CreateShader(type);
        gl.ShaderSource(shader, 1, &code, nullptr);
        gl.CompileShader(shader);
        GLint ok{};
        gl.GetShaderiv(shader, GL_COMPILE_STATUS, &ok);
        char log[2048]{};
        if (!ok) {
            gl.GetShaderInfoLog(shader, sizeof(log), nullptr, log);
            gl.DeleteShader(shader);
            gl.DeleteProgram(result);
            throw std::runtime_error(path.string() + ": " + log);
        }
        gl.AttachShader(result, shader);
        gl.DeleteShader(shader);
    }
    gl.LinkProgram(result);
    GLint ok{};
    gl.GetProgramiv(result, GL_LINK_STATUS, &ok);
    if (!ok) {
        char log[2048]{};
        gl.GetProgramInfoLog(result, sizeof(log), nullptr, log);
        gl.DeleteProgram(result);
        throw std::runtime_error(std::string("Link: ") + log);
    }
    return result;
}
} // namespace wake
