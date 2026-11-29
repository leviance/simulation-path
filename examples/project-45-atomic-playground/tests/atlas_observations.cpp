#include "atom_sampler.hpp"
#include <array>
#include <cmath>
#include <cstdint>
#include <stdexcept>

namespace {

using namespace atom;

void requireAtlas(bool condition, const char* message) {
    if (!condition)
        throw std::runtime_error(message);
}

SamplingConfig observation(Orbital orbital, std::uint32_t seed) {
    SamplingConfig config;
    config.orbital = orbital;
    config.radius = defaultRadius(orbital);
    config.count = 8191;
    config.seed = seed;
    return config;
}

// Volume doubles along three independent axes. This is an exact geometric
// oracle; dividing the sampler's own weights would repeat its mistakes.
void checkShellVolume() {
    auto config = observation(Orbital::uniformVolume, 1);
    config.radialBins = 512;
    const auto tables = buildTables(config);
    const double halfRadiusMass = tables.radialCdf.at(config.radialBins / 2);
    requireAtlas(std::abs(halfRadiusMass - 0.125) < 0.000003,
        "radial weights need the shell volume: half the radius contains one eighth");
}

// The count fluctuates with the seed. The finite angular/radial table has a
// separate discretization allowance. This checks the measured fraction against
// a closed-form region mass, not against another pass through the CDF.
void checkFraction(std::uint32_t inside, std::uint32_t total, double probability, const char* message) {
    const double measured = static_cast<double>(inside) / total;
    const double samplingError = std::sqrt(probability * (1.0 - probability) / total);
    constexpr double tableAllowance = 0.002;
    requireAtlas(std::abs(measured - probability) <= 6.0 * samplingError + tableAllowance, message);
}

void checkTwoShells(std::uint32_t seed) {
    const auto config = observation(Orbital::s2, seed);
    const auto tables = buildTables(config);
    std::uint32_t inner = 0;
    for (std::uint32_t i = 0; i < config.count; ++i) {
        const PointRecord sample = sampleCpu(tables, i);
        const Vec3 p = pointOf(sample);
        const double radius = std::hypot(static_cast<double>(p.x), static_cast<double>(p.y), static_cast<double>(p.z));
        if (radius < 2.0) {
            ++inner;
            requireAtlas(sample.signPadding[0] == 1, "2s: inner samples must carry the sign of the inner shell");
        } else if (radius > 2.0) {
            requireAtlas(sample.signPadding[0] == -1, "2s: crossing the radial node reverses the amplitude sign");
        }
    }
    // Integrating r²(2-r)² exp(-r)/8 from zero to 2 gives 1-7/e².
    // Divide by the retained mass for the sampled sphere; clipping is irrelevant.
    const double limit = config.radius;
    const double tail = std::exp(-limit) * (1.0 + limit + limit * limit / 2.0 + std::pow(limit, 4) / 8.0);
    const double probability = (1.0 - 7.0 * std::exp(-2.0)) / (1.0 - tail);
    checkFraction(inner, config.count, probability, "2s: measured inner-shell population differs from its integral");
}

void checkRingAndPoles(std::uint32_t seed) {
    // Same radius: R(r) cancels. Squaring the angular amplitude (3µ²-1)
    // gives a 4:1 density ratio at a pole versus the equator, not a 4:1 pixel brightness.
    // [snippet atlas-node-test]
    const auto north = evaluateDensity(Orbital::dz2, {0, 0, 6});
    const auto south = evaluateDensity(Orbital::dz2, {0, 0, -6});
    const auto equator = evaluateDensity(Orbital::dz2, {6, 0, 0});
    requireAtlas(equator.density > 0 && std::abs(north.density / equator.density - 4.0) < 1e-12,
        "3dz2: at the same radius a pole has four times the equatorial density");
    requireAtlas(north.sign == south.sign && north.sign * equator.sign < 0,
        "3dz2: opposite poles share a sign; the equatorial belt has the other sign");
    // [/snippet atlas-node-test]

    const auto config = observation(Orbital::dz2, seed);
    const auto tables = buildTables(config);
    std::uint32_t belt = 0;
    for (std::uint32_t i = 0; i < config.count; ++i) {
        const Vec3 p = pointOf(sampleCpu(tables, i));
        // |z|/r < 1/sqrt(3) describes the region between the two nodal cones.
        if (2.0 * p.z * p.z < static_cast<double>(p.x) * p.x + static_cast<double>(p.y) * p.y)
            ++belt;
    }
    // Integrate (5/8)(3µ²-1)² in µ from -1/sqrt(3) to +1/sqrt(3).
    const double probability = 2.0 / (3.0 * std::sqrt(3.0));
    checkFraction(belt, config.count, probability, "3dz2: sampled equatorial population differs from the independent angular integral");
}

void checkEightLobes(std::uint32_t seed) {
    const auto config = observation(Orbital::fxyz, seed);
    const auto tables = buildTables(config);
    std::array<std::uint32_t, 8> octants{};
    std::uint32_t middleBand = 0;
    for (std::uint32_t i = 0; i < config.count; ++i) {
        const auto sample = sampleCpu(tables, i);
        const Vec3 p = pointOf(sample);
        const double product = static_cast<double>(p.x) * p.y * p.z;
        // A plane is a node. Away from the planes, reflecting any one axis
        // changes the sign but not the density in the supplied real basis.
        if (product != 0)
            requireAtlas(sample.signPadding[0] * product > 0, "4fxyz: neighboring octants must have opposite signs");
        std::size_t octant = 0;
        if (p.x < 0)
            octant += 1;
        if (p.y < 0)
            octant += 2;
        if (p.z < 0)
            octant += 4;
        ++octants[octant];
        if (3.0 * p.z * p.z <= static_cast<double>(p.x) * p.x + static_cast<double>(p.y) * p.y)
            ++middleBand;
    }
    for (const auto count : octants)
        checkFraction(count, config.count, 1.0 / 8.0, "4fxyz: each octant must contain one eighth of the probability");
    // Equal octant counts alone would pass an isotropic cloud. After integrating
    // phi, the µ density is (105/16) µ²(1-µ²)². Its mass on [-1/2,1/2]
    // is 407/1024; a uniform sphere would instead give 1/2.
    checkFraction(middleBand, config.count, 407.0 / 1024.0, "4fxyz: an isotropic cloud cannot stand in for the eight-lobe angular distribution");
}

} // namespace

void testAtlasObservations() {
    checkShellVolume();
    for (const auto seed : std::array<std::uint32_t, 3>{1, 7, 12345}) {
        checkTwoShells(seed);
        checkRingAndPoles(seed);
        checkEightLobes(seed);
    }
}
