// Metres, +Y up, nose towards −Z. These are the same fixtures as the C++ stage.
export type Point3 = { x: number; y: number; z: number };
export type Color = readonly [number, number, number];
export type Preset = "grounded" | "raised" | "relit" | "other-view";
export type StageScene = {
  lift: number;
  lightAngle: number;
  cameraYaw: number;
  cameraPitch: number;
};
export type StageLayer = "scene" | "unshadowed" | "depth" | "mask";
export type ShipMesh = {
  positions: readonly Point3[];
  faces: readonly { indices: readonly [number, number, number]; material: string }[];
  palette: Readonly<Record<string, Color>>;
};
export type Face = {
  a: Point3;
  b: Point3;
  c: Point3;
  color: Color;
  normal: Point3;
  kind: "ship" | "pedestal" | "lamp";
};
export const pad = { height: 0.14, halfX: 0.59, halfZ: 0.69 };
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const wrapAngle = (angle: number) => ((((angle + 180) % 360) + 360) % 360) - 180;
const radians = (angle: number) => (angle * Math.PI) / 180;
export const p3 = (x: number, y: number, z: number): Point3 => ({ x, y, z });
export const sub = (a: Point3, b: Point3) => p3(a.x - b.x, a.y - b.y, a.z - b.z);
export const dot = (a: Point3, b: Point3) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: Point3, b: Point3) =>
  p3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export function unit(p: Point3) {
  const len = Math.hypot(p.x, p.y, p.z) || 1;
  return p3(p.x / len, p.y / len, p.z / len);
}
export function preset(name: Preset): StageScene {
  return {
    lift: name === "grounded" ? 0 : 1.15,
    lightAngle: name === "relit" ? 38 : -115,
    cameraYaw: name === "other-view" ? -150 : 143,
    cameraPitch: name === "other-view" ? 34 : 28,
  };
}
export function lightPosition(scene: Pick<StageScene, "lightAngle">): Point3 {
  const angle = radians(scene.lightAngle);
  return p3(4 * Math.sin(angle), 4.7, 4 * Math.cos(angle));
}
export function cameraPosition(scene: StageScene): Point3 {
  const yaw = radians(scene.cameraYaw),
    pitch = radians(scene.cameraPitch);
  const horizontal = 6.9 * Math.cos(pitch);
  return p3(horizontal * Math.sin(yaw), 0.55 + 6.9 * Math.sin(pitch), horizontal * Math.cos(yaw));
}
// The line starts at the lamp, goes through this vertex, then meets Y=0.
// There is deliberately no camera parameter in this calculation.
export function shadowOnFloor(point: Point3, light: Point3): Point3 | null {
  if (point.y < 0 || point.y >= light.y) return null;
  const t = light.y / (light.y - point.y);
  return p3(light.x + (point.x - light.x) * t, 0, light.z + (point.z - light.z) * t);
}
export function fitShip(mesh: ShipMesh) {
  const xs = mesh.positions.map((p) => p.x),
    ys = mesh.positions.map((p) => p.y),
    zs = mesh.positions.map((p) => p.z);
  const minZ = Math.min(...zs),
    maxZ = Math.max(...zs);
  const scale = 3.2 / (maxZ - minZ);
  const centerX = (Math.min(...xs) + Math.max(...xs)) * 0.5;
  const centerZ = (minZ + maxZ) * 0.5,
    base = Math.min(...ys);
  const positions = mesh.positions.map((p) =>
    p3((p.x - centerX) * scale, (p.y - base) * scale, (p.z - centerZ) * scale),
  );
  const nose = positions.reduce((front, p) => (p.z < front.z ? p : front));
  return { positions, nose };
}
export function lifted(p: Point3, lift: number) {
  return p3(p.x, p.y + pad.height + lift, p.z);
}
function face(a: Point3, b: Point3, c: Point3, color: Color, kind: Face["kind"]): Face {
  return { a, b, c, color, kind, normal: unit(cross(sub(b, a), sub(c, a))) };
}
export function shipFaces(
  mesh: ShipMesh,
  fitted: ReturnType<typeof fitShip>,
  lift: number,
): Face[] {
  const points = fitted.positions.map((p) => lifted(p, lift));
  return mesh.faces.map(({ indices: [a, b, c], material }) =>
    face(points[a], points[b], points[c], mesh.palette[material], "ship"),
  );
}
function box(center: Point3, half: Point3, color: Color, kind: Face["kind"]) {
  const { x, y, z } = half;
  const top = [p3(-x, y, -z), p3(-x, y, z), p3(x, y, z), p3(x, y, -z)].map((p) =>
    p3(p.x + center.x, p.y + center.y, p.z + center.z),
  );
  const bottom = top.map((v) => p3(v.x, center.y - y, v.z));
  const faces = [
    face(top[0], top[1], top[2], color, kind),
    face(top[0], top[2], top[3], color, kind),
    face(bottom[0], bottom[2], bottom[1], color, kind),
    face(bottom[0], bottom[3], bottom[2], color, kind),
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    faces.push(
      face(top[i], bottom[i], bottom[j], color, kind),
      face(top[i], bottom[j], top[j], color, kind),
    );
  }
  return faces;
}
export function pedestal() {
  const { halfX, height, halfZ } = pad;
  return box(p3(0, height / 2, 0), p3(halfX, height / 2, halfZ), [69, 87, 99], "pedestal");
}
export function lampMarker(position: Point3) {
  return box(position, p3(0.11, 0.11, 0.11), [255, 191, 82], "lamp");
}
export type View = ReturnType<typeof makeView>;
export function makeView(eye: Point3, target: Point3, fov: number, width: number, height: number) {
  const forward = unit(sub(target, eye)),
    right = unit(cross(forward, p3(0, 1, 0)));
  return {
    eye,
    forward,
    right,
    up: cross(right, forward),
    focal: height / (2 * Math.tan(radians(fov) * 0.5)),
    width,
    height,
  };
}
export function stageView(scene: StageScene, width: number, height: number) {
  return makeView(cameraPosition(scene), p3(0, 0.55, 0), 43, width, height);
}
export function project(view: View, point: Point3) {
  const relative = sub(point, view.eye),
    z = dot(relative, view.forward);
  if (z < 0.05) return null;
  return {
    x: view.width / 2 + (view.focal * dot(relative, view.right)) / z,
    y: view.height / 2 - (view.focal * dot(relative, view.up)) / z,
    z,
  };
}
