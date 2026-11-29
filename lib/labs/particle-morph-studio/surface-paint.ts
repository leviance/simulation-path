import { spacecraft } from "../shared-spacecraft.ts";
import { clamp, cross, dot, subtract, tau, unit, type Vec3 } from "./math.ts";
import type { Mesh } from "./mesh.ts";

const key = unit({ x: -0.38, y: 0.79, z: -0.48 });
const fill = unit({ x: 0.75, y: 0.18, z: 0.68 });

// Sample the pigment on the face just once, not a random color on every frame.
export function paintFace(mesh: Mesh, index: number, a: Vec3, b: Vec3, c: Vec3) {
  let pigment: readonly number[] = [0.69, 0.83, 0.82];
  if (mesh.shape === "shell") {
    const row = Math.floor(index / 64);
    const rib = 0.5 + 0.5 * Math.cos(tau * 11 * ((row + 0.5) / 96));
    pigment =
      row >= 94
        ? [1, 0.91, 0.73]
        : rib > 0.87
          ? [0.76, 0.39, 0.2]
          : rib > 0.68
            ? [0.95, 0.65, 0.36]
            : [1, 0.86, 0.62];
  } else if (mesh.materials) {
    pigment = spacecraft.palette[mesh.materials[index]].map((channel) => channel / 255);
  }
  const normal = unit(cross(subtract(b, a), subtract(c, a)));
  const lit = Math.max(0, dot(normal, key));
  const bounce = Math.max(0, dot(normal, fill));
  const value = 0.4 + (0.57 * Math.round(lit * 6)) / 6 + 0.12 * bounce;
  const shade = (albedo: number, ambient: number) =>
    Math.round(63 * clamp(albedo * value + ambient * (1 - lit), 0, 1));
  return (shade(pigment[0], 0) << 12) | (shade(pigment[1], 0.018) << 6) | shade(pigment[2], 0.034);
}

export function toPixel(rgb: number) {
  const byte = (shift: number) => Math.round((((rgb >>> shift) & 63) * 255) / 63);
  return [byte(12), byte(6), byte(0)] as const;
}
