#pragma once
#include "shader_input.hpp"
#include "stage_drawing.hpp"
#include <iostream>

#if LAB_CHECKPOINT >= 7
namespace lab {
struct DepthReadout {
    float receiver{}, nearest{};
    bool inside{};
};

// [snippet read-depth]
inline DepthReadout readDepthAt(GlApi& gl, const ShadowTarget& map, const Mat4& light, Vec3 floorPoint) {
    const auto clip = transformHomogeneous(light, floorPoint);
    if (clip[3] <= 0)
        return {};
    const Vec3 ndc{clip[0] / clip[3], clip[1] / clip[3], clip[2] / clip[3]};
    if (std::abs(ndc.x) >= 1 || std::abs(ndc.y) >= 1 || std::abs(ndc.z) >= 1)
        return {};
    const int x = int((0.5F + 0.5F * ndc.x) * map.side);
    const int y = int((0.5F + 0.5F * ndc.y) * map.side);
    float nearest = 1;
    gl.BindFramebuffer(GL_FRAMEBUFFER, map.fbo);
    gl.ReadPixels(x, y, 1, 1, GL_DEPTH_COMPONENT, GL_FLOAT, &nearest);
    gl.BindFramebuffer(GL_FRAMEBUFFER, 0);
    return {0.5F + 0.5F * ndc.z, nearest, true};
}

// [/snippet read-depth]

inline std::vector<float> readShadowMap(GlApi& gl, const ShadowTarget& map) {
    std::vector<float> data(std::size_t(map.side) * map.side);
    gl.BindFramebuffer(GL_FRAMEBUFFER, map.fbo);
    gl.ReadPixels(0, 0, map.side, map.side, GL_DEPTH_COMPONENT, GL_FLOAT, data.data());
    gl.BindFramebuffer(GL_FRAMEBUFFER, 0);
    return data;
}

// Kiểm đúng các nhánh SDL dùng khi học. Không giành chuột thật trong một lần chạy --verify.
inline bool SDLCALL pretendCapture(bool) {
    return true;
}

template <class Check>
inline void verifyStageControls(Check check) {
    StageState state;
    PointerDrag drag;
    const int width = 800, height = 450;
    const auto send = [&](const SDL_Event& event) {
        return handleStageEvent(state, drag, event, width, height, pretendCapture);
    };
    const auto pressButton = [&](SDL_EventType type, Uint8 button) {
        SDL_Event event{};
        event.type = type;
        event.button.button = button;
        send(event);
    };
    const auto move = [&] {
        SDL_Event event{};
        event.type = SDL_EVENT_MOUSE_MOTION;
        event.motion.xrel = 80;
        event.motion.yrel = 45;
        send(event);
    };
    const auto key = [&](SDL_Keycode code) {
        SDL_Event event{};
        event.type = SDL_EVENT_KEY_DOWN;
        event.key.key = code;
        return send(event);
    };

    const StageState initial = state;
    key(SDLK_UP);
    check(state.lift > initial.lift && state.yaw == initial.yaw && state.lampAngle == initial.lampAngle, "SDL Up lifts only the ship");
    const float heightAfterKey = state.lift;
    pressButton(SDL_EVENT_MOUSE_BUTTON_DOWN, SDL_BUTTON_LEFT);
    move();
    pressButton(SDL_EVENT_MOUSE_BUTTON_UP, SDL_BUTTON_LEFT);
    check(!drag.button && state.lampAngle != initial.lampAngle && state.yaw == initial.yaw && state.lift == heightAfterKey, "left drag moves only the lamp and mouse-up releases it");

    const StageState beforeCamera = state;
    pressButton(SDL_EVENT_MOUSE_BUTTON_DOWN, SDL_BUTTON_RIGHT);
    move();
    check(state.yaw != beforeCamera.yaw && state.pitch != beforeCamera.pitch && state.lampAngle == beforeCamera.lampAngle && state.lift == beforeCamera.lift, "right drag orbits only the camera");
    const Commands escape = key(SDLK_ESCAPE);
    check(!escape.close && !drag.button && state.yaw == beforeCamera.yaw && state.pitch == beforeCamera.pitch, "Escape cancels the drag without closing the window");

    pressButton(SDL_EVENT_MOUSE_BUTTON_DOWN, SDL_BUTTON_LEFT);
    SDL_Event focusLost{};
    focusLost.type = SDL_EVENT_WINDOW_FOCUS_LOST;
    send(focusLost);
    move();
    check(!drag.button && state.paused && state.lampAngle == beforeCamera.lampAngle, "focus loss stops the gesture; later motion is ignored");

    key(SDLK_4);
    check(state.yaw == -150 && state.pitch == 34 && state.lampAngle == beforeCamera.lampAngle && state.lift == beforeCamera.lift, "4 preserves custom lamp and height while changing only the camera");
}

inline bool verifyStage(GlApi& gl, StageDrawing& drawing, const std::filesystem::path& directory, int w, int h) {
    bool ok = true;
    auto check = [&](bool passed, const char* label) {
        std::cout << label << ": " << passed << '\n';
        if (!passed)
            ok = false;
    };
    StageState s;
    setPreset(s, 2);
    s.mode = 2;
    s.filtering = false;
    const auto frame = [&] {
        drawing.draw(gl, s, w, h);
    };
    const auto blocked = [&](Vec3 p) {
        const auto d = readDepthAt(gl, drawing.shadow, lightVP(s), p);
        return d.inside && d.receiver - s.bias * 2 > d.nearest;
    };
    const auto pixel = [&](Vec3 p) {
        const auto& target = drawing.pixels;
        const auto ndc = transformPoint(cameraVP(s, float(target.width) / target.height), p);
        const int x = int((0.5F + 0.5F * ndc.x) * target.width);
        const int y = int((0.5F + 0.5F * ndc.y) * target.height);
        std::array<unsigned char, 4> color{};
        if (x < 0 || x >= target.width || y < 0 || y >= target.height)
            return color;
        gl.BindFramebuffer(GL_FRAMEBUFFER, target.fbo);
        gl.ReadPixels(x, y, 1, 1, GL_RGBA, GL_UNSIGNED_BYTE, color.data());
        gl.BindFramebuffer(GL_FRAMEBUFFER, 0);
        return color;
    };

    // [snippet verify-shadow-anchor]
    const Vec3 keel = transformPoint(shipModel(s), {0, 0.27F, 0});
    const Vec3 anchor = floorAnchor(lampPosition(s), keel);
    frame();
    const auto originalDepth = readShadowMap(gl, drawing.shadow);
    const auto raisedReading = readDepthAt(gl, drawing.shadow, lightVP(s), anchor);
    check(blocked(anchor) && pixel(anchor)[0] < 30, "raised ship shadows its floor anchor");
    s.yaw = -150;
    s.pitch = 34;
    frame();
    check(readShadowMap(gl, drawing.shadow) == originalDepth, "camera orbit leaves every shadow texel unchanged");
    check(blocked(anchor) && pixel(anchor)[0] < 30, "same world anchor is dark in the second view");
    // [/snippet verify-shadow-anchor]
    s.shadows = false;
    frame();
    check(pixel(anchor)[0] > 225, "bypassing shadows lights the same camera fragment");
    s.shadows = true;
    s.lampAngle = 38;
    frame();
    check(!blocked(anchor) && readShadowMap(gl, drawing.shadow) != originalDepth, "moving the lamp frees the old floor anchor");
    setPreset(s, 1);
    frame();
    const auto groundedReading = readDepthAt(gl, drawing.shadow, lightVP(s), anchor);
    check(!blocked(anchor) && groundedReading.inside && raisedReading.nearest + 0.01F < groundedReading.nearest && std::abs(groundedReading.receiver - raisedReading.receiver) < 0.00001F, "lowering the hull uncovers the exact same floor texel in the GPU depth map");
    std::cout << "floor (" << anchor.x << ", " << anchor.z << ") receiver=" << groundedReading.receiver;
    std::cout << " nearest: raised=" << raisedReading.nearest << " grounded=" << groundedReading.nearest << '\n';
    check(!readDepthAt(gl, drawing.shadow, lightVP(s), {100, 0, 100}).inside, "outside shadow frustum is not sampled");

    // Shader lỗi không được xóa hình cũ hoặc ghi đè bảng uniform đang hoạt động.
    setPreset(s, 2);
    frame();
    const auto original = pixel(anchor);
    ShaderSources good;
    std::string diagnostics;
    if (!readShaderFiles(directory, good, diagnostics))
        return false;
    const auto previous = drawing.material.active;
    const auto generation = drawing.material.reload.generation;
    const auto reject = [&](const ShaderSources& candidate, std::string_view kind) {
        const bool rejected = !drawing.material.replace(gl, candidate);
        frame();
        check(rejected && drawing.material.active == previous && drawing.material.reload.generation == generation && drawing.material.reload.diagnostics.find(kind) != std::string::npos && pixel(anchor) == original, "bad shader leaves the last-good program and pixel intact");
    };
    auto candidate = good;
    candidate.fragment += "\ninvalid shader tokens;\n";
    reject(candidate, "fragment");
    candidate.fragment = "#version 330 core\nin vec2 vWorld; out vec4 c; void main(){c=vec4(vWorld,0,1);}";
    reject(candidate, "link");
    candidate.fragment = "#version 330 core\nuniform vec2 uColor; out vec4 c; void main(){c=vec4(uColor,0,1);}";
    reject(candidate, "uColor");
    check(drawing.material.replace(gl, good) && drawing.material.reload.generation == generation + 1 && !gl.IsProgram(previous), "corrected shader replaces prior program");
    frame();
    check(pixel(anchor) == original, "successful reload preserves the scene");

    verifyStageControls(check);
    return ok && gl.GetError() == GL_NO_ERROR;
}
} // namespace lab
#endif
