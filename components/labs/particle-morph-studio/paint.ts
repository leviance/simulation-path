import {
  barycentric,
  eased,
  flowPhase,
  subtract,
  sourceStation,
  type Sampling,
} from "@/lib/labs/particle-morph-studio/math";
import { areaTrial } from "@/lib/labs/particle-morph-studio/area-fixture";
import type { Prepared } from "@/lib/labs/particle-morph-studio/session";
import type { View, MorphMode } from "@/lib/labs/particle-morph-studio/view";
import { paintSculpture } from "./sculpture-frame";
import type { CanvasSize } from "../lab-shared";

export interface Probe {
  u: number;
  v: number;
}
let lastTrial:
  { seed: number; sampling: Sampling; value: ReturnType<typeof areaTrial> } | undefined;
function triangleLab(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
  sampling: Sampling,
  probe: Probe,
) {
  const unit = Math.min(width / 8.5, height / 4.6);
  const x = (width - 7.5 * unit) / 2;
  const y = height * 0.8;
  const shapes = [
    { x, y, side: unit, area: 1 },
    { x: x + unit * 3.5, y, side: unit * 2, area: 4 },
  ];
  if (!lastTrial || seed !== lastTrial.seed || sampling !== lastTrial.sampling)
    lastTrial = { seed, sampling, value: areaTrial(seed, sampling) };
  const { counts, points } = lastTrial.value;
  for (const [index, triangle] of shapes.entries()) {
    context.strokeStyle = index === 0 ? "#39d2da" : "#ffae5d";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(triangle.x, triangle.y);
    context.lineTo(triangle.x + 2 * triangle.side, triangle.y);
    context.lineTo(triangle.x, triangle.y - triangle.side);
    context.closePath();
    context.stroke();
  }
  for (const { triangle: index, position } of points) {
    const triangle = shapes[index];
    context.fillStyle = index === 0 ? "#39d2da" : "#ffae5d";
    context.fillRect(triangle.x + position.x * unit, triangle.y - position.y * unit, 1.8, 1.8);
  }
  const weights = barycentric(probe.u, probe.v);
  for (const triangle of shapes) {
    context.fillStyle = "#fff";
    context.beginPath();
    context.arc(
      triangle.x + weights[1] * 2 * triangle.side,
      triangle.y - weights[2] * triangle.side,
      5,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
  context.fillStyle = "#d6e6f1";
  context.font = "13px system-ui";
  context.fillText("S = 1 · " + counts[0] + " mẫu", x, Math.max(50, y - unit - 18));
  context.fillText("S = 4 · " + counts[1] + " mẫu", shapes[1].x, Math.max(50, y - unit * 2 - 18));
  context.fillText(
    "Điểm trắng: cùng bộ trọng số barycentric, không phải cùng tọa độ 2D.",
    18,
    height - 18,
  );
}

export function paintMorph(
  context: CanvasRenderingContext2D,
  size: CanvasSize,
  data: Prepared | null,
  view: View,
  time: number,
  mode: MorphMode,
  probe: Probe,
) {
  const { width, height, dpr } = size;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.fillStyle = "#080e19";
  context.fillRect(0, 0, width, height);
  if (mode === "area") {
    triangleLab(
      context,
      width,
      height,
      data?.settings.seed ?? 42,
      data?.settings.sampling ?? "area",
      probe,
    );
    return;
  }
  if (!data) {
    context.fillStyle = "#b4d3e3";
    context.font = "14px system-ui";
    context.fillText("Đang rải hạt lên hai bề mặt…", 20, 35);
    return;
  }
  if (view.compare) {
    const horizontal = width >= 580;
    const paneWidth = horizontal ? (width - 2) / 2 : width;
    const paneHeight = horizontal ? height : (height - 2) / 2;
    (["random", "spatial"] as const).forEach((mapping, index) => {
      context.save();
      context.translate(
        horizontal ? index * (paneWidth + 2) : 0,
        horizontal ? 0 : index * (paneHeight + 2),
      );
      context.beginPath();
      context.rect(0, 0, paneWidth, paneHeight);
      context.clip();
      paintSculpture(context, paneWidth, paneHeight, data, view, time, mapping);
      context.font = "bold 14px system-ui";
      context.fillStyle = mapping === view.matching ? "#f6ddb4" : "#c8dce1";
      context.fillText(index === 0 ? "A · Ghép ngẫu nhiên" : "B · Ghép theo vị trí", 12, 23);
      context.restore();
    });
  } else {
    paintSculpture(context, width, height, data, view, time, view.matching);
  }
  context.font = "13px system-ui";
  if (mode === "timeline" && !view.compare) {
    const left = 20;
    const top = height - 108;
    const w = 150;
    const h = 72;
    context.fillStyle = "#08101f";
    context.fillRect(left - 5, top - 12, w + 22, h + 40);
    const ids = view.path === "flow" ? [0, 7, 42].filter((id) => id < data.settings.count) : [0];
    for (const [index, id] of ids.entries()) {
      const phase = (t: number) =>
        eased(
          view.path === "flow" ? flowPhase(t, id, subtract(data.source[id], sourceStation)) : t,
          view.easing,
        );
      context.strokeStyle = ["#74e6db", "#ffcb75", "#ba9cff"][index];
      context.beginPath();
      for (let step = 0; step <= 50; step++) {
        const x = left + (w * step) / 50;
        const y = top + h * (1 - phase(step / 50));
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
      context.fillStyle = context.strokeStyle;
      context.beginPath();
      context.arc(left + w * time, top + h * (1 - phase(time)), 3, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = "#d4e8f2";
    context.fillText(
      view.path === "flow" ? "Nhịp của ID " + ids.join(" / ") : "t → easing(t)",
      left,
      top + h + 21,
    );
  }
  if (mode === "compute" && !view.compare) {
    const count = Math.min(data.settings.count, 257);
    const lanes = Math.ceil(count / 256) * 256;
    const cell = Math.min(8, (width - 36) / 64);
    const top = height - 90;
    context.fillStyle = "#08101f";
    context.fillRect(12, top - 21, width - 24, 92);
    for (let lane = 0; lane < lanes; lane++) {
      context.fillStyle = lane < count ? "#48d5cd" : "#344352";
      context.fillRect(
        18 + (lane % 64) * cell,
        top + Math.floor(lane / 64) * 7,
        Math.max(2, cell - 2),
        5,
      );
    }
    context.fillStyle = "#d4e8f2";
    context.fillText(
      "ID minh họa: " + count + " hợp lệ / " + lanes + " lanes; phần dư phải return.",
      18,
      top - 6,
    );
  }
}
