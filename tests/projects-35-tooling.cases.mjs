import assert from "node:assert/strict";
import test from "node:test";
import { courseCmake } from "../scripts/course-cmake.mjs";

test("shader fallback layout is isolated per target when opted in", () => {
  const isolated = courseCmake(
    { id: "35", checkpointCount: 7, shaderRuntimePerTarget: true },
    { hasSnapshotShaders: true },
  );
  assert.ok(isolated.includes('COURSE_SHADER_FALLBACK_SUBDIRECTORY="shaders/${name}"'));
  assert.ok(isolated.includes('"$<TARGET_FILE_DIR:${name}>/shaders/${name}"'));
  const legacy = courseCmake({ id: "36", checkpointCount: 9 }, { hasSnapshotShaders: true });
  assert.ok(legacy.includes('"$<TARGET_FILE_DIR:${name}>/shaders"'));
  assert.ok(!legacy.includes('"$<TARGET_FILE_DIR:${name}>/shaders/${name}"'));
});

test("the P35 viewer and learner tests read the mesh from their own extracted package", () => {
  const cmake = courseCmake({ id: "35", checkpointCount: 7 });
  const asset = 'COURSE_ASSET_DIRECTORY="${CMAKE_CURRENT_SOURCE_DIR}/assets"';
  for (const target of ["${name}", "project_35_tests"]) {
    assert.ok(cmake.includes("target_compile_definitions(" + target + " PRIVATE " + asset + ")"));
  }
  assert.ok(!cmake.includes("project-34-dual-renderer-cube"));
});
