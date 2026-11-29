import { LabControls } from "./lab-controls";
import { useClientReady } from "../use-client-ready";
import type { Preset, StageLayer, StageScene } from "@/lib/labs/shadow-stage/scene";

export type DragTool = "light" | "lift" | "camera";
export type StageState = {
  scene: StageScene;
  tool: DragTool;
  layer: StageLayer;
  bias: number;
  filtered: boolean;
  marker: boolean;
  running: boolean;
};
type Controls = {
  stage: number;
  state: StageState;
  reduced: boolean;
  select: (edit: Partial<StageState>) => void;
  tune: (key: keyof StageScene, value: number) => void;
  choosePreset: (name: Preset) => void;
  step: () => void;
  toggle: () => void;
  reset: () => void;
};
const presets: [Preset, string][] = [
  ["grounded", "Tàu trên bục"],
  ["raised", "Nâng tàu"],
  ["relit", "Đổi phía đèn"],
  ["other-view", "Chỉ đổi góc nhìn"],
];
const tools: [DragTool, string][] = [
  ["light", "Kéo đèn"],
  ["lift", "Nâng / hạ tàu"],
  ["camera", "Xoay góc nhìn"],
];
function Slider({
  label,
  id,
  value,
  min,
  max,
  step,
  units,
  change,
}: {
  label: string;
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  units: string;
  change: (n: number) => void;
}) {
  return (
    <label>
      {label}{" "}
      <input
        type="range"
        aria-label={label}
        data-testid={id}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => change(Number(e.currentTarget.value))}
      />{" "}
      <output aria-live="off">
        {value.toFixed(step >= 1 ? 0 : 2)}
        {units}
      </output>
    </label>
  );
}
export function StageControls({
  stage,
  state,
  reduced,
  select,
  tune,
  choosePreset,
  step,
  toggle,
  reset,
}: Controls) {
  const { scene } = state;
  const ready = useClientReady();
  return (
    <>
      <LabControls title="Di chuyển trên sân khấu" disabled={!ready}>
        {stage >= 2 && (
          <label>
            Khi kéo trên hình{" "}
            <select
              aria-label="Thao tác kéo"
              data-testid="stage-drag"
              value={state.tool}
              onChange={(e) => select({ tool: e.currentTarget.value as DragTool })}
            >
              {tools.map(([value, name]) => (
                <option value={value} key={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        {stage >= 2 && (
          <>
            <Slider
              id="stage-light"
              label="Góc đèn"
              min={-180}
              max={180}
              step={1}
              value={scene.lightAngle}
              units="°"
              change={(n) => tune("lightAngle", n)}
            />
            <Slider
              id="stage-lift"
              label="Độ nâng khỏi bục"
              min={0}
              max={1.65}
              step={0.01}
              value={scene.lift}
              units=" m"
              change={(n) => tune("lift", n)}
            />
          </>
        )}
        <Slider
          id="stage-camera"
          label="Góc nhìn quanh tàu"
          min={-180}
          max={180}
          step={1}
          value={scene.cameraYaw}
          units="°"
          change={(n) => tune("cameraYaw", n)}
        />
      </LabControls>
      {stage >= 3 && (
        <LabControls title="Quan sát bóng" disabled={!ready}>
          <label>
            Lớp hiển thị{" "}
            <select
              aria-label="Lớp hiển thị"
              data-testid="stage-layer"
              value={state.layer}
              onChange={(e) => select({ layer: e.currentTarget.value as StageLayer })}
            >
              <option value="unshadowed">Chỉ chiếu sáng bề mặt</option>
              <option value="depth">Độ sâu nhìn từ đèn</option>
              {stage >= 4 && (
                <>
                  <option value="scene">Tàu và bóng trên sàn</option>
                  <option value="mask">Vùng khuất sáng</option>
                </>
              )}
            </select>
          </label>
          {stage >= 4 && (
            <label className="check">
              <input
                type="checkbox"
                data-testid="stage-marker"
                checked={state.marker}
                onChange={(e) => select({ marker: e.currentTarget.checked })}
              />{" "}
              Đánh dấu hình chiếu của mũi tàu
            </label>
          )}
          {stage >= 5 && (
            <>
              <label>
                Depth bias{" "}
                <input
                  type="range"
                  aria-label="Depth bias"
                  data-testid="stage-bias"
                  min={0}
                  max={0.012}
                  step={0.0001}
                  value={state.bias}
                  onChange={(e) => select({ bias: Number(e.currentTarget.value) })}
                />{" "}
                <output aria-live="off">{state.bias.toFixed(4)}</output>
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  data-testid="stage-filter"
                  checked={state.filtered}
                  onChange={(e) => select({ filtered: e.currentTarget.checked })}
                />{" "}
                Lọc PCF 3 × 3
              </label>
            </>
          )}
        </LabControls>
      )}
      <LabControls
        title={stage >= 2 ? "Thử lại cùng một cảnh" : "Quan sát thân tàu"}
        disabled={!ready}
      >
        {stage >= 2 &&
          presets.map(([id, label]) => (
            <button
              type="button"
              data-testid={"stage-preset-" + id}
              key={id}
              onClick={() => choosePreset(id)}
            >
              {label}
            </button>
          ))}
        <button
          type="button"
          data-testid="stage-run"
          disabled={reduced}
          aria-pressed={state.running}
          onClick={toggle}
        >
          {state.running ? "Tạm dừng" : stage === 1 ? "Cho camera quay" : "Cho đèn quay"}
        </button>
        <button type="button" data-testid="stage-step" onClick={step}>
          Tiến 5°
        </button>
        <button type="button" data-testid="stage-reset" onClick={reset}>
          Đặt lại
        </button>
      </LabControls>
    </>
  );
}
