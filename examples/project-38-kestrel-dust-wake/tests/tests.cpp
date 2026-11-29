#include "wake_flight.hpp"
#include "wake_ship_checks.hpp"
#include <cstdlib>
#include <iostream>
#include <string_view>

namespace {
int failures = 0;

void check(bool condition, std::string_view message) {
    if (!condition) {
        std::cerr << "FAIL: " << message << '\n';
        ++failures;
    }
}

void testDust() {
    using namespace wake;
    // Use the learner's actual advance and seed functions, including a grain exactly on the flight axis.
    const Segment pass{{-0.5F, 0, 0}, {0.5F, 0, 0}};
    const Segment parked{pass.to, pass.to};
    Particle close = grain(0, 38), far = grain(1, 38), center = grain(2, 38);
    const Particle originalFar = far;
    advance(close, pass, fixedDt);
    advance(far, pass, fixedDt);
    advance(center, pass, fixedDt);
    check(close.velocity.z > 0 && close.velocity.w == 1, "near grain moves away");
    check(std::isfinite(length(xyz(center.velocity))) && length(xyz(center.velocity)) > 0, "centerline has a finite escape direction");
    check(length(xyz(far.position) - xyz(originalFar.position)) == 0 && length(xyz(far.velocity)) == 0, "outside stays still");
    check(length(kick({0, radius, 0}, pass)) == 0, "radius boundary has no impulse");
    check(length(kick({0, 0.15F, 0}, parked)) == 0, "parked ship never pushes");

    // [snippet wake-half-second]
    const Particle hit = close;
    for (int i = 0; i < 60; ++i)
        advance(close, parked, fixedDt);
    const float decay = std::exp(-drag * 0.5F);
    const Vec3 expected = xyz(hit.position) + xyz(hit.velocity) * ((1.0F - decay) / drag);
    check(length(xyz(close.position) - expected) < 0.00003F, "coast displacement matches closed form after half a second");
    // [/snippet wake-half-second]
    check(length(xyz(close.velocity) - xyz(hit.velocity) * decay) < 0.00003F, "coast retains and damps velocity");
    check(close.position.z > hit.position.z, "dust keeps moving after ship stops");
    check(length(kick({0, 0.2F, 0}, {{-2, 0, 0}, {2, 0, 0}})) > 0, "segment hits even when both ends miss");
    check(sample(1000, 0, 38) == 0.12668979167938232F, "seed 38 reproduces the original integer hash");
    check(grain(1000, 38).position.z != grain(1000, 39).position.z, "another seed changes an ordinary grain");
}

void testFlight() {
    using namespace wake;
    Clock a{}, b{};
    int at60 = 0, at30 = 0;
    for (int i = 0; i < 60; ++i)
        at60 += a.due(1.0 / 60);
    for (int i = 0; i < 30; ++i)
        at30 += b.due(1.0 / 30);
    check(at60 == 120 && at30 == at60 && b.due(3.0) == 8, "fixed timestep and bounded catch-up");
    Flight flight{};
    flight.replay = true;
    for (unsigned i = 0; i < endOfPass; ++i)
        flight.step({});
    const Vec3 stopped = flight.ship;
    for (unsigned i = endOfPass; i < coastFrame; ++i)
        flight.step({});
    check(stopped.x > 3.1F && length(flight.ship - stopped) == 0, "passage and coast keep ship at same position outside bank");
}
} // namespace

int main() {
    testDust();
    testFlight();
    try {
        checkWakeShipAsset();
    } catch (const std::exception& error) {
        check(false, error.what());
    }
    if (failures != 0)
        return EXIT_FAILURE;
    std::cout << "Kestrel: impulse, coast, untouched grain, reset, timestep, ship mesh passed.\n";
    return EXIT_SUCCESS;
}
