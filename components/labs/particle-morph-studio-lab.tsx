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
import { advanceTime, clamp } from "@/lib/labs/particle-morph-studio/math";
import { MorphSession, meanTravel } from "@/lib/labs/particle-morph-studio/session";
import {
  morphMode,
  initialSettings,
  initialView,
  defaultCamera,
  orbit,
  pan,
  zoom,
  type MorphMode,
} from "@/lib/labs/particle-morph-studio/view";
import {
  canvasPoint,
  useCanvasSize,
  usePauseOnReducedMotion,
  useReducedMotion,
} from "./lab-shared";
import { paintMorph, type Probe } from "./particle-morph-studio/paint";
import { ReferenceStrip } from "./particle-morph-studio/reference-strip";
import { MorphControls, MorphTransport } from "./particle-morph-studio/controls";
import { MorphReadout } from "./particle-morph-studio/readout";
import styles from "./particle-morph-studio/studio.module.css";

interface Drag {
  id: number;
  x: number;
  y: number;
  pan: boolean;
}

function Studio({ mode }: { mode: MorphMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const resetOnPublish = useRef(false);
  const id = useId();
  const size = useCanvasSize(canvasRef);
  const reducedMotion = useReducedMotion();
  const [session] = useState(() => {
    return new MorphSession();
  });
  const [revision, setRevision] = useState(0);
  const [staged, setStaged] = useState(() => initialSettings(mode));
  const [view, setView] = useState(() => initialView(mode));
  const [time, setTime] = useState(mode === "matching" ? 0.5 : 0);
  const [playing, setPlaying] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [loop, setLoop] = useState(true);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(true);
  const [probe, setProbe] = useState<Probe>({ u: 0.25, v: 0.5 });
  const stop = useCallback(() => setPlaying(false), []);
  usePauseOnReducedMotion(stop);
  const active = session.active;
  const travel = useMemo(
    () =>
      active
        ? { random: meanTravel(active, "random"), spatial: meanTravel(active, "spatial") }
        : { random: 0, spatial: 0 },
    [active],
  );
  const release = useCallback((pointerId?: number) => {
    const drag = dragRef.current;
    if (!drag || (pointerId !== undefined && pointerId !== drag.id)) return;
    dragRef.current = null;
    if (canvasRef.current?.hasPointerCapture(drag.id))
      canvasRef.current.releasePointerCapture(drag.id);
  }, []);
  const step = useCallback(() => {
    const previous = session.active;
    session.advance(mode === "generation" && previous ? 128 : 1024);
    if (previous !== session.active && resetOnPublish.current) {
      resetOnPublish.current = false;
      setTime(0);
      setPlaying(false);
    }
    setRevision((value) => value + 1);
  }, [mode, session]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!session.active && !session.busy) session.request(initialSettings(mode));
      setRevision((value) => value + 1);
    });
    return () => cancelAnimationFrame(frame);
  }, [mode, session]);

  useEffect(() => {
    if (!session.busy || hold) return;
    const frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [hold, revision, session, step]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const context = canvasRef.current?.getContext("2d");
      if (context) paintMorph(context, size, active, view, time, mode, probe);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, mode, probe, size, time, view]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setVisible(entry.isIntersecting);
    });
    observer.observe(canvas);
    const blur = () => {
      release();
      setPlaying(false);
    };
    const hidden = () => {
      if (document.hidden) blur();
    };
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      observer.disconnect();
      release();
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [release]);

  useEffect(() => {
    if (!playing || reducedMotion || !visible) return;
    let frame = 0;
    let previous = 0;
    const animate = (now: number) => {
      if (previous === 0) previous = now;
      if (now - previous >= 33) {
        const dt = (now - previous) / 1000;
        previous = now;
        if (dt <= 60) setTime((current) => advanceTime(current * 5, dt, 5, reverse, loop) / 5);
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [loop, playing, reducedMotion, reverse, visible]);

  useEffect(() => {
    if (playing && !loop && (reverse ? time === 0 : time === 1)) setPlaying(false);
  }, [loop, playing, reverse, time]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const wheel = (event: WheelEvent) => {
      if (document.activeElement !== canvas || mode === "area") return;
      event.preventDefault();
      setView((current) => ({ ...current, camera: zoom(current.camera, -event.deltaY * 0.01) }));
    };
    canvas.addEventListener("wheel", wheel, { passive: false });
    return () => canvas.removeEventListener("wheel", wheel);
  }, [mode]);

  function apply() {
    resetOnPublish.current = true;
    session.request({ ...staged });
    setRevision((value) => value + 1);
  }
  function cancel() {
    session.cancel();
    resetOnPublish.current = false;
    setRevision((value) => value + 1);
  }
  function scrub(value: number) {
    setPlaying(false);
    setTime(clamp(value, 0, 1));
  }
  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || dragRef.current || ![0, 1, 2].includes(event.button)) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      pan: event.button !== 0 || event.shiftKey,
    };
  }
  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    if (event.pointerType === "mouse" && event.buttons === 0) {
      release(event.pointerId);
      return;
    }
    if (mode === "area") {
      const point = canvasPoint(event, event.currentTarget);
      setProbe({ u: clamp(point.x / size.width, 0, 1), v: clamp(point.y / size.height, 0, 1) });
    } else {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      setView((current) => ({
        ...current,
        camera: drag.pan ? pan(current.camera, dx, dy) : orbit(current.camera, dx, dy),
      }));
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
  }
  function keyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    let dx = 0;
    let dy = 0;
    if (key === "arrowleft") dx = -14;
    if (key === "arrowright") dx = 14;
    if (key === "arrowup") dy = -14;
    if (key === "arrowdown") dy = 14;
    if (dx || dy) {
      event.preventDefault();
      if (mode === "area")
        setProbe((current) => ({
          u: clamp(current.u + dx * 0.003, 0, 1),
          v: clamp(current.v + dy * 0.003, 0, 1),
        }));
      else
        setView((current) => ({
          ...current,
          camera: event.shiftKey ? pan(current.camera, dx, dy) : orbit(current.camera, dx, dy),
        }));
    } else if (key === "+" || key === "=" || key === "-") {
      event.preventDefault();
      setView((current) => ({ ...current, camera: zoom(current.camera, key === "-" ? -1 : 1) }));
    } else if (key === " " && !event.repeat) {
      event.preventDefault();
      if (!reducedMotion && mode !== "area" && active) setPlaying((value) => !value);
    } else if (key === "home" || key === "end") {
      event.preventDefault();
      scrub(key === "home" ? 0 : 1);
    } else if (key === "r") {
      event.preventDefault();
      scrub(0);
    } else if (key === "0") {
      event.preventDefault();
      setView((current) => ({ ...current, camera: defaultCamera() }));
    } else if (key === "escape") {
      event.preventDefault();
      release();
      setPlaying(false);
      cancel();
    }
  }
  const phases = [
    "Lấy mẫu nguồn/đích",
    "Đếm mẫu theo diện tích",
    "Lập random permutation",
    "Xếp điểm nguồn",
    "Xếp điểm đích",
    "Ghép theo hạng",
  ];
  const controls = {
    id,
    staged,
    setStaged,
    view,
    setView,
    apply,
    cancel,
    busy: session.busy,
    ready: !!active,
    activeCount: active?.settings.count ?? 0,
    playing,
    reducedMotion,
    setPlaying,
    time,
    scrub,
    reset: () => scrub(0),
    reverse,
    setReverse,
    loop,
    setLoop,
    probe,
    setProbe,
    area: mode === "area",
    hold,
    setHold,
    step,
    generation: mode === "generation",
  };
  return (
    <div data-particle-morph-mode={mode} data-particle-ready={Boolean(active)}>
      <MorphTransport {...controls} />
      <canvas
        ref={canvasRef}
        className="lab-canvas"
        style={{ height: view.compare ? "clamp(420px,58vw,540px)" : "clamp(320px,52vw,510px)" }}
        tabIndex={0}
        aria-label="Canvas Project 42: biến hình hạt"
        aria-describedby={id + "-hint"}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={(event) => release(event.pointerId)}
        onPointerCancel={(event) => release(event.pointerId)}
        onLostPointerCapture={(event) => release(event.pointerId)}
        onBlur={() => release()}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={keyDown}
      >
        Dùng các điều khiển và số liệu bên dưới để so sampling, ghép điểm và timeline. Canvas chỉ
        chạy CPU tối đa 4.096 mẫu.
      </canvas>
      {active && mode !== "area" && (
        <ReferenceStrip data={active} view={view} time={time} scrub={scrub} />
      )}
      {view.compare && mode !== "area" && (
        <p className="lab-fallback">
          A ghép ngẫu nhiên; B ghép các vị trí gần nhau theo thứ tự không gian. Hai ô dùng cùng bộ
          hạt, seed, thời điểm và góc nhìn. Chọn một ID để theo nó trong cả hai ô.
        </p>
      )}
      <details className={styles.options} open={mode !== "showcase" && mode !== "first"}>
        <summary>
          {mode === "area"
            ? "Đổi seed hoặc cách chọn tam giác"
            : "Đổi hình, chọn đường đi và theo dõi một hạt"}
        </summary>
        <MorphControls {...controls} />
      </details>
      <p id={id + "-hint"} className="lab-fallback">
        {mode === "area"
          ? "Kéo trên Canvas hoặc dùng các phím mũi tên để đổi u, v của điểm trắng. Nút Đặt lại trả điểm về vị trí ban đầu."
          : "Kéo để xoay góc nhìn; giữ Shift rồi kéo để dịch camera. Bạn cũng có thể dùng các phím mũi tên hoặc Shift + mũi tên. Khi Canvas có focus, cuộn hoặc nhấn +/− để thu phóng; phím 0 đặt lại camera. Space phát/dừng, Home/End về hai đầu, R về thời điểm 0, Esc dừng và hủy yêu cầu đang chuẩn bị."}
      </p>
      <p className={styles.status} role="status" aria-live="polite">
        {session.busy
          ? "Đang chuẩn bị: " +
            phases[session.phase] +
            (active ? ". Bạn vẫn đang xem bộ hạt trước." : ".")
          : session.error ||
            (active
              ? "Bộ hạt đã sẵn sàng. Đổi hình hoặc seed rồi bấm Áp dụng để rải bộ mới."
              : "Đang mở xưởng hạt…")}
      </p>
      {reducedMotion && (
        <p className="lab-fallback">
          {mode === "area"
            ? "Reduced motion đang bật. Thí nghiệm tĩnh: chỉ đổi điểm trắng khi bạn kéo chuột hoặc nhấn phím."
            : "Reduced motion đang bật: Play được vô hiệu hóa; bạn vẫn kéo timeline, đổi cấu hình và điều khiển camera bằng chuột hoặc bàn phím."}
        </p>
      )}
      {mode !== "area" && (
        <p className="lab-fallback">
          Mỗi lượt biến hình dài 5 giây. Khi cửa sổ mất focus, đồng hồ dừng lại. Các hạt đi theo
          đường tính sẵn chứ không hút hay va vào nhau.
        </p>
      )}
      <MorphReadout
        data={active}
        view={view}
        time={time}
        mode={mode}
        probe={probe}
        randomTravel={travel.random}
        spatialTravel={travel.spatial}
      />
    </div>
  );
}

export default function ParticleMorphStudioLab({ mode = "showcase" }: { mode?: string }) {
  const selected = morphMode(mode);
  return <Studio key={selected} mode={selected} />;
}
