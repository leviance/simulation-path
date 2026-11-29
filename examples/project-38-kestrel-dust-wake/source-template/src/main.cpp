#include "wake_capture.hpp"
#include "wake_verify.hpp"
#include <cstdlib>
#include <iomanip>
#include <sstream>
#include <string_view>

#ifndef LAB_CHECKPOINT
#define LAB_CHECKPOINT 7
#endif

namespace {
using namespace wake;

struct Options {
    unsigned count = smallCount, seed = 38;
    std::string picture, scene = "before";
    bool verifyState = false;
};

unsigned number(const std::string& text) {
    std::size_t end{};
    if (text.empty() || text.front() == '-')
        throw std::invalid_argument("Invalid unsigned number");
    const auto value = std::stoull(text, &end);
    if (end != text.size() || value > UINT32_MAX)
        throw std::invalid_argument("Invalid unsigned number");
    return static_cast<unsigned>(value);
}

Options options(int argc, char** argv) {
    Options result;
    for (int i = 1; i < argc; ++i) {
        const std::string arg = argv[i];
        if (arg == "--verify")
            result.verifyState = true;
        else if (arg == "--count" && i + 1 < argc)
            result.count = number(argv[++i]);
        else if (arg == "--seed" && i + 1 < argc)
            result.seed = number(argv[++i]);
        else if (arg == "--scene" && i + 1 < argc)
            result.scene = argv[++i];
        else if (arg == "--capture" && i + 1 < argc)
            result.picture = argv[++i];
        else
            throw std::invalid_argument("Expected --count N, --seed N, --verify, --scene before|passage|coast or --capture file.png");
    }
    if (result.scene != "before" && result.scene != "passage" && result.scene != "coast")
        throw std::invalid_argument("Unknown scene");
    if (result.count < 3 || result.count > maxCount)
        throw std::invalid_argument("Count must be in 3..5000000");
    return result;
}

struct Window {
    SDL_Window* window{};
    SDL_GLContext context{};

    void open(bool hidden) {
        // Setup: create a real OpenGL 4.3 core context, including for native captures and verification.
        if (!SDL_Init(SDL_INIT_VIDEO))
            throw std::runtime_error(SDL_GetError());
        if (!SDL_GL_SetAttribute(SDL_GL_CONTEXT_MAJOR_VERSION, 4) || !SDL_GL_SetAttribute(SDL_GL_CONTEXT_MINOR_VERSION, 3) ||
            !SDL_GL_SetAttribute(SDL_GL_CONTEXT_PROFILE_MASK, SDL_GL_CONTEXT_PROFILE_CORE) ||
            !SDL_GL_SetAttribute(SDL_GL_DOUBLEBUFFER, 1) || !SDL_GL_SetAttribute(SDL_GL_DEPTH_SIZE, 24))
            throw std::runtime_error(SDL_GetError());
        SDL_WindowFlags flags = SDL_WINDOW_OPENGL | SDL_WINDOW_RESIZABLE | SDL_WINDOW_HIGH_PIXEL_DENSITY;
        if (hidden)
            flags |= SDL_WINDOW_HIDDEN;
        window = SDL_CreateWindow("Project 38 | Kestrel dust wake", 1056, 624, flags);
        if (!window)
            throw std::runtime_error(SDL_GetError());
        context = SDL_GL_CreateContext(window);
        if (!context)
            throw std::runtime_error(SDL_GetError());
        if (!hidden)
            SDL_GL_SetSwapInterval(1);
    }

    ~Window() {
        // Cleanup: GL objects in run() have already been destroyed while their context was still current.
        if (context)
            SDL_GL_DestroyContext(context);
        if (window)
            SDL_DestroyWindow(window);
        SDL_Quit();
    }
};

constexpr auto help = u8"W/S: bay dọc trục X   |   A/D: sang hai phía (Z)   |   Q/E: hạ/nâng (Y)\n"
    u8"Thả phím: tàu dừng, bụi vẫn trôi.   F: chạy lại chuyến bay mẫu.\n"
    u8"Space: dừng/chạy thời gian   N: tiến một bước khi dừng   R: trở về cùng seed\n"
    u8"Kéo chuột trái: xoay góc nhìn   Cuộn: thu phóng   C: về góc nhìn đầu\n"
    u8"1: 16.384 hạt   2: 1.000.003 hạt   H: trợ giúp   Esc: thoát";

int run(const Options& config) {
    Window app;
    app.open(config.verifyState || !config.picture.empty());
    GL gl;
    Scene scene(gl);
    Dust dust(gl);
    dust.reset(config.count, config.seed);
    if (config.verifyState) {
        if (!verify(dust, scene, config.seed))
            throw std::runtime_error("GPU verification did not pass");
        return EXIT_SUCCESS;
    }
    Flight flight;
    View view;
    Clock clock;
    Vec3 heading{1, 0, 0};
    Meter meter(gl);
    // [snippet wake-flight-tick]
    auto tick = [&](Vec3 input) {
        Segment path{flight.ship, flight.ship};
#if LAB_CHECKPOINT >= 4
        path = flight.step(input);
        if (length(path.to - path.from) > 0.000001F)
            heading = unit(path.to - path.from);
#else
        (void)input;
        ++flight.ticks;
#endif
        dust.tick(path);
    };
    // [/snippet wake-flight-tick]
    auto reset = [&](unsigned n, bool replay) {
        dust.reset(n, config.seed);
        flight = {};
        flight.replay = replay;
        heading = {1, 0, 0};
        clock = {};
    };
    if (!config.picture.empty()) {
        flight.replay = true;
        unsigned ticks = 0;
        if (config.scene == "passage")
            ticks = endOfPass;
        if (config.scene == "coast")
            ticks = coastFrame;
        for (unsigned i = 0; i < ticks; ++i)
            tick({});
        int width{}, height{};
        SDL_GetWindowSizeInPixels(app.window, &width, &height);
        scene.draw(dust, flight.ship, heading, view, width, height);
        capture(gl, width, height, config.picture);
        std::cout << config.scene << " seed=" << config.seed << " drawn=" << scene.drawn << " ticks=" << ticks
            << " ship_x=" << flight.ship.x << " near_z=" << dust.probe(0).position.z
            << " far_z=" << dust.probe(1).position.z << '\n';
        return EXIT_SUCCESS;
    }
    bool running = true;
    Uint64 last = SDL_GetTicksNS(), titleTime = 0;
    while (running) {
        bool single = false;
        SDL_Event event{};
        while (SDL_PollEvent(&event)) {
            if (event.type == SDL_EVENT_QUIT)
                running = false;
            if (event.type == SDL_EVENT_MOUSE_MOTION && (event.motion.state & SDL_BUTTON_LMASK))
                view.orbit(event.motion.xrel, event.motion.yrel);
            if (event.type == SDL_EVENT_MOUSE_WHEEL)
                view.zoom(event.wheel.y);
            if (event.type != SDL_EVENT_KEY_DOWN || event.key.repeat)
                continue;
            switch (event.key.key) {
            case SDLK_ESCAPE:
                running = false;
                break;
            // [snippet wake-pause-step]
            case SDLK_SPACE:
                flight.paused = !flight.paused;
                clock = {};
                break;
            case SDLK_N:
                single = flight.paused;
                break;
            // [/snippet wake-pause-step]
            case SDLK_F:
                reset(dust.count, true);
                break;
            case SDLK_R:
                reset(dust.count, false);
                break;
            case SDLK_1:
                reset(smallCount, false);
                break;
            case SDLK_2:
                try {
                    reset(fullCount, false);
                } catch (const std::exception& e) {
                    SDL_ShowSimpleMessageBox(SDL_MESSAGEBOX_WARNING, "Dust capacity", e.what(), app.window);
                }
                break;
            case SDLK_C:
                view = {};
                break;
            case SDLK_H:
                SDL_ShowSimpleMessageBox(SDL_MESSAGEBOX_INFORMATION, "Kestrel", reinterpret_cast<const char*>(help), app.window);
                break;
            }
        }
        if (!running)
            break;
        const Uint64 now = SDL_GetTicksNS();
        const double elapsed = static_cast<double>(now - last) * 1e-9;
        last = now;
        const bool* key = SDL_GetKeyboardState(nullptr);
        Vec3 input{float(key[SDL_SCANCODE_W] - key[SDL_SCANCODE_S]), float(key[SDL_SCANCODE_E] - key[SDL_SCANCODE_Q]), float(key[SDL_SCANCODE_D] - key[SDL_SCANCODE_A])};
        if (length(input) > 0)
            flight.replay = false;
        int steps = 0;
        if (!flight.paused)
            steps = clock.due(elapsed);
        if (single)
            steps = 1;
        // [snippet wake-measured-frame]
        meter.begin();
        for (int i = 0; i < steps; ++i)
            tick(input);
        meter.drawing();
        int width{}, height{};
        SDL_GetWindowSizeInPixels(app.window, &width, &height);
        if (width > 0 && height > 0)
            scene.draw(dust, flight.ship, heading, view, width, height);
        meter.end();
        // [/snippet wake-measured-frame]
        SDL_GL_SwapWindow(app.window);
        if (now - titleTime >= 250000000 || titleTime == 0) {
            std::ostringstream title;
            title << "Kestrel | W/S fly   F replay   H help | ";
            if (flight.paused)
                title << "PAUSED | ";
            title << "tick " << flight.ticks << " | " << dust.count << " grains";
#if LAB_CHECKPOINT >= 6
            title << std::fixed << std::setprecision(2) << " | update/frame " << meter.updateMs << " ms | draw " << meter.drawMs << " ms";
#endif
            SDL_SetWindowTitle(app.window, title.str().c_str());
            titleTime = now;
        }
        SDL_Delay(1);
    }
    return EXIT_SUCCESS;
}
} // namespace

int main(int argc, char** argv) {
    try {
        return run(options(argc, argv));
    } catch (const std::exception& error) {
        std::cerr << "Project 38: " << error.what() << '\n';
        return EXIT_FAILURE;
    }
}
