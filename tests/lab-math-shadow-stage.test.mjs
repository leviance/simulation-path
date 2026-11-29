import test from "node:test";
import assert from "node:assert/strict";
import { spacecraft } from "../lib/labs/shared-spacecraft.ts";
import { bakeDepth, renderStage, visibility } from "../lib/labs/shadow-stage/raster.ts";
import {
  fitShip,
  lifted,
  lightPosition,
  pad,
  pedestal,
  preset,
  project,
  shadowOnFloor,
  shipFaces,
  stageView,
} from "../lib/labs/shadow-stage/scene.ts";

const fitted = fitShip(spacecraft),
  base = pedestal();
const near = (a, b, e = 1e-8) => assert.ok(Math.abs(a - b) < e, a + " != " + b);
function stage(name) {
  const scene = preset(name),
    faces = [...base, ...shipFaces(spacecraft, fitted, scene.lift)];
  return { scene, faces, map: bakeDepth(scene, faces) };
}
const probe = (scene) => shadowOnFloor(lifted(fitted.nose, scene.lift), lightPosition(scene));
const coords = (p) => [p.x, p.y, p.z];
const lightAt = (s, x, z, pcf = false) => visibility(s.map, x, 0, z, 0.0028, pcf);
const display = { layer: "scene", bias: 0.0014, filtered: false, marker: null };
function image(s, options = {}) {
  return renderStage(s.scene, s.faces, s.map, { ...display, ...options }, 180, 105);
}
const different = (a, b) => a.reduce((count, v, i) => count + (i % 4 === 0 && v !== b[i]), 0);

test("P35 fits the real P34 mesh to 3.20 m, with its lowest vertex on—not inside—the pedestal", () => {
  const scene = preset("grounded");
  near(
    Math.max(...fitted.positions.map((p) => p.z)) - Math.min(...fitted.positions.map((p) => p.z)),
    3.2,
  );
  near(Math.min(...fitted.positions.map((p) => lifted(p, scene.lift).y)), pad.height);
  assert.ok(fitted.nose.z < 0);
  assert.ok(
    ["canopy", "nozzle", "wing"].every((m) => spacecraft.faces.some((f) => f.material === m)),
  );
  const faces = shipFaces(spacecraft, fitted, 0);
  assert.equal(faces.length, spacecraft.faces.length);
  assert.equal(new Set(faces.map((f) => f.color)).size, 6);
  assert.ok(faces.every((f) => f.color && f.color.every((n) => Number.isFinite(n))));
});
test("P35 intersects a ray with the floor at y=0, accepts on-plane contact and rejects parallel/backward hits", () => {
  const light = { x: -3, y: 4, z: 2 },
    tip = { x: 1, y: 2, z: 0 };
  assert.deepEqual(shadowOnFloor(tip, light), { x: 5, y: 0, z: -2 });
  assert.deepEqual(shadowOnFloor({ ...tip, y: 0 }, light), { ...tip, y: 0 });
  assert.equal(shadowOnFloor({ ...tip, y: 4 }, light), null);
  assert.equal(shadowOnFloor({ ...tip, y: -1 }, light), null);
});
test("P35 changes exactly one variable across the raised/lamp/camera references", () => {
  const grounded = preset("grounded"),
    raised = preset("raised"),
    relit = preset("relit"),
    other = preset("other-view");
  assert.deepEqual(grounded, { ...raised, lift: 0 });
  assert.deepEqual(relit, { ...raised, lightAngle: 38 });
  assert.deepEqual(other, { ...raised, cameraYaw: -150, cameraPitch: 34 });
  const tip = lifted(fitted.nose, raised.lift),
    p = probe(raised);
  assert.deepEqual(p, probe(other));
  assert.notDeepEqual(p, probe(grounded));
  assert.notDeepEqual(p, probe(relit));
  const lamp = lightPosition(raised),
    t = (p.x - lamp.x) / (tip.x - lamp.x);
  near(lamp.y + t * (tip.y - lamp.y), 0);
  near(lamp.z + t * (tip.z - lamp.z), p.z);
  assert.notDeepEqual(
    project(stageView(raised, 320, 180), p),
    project(stageView(other, 320, 180), p),
  );
});
test("P35 shadows cover actual ship triangles and leave other floor cells lit", () => {
  const raised = stage("raised");
  const centers = raised.faces.slice(base.length).map(({ a, b, c }) => ({
    x: (a.x + b.x + c.x) / 3,
    y: (a.y + b.y + c.y) / 3,
    z: (a.z + b.z + c.z) / 3,
  }));
  const floor = centers.map((p) => shadowOnFloor(p, lightPosition(raised.scene)));
  assert.ok(floor.filter((p) => lightAt(raised, p.x, p.z) === 0).length > floor.length * 0.86);
  assert.equal(lightAt(raised, -2.25, -1.25), 1);
  const empty = { ...raised, map: bakeDepth(raised.scene, base) };
  assert.ok(floor.filter((p) => lightAt(empty, p.x, p.z) === 1).length > floor.length * 0.8);
});
test("P35 camera orbit changes the frame, never the light depth texture nor the world shadow", () => {
  const raised = stage("raised"),
    other = stage("other-view"),
    relit = stage("relit");
  assert.deepEqual(raised.map.depth, other.map.depth);
  assert.deepEqual(coords(probe(raised.scene)), coords(probe(other.scene)));
  assert.notDeepEqual(raised.map.depth, relit.map.depth);
  assert.ok(different(image(raised), image(other)) > 1000);
  assert.ok(different(image(raised), image(raised, { layer: "unshadowed" })) > 150);
  assert.deepEqual(image(raised, { layer: "depth" }), image(other, { layer: "depth" }));
});
test("P35 PCF averages neighbouring depth comparisons; neither bias nor PCF moves a vertex", () => {
  const raised = stage("raised"),
    before = probe(raised.scene),
    a = image(raised, { layer: "mask" });
  assert.ok(different(a, image(raised, { layer: "mask", bias: 0.012 })) > 15);
  let partial = 0;
  for (let z = -2.5; z < 2.5; z += 0.125)
    for (let x = -2.5; x < 2.5; x += 0.125) {
      const value = lightAt(raised, x, z, true);
      if (value > 0 && value < 1) {
        near(value * 9, Math.round(value * 9));
        partial++;
      }
    }
  assert.ok(partial > 15);
  assert.deepEqual(before, probe(raised.scene));
  const frame = image(raised, { filtered: true });
  for (let i = 3; i < frame.length; i += 4) assert.equal(frame[i], 255);
});

test("P35 reads the same dark floor cell in two pixel renders; a moved lamp actually lights it", () => {
  const raised = stage("raised");
  // Pick an interior point of the hull, as in the C++ GPU check, not its ambiguous one-pixel outline.
  const keel = lifted({ x: 0, y: 0.27, z: 0 }, raised.scene.lift);
  const anchor = shadowOnFloor(keel, lightPosition(raised.scene));
  function pixelsAtAnchor(s, layer) {
    const width = 240,
      height = 135,
      point = project(stageView(s.scene, width, height), anchor);
    const at = (Math.floor(point.y) * width + Math.floor(point.x)) * 4;
    return renderStage(
      s.scene,
      s.faces,
      s.map,
      { ...display, filtered: true, layer },
      width,
      height,
    ).slice(at, at + 3);
  }
  for (const s of [raised, stage("other-view")]) {
    assert.deepEqual([...pixelsAtAnchor(s, "mask")], [0, 0, 0]);
    assert.ok(pixelsAtAnchor(s, "scene")[0] + 45 < pixelsAtAnchor(s, "unshadowed")[0]);
  }
  const relit = stage("relit");
  assert.deepEqual([...pixelsAtAnchor(relit, "mask")], [255, 255, 255]);
  assert.deepEqual(pixelsAtAnchor(relit, "scene"), pixelsAtAnchor(relit, "unshadowed"));
});
