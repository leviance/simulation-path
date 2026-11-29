#pragma once
#include "gl_api.hpp"
#include "pipeline.hpp"

namespace lab {
struct PointerDrag {
    Uint8 button{};
    StageState before{};
};

struct Commands {
    bool close{}, reload{};
};

#if LAB_CHECKPOINT >= 2
// [snippet independent-controls]
inline void orbitLamp(StageState& scene, float degrees) {
    scene.lampAngle = std::remainder(scene.lampAngle + degrees, 360.0F);
}

inline void raiseShip(StageState& scene, float delta) {
    scene.lift = std::clamp(scene.lift + delta, 0.0F, maxLift);
}

// [/snippet independent-controls]
#endif

inline Commands keyDown(StageState& s, SDL_Keycode key) {
    Commands cmd{};
    if (key == SDLK_ESCAPE)
        cmd.close = true;
    else if (key == SDLK_R)
        s = {};
    else if (key == SDLK_J)
        s.yaw = std::remainder(s.yaw - 5.0F, 360.0F);
    else if (key == SDLK_K)
        s.yaw = std::remainder(s.yaw + 5.0F, 360.0F);
    else if (key == SDLK_W)
        s.pitch = std::min(70.0F, s.pitch + 3.0F);
    else if (key == SDLK_S)
        s.pitch = std::max(8.0F, s.pitch - 3.0F);
    else if (key == SDLK_PLUS || key == SDLK_EQUALS)
        s.zoom = std::min(1.8F, s.zoom + 0.06F);
    else if (key == SDLK_MINUS)
        s.zoom = std::max(0.70F, s.zoom - 0.06F);
#if LAB_CHECKPOINT >= 2
    else if (key == SDLK_LEFT) {
        s.paused = true;
        orbitLamp(s, -5);
    } else if (key == SDLK_RIGHT) {
        s.paused = true;
        orbitLamp(s, 5);
    }
    // [snippet ship-controls]
    else if (key == SDLK_UP)
        raiseShip(s, 0.10F);
    else if (key == SDLK_DOWN)
        raiseShip(s, -0.10F);
    // [/snippet ship-controls]
    else if (key == SDLK_1)
        setPreset(s, 1);
    else if (key == SDLK_2)
        setPreset(s, 2);
    else if (key == SDLK_3)
        setPreset(s, 3);
    else if (key == SDLK_4) {
        s.yaw = -150;
        s.pitch = 34;
    } else if (key == SDLK_SPACE)
        s.paused = !s.paused;
    else if (key == SDLK_N) {
        s.paused = true;
        orbitLamp(s, 2);
    }
#endif
#if LAB_CHECKPOINT >= 3
    else if (key == SDLK_V) {
        const bool wasDepth = s.mode == 1;
        s.mode = int(!wasDepth);
    }
#endif
#if LAB_CHECKPOINT >= 4
    else if (key == SDLK_H)
        s.shadows = !s.shadows;
#endif
#if LAB_CHECKPOINT >= 5
    else if (key == SDLK_F)
        s.filtering = !s.filtering;
    // [snippet bias-control]
    else if (key == SDLK_LEFTBRACKET)
        s.bias = std::max(0.0F, s.bias - 0.0004F);
    else if (key == SDLK_RIGHTBRACKET)
        s.bias = std::min(0.012F, s.bias + 0.0004F);
    // [/snippet bias-control]
#endif
#if LAB_CHECKPOINT >= 6
    else if (key == SDLK_F5)
        cmd.reload = true;
    else if (key == SDLK_TAB)
        s.inspect = !s.inspect;
#endif
#if LAB_CHECKPOINT >= 7
    else if (key == SDLK_M)
        s.mode = (s.mode + 1) % 4;
#endif
    return cmd;
}

// Bản kiểm ẩn cửa sổ không thể giữ chuột thật. Chỉ thay lời gọi tới hệ điều hành;
// cùng một hàm vẫn nhận SDL_Event và cập nhật đèn, tàu, camera.
using CaptureMouse = decltype(&SDL_CaptureMouse);

inline void releasePointer(PointerDrag& drag, CaptureMouse capture = SDL_CaptureMouse) {
    if (drag.button)
        capture(false);
    drag.button = 0;
}

inline Commands handleStageEvent(StageState& s, PointerDrag& drag, const SDL_Event& e, int w, int h, CaptureMouse capture = SDL_CaptureMouse) {
    if (e.type == SDL_EVENT_QUIT)
        return {true, false};
    if (e.type == SDL_EVENT_WINDOW_FOCUS_LOST || e.type == SDL_EVENT_WINDOW_PIXEL_SIZE_CHANGED) {
        releasePointer(drag, capture);
        s.paused = true;
    }
    if (e.type == SDL_EVENT_KEY_DOWN && !(e.key.mod & (SDL_KMOD_ALT | SDL_KMOD_CTRL | SDL_KMOD_GUI))) {
        if (drag.button && e.key.key == SDLK_ESCAPE) {
            s = drag.before;
            releasePointer(drag, capture);
            return {};
        }
        const auto key = e.key.key;
        const bool continuous = key == SDLK_LEFT || key == SDLK_RIGHT || key == SDLK_UP || key == SDLK_DOWN ||
            key == SDLK_J || key == SDLK_K || key == SDLK_W || key == SDLK_S;
        if (!drag.button && (!e.key.repeat || continuous))
            return keyDown(s, key);
    }
    if (e.type == SDL_EVENT_MOUSE_BUTTON_DOWN && !drag.button && (e.button.button == SDL_BUTTON_LEFT || e.button.button == SDL_BUTTON_RIGHT)) {
        if (capture(true)) {
            drag.before = s;
            drag.button = e.button.button;
            s.paused = true;
        }
    } else if (e.type == SDL_EVENT_MOUSE_MOTION && drag.button) {
        const float dx = e.motion.xrel / float(std::max(1, w)), dy = e.motion.yrel / float(std::max(1, h));
        if (drag.button == SDL_BUTTON_RIGHT) {
            s.yaw = std::remainder(s.yaw - 230.0F * dx, 360.0F);
            s.pitch = std::clamp(s.pitch + 100.0F * dy, 8.0F, 70.0F);
        }
#if LAB_CHECKPOINT >= 2
        if (drag.button == SDL_BUTTON_LEFT)
            orbitLamp(s, 260.0F * dx);
#endif
    } else if (e.type == SDL_EVENT_MOUSE_BUTTON_UP && e.button.button == drag.button)
        releasePointer(drag, capture);
    else if (e.type == SDL_EVENT_MOUSE_WHEEL) {
        float delta = e.wheel.y;
        if (e.wheel.direction == SDL_MOUSEWHEEL_FLIPPED)
            delta = -delta;
        s.zoom = std::clamp(s.zoom + 0.06F * delta, 0.70F, 1.8F);
    }
    return {};
}
} // namespace lab
