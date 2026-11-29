"use client";

import { useEffect, useRef, useState } from "react";
import { LabControls } from "./lab-controls";
import styles from "./native-gallery.module.css";

const seconds = (time: number) => time.toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " s";

export function NativeClip({
  src,
  poster,
  label,
  describedBy,
  ready,
  onError,
}: {
  src: string;
  poster: string;
  label: string;
  describedBy: string;
  ready: boolean;
  onError: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null),
    viewer = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null),
    recording = useRef<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false),
    [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0),
    [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const player = video.current;
    const changed = () => setExpanded(document.fullscreenElement === viewer.current);
    document.addEventListener("fullscreenchange", changed);
    return () => {
      document.removeEventListener("fullscreenchange", changed);
      request.current?.abort();
      request.current = null;
      player?.pause();
      if (recording.current) URL.revokeObjectURL(recording.current);
      recording.current = null;
    };
  }, []);
  const togglePlayback = async () => {
    const clip = video.current;
    if (!clip || !ready || request.current) return;
    setNotice("");
    if (!clip.paused) {
      clip.pause();
      return;
    }
    // These short field recordings are small. Load only the selected clip,
    // on demand: Vinext can serve static WebM without HTTP byte ranges, in
    // which case even a fully buffered URL is not seekable in Chromium.
    if (!recording.current) {
      const pending = new AbortController();
      request.current = pending;
      setLoading(true);
      const timer = setTimeout(() => pending.abort(), 15000);
      try {
        const response = await fetch(src, { signal: pending.signal });
        if (!response.ok) throw new Error("Video unavailable");
        const blob = await response.blob();
        if (request.current !== pending || video.current !== clip) return;
        recording.current = URL.createObjectURL(blob);
        clip.src = recording.current;
      } catch {
        if (video.current === clip && request.current === pending) onError();
        return;
      } finally {
        clearTimeout(timer);
        if (request.current === pending) {
          request.current = null;
          if (video.current === clip) setLoading(false);
        }
      }
    }
    if (clip.ended) clip.currentTime = 0;
    try {
      await clip.play();
    } catch (error) {
      if (video.current === clip && !(error instanceof DOMException && error.name === "AbortError"))
        setNotice("Không khởi động được trình phát. Bạn có thể mở video gốc.");
    }
  };
  const fullscreen = async () => {
    try {
      if (document.fullscreenElement === viewer.current) await document.exitFullscreen();
      else await viewer.current?.requestFullscreen();
    } catch {
      setNotice("Trình duyệt không cho mở toàn màn hình. Bạn có thể mở video gốc.");
    }
  };
  return (
    <div ref={viewer} className={styles.clip}>
      <LabControls title="Phát video" disabled={!ready}>
        <button type="button" onClick={togglePlayback} disabled={loading}>
          {loading ? "Đang tải video…" : playing ? "Tạm dừng video" : "Phát video"}
        </button>
        <label>
          Vị trí phát
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={position}
            disabled={!duration}
            aria-valuetext={seconds(position) + " trên " + seconds(duration)}
            onChange={(event) => {
              const next = event.currentTarget.valueAsNumber;
              if (video.current && duration) {
                video.current.currentTime = next;
                setPosition(next);
              }
            }}
          />
          <output aria-hidden="true" aria-live="off">
            {seconds(position)}
            {duration > 0 && " / " + seconds(duration)}
          </output>
        </label>
        {ready && document.fullscreenEnabled && (
          <button type="button" aria-pressed={expanded} onClick={fullscreen}>
            {expanded ? "Thoát toàn màn hình" : "Toàn màn hình"}
          </button>
        )}
        <a href={src} target="_blank" rel="noreferrer">
          Mở video gốc
        </a>
      </LabControls>
      {notice && (
        <p role="status" className="lab-hint">
          {notice}
        </p>
      )}
      <video
        ref={video}
        playsInline
        muted
        preload="none"
        poster={poster}
        width="800"
        height="450"
        aria-label={label}
        aria-describedby={describedBy}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onDurationChange={(event) => {
          const n = event.currentTarget.duration;
          setDuration(Number.isFinite(n) && n > 0 ? n : 0);
        }}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onError={onError}
      />
    </div>
  );
}
