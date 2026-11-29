import {
  clamp,
  lampMarker,
  lightPosition,
  makeView,
  p3,
  project,
  stageView,
  type Face,
  type Point3,
  type StageLayer,
  type StageScene,
  type View,
} from "./scene.ts";

const near = 1.3,
  far = 15,
  deckHalf = 6;
const depthValue = (z: number) => (far / (far - near)) * (1 - near / z);
export const mapSize = 256;
type RasterVertex = { x: number; y: number; z: number };
type Fragment = (index: number, z: number, a: number, b: number, c: number) => void;

// Screen barycentrics give inverse Z. Multiply by the reconstructed Z before
// interpolating a world position: otherwise shadow edges slide across a face.
function triangle(view: View, a: RasterVertex, b: RasterVertex, c: RasterVertex, visit: Fragment) {
  const den = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);
  if (Math.abs(den) < 0.00001) return;
  const minX = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x))),
    maxX = Math.min(view.width - 1, Math.ceil(Math.max(a.x, b.x, c.x)));
  const minY = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y))),
    maxY = Math.min(view.height - 1, Math.ceil(Math.max(a.y, b.y, c.y)));
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const dx = x + 0.5 - c.x,
        dy = y + 0.5 - c.y;
      const u = ((b.y - c.y) * dx + (c.x - b.x) * dy) / den,
        v = ((c.y - a.y) * dx + (a.x - c.x) * dy) / den,
        w = 1 - u - v;
      if (u < -1e-7 || v < -1e-7 || w < -1e-7) continue;
      const iz = u / a.z + v / b.z + w / c.z,
        z = 1 / iz;
      visit(y * view.width + x, z, (u / a.z) * z, (v / b.z) * z, (w / c.z) * z);
    }
}
function rasterFace(view: View, face: Face, visit: Fragment) {
  const a = project(view, face.a),
    b = project(view, face.b),
    c = project(view, face.c);
  if (a && b && c) triangle(view, a, b, c, visit);
}
// Solve eye.y + t*ray.y = 0 once per pixel, without building a huge floor mesh.
function floorPixels(
  view: View,
  visit: (index: number, x: number, z: number, depth: number) => void,
) {
  const { eye, forward, right, up, width, height, focal } = view;
  for (let y = 0; y < height; y++) {
    const sy = (height * 0.5 - y - 0.5) / focal;
    const rayY = forward.y + sy * up.y;
    if (rayY >= -0.00001) continue;
    const depth = -eye.y / rayY;
    const baseX = eye.x + depth * (forward.x + sy * up.x),
      baseZ = eye.z + depth * (forward.z + sy * up.z);
    for (let x = 0; x < width; x++) {
      const side = ((x + 0.5 - width * 0.5) * depth) / focal;
      const wx = baseX + side * right.x,
        wz = baseZ + side * right.z;
      if (Math.abs(wx) <= deckHalf && Math.abs(wz) <= deckHalf) visit(y * width + x, wx, wz, depth);
    }
  }
}
export function bakeDepth(
  scene: Pick<StageScene, "lightAngle">,
  faces: readonly Face[],
  size = mapSize,
) {
  const view = makeView(lightPosition(scene), p3(0, 0.3, 0), 78, size, size);
  const depth = new Float32Array(size * size).fill(1);
  floorPixels(view, (i, _x, _z, d) => {
    if (d >= near && d < far) depth[i] = depthValue(d);
  });
  for (const face of faces)
    rasterFace(view, face, (i, z) => {
      if (z < near || z >= far) return;
      depth[i] = Math.min(depth[i], depthValue(z));
    });
  return { view, depth };
}
export type DepthMap = ReturnType<typeof bakeDepth>;
export function visibility(
  map: DepthMap,
  x: number,
  y: number,
  z: number,
  bias: number,
  pcf: boolean,
) {
  const v = map.view,
    dx = x - v.eye.x,
    dy = y - v.eye.y,
    dz = z - v.eye.z;
  const d = dx * v.forward.x + dy * v.forward.y + dz * v.forward.z;
  if (d <= near || d >= far) return 1;
  const u = Math.floor(
    v.width / 2 + (v.focal * (dx * v.right.x + dy * v.right.y + dz * v.right.z)) / d,
  );
  const w = Math.floor(v.height / 2 - (v.focal * (dx * v.up.x + dy * v.up.y + dz * v.up.z)) / d);
  if (u < 0 || u >= v.width || w < 0 || w >= v.height) return 1;
  const test = depthValue(d) - bias;
  if (!pcf) return Number(test <= map.depth[w * v.width + u]);
  let lit = 0;
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const px = u + i,
        py = w + j;
      if (
        px < 0 ||
        py < 0 ||
        px >= v.width ||
        py >= v.height ||
        test <= map.depth[py * v.width + px]
      )
        lit++;
    }
  return lit / 9;
}
export type ShadowDisplay = {
  layer: StageLayer;
  bias: number;
  filtered: boolean;
  marker: Point3 | null;
  lamp?: boolean;
};
export function renderStage(
  scene: StageScene,
  faces: readonly Face[],
  map: DepthMap,
  options: ShadowDisplay,
  width: number,
  height: number,
) {
  const rgba = new Uint8ClampedArray(width * height * 4),
    depth = new Float32Array(width * height).fill(Infinity);
  const paint = (i: number, r: number, g: number, b: number) => {
    const k = i * 4;
    rgba[k] = r;
    rgba[k + 1] = g;
    rgba[k + 2] = b;
    rgba[k + 3] = 255;
  };
  const main = stageView(scene, width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const gradient = 1 - y / height;
      paint(y * width + x, 13 + 5 * gradient, 25 + 7 * gradient, 39 + 9 * gradient);
    }
  if (options.layer === "depth") {
    const side = Math.min(height - 10, width - 10),
      left = Math.floor((width - side) / 2),
      top = Math.floor((height - side) / 2);
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const d =
          map.depth[
            Math.floor((y * map.view.height) / side) * map.view.width +
              Math.floor((x * map.view.width) / side)
          ];
        // Display linear eye-space distance, not a mostly white nonlinear depth buffer.
        const linear = (near * far) / (far - d * (far - near)),
          gray = d >= 1 ? 18 : clamp(255 - (linear - 2) * 24, 38, 245);
        paint((top + y) * width + left + x, gray, gray, gray);
      }
    return rgba;
  }
  const light = map.view.eye,
    showMask = options.layer === "mask",
    marker = options.marker;
  const shade = (
    i: number,
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    r: number,
    g: number,
    b: number,
    ship = false,
  ) => {
    const dx = light.x - x,
      dy = light.y - y,
      dz = light.z - z;
    const cosine = Math.max(0, (dx * nx + dy * ny + dz * nz) / Math.hypot(dx, dy, dz));
    // Most of the floor is unoccluded. A slope-aware comparison reduces false spots.
    const bias = options.bias * (1 + 1.5 * (1 - cosine));
    const lit =
      options.layer === "unshadowed" ? 1 : visibility(map, x, y, z, bias, options.filtered);
    if (showMask) {
      paint(i, 255 * lit, 255 * lit, 255 * lit);
      return;
    }
    // Only the ship uses six lighting bands. Continuous Lambert on the deck
    // keeps artificial bands from being mistaken for the outline of the shadow.
    const diffuse = lit * (ship ? Math.round(cosine * 6) / 6 : cosine);
    const sky = Math.max(ny, 0);
    const emission = ship ? (r > 234 && g < 166 ? 0.72 : g > r * 1.8 ? 0.28 : 0) : 0;
    paint(
      i,
      r * (emission + (1 - emission) * ((ship ? 0.37 + 0.23 * sky : 0.27) + 0.88 * diffuse)),
      g * (emission + (1 - emission) * ((ship ? 0.43 + 0.24 * sky : 0.32) + 0.82 * diffuse)),
      b * (emission + (1 - emission) * ((ship ? 0.51 + 0.23 * sky : 0.4) + 0.73 * diffuse)),
    );
  };
  floorPixels(main, (i, x, z, d) => {
    depth[i] = d;
    const ax = Math.abs(x),
      az = Math.abs(z),
      outer = Math.max(ax, az);
    let r = 122,
      g = 143,
      b = 153;
    const cellX = Math.abs(x - Math.round(x)),
      cellZ = Math.abs(z - Math.round(z));
    const grid =
      (Math.min(cellX, cellZ) < 0.015 ? 0.79 : 1) * (Math.max(cellX, cellZ) < 0.044 ? 0.79 : 1);
    r *= grid;
    g *= grid;
    b *= grid;
    // Four L-shaped landing marks give the shadow fixed landmarks on the deck.
    if (
      (Math.abs(ax - 1.66) < 0.032 && az > 1.36 && az < 1.78) ||
      (Math.abs(az - 1.78) < 0.032 && ax > 1.24 && ax < 1.66)
    ) {
      r = 230;
      g = 189;
      b = 117;
    }
    if (Math.abs(outer - 4.35) < 0.028) {
      r = 102;
      g = 138;
      b = 150;
    }
    if (outer > 4.4) {
      r *= 0.82;
      g *= 0.82;
      b *= 0.82;
    }
    const along = (x * light.x + z * light.z) / 4,
      across = Math.abs(-x * light.z + z * light.x) / 4;
    if (options.lamp !== false && along > 2.17 && along < 2.42 && across < (along - 2.12) * 0.77) {
      r = 255;
      g = 168;
      b = 61;
    }
    if (
      marker &&
      !showMask &&
      Math.max(Math.abs(x - marker.x), Math.abs(z - marker.z)) < 0.087 &&
      (Math.abs(x - marker.x) < 0.026 || Math.abs(z - marker.z) < 0.026)
    ) {
      paint(i, 255, 198, 83);
      return;
    }
    shade(i, x, 0, z, 0, 1, 0, r, g, b);
  });
  const visibleFaces = options.lamp === false ? faces : [...faces, ...lampMarker(light)];
  for (const face of visibleFaces)
    rasterFace(main, face, (i, z, u, v, w) => {
      if (z >= depth[i]) return;
      depth[i] = z;
      const { a, b, c, color, normal } = face;
      const x = u * a.x + v * b.x + w * c.x,
        y = u * a.y + v * b.y + w * c.y,
        worldZ = u * a.z + v * b.z + w * c.z;
      if (face.kind === "lamp") {
        paint(i, color[0], color[1], color[2]);
        return;
      }
      shade(
        i,
        x,
        y,
        worldZ,
        normal.x,
        normal.y,
        normal.z,
        color[0],
        color[1],
        color[2],
        face.kind === "ship",
      );
    });
  return rgba;
}
