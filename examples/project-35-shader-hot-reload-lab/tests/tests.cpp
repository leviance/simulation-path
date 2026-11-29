#include "shader_files.hpp"
#include "stage_mesh.hpp"
#include <cstdlib>
#include <iostream>
#include <set>
#include <string_view>

namespace {
using namespace lab;
int failures{};

void check(bool condition, std::string_view message) {
    if (!condition) {
        std::cerr << message << '\n';
        ++failures;
    }
}

bool close(float a, float b) {
    return std::abs(a - b) < 0.0001F;
}

// Đối chứng độc lập: đoạn từ ô sàn tới bóng đèn có xuyên tam giác OBJ nào không?
// Không gọi mã so sánh độ sâu của shader và không dựng một "tàu thử nghiệm" riêng.
bool rayHitsShip(const TriangleList& ship, const StageState& state, Vec3 floor) {
    const Vec3 start = add(floor, {0, 0.0001F, 0});
    const Vec3 ray = sub(lampPosition(state), start);
    const auto model = shipModel(state);
    for (std::size_t i = 0; i < ship.size(); i += 3) {
        const Vec3 a = transformPoint(model, ship[i].position);
        const Vec3 edge1 = sub(transformPoint(model, ship[i + 1].position), a);
        const Vec3 edge2 = sub(transformPoint(model, ship[i + 2].position), a);
        const Vec3 h = cross(ray, edge2);
        const float determinant = dot(edge1, h);
        if (std::abs(determinant) < 0.000001F)
            continue;
        const Vec3 relative = sub(start, a);
        const float u = dot(relative, h) / determinant;
        const Vec3 q = cross(relative, edge1);
        const float v = dot(ray, q) / determinant;
        const float t = dot(edge2, q) / determinant;
        if (u >= 0 && v >= 0 && u + v <= 1 && t > 0 && t < 1)
            return true;
    }
    return false;
}

void checkMesh(const TriangleList& vertices) {
    check(!vertices.empty() && vertices.size() % 3 == 0, "expected a nonempty triangle list");
    for (std::size_t i = 0; i + 2 < vertices.size(); i += 3) {
        const auto& a = vertices[i];
        const Vec3 b = vertices[i + 1].position, c = vertices[i + 2].position;
        check(close(dot(a.normal, a.normal), 1.0F) && dot(cross(sub(b, a.position), sub(c, a.position)), a.normal) > 0, "triangle normal must agree with winding");
    }
}

void checkScene(const TriangleList& ship) {
    checkMesh(makeBoxMesh());
    checkMesh(ship);
    float bottom = 100, nose = 100, tail = -100;
    std::set<std::array<float, 3>> colors;
    for (const auto& v : ship) {
        bottom = std::min(bottom, v.position.y);
        nose = std::min(nose, v.position.z);
        tail = std::max(tail, v.position.z);
        colors.insert({v.tint.x, v.tint.y, v.tint.z});
    }
    check(close(bottom, 0) && close(tail - nose, shipLength) && close(tail + nose, 0), "shared OBJ is centred and rests on its keel");
    check(colors.size() == 6, "six palette entries must reach the drawable ship");

    StageState onPad, raised, other, relit;
    setPreset(onPad, 1);
    setPreset(raised, 2);
    setPreset(relit, 3);
    setPreset(other, 4);
    check(close(transformPoint(shipModel(onPad), {0, 0, 0}).y, padHeight), "grounded keel rests on the pad");
    check(close(transformPoint(shipModel(raised), {0, 0, 0}).y - padHeight, 1.15F), "hover height measured above pad");

    const Vec3 source = lampPosition(raised);
    const Vec3 keel = transformPoint(shipModel(raised), {0, 0.27F, 0});
    const Vec3 anchor = floorAnchor(source, keel);
    const Vec3 litPoint{-2.0F, 0, 1.5F};
    check(close(anchor.y, 0) && anchor.x > 0.59F && rayHitsShip(ship, raised, anchor), "actual raised triangles must cover the predicted floor point");
    check(!rayHitsShip(ship, onPad, anchor) && !rayHitsShip(ship, relit, anchor), "lowering the hull or moving the lamp uncovers the old point");
    check(!rayHitsShip(ship, raised, litPoint), "a different point on the same plane stays lit");

    const auto light = lightVP(raised);
    const auto camera = cameraVP(raised, 16.0F / 9.0F);
    const auto projectedFloor = transformPoint(light, anchor), projectedHull = transformPoint(light, keel);
    check(close(projectedFloor.x, projectedHull.x) && close(projectedFloor.y, projectedHull.y) && projectedFloor.z > projectedHull.z, "lamp perspective puts hull and receiver on one texel, with hull nearer");
    check(light.m == lightVP(other).m && shipModel(raised).m == shipModel(other).m && rayHitsShip(ship, other, anchor), "camera has no effect on world geometry, lamp matrix or anchor");
    check(camera.m != cameraVP(other, 16.0F / 9.0F).m && light.m != lightVP(relit).m, "camera and lamp change independent matrices");
    const Vec3 outside = transformPoint(light, {100, 0, 100});
    check(std::abs(outside.x) > 1 || std::abs(outside.y) > 1 || std::abs(outside.z) > 1, "outside-frustum fixture is really outside");
}

void checkWatch() {
    ShaderWatchState watch;
    ShaderFileStamps files;
    check(!updateShaderWatch(watch, files, 100), "initial state is not a write");
    files.fragment.size = 42;
    check(!updateShaderWatch(watch, files, 120), "do not reload during a write");
    check(!updateShaderWatch(watch, files, 210) && updateShaderWatch(watch, files, 270) && !updateShaderWatch(watch, files, 500), "one attempt per complete write");
}
} // namespace

int main() {
    try {
        // CMake chọn header của work/, starter/ hoặc final/ theo lệnh người học chạy.
        checkScene(loadShipMesh(std::filesystem::path(COURSE_ASSET_DIRECTORY) / "low-poly-rocket.obj"));
        checkWatch();
    } catch (const std::exception& failure) {
        std::cerr << failure.what() << '\n';
        return EXIT_FAILURE;
    }
    if (failures != 0) {
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
