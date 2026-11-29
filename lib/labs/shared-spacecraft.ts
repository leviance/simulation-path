import { spacecraftObj } from "../../course/generated/spacecraft-obj.ts";
import { parseObjSource } from "./obj-parser.ts";

export { spacecraftObj };

export type ShipMaterial = "hull" | "wing" | "canopy" | "engine" | "nozzle" | "trim";
export type ShipColor = readonly [number, number, number];
const materials: readonly ShipMaterial[] = ["hull", "wing", "canopy", "engine", "nozzle", "trim"];

// Geometry follows Project 21's OBJ parser. The only extra records describe colors;
// sourceFace stays valid even if that parser triangulates a polygon.
function readSpacecraft(source: string) {
  const { mesh, diagnostics } = parseObjSource(source);
  if (diagnostics.length > 0) throw new Error(diagnostics[0].message);
  const palette = {} as Record<ShipMaterial, ShipColor>;
  const faceMaterials: ShipMaterial[] = [];
  let current: ShipMaterial = "hull";
  for (const line of source.split(/\r?\n/)) {
    const [word, name, ...args] = line.trim().split(/\s+/);
    if (word === "#" && name === "palette") {
      const [kind, r, g, b] = args;
      const rgb = [Number(r), Number(g), Number(b)] as const;
      if (
        !materials.includes(kind as ShipMaterial) ||
        !rgb.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)
      ) {
        throw new Error("Invalid ship palette: " + line);
      }
      palette[kind as ShipMaterial] = rgb;
    } else if (word === "usemtl") {
      if (!Object.hasOwn(palette, name)) throw new Error("Unknown ship material: " + name);
      current = name as ShipMaterial;
    } else if (word === "f") {
      faceMaterials.push(current);
    }
  }
  if (materials.some((key) => !Object.hasOwn(palette, key)))
    throw new Error("Incomplete ship palette");
  const faces = mesh.triangles.map((triangle) => ({
    indices: triangle.indices as readonly [number, number, number],
    material: faceMaterials[triangle.sourceFace - 1],
  }));
  return { positions: mesh.positions, faces, palette };
}

export const spacecraft = readSpacecraft(spacecraftObj);
