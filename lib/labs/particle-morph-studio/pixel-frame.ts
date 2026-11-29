import { clamp, eased, flowPhase, subtract, sourceStation, type Matching } from "./math.ts";
import { positionAt, type Prepared } from "./session.ts";
import { projector, type View } from "./view.ts";

export function drawParticlePixels(
  pixels: Uint8ClampedArray,
  depth: Float32Array,
  width: number,
  height: number,
  data: Prepared,
  view: View,
  t: number,
  matching: Matching,
) {
  pixels.fill(0);
  depth.fill(Infinity);
  const project = projector(view.camera, width, height);
  const mapping = matching === "spatial" ? data.spatial : data.random;
  const grain = (index: number) => (Math.imul(index, 2654435761) >>> 8) / 16777216;
  for (let id = 0; id < data.settings.count; id++) {
    const screen = project(positionAt(data, id, t, matching, view.easing, view.path));
    if (!screen) continue;
    const local =
      view.path === "flow" ? flowPhase(t, id, subtract(data.source[id], sourceStation)) : t;
    const pigmentMix = eased((local - 0.16) / 0.68, "smooth");
    const from = data.sourceColors[id];
    const to = data.targetColors[mapping[id]];
    const light = 0.91 + 0.12 * ((1 - pigmentMix) * grain(id) + pigmentMix * grain(mapping[id]));
    const channel = (shift: number) =>
      light *
      (255 / 63) *
      ((1 - pigmentMix) * ((from >>> shift) & 63) + pigmentMix * ((to >>> shift) & 63));
    let r = channel(12),
      g = channel(6),
      b = channel(0);
    if (view.heat) {
      const ratio = clamp((data.density[id] - 0.5) / 1.5, 0, 1);
      r = 30 + 225 * ratio;
      g = 170 - 106 * ratio;
      b = 232 - 191 * ratio;
    }
    // An opaque, depth-tested square footprint: enlarging a pixel never adds a hidden sample.
    const side = clamp(Math.round((height * 0.1) / screen.z), 1, 7);
    const left = Math.round(screen.x - side / 2),
      top = Math.round(screen.y - side / 2);
    for (let y = Math.max(0, top); y < Math.min(height, top + side); y++) {
      for (let x = Math.max(0, left); x < Math.min(width, left + side); x++) {
        const index = y * width + x;
        if (screen.z >= depth[index]) continue;
        depth[index] = screen.z;
        const byte = 4 * index;
        pixels[byte] = r;
        pixels[byte + 1] = g;
        pixels[byte + 2] = b;
        pixels[byte + 3] = 255;
      }
    }
  }
}
