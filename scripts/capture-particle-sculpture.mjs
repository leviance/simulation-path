// Authoring only: record the native OpenGL scene, never the smaller Canvas.
// No encoder, Node or Playwright is required to build the learner's C++ ZIP.
import { createHash } from "node:crypto";
import { readFile, mkdtemp, mkdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { PNG, jpegjs } from "playwright-core/lib/utilsBundle";
import { installShutdownHandlers, ProcessSupervisor } from "./process-supervisor.mjs";

const [binary, encoder = "ffmpeg", ...extra] = process.argv.slice(2);
if (!binary || extra.length)
  throw Error(
    "Usage: node scripts/capture-particle-sculpture.mjs <project_42_final> [ffmpeg executable]",
  );
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scratch = path.join(repo, ".validation");
await mkdir(scratch, { recursive: true });
const frames = await mkdtemp(path.join(scratch, "p42-film-"));
const published = path.join(repo, "public/field-notes/particle-sculpture");
const frame = (index) => path.join(frames, "frame-" + String(index).padStart(3, "0") + ".png");
const supervisor = new ProcessSupervisor();
const removeHandlers = installShutdownHandlers(supervisor, "record Project 42");
const settings = [
  "--hidden",
  "--beauty",
  "--count",
  "1000003",
  "--seed",
  "42",
  "--source",
  "shell",
  "--target",
  "kestrel",
];
const movie = "vo-oc-den-kestrel.webm";
const random = "ngau-nhien.png";
const fingerprints = new Set();

// Both full FFmpeg and the small encoder bundled with Playwright accept MJPEG.
// Feed one framebuffer at a time with backpressure; never retain a whole film in RAM.
async function* captureStream() {
  for (let i = 0; i <= 120; i++) {
    const png = await readFile(frame(i));
    fingerprints.add(createHash("sha256").update(png).digest("hex"));
    const image = PNG.sync.read(png);
    if (image.width !== 960 || image.height !== 540)
      throw Error("Wrong capture size at frame " + i);
    yield jpegjs.encode(image, 94).data;
  }
}

try {
  const native = async (args, label) => {
    const child = supervisor.start({
      command: path.resolve(binary),
      args: [...settings, ...args],
      cwd: repo,
      env: process.env,
      timeoutMs: 45_000,
      stdio: ["ignore", "pipe", "inherit"],
    });
    let report = "";
    child.stdout.on("data", (part) => {
      report = (report + part.toString()).slice(-8192);
    });
    await supervisor.wait(child, { label, timeoutMs: 45_000 });
    if (!/ACTIVE N=1000003 GEN=1[^\n]*drawn=1000003\b/.test(report))
      throw Error("Native capture did not confirm a single generation and full draw: " + report);
    console.log(report.trim());
  };
  await native(
    ["--matching", "spatial", "--strip", frames],
    "one native generation across the timeline",
  );
  await native(
    ["--matching", "random", "--t", "0.5", "--frames", "2", "--capture", path.join(frames, random)],
    "random correspondence at the identical midpoint",
  );
  const ffmpeg = supervisor.start({
    command: encoder,
    cwd: frames,
    env: process.env,
    maxRuntimeMs: 90_000,
    args: [
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-c:v",
      "mjpeg",
      "-framerate",
      "24",
      "-i",
      "pipe:0",
      "-an",
      "-c:v",
      "libvpx",
      "-pix_fmt",
      "yuv420p",
      "-threads",
      "1",
      "-deadline",
      "realtime",
      "-cpu-used",
      "5",
      "-b:v",
      "1800k",
      "-f",
      "webm",
      movie,
    ],
    stdio: ["pipe", "inherit", "inherit"],
  });
  await Promise.all([
    pipeline(Readable.from(captureStream()), ffmpeg.stdin),
    supervisor.wait(ffmpeg, { label: "encode native film", timeoutMs: 85_000 }),
  ]);
  if (fingerprints.size < 100) throw Error("The captured timeline is almost still or incomplete.");
  const clip = await readFile(path.join(frames, movie));
  if (clip.readUInt32BE(0) !== 0x1a45dfa3 || clip.length > 5 * 1024 * 1024)
    throw Error("Invalid WebM or media budget exceeded");
  const different = PNG.sync.read(await readFile(path.join(frames, random)));
  if (different.width !== 960 || different.height !== 540)
    throw Error("A/B views must have equal size");
  // Publish only after the entire recording is complete. Vite never sees an open SDL file.
  await mkdir(published, { recursive: true });
  for (const [from, name] of [
    [frame(0), "vo-oc.png"],
    [frame(60), "chuyen-hinh.png"],
    [frame(120), "kestrel.png"],
    [path.join(frames, random), random],
    [path.join(frames, movie), movie],
  ])
    await rename(from, path.join(published, name));
  console.log(
    "Published 121 native frames at 24 fps and 4 reference stills; WebM " +
      (await stat(path.join(published, movie))).size +
      " bytes.",
  );
} finally {
  removeHandlers();
  await supervisor.stopAll();
  if (path.dirname(frames) !== scratch || !path.basename(frames).startsWith("p42-film-"))
    throw Error("Unexpected temporary capture directory");
  await rm(frames, { recursive: true, force: true });
}
