import {
  sourceStation,
  targetStation,
  type Matching,
  type Vec3,
} from "@/lib/labs/particle-morph-studio/math";
import { drawParticlePixels } from "@/lib/labs/particle-morph-studio/pixel-frame";
import { positionAt, type Prepared } from "@/lib/labs/particle-morph-studio/session";
import { projector, type View } from "@/lib/labs/particle-morph-studio/view";

interface Layer {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  image: ImageData;
  depth: Float32Array;
}
const layers = new WeakMap<CanvasRenderingContext2D, Layer>();
function layerFor(context: CanvasRenderingContext2D, width: number, height: number) {
  let layer = layers.get(context);
  if (!layer || layer.canvas.width !== width || layer.canvas.height !== height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const layerContext = canvas.getContext("2d");
    if (!layerContext) return;
    layer = {
      canvas,
      context: layerContext,
      image: layerContext.createImageData(width, height),
      depth: new Float32Array(width * height),
    };
    layers.set(context, layer);
  }
  return layer;
}

export function paintSculpture(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: Prepared,
  view: View,
  time: number,
  matching: Matching,
  miniature = false,
) {
  const cx = width / 2,
    cy = height * 0.475;
  const corners = [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height],
    [0, 0],
  ];
  context.fillStyle = "#070e17";
  context.fillRect(0, 0, width, height);
  for (let i = 0; i < 4; i++) {
    const [x1, y1] = corners[i],
      [x2, y2] = corners[i + 1];
    const background = context.createLinearGradient(
      cx,
      cy,
      x1 === x2 ? x1 : cx,
      y1 === y2 ? y1 : cy,
    );
    background.addColorStop(0, "#131f2a");
    background.addColorStop(1, "#070e17");
    context.fillStyle = background;
    context.beginPath();
    context.moveTo(cx, cy);
    context.lineTo(x1, y1);
    context.lineTo(x2, y2);
    context.fill();
  }
  // A narrow panel keeps the entire silhouette in frame instead of cropping off the wings.
  const frameHeight = Math.min(height, width * 0.8);
  const insetY = (height - frameHeight) / 2;
  const project = projector(view.camera, width, frameHeight);
  function line(a: Vec3, b: Vec3) {
    const start = project(a),
      end = project(b);
    if (!start || !end) return;
    context.moveTo(start.x, start.y + insetY);
    context.lineTo(end.x, end.y + insetY);
  }
  context.beginPath();
  for (const station of [sourceStation, targetStation]) {
    const mark = (offset: number, height = 0) => ({
      x: station.x - 0.74 * offset,
      y: -1.74 + height,
      z: station.z - 0.67 * offset,
    });
    line(mark(-0.49), mark(0.49));
    for (let tick = -2; tick <= 2; tick++) line(mark(tick * 0.22), mark(tick * 0.22, 0.05));
  }
  context.strokeStyle = "#263d4d";
  context.lineWidth = miniature ? 0.5 : 1;
  context.stroke();

  const path = (id: number, steps: number) => {
    let previous = data.source[id];
    for (let step = 1; step <= steps; step++) {
      const next = positionAt(data, id, step / steps, matching, view.easing, view.path);
      line(previous, next);
      previous = next;
    }
  };
  if (view.paths && !miniature) {
    context.strokeStyle = "#527680";
    context.lineWidth = 1;
    context.beginPath();
    const count = Math.min(24, data.settings.count);
    for (let n = 0; n < count; n++)
      path(Math.floor((n * (data.settings.count - 1)) / Math.max(1, count - 1)), 20);
    context.stroke();
  }

  const logicalHeight = Math.max(1, Math.min(216, Math.round(frameHeight)));
  const logicalWidth = Math.max(1, Math.round((logicalHeight * width) / frameHeight));
  const layer = layerFor(context, logicalWidth, logicalHeight);
  if (!layer) return;
  drawParticlePixels(
    layer.image.data,
    layer.depth,
    logicalWidth,
    logicalHeight,
    data,
    view,
    time,
    matching,
  );
  layer.context.putImageData(layer.image, 0, 0);
  context.imageSmoothingEnabled = false;
  context.drawImage(layer.canvas, 0, insetY, width, frameHeight);

  if (view.inspect && !miniature) {
    const id = Math.min(view.sampleId, data.settings.count - 1);
    context.beginPath();
    path(id, 48);
    context.setLineDash([4, 3]);
    context.strokeStyle = "#fff0a6";
    context.lineWidth = 1.5;
    context.stroke();
    context.setLineDash([]);
    const point = project(positionAt(data, id, time, matching, view.easing, view.path));
    if (point) {
      context.strokeStyle = "#07101a";
      context.lineWidth = 4;
      context.strokeRect(point.x - 5, point.y + insetY - 5, 10, 10);
      context.strokeStyle = "#fff0a6";
      context.lineWidth = 2;
      context.strokeRect(point.x - 5, point.y + insetY - 5, 10, 10);
    }
  }
}
