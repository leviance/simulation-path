import { barycentric, nativeMemory } from "@/lib/labs/particle-morph-studio/math";
import { shapeNames, type MorphMode, type View } from "@/lib/labs/particle-morph-studio/view";
import { useMemo } from "react";
import { areaTrial } from "@/lib/labs/particle-morph-studio/area-fixture";
import { phaseCounts, positionAt, type Prepared } from "@/lib/labs/particle-morph-studio/session";
import type { Probe } from "./paint";
import styles from "./studio.module.css";

export function MorphReadout({
  data,
  view,
  time,
  mode,
  probe,
  randomTravel,
  spatialTravel,
}: {
  data: Prepared | null;
  view: View;
  time: number;
  mode: MorphMode;
  probe: Probe;
  randomTravel: number;
  spatialTravel: number;
}) {
  const trial = useMemo(
    () => (mode === "area" && data ? areaTrial(data.settings.seed, data.settings.sampling) : null),
    [data, mode],
  );
  const counts = useMemo(
    () => (data ? phaseCounts(data, time, view.path) : null),
    [data, time, view.path],
  );
  if (!data || !counts)
    return (
      <dl className="lab-readout" aria-label="Trạng thái ban đầu của Canvas">
        <div>
          <dt>Ngân sách Canvas</dt>
          <dd>{mode === "area" ? "1.000 điểm trên hai tam giác" : "Tối đa 4.096 mẫu CPU"}</dd>
        </div>
        <div>
          <dt>Bộ điểm đang xem</dt>
          <dd>Đang chuẩn bị, chưa có mẫu để đo.</dd>
        </div>
      </dl>
    );
  const memory = nativeMemory(1_000_003);
  const id = Math.min(view.sampleId, data.settings.count - 1);
  const p = positionAt(data, id, time, view.matching, view.easing, view.path);
  const targetId = view.matching === "spatial" ? data.spatial[id] : data.random[id];
  const xyz = (point: typeof p) =>
    "(" + [point.x, point.y, point.z].map((v) => v.toFixed(3)).join(", ") + ")";
  const weights = barycentric(probe.u, probe.v);
  if (trial)
    return (
      <div className={styles.readout}>
        <dl className="lab-readout" data-area-counts>
          <div>
            <dt>Tam giác diện tích 1</dt>
            <dd>
              <output>{trial.counts[0]}</output> điểm
            </dd>
          </div>
          <div>
            <dt>Tam giác diện tích 4</dt>
            <dd>
              <output>{trial.counts[1]}</output> điểm
            </dd>
          </div>
          <div>
            <dt>Seed</dt>
            <dd>{data.settings.seed}</dd>
          </div>
        </dl>
        <p>
          {data.settings.sampling === "area"
            ? "Lấy mẫu theo diện tích: tỉ lệ mong đợi là 1:4."
            : "Chọn đều giữa hai tam giác: tỉ lệ mong đợi là 1:1, nên tam giác nhỏ trông dày điểm hơn."}
        </p>
        <p>
          Điểm trắng dùng cùng ba trọng số ({weights.map((value) => value.toFixed(3)).join(", ")}),
          tổng {weights.reduce((sum, w) => sum + w).toFixed(3)}. Hãy đổi u hoặc v rồi quan sát cả
          hai tam giác.
        </p>
      </div>
    );
  return (
    <div className={styles.readout}>
      <p>
        <strong>ACTIVE #{data.generation}:</strong> {shapeNames[data.settings.source]} →{" "}
        {shapeNames[data.settings.target]}, {data.settings.count.toLocaleString("vi-VN")} mẫu CPU;
        seed {data.settings.seed}, lấy mẫu{" "}
        {data.settings.sampling === "area" ? "theo diện tích" : "đều theo số tam giác"}. Bản C++
        chạy 1.000.003 hạt trên GPU.
      </p>
      {mode !== "area" && (
        <dl className="lab-readout" data-particle-cohorts="">
          <div>
            <dt>Trên hình nguồn</dt>
            <dd>
              <output>{counts.waiting.toLocaleString("vi-VN")}</output>
            </dd>
          </div>
          <div>
            <dt>Đang đi</dt>
            <dd>
              <output>{counts.moving.toLocaleString("vi-VN")}</output>
            </dd>
          </div>
          <div>
            <dt>Đã tới đích</dt>
            <dd>
              <output>{counts.arrived.toLocaleString("vi-VN")}</output>
            </dd>
          </div>
        </dl>
      )}
      <p>
        Đường nối thẳng trung bình của cặp mẫu này: random{" "}
        <output>{randomTravel.toFixed(3)}</output>; spatial{" "}
        <output>{spatialTravel.toFixed(3)}</output> đơn vị. Đây không phải độ dài đường cung hay
        bằng chứng optimal transport.
      </p>
      <p>
        Hạt <strong>#{id}</strong> từ {xyz(data.source[id])} đến điểm đích{" "}
        <strong>#{targetId}</strong> ở {xyz(data.target[targetId])}. Vị trí hiện tại:{" "}
        <output data-particle-position={id}>{xyz(p)}</output>.
        {view.inspect && " Ô vuông vàng trên hình đánh dấu hạt này."}
      </p>
      {view.compare && (
        <p data-particle-mappings={id}>
          Cùng hạt #{id}: A đi tới điểm #{data.random[id]}, B đi tới điểm #{data.spatial[id]}. Hai
          đích cùng nằm trên một bề mặt; mỗi cách ghép dùng mọi điểm đích đúng một lần.
        </p>
      )}
      {mode === "timeline" && view.path === "flow" && (
        <p>
          Đồ thị vẽ nhịp của các ID 0, 7 và 42 nếu chúng có trong bộ hạt. Cùng thời điểm nhưng mỗi
          hạt đi tới một phần khác nhau của đường; cả ba vẫn bắt đầu ở 0 và kết thúc ở 1.
        </p>
      )}
      {(mode === "sampling" || mode === "inspector" || mode === "showcase") && (
        <details open={mode === "sampling"}>
          <summary>Histogram: 16 nhóm tam giác theo độ cao tâm mặt</summary>
          <p>
            Cột xanh là tỷ lệ diện tích của cả nhóm; cột cam là tỷ lệ mẫu thực nhận. Nhóm không phải
            các lát cắt liên tục chính xác của bề mặt.
          </p>
          <div className={styles.histogram} aria-hidden="true">
            {Array.from(data.observed, (value, bin) => (
              <div key={bin}>
                <i style={{ height: Math.max(0, data.expected[bin] * 420) + "px" }} />
                <b style={{ height: Math.max(0, (value / data.settings.count) * 420) + "px" }} />
              </div>
            ))}
          </div>
          <table>
            <thead>
              <tr>
                <th>Nhóm</th>
                <th>Diện tích</th>
                <th>Mẫu thực</th>
              </tr>
            </thead>
            <tbody>
              {Array.from(data.observed, (value, bin) => (
                <tr key={bin}>
                  <td>{bin}</td>
                  <td>{(data.expected[bin] * 100).toFixed(2)}%</td>
                  <td>
                    {value} ({((value / data.settings.count) * 100).toFixed(2)}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
      {(mode === "buffers" || mode === "compute" || mode === "showcase") && (
        <details open={mode !== "showcase"}>
          <summary>Dung lượng C++ khi N = 1.000.003 — không phải heap JavaScript</summary>
          <table>
            <thead>
              <tr>
                <th>Buffer</th>
                <th>Byte</th>
              </tr>
            </thead>
            <tbody>
              {(["source", "target", "current", "path", "mapping"] as const).map((key) => (
                <tr key={key}>
                  <td>{key}</td>
                  <td>{memory[key].toLocaleString("vi-VN")}</td>
                </tr>
              ))}
              <tr>
                <td>Tổng payload</td>
                <td>{memory.payload.toLocaleString("vi-VN")}</td>
              </tr>
            </tbody>
          </table>
          <p>
            CURRENT có thêm một record canary 16 byte. Với local size 256: 3.907 workgroup tạo
            1.000.192 lanes; 189 lanes dư phải thoát trước khi ghi. Bảng này là phép tính, không
            phải dispatch GPU trong trình duyệt.
          </p>
        </details>
      )}
    </div>
  );
}
