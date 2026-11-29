// Optional native acceptance, one ZIP at a time. Never configures an author's checkout.
import assert from "node:assert/strict";
import path from "node:path";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { loadProjectCatalog, workspace } from "./project-catalog.mjs";
import { installShutdownHandlers, ProcessSupervisor } from "./process-supervisor.mjs";
import { replayLesson, snapshot, textAt, workPaths } from "./voxel-workbook-replay.mjs";
import { hasGuidedWorkFiles, workbookOption } from "../lib/voxel-workbook.ts";

const [id, sdlDirectory] = process.argv.slice(2);
const option = workbookOption(id);
const project = loadProjectCatalog().find((p) => p.id === id && hasGuidedWorkFiles(p.id));
if (!project || !sdlDirectory || !existsSync(path.join(sdlDirectory, "SDL3Config.cmake")))
  throw Error(
    "Usage: node --experimental-strip-types scripts/verify-voxel-workbook.mjs <11|31|32|35|38|42|43|45|46|52..64> <installed SDL3 3.4.8 CMake directory>",
  );
const sdl = realpathSync(sdlDirectory);
const archive = path.join(workspace, "public", "downloads", project.sourceDirectory + ".zip");
const lessonDir = path.join(workspace, "content", project.slug);
const lessons = readdirSync(lessonDir)
  .filter((file) => file.endsWith(".mdx"))
  .sort();
const sandbox = path.resolve(workspace, ".validation");
mkdirSync(sandbox, { recursive: true });
const scratch = mkdtempSync(path.join(sandbox, "workbook-" + id + "-"));
const supervisor = new ProcessSupervisor();
const release = installShutdownHandlers(supervisor, "voxel learner verification");
const deadline = Date.now() + 4 * 60_000;
const target = "project_" + id;
const win = process.platform === "win32";
async function run(command, args, label, timeout = 40_000, allowedExitCodes = [0]) {
  const timeoutMs = Math.min(timeout, deadline - Date.now());
  if (timeoutMs <= 0) throw Error("Project verification deadline reached");
  const child = supervisor.start({
    command,
    args,
    cwd: scratch,
    timeoutMs,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let tail = "";
  for (const pipe of [child.stdout, child.stderr])
    pipe.on("data", (chunk) => {
      tail = (tail + chunk.toString()).slice(id === "45" ? -16000 : -5000);
    });
  try {
    await supervisor.wait(child, { label, timeoutMs, allowedExitCodes });
    return tail;
  } catch (err) {
    throw Error(label + "\n" + tail, { cause: err });
  }
}
const configure = (dir, conf) =>
  run(
    "cmake",
    [
      "-S",
      ".",
      "-B",
      dir,
      "-D" + option + "=ON",
      "-DCOURSE_USE_INSTALLED_SDL3=ON",
      "-DSDL3_DIR=" + sdl,
      "-DCMAKE_BUILD_TYPE=" + conf,
    ],
    "configure " + conf,
  );
const build = (dir, conf, suffix) =>
  run(
    "cmake",
    ["--build", dir, "--config", conf, "--target", target + suffix, "--parallel", "1"],
    "build " + suffix,
  );
const workDir = path.join(scratch, "work");
try {
  await run("cmake", ["-E", "tar", "xf", archive], "extract ZIP");
  assert.ok(!existsSync(workDir), "ZIP should never include a learner's work");
  await configure("build-work", "Release");
  const multi = /CMAKE_CONFIGURATION_TYPES:[^=]*=.+/m.test(
    textAt(path.join(scratch, "build-work"), "CMakeCache.txt"),
  );
  const app = path.join(
    scratch,
    "build-work",
    multi ? "Release" : "",
    target + "_work" + (win ? ".exe" : ""),
  );
  const learner = snapshot(workDir);
  let previous = snapshot(path.join(scratch, "starter"));
  assert.deepEqual(learner, previous);
  await build("build-work", "Release", "_work");
  const flags =
    id === "38"
      ? ["--count", "257", "--scene", "coast", "--capture", path.join(scratch, "work-smoke.png")]
      : id === "45"
      ? ["--hidden", "--seconds", "1", "--count", "4097"]
      : id === "46"
        ? ["--hidden", "--seconds", "0.15"]
        : ["52", "53", "54"].includes(id)
          ? ["--frames", "3"]
          : ["--smoke"];
  if (id === "53" || id === "54") flags.push("--hidden");
  const observed =
    id === "38"
      ? /coast seed=38 drawn=(?:0|257) ticks=272/
      : id === "45"
      ? /RENDER frames=[1-9]\d*\b/
      : id === "46"
        ? /RUNTIME frames=[1-9]\d*\b/
        : option === "COURSE_WORKBOOK"
          ? /SDL smoke PASS|Completed 3 frame|"frames":3|frames=3/
          : /PASS native frame:/;
  assert.match(await run(app, flags, "starter", 15000), observed);
  for (const [index, file] of lessons.entries()) {
    const step = index + 1;
    const changed = workPaths(textAt(lessonDir, file), id, step);
    const after = snapshot(path.join(scratch, "checkpoints", String(step).padStart(2, "0")));
    replayLesson(learner, previous, after, changed);
    for (const name of changed) writeFileSync(path.join(workDir, name), learner.get(name) + "\n");
    if (step === 1) {
      // A second configure must not silently replace today's edits with starter.
      await configure("build-work", "Release");
      assert.deepEqual(snapshot(workDir), learner);
    }
    await build("build-work", "Release", "_work");
    const smoke = await run(app, flags, "run learner step " + step, 15_000);
    assert.match(smoke, observed);
    if (id === "38") assert.match(smoke, /drawn=257 ticks=272/);
    if (id === "58" && step === 1) assert.match(smoke, /1 blocks, 6 quads/);
    if (id === "46" && step >= 7) assert.match(smoke, /allocated=163840 drawn_cells=163840\b/);
    console.log(id + "." + step + " " + smoke.trim().split("\n").at(-1));
    previous = after;
  }
  assert.deepEqual(snapshot(workDir), snapshot(path.join(scratch, "final")));
  if (id === "35") {
    // Launch the learner executable, not the bundled final target, to exercise its actual GLSL.
    const gpu = await run(app, ["--verify"], "work/ shadow map and shader reload", 20_000);
    assert.match(gpu, /raised ship shadows its floor anchor: 1/);
    assert.match(gpu, /camera orbit leaves every shadow texel unchanged: 1/);
    assert.match(gpu, /moving the lamp frees the old floor anchor: 1/);
    assert.match(gpu, /corrected shader replaces prior program: 1/);
    console.log("35: GPU shadow probes and hot reload passed in the learner executable.");
  }
  if (id === "42") {
    // An odd, non-workgroup-aligned count in the reconstructed learner executable.
    const gpu = await run(
      app,
      ["--hidden", "--count", "1027", "--verify"],
      "work/ morph GPU readback",
      30_000,
    );
    assert.match(gpu, /GPU MORPH PASS N=1027\b/);
    assert.match(gpu, /tail=INTACT/);
    console.log("42: GPU endpoints, IDs and tail verified in the learner executable.");
  }
  if (id === "43") {
    const gpu = await run(
      app,
      ["--hidden", "--verify", "--samples", "1"],
      "work/ fractal field, image and GPU ray checks",
      30_000,
    );
    assert.match(gpu, /completeReadback=1/);
    assert.match(gpu, /IMAGE 960x540 complete=1 generation=\d+ samples=518400\b/);
    console.log(
      "43: the learner's actual shader passed the GPU field, ray and complete-image checks.",
    );
  }
  if (id === "45") {
    const gpu = await run(
      app,
      ["--hidden", "--verify", "--orbital", "3dz2", "--count", "1000003"],
      "work/ orbital distribution, GPU pipeline and published image",
      40_000,
    );
    assert.match(gpu, /Atomic GPU verification passed:[^\n]+maximumN=1000003/);
    const cloud = gpu.split(/\r?\n/).find((line) => line.startsWith("SAMPLE pane=0 orbital=3dz2 "));
    assert.ok(cloud, "Expected the published 3dz2 cloud, not a verification fixture");
    for (const name of [
      "requested",
      "generated",
      "accepted",
      "submitted",
      "probe_examined",
      "probe_accepted",
    ])
      assert.match(cloud, new RegExp("\\b" + name + "=1000003\\b"));
    assert.match(cloud, /probe_state=current\b/);
    assert.match(cloud, /probe_invalid=0\b/);
    console.log("45: the learner's GPU sampler, probe and draw all used 1,000,003 records.");
  }
  if (id === "46") {
    const notes = JSON.parse(
      readFileSync(path.join(workspace, "course/projects/p46/observations.json"), "utf8"),
    );
    for (const reference of [notes.sealed, notes.basin]) {
      const args = [
        "--hidden",
        "--preset",
        "0",
        "--seed",
        String(notes.seed),
        "--ticks",
        String(reference.tick),
      ];
      if (reference.gateOpen) args.push("--open-gate");
      const output = await run(app, args, "work/ sluice: closed vs open", 16000);
      const report = output.split(/\r?\n/).find((line) => line.startsWith("RUNTIME "));
      assert.ok(report, "The learner's C++ app must actually render a frame");
      for (const [name, expected] of Object.entries({
        ticks: reference.tick,
        gate_open: Number(reference.gateOpen),
        basin_water: reference.basinWater,
        sand: reference.sand,
        water: reference.water,
        walls: reference.walls,
        checksum: reference.checksum,
        drawn_cells: notes.width * notes.height,
      }))
        assert.match(report, new RegExp("\\b" + name + "=" + expected + "\\b"));
    }
    console.log(
      "46: learner executable reproduced both the sealed and open gate trial at the same tick.",
    );
  }
  for (const conf of ["Release", "Debug"]) {
    const dir = conf === "Release" || multi ? "build-work" : "build-work-debug";
    if (dir !== "build-work") await configure(dir, conf);
    await build(dir, conf, "_tests");
    assert.match(
      await run(
        "ctest",
        ["--test-dir", dir, "-C", conf, "--output-on-failure", "--timeout", "30"],
        "CTest " + conf,
      ),
      /100% tests passed/,
    );
  }
  const mistake = {
    11: [
      "include/lab.hpp",
      "cameraPoint.x / cameraPoint.z",
      "cameraPoint.x",
      "wrong perspective divisor",
    ],
    31: [
      "include/tree.hpp",
      "if (sourceIndex == targetIndex)",
      "if (false)",
      "counting the target as its own source",
    ],
    32: [
      "include/particles.hpp",
      "particle.generation + 1, config",
      "particle.generation, config",
      "reusing a slot without starting a new generation",
    ],
    35: [
      "include/shadow_stage.hpp",
      "padHeight + state.lift",
      "padHeight",
      "ignoring the learner's ship lift",
    ],
    38: [
      "include/wake_model.hpp",
      "pack(velocity * decay, p.velocity.w)",
      "pack(Vec3{}, p.velocity.w)",
      "discarding the momentum of the learner's dust",
    ],
    42: [
      "include/surface_sampler.hpp",
      "const double root = std::sqrt(u);",
      "const double root = u;",
      "biasing triangle samples towards a corner",
    ],
    43: [
      "include/bulb_field.hpp",
      "z = sphericalPower(z, s.power) + point;",
      "z = sphericalPower(z, s.power);",
      "forgetting to add the sample coordinate after each spherical power",
    ],
    45: [
      "include/atom_sampler.hpp",
      "radial[bin] = r * r * amplitude * amplitude * dr;",
      "radial[bin] = amplitude * amplitude * dr;",
      "forgetting the shell volume in radial weights",
    ],
    46: [
      "include/rules.hpp",
      "grid.cells[source] == Cell::Sand && grid.cells[destination] == Cell::Water",
      "grid.cells[source] == Cell::Water && grid.cells[destination] == Cell::Sand",
      "inverting the direction of the sand/water exchange",
    ],
    58: ["include/trail/surface.hpp", "face < 6", "face < 5", "five-sided cube"],
  }[id];
  if (mistake) {
    // Only corrupt the disposable learner copy; keep the bundled solution as an independent control.
    const [file, expected, incorrect, label] = mistake;
    const targetFile = path.join(workDir, file);
    const good = readFileSync(targetFile, "utf8");
    const bad = good.replace(expected, incorrect);
    assert.notEqual(bad, good);
    writeFileSync(targetFile, bad);
    await build("build-work", "Release", "_tests");
    const rejected = await run(
      "ctest",
      ["--test-dir", "build-work", "-C", "Release", "--output-on-failure", "--timeout", "30"],
      "reject " + label,
      40_000,
      [8],
    );
    assert.match(rejected, /0% tests passed/);
    if (id === "11") assert.match(rejected, /FAIL: independent analytic pixel/);
    if (id === "31") assert.match(rejected, /FAIL: skip exactly one target ID/);
    if (id === "32") assert.match(rejected, /FAIL: inspected slot survives its next birth/);
    if (id === "35") assert.match(rejected, /hover height measured above pad/);
    // The known (.25,.5) sample fails before the slower statistical centroid check.
    if (id === "42") assert.match(rejected, /P42 CORE FAIL: Barycentric fixture/);
    if (id === "43")
      assert.match(rejected, /Trig mapping disagrees with independent polynomial oracle/);
    if (id === "45")
      assert.match(
        rejected,
        /radial weights need the shell volume: half the radius contains one eighth/,
      );
    if (id === "46") assert.match(rejected, /sand exchanges with trapped water/);
    assert.equal(textAt(path.join(scratch, "final"), file), good.trimEnd().replaceAll("\r", ""));
    console.log(id + ": " + label + " in work/ rejected; bundled final/ unchanged.");
  }
  console.log(id + ": learner builds and Debug/Release CTest passed.");
} finally {
  release();
  await supervisor.stopAll();
  const root = realpathSync(scratch);
  if (
    path.dirname(root) === realpathSync(sandbox) &&
    path.basename(root).startsWith("workbook-" + id + "-")
  ) {
    rmSync(root, { recursive: true, force: true, maxRetries: 2 });
  } else {
    console.error("Unexpected sandbox for cleanup; leaving directory untouched.");
    process.exitCode = 1;
  }
}
