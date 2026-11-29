import assert from "node:assert/strict";
import test from "node:test";
import { makeFluid } from "../lib/labs/sph-water-gpu/state.ts";
import { waterCameraFrame, waterProject } from "../lib/labs/sph-water-gpu/lens.ts";
import { WaterDepth } from "../lib/labs/sph-water-gpu/water-depth.ts";
import { shadeWater, waveContour } from "../lib/labs/sph-water-gpu/water-shade.ts";

const width = 500;
const height = 320;
const camera = { yaw: 0, pitch: 0.12, distance: 1.5 };
const frame = waterCameraFrame(camera, height);
const spacing = 0.045;
const center = [0.7, 0.4, 0.55];
const projected = waterProject(center, camera, width, height);
const step = Math.round((0.65 * spacing * frame.focal) / projected.depth);

function fixture(points, softSurface = true, obstacle = false) {
  const state = makeFluid(8);
  state.count = points.length;
  state.spacing = spacing;
  state.position = Float64Array.from(points.flat());
  if (obstacle) {
    state.paddle.enabled = true;
    state.paddle.radius = 0.15;
    state.paddle.position = center.map((v, axis) => v - 0.3 * frame.forward[axis]);
  }
  const surface = new WaterDepth(width, height);
  surface.scene(state, camera, true);
  surface.particles(state, camera, softSurface);
  return surface;
}

test("P51 a straight sheet has a shared contour instead of a row of sphere scallops", () => {
  const points = [];
  for (let column = -5; column <= 5; column++)
    for (let row = 0; row < 3; row++)
      points.push([center[0] + column * 1.4 * spacing, center[1] - row * spacing, center[2]]);
  const raw = fixture(points, false);
  const soft = fixture(points);
  const heights = (strength) => {
    const tops = [];
    for (let x = 208; x <= 292; x++) {
      let previous = 0;
      for (let y = 0; y < height; y++) {
        const current = strength(x, y);
        if (current >= 0.5) {
          tops.push(y - 1 + (0.5 - previous) / (current - previous));
          break;
        }
        previous = current;
      }
    }
    assert.equal(tops.length, 85, "the sheet must not disappear");
    return tops;
  };
  const oldEdge = heights((x, y) => Number(raw.depth[x + y * width] > 0));
  const newEdge = heights((x, y) => waveContour(soft, x, y, step));
  const span = (values) => Math.max(...values) - Math.min(...values);
  assert.ok(span(oldEdge) >= 2);
  assert.ok(span(newEdge) < 0.6, "subpixel variation along a straight crest");
  assert.ok(
    Math.max(...newEdge) < projected.y - 0.5 * step,
    "do not erase the sheet to hide its rim",
  );
});

test("P51 separate drops keep a core and a genuinely dry channel, including after shading", () => {
  const points = [-3, 3].map((n) => [center[0] + n * spacing, center[1], center[2]]);
  const surface = fixture(points);
  surface.smooth(spacing);
  shadeWater(surface, camera);
  const x = Math.floor(projected.x);
  const y = Math.floor(projected.y);
  for (const p of points) {
    const screen = waterProject(p, camera, width, height);
    assert.ok(waveContour(surface, Math.floor(screen.x), Math.floor(screen.y), step) > 0.25);
  }
  assert.equal(surface.depth[x + y * width], 0);
  assert.equal(waveContour(surface, x, y, step), 0);
  const byte = 4 * (x + y * width);
  assert.deepEqual(surface.rgba.slice(byte, byte + 4), surface.background.slice(byte, byte + 4));
});

test("P51 widening the render footprint conserves a drop's projected volume; an opaque paddle hides it", () => {
  for (const softSurface of [false, true]) {
    const surface = fixture([center], softSurface);
    const projectedAreaPerPixel = (projected.depth / frame.focal) ** 2;
    const volume = surface.thickness.reduce((sum, path) => sum + path, 0) * projectedAreaPerPixel;
    assert.ok(Math.abs(volume / spacing ** 3 - 1) < 0.025);
  }
  const behindPaddle = fixture([center], true, true);
  behindPaddle.smooth(spacing);
  shadeWater(behindPaddle, camera);
  assert.ok(behindPaddle.depth.every((z) => z === 0));
  assert.deepEqual(behindPaddle.rgba, behindPaddle.background);
});
