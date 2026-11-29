// Record the learner's real compute renderer. This authoring tool and its Node
// dependencies are not needed to build or use the standalone C++ project.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "playwright-core/lib/utilsBundle";
import { installShutdownHandlers, ProcessSupervisor } from "./process-supervisor.mjs";

const [executable, ...extra] = process.argv.slice(2);
if (!executable || extra.length)
  throw Error("Usage: node scripts/capture-mandelbulb-expedition.mjs <project_43_final>");
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scratch = path.join(repo, ".validation");
await mkdir(scratch, { recursive: true });
const staging = await mkdtemp(path.join(scratch, "p43-field-notes-"));
const published = path.join(repo, "public/field-notes/mandelbulb-expedition");
const width = 960,
  height = 540,
  samplesPerPixel = 4;
const artwork = [
  ["overview", "toan-canh.png", "overview", "beauty", 8],
  ["ridge", "go-da-chon.png", "ridge", "beauty", 8],
  ["fold", "nep-gap.png", "fold", "beauty", 8],
  ["steps", "buoc-tia.png", "fold", "steps", 8],
  ["orbits", "vong-lap.png", "fold", "orbits", 8],
  ["power6", "power-6.png", "overview", "beauty", 6],
];
const counterKeys = [
  "samples",
  "hits",
  "miss",
  "budget",
  "inside",
  "invalid",
  "raySteps",
  "orbitIterations",
];
const measurements = {};
const fingerprints = new Set();
const supervisor = new ProcessSupervisor();
const release = installShutdownHandlers(supervisor, "record Mandelbulb expedition");
const deadline = Date.now() + 180_000;

try {
  for (const [label, file, pose, view, power] of artwork) {
    const timeoutMs = Math.min(40_000, deadline - Date.now());
    if (timeoutMs <= 0) throw Error("Native recording reached its total deadline");
    const target = path.join(staging, file);
    const child = supervisor.start({
      command: path.resolve(executable),
      cwd: repo,
      env: process.env,
      timeoutMs,
      args: [
        "--hidden",
        "--pose",
        pose,
        "--view",
        view,
        "--power",
        String(power),
        "--samples",
        String(samplesPerPixel),
        "--export",
        target,
      ],
      stdio: ["ignore", "pipe", "inherit"],
    });
    let log = "";
    child.stdout.on("data", (chunk) => {
      log = (log + chunk.toString()).slice(-12000);
    });
    await supervisor.wait(child, { label: file, timeoutMs });
    const line = log.split(/\r?\n/).find((item) => item.startsWith("IMAGE 960x540 complete=1 "));
    assert.ok(line, file + ": no completed 960×540 generation: " + log);
    const facts = Object.fromEntries(
      [...line.matchAll(/\b(\w+)=(\d+)\b/g)].map((m) => [m[1], Number(m[2])]),
    );
    assert.ok(facts.generation >= 1);
    const counts = Object.fromEntries(
      counterKeys.map((key) => {
        assert.ok(Number.isSafeInteger(facts[key]) && facts[key] >= 0, file + ": missing " + key);
        return [key, facts[key]];
      }),
    );
    assert.equal(counts.samples, width * height * samplesPerPixel);
    assert.equal(
      counts.hits + counts.miss + counts.budget + counts.inside + counts.invalid,
      counts.samples,
    );
    assert.ok(
      counts.hits > 0 && counts.invalid === 0 && counts.raySteps > 0 && counts.orbitIterations > 0,
      file,
    );
    const bytes = await readFile(target);
    const frame = PNG.sync.read(bytes);
    assert.equal(frame.width, width);
    assert.equal(frame.height, height);
    assert.ok(bytes.length > 1024 && bytes.length < 5 * 1024 * 1024);
    fingerprints.add(createHash("sha256").update(bytes).digest("hex"));
    const picked =
      /^PROBE x=(\d+) y=(\d+) samples=(\d+) raySteps=(\d+) orbitIterations=(\d+) stopMask=(\d+)/m.exec(
        log,
      );
    assert.ok(picked, file + ": no GPU centre-pixel readback");
    const [x, y, n, raySteps, orbitIterations, stopMask] = picked.slice(1).map(Number);
    assert.deepEqual([x, y, n], [480, 270, samplesPerPixel]);
    assert.ok(
      Number.isSafeInteger(raySteps) && Number.isSafeInteger(orbitIterations) && stopMask > 0,
    );
    measurements[label] = {
      file,
      pose,
      view,
      power,
      counts,
      probe: { x, y, samples: n, raySteps, orbitIterations, stopMask },
    };
    console.log(file + ": " + line);
  }
  assert.equal(fingerprints.size, artwork.length, "The six native images must be different");
  for (const mode of ["steps", "orbits"]) {
    assert.deepEqual(
      measurements[mode].counts,
      measurements.fold.counts,
      "A diagnostic may only change the displayed data, not the camera or work",
    );
    assert.deepEqual(measurements[mode].probe, measurements.fold.probe);
  }
  assert.notEqual(
    measurements.power6.counts.hits,
    measurements.overview.counts.hits,
    "Changing the power should alter actual rays, not just their colour",
  );
  // Keep one source for the measured numbers. MDX imports this JSON at build time.
  const notes = "observations.json";
  await writeFile(
    path.join(staging, notes),
    JSON.stringify({ width, height, samplesPerPixel, views: measurements }, null, 2) + "\n",
  );
  // Vite may already watch public/. Move only closed, fully verified outputs.
  await mkdir(published, { recursive: true });
  for (const [, name] of artwork)
    await rename(path.join(staging, name), path.join(published, name));
  await rename(path.join(staging, notes), path.join(repo, "course/projects/p43", notes));
  console.log("Published six native frames and their measured ray/orbit counters.");
} finally {
  release();
  await supervisor.stopAll();
  if (path.dirname(staging) !== scratch || !path.basename(staging).startsWith("p43-field-notes-"))
    throw Error("Unexpected staging path");
  await rm(staging, { recursive: true, force: true });
}
