#include "morph_preparation.hpp"
#include "morph_camera.hpp"

#include <cstdlib>
#include <iostream>
#include <limits>
#include <numeric>
#include <set>

namespace {

using namespace morph;

void require(bool condition, const char *message) {
    if (!condition)
        throw std::runtime_error(message);
}
void near(double actual, double expected, double tolerance, const char *message) {
    require(std::isfinite(actual) && std::abs(actual - expected) <= tolerance, message);
}
template <typename Action>
void rejects(Action action) {
    bool rejected = false;
    try {
        action();
    } catch (const std::exception &) {
        rejected = true;
    }
    require(rejected, "Invalid operation was not rejected");
}

void samplingFixtures() {
    Random known(42);
    require(known.next() == 1083814273U && known.next() == 378494188U && known.next() == 2479403867U, "Random sequence must be reproducible");
    const auto weights = barycentric(0.25, 0.5);
    near(weights[0], 0.5, 1e-14, "Barycentric fixture");
    near(weights[1], 0.25, 1e-14, "Barycentric fixture");
    near(weights[2], 0.25, 1e-14, "Barycentric fixture");
    rejects([] { barycentric(-0.1, 0.5); });
    rejects([] { barycentric(0.1, std::numeric_limits<double>::quiet_NaN()); });

    Mesh fixture;
    fixture.vertices = {{0, 0, 0}, {2, 0, 0}, {0, 1, 0}, {10, 0, 0}, {14, 0, 0}, {10, 2, 0}};
    fixture.triangles = {{0, 1, 2}, {3, 4, 5}, {0, 0, 0}};
    const AreaDistribution distribution(fixture);
    near(distribution.totalArea(), 5.0, 1e-12, "Independent triangle areas are one and four");
    for (std::uint32_t seed = 1; seed <= 8; ++seed) {
        Random random(seed * 7919U);
        constexpr int count = 40000;
        int first = 0;
        double centroidX = 0.0;
        double centroidY = 0.0;
        for (int id = 0; id < count; ++id) {
            const auto sample = distribution.sample(fixture, random, Sampling::area);
            require(sample.triangle < 2, "Degenerate triangles cannot receive samples");
            if (sample.triangle == 0)
                ++first;
            // Check the barycentric centroid separately, not with the sampler as its own oracle.
            const double u = random.uniform();
            const double v = random.uniform();
            const auto w = barycentric(u, v);
            centroidX += 2.0 * w[1];
            centroidY += w[2];
            require(w[0] >= 0.0 && w[1] >= 0.0 && w[2] >= 0.0, "Samples remain inside the triangle");
            near(w[0] + w[1] + w[2], 1.0, 1e-12, "Barycentric sum");
        }
        const double expected = count * 0.2;
        const double uncertainty = 6.0 * std::sqrt(count * 0.2 * 0.8) + 1.0;
        near(first, expected, uncertainty, "Area frequency must agree within six binomial standard deviations");
        near(centroidX / count, 2.0 / 3.0, 0.012, "Triangle centroid x");
        near(centroidY / count, 1.0 / 3.0, 0.006, "Triangle centroid y");
    }
    Random biased(7);
    int firstBiased = 0;
    for (int id = 0; id < 40000; ++id) {
        if (distribution.sample(fixture, biased, Sampling::triangleBiased).triangle == 0)
            ++firstBiased;
    }
    near(firstBiased, 20000, 700, "Wrong comparison samples triangles uniformly, not by area");
    rejects([&] { distribution.choose(1.0, Sampling::area); });
    fixture.triangles.push_back({100, 0, 0});
    rejects([&] { AreaDistribution invalid(fixture); });
}

void sculptureFixtures() {
    const Settings defaults;
    require(defaults.source == Shape::shell && defaults.target == Shape::kestrel, "The first sculpture is the P41 shell; its target is the real P34 Kestrel");
    const Mesh shell = makeMesh(Shape::shell);
    const Mesh ship = makeMesh(Shape::kestrel);
    // The side panel stays open by default. Use all mesh vertices, not just their centres.
    for (const double aspect : {390.0 / 510.0, 924.0 / 820.0, 960.0 / 540.0}) {
        const Mat4 matrix = OrbitCamera{}.viewProjection(aspect);
        for (const Mesh *mesh : {&shell, &ship}) {
            Vec3 station = sourceStation;
            if (mesh == &ship)
                station = targetStation;
            for (const Vec3 local : mesh->vertices) {
                const Vec3 p = local + station;
                const double clipX = matrix[0] * p.x + matrix[4] * p.y + matrix[8] * p.z + matrix[12];
                const double clipY = matrix[1] * p.x + matrix[5] * p.y + matrix[9] * p.z + matrix[13];
                const double clipW = matrix[3] * p.x + matrix[7] * p.y + matrix[11] * p.z + matrix[15];
                require(clipW > 0.0 && std::abs(clipX) < 0.95 * clipW && std::abs(clipY) < 0.95 * clipW,
                        "Opening the panel must not crop the shell or the ship in the initial view");
            }
        }
    }
    require(shell.vertices.size() == 97 * 32 && shell.triangles.size() == 96 * 32 * 2, "The shell samples the full 2.6-turn open P41 sweep");
    require(ship.vertices.size() == 63 && ship.triangles.size() >= 102, "Kestrel comes from its authored OBJ, not a proxy outline");
    std::set<std::array<int, 3>> materials;
    for (const Vec3 tint : ship.facePigments)
        materials.insert({int(std::lround(tint.x * 255)), int(std::lround(tint.y * 255)), int(std::lround(tint.z * 255))});
    require(materials.size() == 6 && materials.contains({61, 200, 219}) && materials.contains({255, 142, 68}),
            "Keep the cyan canopy and orange nozzles from the six authored materials");
    for (const Mesh *mesh : {&shell, &ship}) {
        require(mesh->facePigments.size() == mesh->triangles.size(), "Each real face has a material");
        Vec3 low = mesh->vertices.front(), high = low;
        for (const auto p : mesh->vertices) {
            low = {std::min(low.x, p.x), std::min(low.y, p.y), std::min(low.z, p.z)};
            high = {std::max(high.x, p.x), std::max(high.y, p.y), std::max(high.z, p.z)};
        }
        near(length(low + high), 0.0, 1e-10, "Each local mesh is centered before placement on the two stations");
        const Vec3 span = high - low;
        double expected = 4.30;
        if (mesh == &shell)
            expected = 3.75;
        near(std::max({span.x, span.y, span.z}), expected, 1e-10, "Fit is uniform, not a per-axis stretch");
        const AreaDistribution distribution(*mesh);
        Random random(929);
        std::set<float> inks;
        for (int sample = 0; sample < 2400; ++sample) {
            const auto point = distribution.sample(*mesh, random, Sampling::area);
            require(point.bin == surfaceBin(point.ink) && point.ink < 4194304.0F, "Every packed RGB666 and histogram bin fits exactly in float");
            inks.insert(point.ink);
        }
        require(inks.size() >= 16, "Surface lighting distinguishes real facets");
    }
}

void matchingFixtures() {
    std::vector<Vec4> source;
    std::vector<Vec4> target;
    for (int id = 0; id < 1021; ++id) {
        source.push_back(pack({-3.0 + id * 0.0057, std::sin(id * 0.019), std::cos(id * 0.017)}));
    }
    target.assign(source.rbegin(), source.rend());
    SpatialOrder sourceOrder;
    SpatialOrder targetOrder;
    sourceOrder.begin(source.size());
    targetOrder.begin(target.size());
    int batches = 0;
    while (!sourceOrder.advance(source, 19))
        require(++batches < 10000, "Counting sort must finish");
    batches = 0;
    while (!targetOrder.advance(target, 19))
        require(++batches < 10000, "Counting sort must finish");
    std::set<std::uint32_t> seen;
    double orderedDistance = 0.0;
    double reversedDistance = 0.0;
    std::uint32_t previousKey = 0;
    for (std::size_t rank = 0; rank < source.size(); ++rank) {
        const auto a = sourceOrder.order()[rank];
        const auto b = targetOrder.order()[rank];
        const auto key = spatialKey(xyz(source[a]));
        require(rank == 0 || previousKey <= key, "Morton keys must be sorted");
        previousKey = key;
        seen.insert(a);
        orderedDistance += length(xyz(source[a]) - xyz(target[b]));
        reversedDistance += length(xyz(source[rank]) - xyz(target[rank]));
    }
    require(seen.size() == source.size(), "Sort must retain each ID once");
    require(orderedDistance < reversedDistance * 0.1, "Spatial matching must visibly improve this known correspondence fixture");
    require(spatialKey({-99, -99, -99}) == 0 && spatialKey({99, 99, 99}) == spatialCellCount - 1, "Quantizer clamps within its declared grid");
}

void timelineFixtures() {
    const Vec3 a{1, 2, 3};
    const Vec3 b{-3, -2, -1};
    const Vec3 offset{0.2, 1.5, -0.3};
    for (const Easing easing : {Easing::linear, Easing::smooth}) {
        for (const Path path : {Path::straight, Path::arc, Path::flow}) {
            near(length(morphPosition(a, b, offset, 0.0, easing, path) - a), 0, 0, "Source endpoint is exact");
            near(length(morphPosition(a, b, offset, 1.0, easing, path) - b), 0, 0, "Target endpoint is exact");
        }
    }
    const auto firstFlow = morphPosition(a, b, offset, 0.5, Easing::smooth, Path::flow, 7);
    const auto secondFlow = morphPosition(a, b, offset, 0.5, Easing::smooth, Path::flow, 8);
    // Trên mép rời sau cùng, cả hai ID có thể còn nằm yên ở t=0.5. Kiểm tra cả lượt chuyển.
    double separation = length(firstFlow - secondFlow);
    for (int frame = 1; frame < 100; ++frame) {
        const double t = frame / 100.0;
        const auto p = morphPosition(a, b, offset, t, Easing::smooth, Path::flow, 7);
        const auto q = morphPosition(a, b, offset, t, Easing::smooth, Path::flow, 8);
        separation = std::max(separation, length(p - q));
    }
    require(separation > 0.1, "Flow gives coincident IDs independent trajectories during release, not a moving tile");
    near(length(firstFlow - morphPosition(a, b, offset, 0.5, Easing::smooth, Path::flow, 7)), 0, 0, "Flow is a deterministic function of ID and time");
    for (std::uint32_t id = 0; id < 64; ++id) {
        double previous = -1.0;
        for (int step = 0; step <= 100; ++step) {
            const double phase = flowPhase(step / 100.0, id);
            require(phase >= previous && phase >= 0.0 && phase <= 1.0, "Per-ID phase stays monotonic within the common duration");
            previous = phase;
        }
    }
    Timeline sixty;
    Timeline irregular;
    sixty.loop = irregular.loop = false;
    sixty.paused = irregular.paused = false;
    for (int step = 0; step < 120; ++step)
        sixty.advance(1.0 / 60.0);
    for (int step = 0; step < 10; ++step) {
        irregular.advance(0.011);
        irregular.advance(0.037);
        irregular.advance(0.152);
    }
    near(sixty.time, irregular.time, 1e-12, "Time is a sum of dt, not a frame counter");
    near(length(morphPosition(a, b, offset, sixty.normalized(), Easing::smooth, Path::arc) - morphPosition(a, b, offset, irregular.normalized(), Easing::smooth, Path::arc)), 0, 1e-12, "Equal model times give equal positions");
    sixty.paused = true;
    const double frozen = sixty.time;
    sixty.advance(0.4);
    near(sixty.time, frozen, 0, "Pause freezes model time");
    sixty.scrub(1.0);
    require(sixty.paused && sixty.normalized() == 1.0, "Scrub can reach the exact target");
    sixty.reverse = true;
    sixty.paused = false;
    sixty.advance(0.5);
    near(sixty.time, 4.5, 1e-12, "Reverse decreases model time");
    sixty.reset();
    require(sixty.time == 0.0 && sixty.paused, "Reset returns to the source");
    rejects([&] { sixty.advance(-0.1); });
    sixty.duration = 0.0;
    rejects([&] { sixty.normalized(); });
}

std::shared_ptr<Prepared> finish(Preparation &job) {
    int batches = 0;
    while (!job.advance(127))
        require(++batches < 10000, "Preparation must be bounded");
    return job.take();
}

void preparationFixtures() {
    Settings settings;
    settings.count = 4097;
    settings.seed = 19;
    Preparation first(settings, 1);
    Preparation second(settings, 2);
    const auto a = finish(first);
    const auto b = finish(second);
    require(a->source == b->source && a->target == b->target && a->path == b->path, "Seed reproduces source, target and path");
    std::set<std::uint32_t> randomIds;
    std::set<std::uint32_t> spatialIds;
    std::uint64_t observed = 0;
    int onShell = 0, onShip = 0, crossing = 0;
    double measuredRandom = 0.0, measuredSpatial = 0.0;
    for (const auto count : a->observed)
        observed += count;
    require(observed == settings.count, "Histogram accounts for every source ID");
    for (std::size_t id = 0; id < a->source.size(); ++id) {
        require(a->mapping[id].random == b->mapping[id].random && a->mapping[id].spatial == b->mapping[id].spatial, "Matching is reproducible");
        randomIds.insert(a->mapping[id].random);
        spatialIds.insert(a->mapping[id].spatial);
        const Vec3 from = xyz(a->source[id]);
        const Vec3 to = xyz(a->target[a->mapping[id].spatial]);
        measuredRandom += length(xyz(a->target[a->mapping[id].random]) - from);
        measuredSpatial += length(to - from);
        const Vec3 midway = positionAt(*a, id, 0.5, Matching::spatial, Easing::smooth, Path::flow);
        if (length(midway - from) == 0.0)
            ++onShell;
        else if (length(midway - to) == 0.0)
            ++onShip;
        else
            ++crossing;
    }
    near(a->meanRandomChord, measuredRandom / settings.count, 1e-9, "Random panel chord is the average over all true pairs");
    near(a->meanSpatialChord, measuredSpatial / settings.count, 1e-9, "Spatial panel chord is independent of path and frame rate");
    const int minimumGroup = static_cast<int>(settings.count) / 12;
    require(onShell > minimumGroup && onShip > minimumGroup && crossing > minimumGroup,
            "At mid-time the warm source, cool destination and loose particles must all exist");
    std::cout << "Midpoint IDs: shell=" << onShell << " flying=" << crossing << " Kestrel=" << onShip << '\n';
    require(randomIds.size() == settings.count && spatialIds.size() == settings.count, "Both correspondences are permutations");
    PreparationSession session;
    require(session.request(settings), "Accept initial settings");
    for (int frame = 0; !session.ready(); ++frame) {
        require(frame < 10000, "Initial preparation deadline");
        session.advance();
    }
    session.accept();
    const auto retained = session.active();
    settings.seed = 100;
    require(session.request(settings), "Start a candidate");
    session.advance();
    session.cancel();
    require(session.active() == retained && !session.busy(), "Cancel keeps ACTIVE unchanged");
    settings.count = 0;
    require(!session.request(settings) && session.active() == retained, "Invalid input keeps last-good");
    require(!session.error().empty(), "Invalid input reports a reason");
    const auto plan = planMemory(1000003, 1000003);
    require(plan.sourceBytes == 16000048 && plan.mappingBytes == 8000024 && plan.currentBytes == 16000064, "Payload counts include the current tail canary");
    rejects([] { planMemory(std::numeric_limits<std::uint32_t>::max()); });
}

} // namespace

int main() {
    try {
        samplingFixtures();
        sculptureFixtures();
        matchingFixtures();
        timelineFixtures();
        preparationFixtures();
        std::cout << "P42 CORE PASS: area uncertainty/centroid, bijections, dt, endpoints, finite jobs and last-good\n";
        return EXIT_SUCCESS;
    } catch (const std::exception &error) {
        std::cerr << "P42 CORE FAIL: " << error.what() << '\n';
        return EXIT_FAILURE;
    }
}
