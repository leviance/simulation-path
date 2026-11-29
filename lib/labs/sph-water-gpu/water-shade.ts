import { waterCameraFrame, type WaterCamera } from "./lens.ts";
import type { WaterDepth } from "./water-depth.ts";

const absorption = [0.45, 0.12, 0.06];
const scatter = [0.015, 0.08, 0.12];
const environmentLow = [0.35, 0.4, 0.45];
const environmentHigh = [1.5, 1.7, 1.9];
const windowColor = [4, 4, 3.8];
const linear = Float64Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
const encoded = Uint8ClampedArray.from({ length: 4096 }, (_, i) => 255 * (i / 4095) ** (1 / 2.2));
function smoothstep(low: number, high: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

function depthSlope(low: number, z: number, high: number, spacing: number) {
  if (spacing > 0) {
    if (Math.abs(low - z) > 2 * spacing) low = 0;
    if (Math.abs(high - z) > 2 * spacing) high = 0;
    if (low > 0 && high > 0) return (high - low) / 2;
  }
  if (high > 0 && (low === 0 || Math.abs(high - z) <= Math.abs(z - low))) return high - z;
  if (low > 0) return z - low;
  return 0;
}

// Same 1:2:1 weights as waveContour in the native shader; a dry pixel casts a zero vote.
export function waveContour(surface: WaterDepth, x: number, y: number, step: number) {
  const { width, height, wetAmount } = surface;
  const left = Math.max(0, x - step);
  const right = Math.min(width - 1, x + step);
  const top = Math.max(0, y - step) * width;
  const mid = y * width;
  const bottom = Math.min(height - 1, y + step) * width;
  const rowTop = wetAmount[top + left] + 2 * wetAmount[top + x] + wetAmount[top + right];
  const rowMid = wetAmount[mid + left] + 2 * wetAmount[mid + x] + wetAmount[mid + right];
  const rowBottom =
    wetAmount[bottom + left] + 2 * wetAmount[bottom + x] + wetAmount[bottom + right];
  return smoothstep(0.22, 0.58, (rowTop + 2 * rowMid + rowBottom) / 16);
}

// These screen-space optics affect display only, never SPH forces or density.
export function shadeWater(surface: WaterDepth, camera: WaterCamera) {
  const { width: w, height: h, depth, thickness, rays, background: bg, rgba } = surface;
  const b = waterCameraFrame(camera, h);
  rgba.set(bg);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = x + y * w,
        z = depth[i];
      if (z === 0) continue;
      const spacing = surface.contourSpacing;
      const dzX = depthSlope(depth[i - 1], z, depth[i + 1], spacing);
      const dzY = depthSlope(depth[i + w], z, depth[i - w], spacing);
      const texel = z / b.focal;
      const dx0 = b.right[0] * texel + rays[3 * i] * dzX;
      const dx1 = b.right[1] * texel + rays[3 * i + 1] * dzX;
      const dx2 = b.right[2] * texel + rays[3 * i + 2] * dzX;
      const dy0 = b.up[0] * texel + rays[3 * i] * dzY;
      const dy1 = b.up[1] * texel + rays[3 * i + 1] * dzY;
      const dy2 = b.up[2] * texel + rays[3 * i + 2] * dzY;
      let nx = dx1 * dy2 - dx2 * dy1,
        ny = dx2 * dy0 - dx0 * dy2,
        nz = dx0 * dy1 - dx1 * dy0;
      const nl = Math.hypot(nx, ny, nz);
      if (nl < 1e-12) continue;
      nx /= nl;
      ny /= nl;
      nz /= nl;
      const invViewLength = 1 / Math.hypot(rays[3 * i], rays[3 * i + 1], rays[3 * i + 2]);
      const vx = -rays[3 * i] * invViewLength,
        vy = -rays[3 * i + 1] * invViewLength,
        vz = -rays[3 * i + 2] * invViewLength;
      if (nx * vx + ny * vy + nz * vz < 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }
      const cosine = Math.max(0, nx * vx + ny * vy + nz * vz);
      const fresnel = 0.0204 + 0.9796 * (1 - cosine) ** 5;
      const rx = -vx + 2 * cosine * nx;
      const ry = -vy + 2 * cosine * ny;
      const rz = -vz + 2 * cosine * nz;
      const sky = smoothstep(-0.15, 0.85, ry);
      const windowLight =
        0.92 * Math.exp(-12 * (rx + 0.45) ** 2 - 18 * (rz + 0.6) ** 2) * smoothstep(0.1, 0.65, ry);
      const nsx = nx * b.right[0] + ny * b.right[1] + nz * b.right[2];
      const nsy = nx * b.up[0] + ny * b.up[1] + nz * b.up[2];
      const opticalDepth = Math.max(0, thickness[i]);
      const xx = Math.max(
        0,
        Math.min(w - 1, Math.round(x - (nsx * opticalDepth * b.focal * 0.32) / z)),
      );
      const yy = Math.max(
        0,
        Math.min(h - 1, Math.round(y + (nsy * opticalDepth * b.focal * 0.32) / z)),
      );
      const refracted = 4 * (xx + yy * w);
      const hx = vx - 0.36,
        hy = vy + 0.85,
        hz = vz + 0.38,
        hl = Math.hypot(hx, hy, hz);
      const specular = Math.max(0, (nx * hx + ny * hy + nz * hz) / hl) ** 128;
      let coverage = 1 - Math.exp(-65 * opticalDepth);
      if (spacing > 0) {
        const step = Math.max(1, Math.min(8, Math.round((0.65 * spacing * b.focal) / z)));
        coverage *= waveContour(surface, x, y, step);
      }
      for (let channel = 0; channel < 3; channel++) {
        const transmission = Math.exp(-absorption[channel] * opticalDepth);
        const skyColor =
          environmentLow[channel] + sky * (environmentHigh[channel] - environmentLow[channel]);
        const reflection = skyColor * (1 - windowLight) + windowColor[channel] * windowLight;
        const transmitted =
          linear[bg[refracted + channel]] * transmission + scatter[channel] * (1 - transmission);
        const water = (1 - fresnel) * transmitted + fresnel * reflection + 0.045 * specular;
        const color = linear[bg[4 * i + channel]] * (1 - coverage) + water * coverage;
        rgba[4 * i + channel] = encoded[Math.max(0, Math.min(4095, Math.round(color * 4095)))];
      }
    }
  return rgba;
}
