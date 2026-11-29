#pragma once

#include "atom_config.hpp"
#include <filesystem>
#include <string>

namespace atom {

struct Options {
    PlaygroundConfig config;
    bool hidden{}, verify{}, benchmark{}, face{}, smoke{};
    double seconds{};
    std::filesystem::path capture, load;
};

inline std::uint32_t unsignedOption(const std::string& text) {
    std::istringstream input(text);
    const auto value = readUnsigned(input);
    std::string extra;
    if (input >> extra)
        throw std::invalid_argument("An integer option must contain exactly one value");
    return value;
}

// Parse and validate before opening a window or allocating GPU resources.
inline Options parseOptions(int argc, char** argv) {
    Options result;
    result.config.autoFit = false;
#if LAB_CHECKPOINT >= 6
    result.config.primary.orbital = Orbital::dz2;
    result.config.primary.radius = defaultRadius(Orbital::dz2);
#endif
    for (int index = 1; index < argc; ++index) {
        const std::string option = argv[index];
        const auto value = [&]() -> std::string {
            if (index + 1 >= argc)
                throw std::invalid_argument("Missing value after " + option);
            return argv[++index];
        };
        if (option == "--smoke") {
            result.smoke = true;
            result.hidden = true;
        } else if (option == "--debug")
            result.config.debug = true;
        else if (option == "--face")
            result.face = true;
        else if (option == "--section" || option == "--half") {
            const auto axis = value();
            const auto axisIndex = std::string("xyz").find(axis);
            if (axis.size() != 1 || axisIndex == std::string::npos)
                throw std::invalid_argument("Clip axis must be x, y or z");
            result.config.clipAxis = static_cast<int>(axisIndex);
            result.config.clipEnabled = true;
            result.config.thinSlice = option == "--section";
        } else if (option == "--half-width") {
            const auto token = value();
            std::size_t used{};
            result.config.sliceHalfWidth = std::stof(token, &used);
            if (used != token.size())
                throw std::invalid_argument("Slab half-width needs one number in units of a0");
        } else if (option == "--hidden")
            result.hidden = true;
        else if (option == "--verify")
            result.verify = true;
        else if (option == "--benchmark")
            result.benchmark = true;
        else if (option == "--orbital") {
            result.config.primary.orbital = parseOrbital(value());
            result.config.primary.radius = defaultRadius(result.config.primary.orbital);
        } else if (option == "--compare") {
            result.config.comparison = true;
            result.config.secondary.orbital = parseOrbital(value());
            result.config.secondary.radius = defaultRadius(result.config.secondary.orbital);
        } else if (option == "--count") {
            result.config.primary.count = unsignedOption(value());
            result.config.secondary.count = result.config.primary.count;
        } else if (option == "--seed")
            result.config.primary.seed = unsignedOption(value());
        else if (option == "--seconds") {
            const auto token = value();
            std::size_t consumed{};
            result.seconds = std::stod(token, &consumed);
            if (consumed != token.size() || !std::isfinite(result.seconds) || result.seconds <= 0 || result.seconds > 120)
                throw std::invalid_argument("--seconds must be in (0,120]");
        } else if (option == "--capture")
            result.capture = value();
        else if (option == "--load")
            result.load = value();
        else
            throw std::invalid_argument("Unknown option: " + option);
    }
    result.config.validate();
#if LAB_CHECKPOINT < 9
    if (result.config.comparison)
        throw std::invalid_argument("Comparison is introduced at checkpoint 9");
#endif
#if LAB_CHECKPOINT < 10
    if (!result.load.empty())
        throw std::invalid_argument("Loading configurations begins in checkpoint 10");
#endif
#if LAB_CHECKPOINT < 7
    if (result.config.clipEnabled)
        throw std::invalid_argument("Section controls begin in checkpoint 7");
#endif
    if (result.smoke) {
        result.config.primary.count = 4099;
        result.config.secondary.count = 4099;
    }
    if (result.smoke && (result.verify || result.benchmark || !result.capture.empty()))
        throw std::invalid_argument("Run --smoke separately from capture or verification");
#if LAB_CHECKPOINT < 4
    if (result.verify)
        throw std::invalid_argument("GPU verification is introduced at checkpoint 4");
#endif
    if (result.hidden && result.seconds == 0 && !result.verify && !result.smoke)
        throw std::invalid_argument("A hidden run needs --seconds or --verify");
    if (result.benchmark && result.seconds == 0)
        throw std::invalid_argument("A benchmark needs a finite --seconds duration");
    if (!result.capture.empty() && std::filesystem::exists(result.capture))
        throw std::invalid_argument("Capture refuses to overwrite an existing file");
    return result;
}

} // namespace atom
