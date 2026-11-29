import { useEffect, useRef } from "react";
import { LabControls } from "../lab-controls";
import type { Prepared } from "@/lib/labs/particle-morph-studio/session";
import { shapeNames, type View } from "@/lib/labs/particle-morph-studio/view";
import { paintSculpture } from "./sculpture-frame";
import styles from "./studio.module.css";

function Reference({ data, view, t }: { data: Prepared; view: View; t: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { camera, matching, easing, path, heat } = view;
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (context) {
      const preview = {
        camera,
        matching,
        easing,
        path,
        heat,
        inspect: false,
        paths: false,
        compare: false,
        sampleId: 0,
      };
      paintSculpture(context, 144, 72, data, preview, t, matching, true);
    }
  }, [camera, data, easing, heat, matching, path, t]);
  return <canvas ref={canvas} width={144} height={72} aria-hidden="true" />;
}

export function ReferenceStrip({
  data,
  view,
  time,
  scrub,
}: {
  data: Prepared;
  view: View;
  time: number;
  scrub: (t: number) => void;
}) {
  const labels = [shapeNames[data.settings.source], "Giữa chặng", shapeNames[data.settings.target]];
  return (
    <div className={styles.references}>
      <LabControls title="Chọn một mốc để xem">
        {[0, 0.5, 1].map((t, i) => (
          <button
            key={t}
            type="button"
            aria-pressed={time === t}
            aria-label={"Đến mốc " + t + ": " + labels[i]}
            onClick={() => scrub(t)}
          >
            <Reference data={data} view={view} t={t} />
            <span>
              {labels[i]} · {i * 50}%
            </span>
          </button>
        ))}
      </LabControls>
    </div>
  );
}
