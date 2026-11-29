// Read two bounded runs of the real viewer. This authoring tool never generates positions.
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ProcessSupervisor, installShutdownHandlers } from "./process-supervisor.mjs";

const [executable, ...extra] = process.argv.slice(2);
if (!executable || extra.length)
  throw Error("Usage: node scripts/record-orbital-probe.mjs <project_45_final>");
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const total = 1_000_003,
  seed = 12345;
const flags = [
  "--hidden",
  "--orbital",
  "1s",
  "--debug",
  "--face",
  "--count",
  String(total),
  "--seed",
  String(seed),
  "--seconds",
  "4",
];
const p = new ProcessSupervisor(),
  finish = installShutdownHandlers(p, "orbital probe");
const numberAt = (line, name) => {
  const m = new RegExp("\\b" + name + "=([^\\s]+)").exec(line);
  assert.ok(m && Number.isFinite(Number(m[1])), "Missing numeric counter: " + name);
  return Number(m[1]);
};
async function readProbe(section) {
  const args = section ? [...flags, "--section", "z"] : flags;
  const child = p.start({
    command: path.resolve(executable),
    args,
    cwd: repo,
    timeoutMs: 15_000,
    stdio: ["ignore", "pipe", "inherit"],
  });
  let log = "";
  child.stdout.on("data", (x) => {
    log = (log + x.toString()).slice(-24000);
  });
  await p.wait(child, { label: section ? "1s section" : "1s full", timeoutMs: 15_000 });
  const sample = log.split(/\r?\n/).find((x) => x.startsWith("SAMPLE pane=0 orbital=1s ")),
    draw = log.split(/\r?\n/).find((x) => x.startsWith("DRAW_WORKLOAD "));
  assert.ok(
    sample && draw && /probe_state=current\b/.test(sample),
    "No completed native measurement: " + log,
  );
  assert.match(draw, /probe_center=0,0,0\b/);
  assert.equal(numberAt(draw, "clip_axis"), section ? 2 : -1);
  assert.equal(numberAt(draw, "clip_offset"), 0);
  const halfWidth = numberAt(draw, "slice_halfwidth");
  if (section) assert.ok(halfWidth > 0);
  else assert.ok(halfWidth < 0);
  for (const key of [
    "requested",
    "generated",
    "accepted",
    "submitted",
    "probe_examined",
    "probe_accepted",
  ])
    assert.equal(numberAt(sample, key), total, key);
  assert.equal(numberAt(sample, "probe_invalid"), 0);
  assert.equal(numberAt(sample, "seed"), seed);
  const histogram = /\bradial_bins=([\d,]+)/.exec(sample)?.[1].split(",").map(Number);
  assert.ok(histogram?.length === 16 && histogram.every((n) => Number.isSafeInteger(n) && n >= 0));
  assert.equal(
    histogram.reduce((sum, n) => sum + n, 0),
    total,
  );
  const visible = numberAt(sample, "probe_visible"),
    inSphere = numberAt(sample, "probe_in_region"),
    intersection = numberAt(sample, "probe_intersection"),
    radius = numberAt(draw, "probe_radius"),
    rMax = numberAt(sample, "rMax");
  for (const v of [visible, inSphere, intersection])
    assert.ok(Number.isSafeInteger(v) && v > 0 && v <= total);
  assert.ok(intersection <= inSphere && intersection <= visible && radius > 0 && radius < rMax);
  return { radius, rMax, halfWidth, histogram, view: { visible, inSphere, intersection } };
}
try {
  const full = await readProbe(false),
    cut = await readProbe(true);
  assert.equal(full.view.visible, total);
  assert.equal(full.view.inSphere, full.view.intersection);
  assert.equal(cut.rMax, full.rMax);
  assert.equal(cut.radius, full.radius);
  assert.deepEqual(cut.histogram, full.histogram, "Clipping must not change the radial histogram");
  assert.equal(
    cut.view.inSphere,
    full.view.inSphere,
    "The display cut must not change region membership",
  );
  assert.ok(
    cut.view.visible < total && cut.view.intersection < full.view.inSphere,
    "The cut must really remove visible samples",
  );
  const notes = {
    orbital: "1s",
    seed,
    accepted: total,
    rMax: full.rMax,
    probeRadius: full.radius,
    sectionHalfWidth: cut.halfWidth,
    whole: full.view,
    sectionZ: cut.view,
  };
  const validation = path.join(repo, ".validation");
  await mkdir(validation, { recursive: true });
  const dir = await mkdtemp(path.join(validation, "p45-probe-"));
  try {
    await writeFile(path.join(dir, "probe.json"), JSON.stringify(notes, null, 2) + "\n");
    await rename(
      path.join(dir, "probe.json"),
      path.join(repo, "course/projects/p45/observations.json"),
    );
  } finally {
    if (path.dirname(dir) === validation && path.basename(dir).startsWith("p45-probe-"))
      await rm(dir, { recursive: true, force: true });
  }
  console.log("Measured native full / section:", notes);
} finally {
  finish();
  await p.stopAll();
}
