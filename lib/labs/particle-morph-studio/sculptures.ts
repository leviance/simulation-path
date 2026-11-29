import { buildMesh } from "../geometry-workshop/mesh.ts";
import { presetSettings } from "../geometry-workshop/settings.ts";
import { spacecraft } from "../shared-spacecraft.ts";
import { scale, subtract, type Vec3 } from "./math.ts";
import type { Mesh } from "./mesh.ts";

// Only the presentation transform belongs to this project; neither sculpture is redrawn here.
function fit(points: Vec3[], span: number) {
  const low = { x: Infinity, y: Infinity, z: Infinity };
  const high = { x: -Infinity, y: -Infinity, z: -Infinity };
  for (const p of points) {
    for (const axis of ["x", "y", "z"] as const) {
      low[axis] = Math.min(low[axis], p[axis]);
      high[axis] = Math.max(high[axis], p[axis]);
    }
  }
  const center = { x: (low.x + high.x) / 2, y: (low.y + high.y) / 2, z: (low.z + high.z) / 2 };
  const extent = subtract(high, low);
  const factor = span / Math.max(extent.x, extent.y, extent.z);
  return points.map((point) => scale(subtract(point, center), factor));
}

export function makeSculpture(shape: "shell" | "kestrel"): Mesh {
  if (shape === "kestrel") {
    return {
      shape,
      vertices: fit(spacecraft.positions, 4.3),
      triangles: spacecraft.faces.map(({ indices }) => [...indices]),
      materials: spacecraft.faces.map(({ material }) => material),
    };
  }
  const shell = buildMesh({ ...presetSettings("shell"), uSegments: 96, vSegments: 32 });
  const upright = shell.vertices.map(({ position: { x, y, z } }) => {
    const lift = y * Math.cos(-0.85) - z * Math.sin(-0.85);
    return {
      x: x * Math.cos(-0.41) - lift * Math.sin(-0.41),
      y: x * Math.sin(-0.41) + lift * Math.cos(-0.41),
      z: y * Math.sin(-0.85) + z * Math.cos(-0.85),
    };
  });
  const triangles: Mesh["triangles"] = [];
  for (let i = 0; i < shell.indices.length; i += 3) {
    triangles.push([shell.indices[i], shell.indices[i + 1], shell.indices[i + 2]]);
  }
  return { shape, vertices: fit(upright, 3.75), triangles };
}
