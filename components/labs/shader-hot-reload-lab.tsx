"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { spacecraft } from "@/lib/labs/shared-spacecraft";
import {
  clamp,
  fitShip,
  lifted,
  lightPosition,
  pedestal,
  preset,
  shadowOnFloor,
  shipFaces,
  wrapAngle,
  type Preset,
  type StageScene,
} from "@/lib/labs/shadow-stage/scene";
import { bakeDepth, mapSize, renderStage } from "@/lib/labs/shadow-stage/raster";
import { StageControls, type StageState } from "./shadow-stage-controls";
import { useCanvasSize, usePauseOnReducedMotion, useReducedMotion } from "./lab-shared";
import type { InteractiveLabMode } from "./types";

const modes = [
  "stage-ship",
  "stage-lamp",
  "stage-depth",
  "stage-shadow",
  "stage-bias",
  "stage-reload",
  "stage-camera",
];
const prompts = [
  "Nhìn nghiêng để tìm mũi tàu, kính buồng lái và hai cánh lùi về phía đuôi. Đây chính là mesh bạn đã nạp trong Project 34. Lúc này ta mới tô sáng các mặt, chưa vẽ bóng.",
  "Nâng tàu lên khỏi bục, rồi đổi phía đèn. Các mặt thân tàu đổi độ sáng, nhưng mặt sàn chưa biết tàu đang chắn đèn. Thông tin ấy đến từ đâu?",
  "Hãy thử nhìn từ phía đèn. Trong bản đồ xám, mặt gần đèn sáng hơn mặt xa. Nâng tàu lên rồi quan sát đường viền cánh; xoay riêng camera không làm bản đồ này đổi.",
  "So sánh “Chỉ chiếu sáng bề mặt” với “Tàu và bóng trên sàn”. Đâu là phần tối ở chính thân tàu, đâu là phần sàn bị cánh tàu che mất ánh sáng?",
  "Để tàu trên bục rồi tăng depth bias: một khoảng hở giả có thể xuất hiện dù độ nâng vẫn là 0. Sau đó đặt lại, nâng tàu thật và so hai mép bóng. PCF chỉ đổi cách lấy mẫu mép đó.",
  "Chọn một góc đèn dễ nhận ra, ghi lại vị trí hình chiếu mũi tàu. Dùng chính cảnh này trong bản C++ khi thử nạp shader tốt rồi shader lỗi. Canvas cho bạn đối chiếu hình, không biên dịch GLSL.",
  "Chọn “Nâng tàu”, bật dấu trên sàn rồi chọn “Chỉ đổi góc nhìn”. Dấu đổi chỗ trên màn hình nhưng vẫn nằm trên cùng một ô sàn. Bây giờ kéo đèn: lúc này cả dấu lẫn bóng mới trượt sang ô khác.",
];
const fitted = fitShip(spacecraft),
  base = pedestal();
const initial = (stage: number): StageState => ({
  scene: preset(stage <= 2 ? "grounded" : "raised"),
  tool: stage === 1 ? "camera" : "light",
  layer: stage <= 2 ? "unshadowed" : stage === 3 ? "depth" : "scene",
  bias: 0.0014,
  filtered: stage >= 5,
  marker: false,
  running: false,
});
function nudge(scene: StageScene, field: keyof StageScene, delta: number): StageScene {
  const value = scene[field] + delta;
  if (field === "lift") return { ...scene, lift: Math.round(clamp(value, 0, 1.65) * 100) / 100 };
  if (field === "cameraPitch") return { ...scene, cameraPitch: Math.round(clamp(value, 15, 68)) };
  return { ...scene, [field]: wrapAngle(Math.round(value)) };
}
type Drag = { id: number; x: number; y: number; start: StageState };

export default function ShaderHotReloadLab({ mode }: { mode?: InteractiveLabMode }) {
  const index = modes.indexOf(mode ?? "");
  const stage = index < 0 ? 7 : index + 1;
  return <ShadowStage stage={stage} key={stage} />;
}
function ShadowStage({ stage }: { stage: number }) {
  const [state, setState] = useState(() => initial(stage)),
    [captured, setCaptured] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    bitmap = useRef<HTMLCanvasElement | null>(null);
  const drag = useRef<Drag | null>(null),
    help = useId();
  const reduced = useReducedMotion();
  const release = useCallback(() => {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    setCaptured(false);
    if (canvas.current?.hasPointerCapture(active.id))
      canvas.current.releasePointerCapture(active.id);
  }, []);
  const stop = useCallback(() => {
    release();
    setState((s) => (s.running ? { ...s, running: false } : s));
  }, [release]);
  usePauseOnReducedMotion(stop);
  const size = useCanvasSize(canvas, stop);
  const { scene, layer, bias, filtered, marker, running } = state,
    { lightAngle, lift } = scene;
  const faces = useMemo(() => [...base, ...shipFaces(spacecraft, fitted, lift)], [lift]);
  const map = useMemo(() => bakeDepth({ lightAngle }, faces), [lightAngle, faces]);
  const noseShadow = useMemo(
    () => shadowOnFloor(lifted(fitted.nose, lift), lightPosition({ lightAngle }))!,
    [lightAngle, lift],
  );

  useEffect(() => {
    if (!canvas.current) return;
    const target = canvas.current,
      ctx = target.getContext("2d", { alpha: false });
    const buffer = bitmap.current ?? document.createElement("canvas");
    bitmap.current = buffer;
    const width = clamp(Math.round(size.width * 0.59), 170, 440);
    const height = Math.max(1, Math.round((width * size.height) / size.width));
    if (buffer.width !== width) buffer.width = width;
    if (buffer.height !== height) buffer.height = height;
    const low = buffer.getContext("2d", { alpha: false });
    if (!ctx || !low) return;
    const frame = low.createImageData(width, height);
    frame.data.set(
      renderStage(
        scene,
        faces,
        map,
        { layer, bias, filtered, marker: marker ? noseShadow : null, lamp: stage >= 2 },
        width,
        height,
      ),
    );
    low.putImageData(frame, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buffer, 0, 0, target.width, target.height);
    target.dataset.rendered = "true";
  }, [size, scene, faces, map, layer, bias, filtered, marker, noseShadow, stage]);

  useEffect(() => {
    const pauseHidden = () => {
      if (document.hidden) stop();
    };
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", pauseHidden);
    return () => {
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", pauseHidden);
    };
  }, [stop]);
  useEffect(() => {
    if (!running || reduced) return;
    // The stage is static until asked to move. Limit CPU redraws during playback.
    let frame = 0,
      previous = performance.now(),
      accumulated = 0;
    const tick = (now: number) => {
      accumulated += Math.min(100, now - previous);
      previous = now;
      if (accumulated >= 1000 / 15) {
        const amount = Math.round(accumulated * 0.026);
        accumulated = 0;
        setState((s) =>
          s.running
            ? { ...s, scene: nudge(s.scene, stage === 1 ? "cameraYaw" : "lightAngle", amount) }
            : s,
        );
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, reduced, stage]);

  function select(edit: Partial<StageState>) {
    release();
    setState((s) => ({ ...s, ...edit, running: false }));
  }
  function tune(key: keyof StageScene, value: number) {
    release();
    setState((s) => ({ ...s, scene: { ...s.scene, [key]: value }, running: false }));
  }
  function choosePreset(name: Preset) {
    release();
    setState((s) => {
      const next = preset(name);
      if (name === "other-view") {
        const toOther =
          s.scene.cameraYaw !== next.cameraYaw || s.scene.cameraPitch !== next.cameraPitch;
        const view = toOther ? next : preset("raised");
        return {
          ...s,
          scene: { ...s.scene, cameraYaw: view.cameraYaw, cameraPitch: view.cameraPitch },
          running: false,
        };
      }
      return { ...s, scene: next, running: false };
    });
  }
  function reset() {
    release();
    setState(initial(stage));
  }
  function step() {
    release();
    setState((s) => ({
      ...s,
      scene: nudge(s.scene, stage === 1 ? "cameraYaw" : "lightAngle", 5),
      running: false,
    }));
  }
  function toggle() {
    release();
    if (!reduced) setState((s) => ({ ...s, running: !s.running }));
  }
  function down(e: PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0 || drag.current) return;
    e.preventDefault();
    e.currentTarget.focus({ preventScroll: true });
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: { ...state, running: false },
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setCaptured(true);
    setState((s) => (s.running ? { ...s, running: false } : s));
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const active = drag.current;
    if (!active || active.id !== e.pointerId) return;
    const { width, height } = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - active.x) / Math.max(width, 1),
      dy = (e.clientY - active.y) / Math.max(height, 1);
    const { tool, scene: start } = active.start;
    let next = start;
    if (tool === "light") next = nudge(start, "lightAngle", dx * 360);
    if (tool === "lift") next = nudge(start, "lift", -dy * 2.3);
    if (tool === "camera")
      next = nudge(nudge(start, "cameraYaw", dx * 320), "cameraPitch", -dy * 80);
    setState((s) => ({ ...s, scene: next, running: false }));
  }
  function cancel() {
    const active = drag.current;
    if (active) setState(active.start);
    release();
  }
  function key(e: KeyboardEvent<HTMLCanvasElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape" && drag.current) {
      e.preventDefault();
      cancel();
      return;
    }
    if (drag.current) return;
    if (e.key === " ") {
      e.preventDefault();
      toggle();
      return;
    }
    if (e.key.toLowerCase() === "r") {
      e.preventDefault();
      reset();
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    const horizontal = e.key === "ArrowLeft" || e.key === "ArrowRight",
      sign = e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 1;
    const tool = state.tool;
    if ((tool === "light" && !horizontal) || (tool === "lift" && horizontal)) return;
    e.preventDefault();
    const field =
      tool === "light"
        ? "lightAngle"
        : tool === "lift"
          ? "lift"
          : horizontal
            ? "cameraYaw"
            : "cameraPitch";
    setState((s) => ({
      ...s,
      scene: nudge(s.scene, field, sign * (tool === "lift" ? 0.05 : 5)),
      running: false,
    }));
  }
  const xyz = (n: number) => n.toFixed(2);
  const world = "(" + xyz(noseShadow.x) + ", 0, " + xyz(noseShadow.z) + ")";
  return (
    <section
      data-testid="shadow-stage"
      data-stage={stage}
      data-captured={captured}
      data-paused={!running}
    >
      <p className="lab-note">{prompts[stage - 1]}</p>
      <StageControls
        {...{ stage, state, reduced, select, tune, choosePreset, step, toggle, reset }}
      />
      <canvas
        ref={canvas}
        className="lab-canvas"
        data-testid="stage-canvas"
        tabIndex={0}
        role="img"
        aria-label="Sân khấu bóng đổ: tàu vũ trụ trên bục giữa sàn kẻ ô"
        aria-describedby={help}
        style={{
          height: "clamp(260px, 47vw, 460px)",
          cursor: captured ? "grabbing" : "grab",
          imageRendering: "pixelated",
        }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={(e) => {
          if (drag.current?.id === e.pointerId) release();
        }}
        onPointerCancel={(e) => {
          if (drag.current?.id === e.pointerId) cancel();
        }}
        onLostPointerCapture={(e) => {
          if (drag.current?.id === e.pointerId) cancel();
        }}
        onKeyDown={key}
        onBlur={stop}
      >
        Tàu nằm ngang trên bục. Độ nâng đổi khoảng cách đến bục; đèn quyết định bóng rơi về phía
        nào.
      </canvas>
      <dl className="lab-readout" aria-label="Số đo trong hệ tọa độ thế giới" aria-live="off">
        <div>
          <dt>Tàu cách bục</dt>
          <dd>{xyz(scene.lift)} m</dd>
        </div>
        {stage >= 2 && (
          <div>
            <dt>Góc đèn</dt>
            <dd>{scene.lightAngle}°</dd>
          </div>
        )}
        <div>
          <dt>Góc nhìn ngang / cao</dt>
          <dd>
            {scene.cameraYaw}° / {scene.cameraPitch}°
          </dd>
        </div>
        {stage >= 4 && (
          <div>
            <dt>Hình chiếu mũi tàu lên sàn (X, Y, Z)</dt>
            <dd data-testid="stage-world-shadow">{world} m</dd>
          </div>
        )}
      </dl>
      <p id={help} className="lab-hint">
        {stage === 1
          ? "Kéo để xoay camera; dùng các phím mũi tên nếu không dùng chuột."
          : "Chọn thao tác trước khi kéo: đèn đi ngang, tàu lên xuống, camera xoay quanh tàu. Khi hình được chọn, dùng ← → cho góc ngang và ↑ ↓ cho độ cao. Esc hủy lượt kéo."}{" "}
        Space chạy/dừng; R đặt lại.
      </p>
      {stage >= 3 && (
        <p className="lab-note">
          Canvas 2D dựng lại hai phép chiếu trên CPU với bản đồ độ sâu {mapSize} × {mapSize}. Bản
          C++ dùng OpenGL và depth texture 1024 × 1024. Hãy đối chiếu vị trí bóng; độ mịn ở mép có
          thể khác.
        </p>
      )}
    </section>
  );
}
