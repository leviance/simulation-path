// Authoring only: publish frames and cell counts from one SDL executable.
// The website never calls this script and the C++ ZIP does not require Node.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { installShutdownHandlers, ProcessSupervisor } from "./process-supervisor.mjs";

const [exe, ...extra] = process.argv.slice(2);
if (!exe || extra.length)
  throw Error("Usage: node scripts/capture-sand-sluice.mjs <project_46_final>");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stagingRoot = path.join(root, ".validation");
await mkdir(stagingRoot, { recursive: true });
const dir = await mkdtemp(path.join(stagingRoot, "p46-gate-roll-"));
const gallery = path.join(root, "public/field-notes/sand-sluice");
const supervisor = new ProcessSupervisor();
const release = installShutdownHandlers(supervisor, "P46 sluice capture");
const deadline = Date.now() + 65_000;
const seed = 46,
  width = 512,
  height = 320,
  middleTick = 110,
  lateTick = 480;
const pngs = new Map();

async function record(tick, open, file) {
  const timeoutMs = Math.min(14_000, deadline - Date.now());
  if (timeoutMs <= 0) throw Error("P46 capture reached its total time budget");
  const args = [
    "--hidden",
    "--clean",
    "--preset",
    "0",
    "--seed",
    String(seed),
    "--ticks",
    String(tick),
  ];
  if (open) args.push("--open-gate");
  if (file) args.push("--capture", path.join(dir, file));
  const child = supervisor.start({
    command: path.resolve(exe),
    args,
    cwd: dir,
    env: process.env,
    timeoutMs,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  for (const channel of [child.stdout, child.stderr])
    channel.on("data", (chunk) => {
      output = (output + chunk.toString()).slice(-12000);
    });
  try {
    await supervisor.wait(child, {
      label: "sluice tick " + tick + (open ? " open" : " closed"),
      timeoutMs,
    });
  } catch (error) {
    throw Error(output || "Native capture failed", { cause: error });
  }
  const line = output.split(/\r?\n/).find((s) => s.startsWith("RUNTIME "));
  assert.ok(line, "No C++ frame report: " + output);
  const number = (key) => {
    const match = new RegExp("\\b" + key + "=(\\d+)\\b").exec(line);
    assert.ok(match, "C++ did not report " + key);
    return Number(match[1]);
  };
  assert.ok(number("frames") > 0);
  assert.equal(number("allocated"), width * height);
  assert.equal(number("drawn_cells"), width * height);
  assert.equal(number("gate_open"), Number(open));
  assert.equal(number("ticks"), tick);
  if (file) {
    const bytes = await readFile(path.join(dir, file));
    assert.ok(
      bytes.length > 1500 &&
        bytes.length < 5 * 1024 * 1024 &&
        bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
    );
    assert.ok(bytes.readUInt32BE(16) >= 960 && bytes.readUInt32BE(20) >= 540);
    pngs.set(file, createHash("sha256").update(bytes).digest("hex"));
  }
  return {
    tick,
    gateOpen: open,
    sand: number("sand"),
    water: number("water"),
    walls: number("walls"),
    basinWater: number("basin_water"),
    checksum: number("checksum"),
  };
}

try {
  // The controls at tick zero and at the same late tick distinguish the edit
  // itself from water that really travelled through the channel.
  const initial = await record(0, false, "cua-dong.png");
  const opened = await record(0, true);
  const stream = await record(middleTick, true, "dong-chay.png");
  const basin = await record(lateTick, true, "be-lang.png");
  const sealed = await record(lateTick, false);
  assert.equal(initial.basinWater, 0);
  assert.equal(opened.basinWater, 0);
  assert.equal(sealed.basinWater, 0);
  assert.ok(opened.walls < initial.walls && opened.checksum !== initial.checksum);
  assert.equal(sealed.walls, initial.walls);
  for (const trial of [opened, stream, basin, sealed]) {
    assert.equal(trial.sand, initial.sand);
    assert.equal(trial.water, initial.water);
  }
  assert.equal(stream.walls, opened.walls);
  assert.equal(basin.walls, opened.walls);
  assert.ok(basin.basinWater > stream.basinWater && stream.checksum !== opened.checksum);
  assert.equal(new Set(pngs.values()).size, 3, "Three different simulation frames required");
  const notes = {
    width,
    height,
    seed,
    order: "alternating",
    initial,
    opened,
    stream,
    basin,
    sealed,
  };
  await writeFile(path.join(dir, "observations.json"), JSON.stringify(notes, null, 2) + "\n");
  await mkdir(gallery, { recursive: true });
  for (const filename of pngs.keys())
    await rename(path.join(dir, filename), path.join(gallery, filename));
  await rename(
    path.join(dir, "observations.json"),
    path.join(root, "course/projects/p46/observations.json"),
  );
  for (const [name, row] of Object.entries({ initial, opened, stream, basin, sealed }))
    console.log(
      name +
        ": tick " +
        row.tick +
        ", water " +
        row.water +
        ", downstream " +
        row.basinWater +
        ", checksum " +
        row.checksum,
    );
} finally {
  release();
  await supervisor.stopAll();
  if (path.dirname(dir) === stagingRoot && path.basename(dir).startsWith("p46-gate-roll-"))
    await rm(dir, { recursive: true, force: true });
}
