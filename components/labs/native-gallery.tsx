"use client";

import { LabControls } from "@/components/labs/lab-controls";
import { useId, useState } from "react";
import type { NativeTake } from "@/course/labs/types";
import { useClientReady } from "@/components/use-client-ready";
import styles from "./native-gallery.module.css";
import { LabHeading } from "./lab-heading";
import { NativeClip } from "./native-clip";

// Only the selected recording enters the DOM. Changing views stops playback.
export function NativeGallery({
  title,
  takes,
  directory,
  overview,
}: {
  title: string;
  takes: NativeTake[];
  directory: string;
  overview: boolean;
}) {
  const [index, setIndex] = useState(0);
  const ready = useClientReady();
  const [failed, setFailed] = useState<string | null>(null);
  const descriptionId = useId();
  const take = takes[index];
  const poster = directory + "/" + take.poster;
  const video = take.video && directory + "/" + take.video;
  return (
    <section
      className={styles.gallery}
      aria-label={title}
      data-lab-ui=""
      data-native-media=""
      data-ready={ready}
    >
      <LabHeading
        label="TỪ CHƯƠNG TRÌNH C++/SDL3"
        title={title}
        titleId={overview ? "project-demo-title" : undefined}
        description="Đây là hình ghi từ chương trình C++. Các nút nằm trong hình là một phần của bản ghi; để trực tiếp đổi tham số hoặc di chuyển, hãy chạy mã nguồn đi kèm."
      />
      {takes.length > 1 && (
        <LabControls title="Chọn cảnh">
          {takes.map((item, i) => (
            <button
              key={item.poster}
              type="button"
              disabled={!ready}
              aria-pressed={index === i}
              onClick={() => {
                setIndex(i);
                setFailed(null);
              }}
            >
              {item.title}
            </button>
          ))}
        </LabControls>
      )}
      <figure>
        {video && failed !== video ? (
          <NativeClip
            key={video}
            ready={ready}
            poster={poster}
            label={take.title}
            describedBy={descriptionId}
            src={video}
            onError={() => setFailed(video)}
          />
        ) : take.landmark ? (
          <div className={styles.markedStill}>
            <img src={poster} width="800" height="450" loading="lazy" alt={take.alt} />
            <span
              className={styles.landmark}
              data-native-landmark=""
              aria-hidden="true"
              style={{ left: `${100 * take.landmark.u}%`, top: `${100 * take.landmark.v}%` }}
            />
          </div>
        ) : (
          <img src={poster} width="800" height="450" loading="lazy" alt={take.alt} />
        )}
        <figcaption id={video ? descriptionId : undefined} aria-live="polite" aria-atomic="true">
          <span>
            {take.source} · {video && failed !== video ? "Video không lời" : "Ảnh chụp"}
          </span>
          <strong>{take.title}</strong>
          <p>{take.caption}</p>
          {video && failed !== video && <p className={styles.srOnly}>{take.alt}</p>}
          {video && failed === video && (
            <p role="status">Không phát được video. Bạn vẫn có thể xem ảnh chụp từ lượt ghi này.</p>
          )}
          <a href={poster} target="_blank" rel="noreferrer">
            Mở ảnh gốc<span className={styles.srOnly}> (tab mới)</span> ↗
          </a>
          {video && failed === video && <a href={video}>Mở video gốc</a>}
        </figcaption>
      </figure>
    </section>
  );
}
