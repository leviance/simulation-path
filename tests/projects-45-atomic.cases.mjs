import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { compile, createProcessor } from "@mdx-js/mdx";
import { PNG } from "playwright-core/lib/utilsBundle";
import project from "../course/projects/p45/manifest.ts";
import lab from "../course/projects/p45/lab.ts";
import learning from "../course/projects/p45/learning.ts";
import { roadmapRevisions } from "../course/roadmap-revisions.ts";
import { atomicPlaygroundGlossaryTerms } from "../lib/glossary-atomic-playground.ts";
import { lessonSections } from "../lib/lesson-sections.mjs";
import { courseMdxOptions } from "../lib/mdx-options.mjs";
import { migrateProgressContent } from "../lib/progress-content.ts";
import {
  isContiguousCodeExcerpt,
  markedCodeExcerpt,
  markedSnippetBlockPattern,
} from "../scripts/code-snippets.mjs";
import { interactiveLabUsages, lessonSectionUsages } from "../scripts/mdx-contracts.mjs";
import { projectCatalog, render, workspace, walkFiles } from "./site-support.mjs";

const slug = "atomic-playground",
  directory = "project-45-atomic-playground";
const source = path.join(workspace, "examples", directory),
  content = path.join(workspace, "content", slug);
const modes = [
  "field",
  "measure",
  "cdf",
  "gpu",
  "batches",
  "splats",
  "clip",
  "probe",
  "compare",
  "config",
  "validation",
];
const checkpoint = (order, file) =>
  readFile(
    path.join(source, order ? `checkpoints/${String(order).padStart(2, "0")}` : "starter", file),
    "utf8",
  );
const lessonText = (lesson) => readFile(path.join(content, lesson.slug + ".mdx"), "utf8");

test("Atomic Project45 replaces GPU MD with its own content revision and honest million-point challenge", () => {
  assert.deepEqual(
    projectCatalog.find((entry) => entry.id === "45"),
    {
      id: "45",
      slug,
      sourceDirectory: directory,
      checkpointCount: 11,
      demoId: slug,
      contentRevision: 3,
      shaderRuntimePerTarget: true,
    },
  );
  assert.equal(roadmapRevisions["45"].replacement.slug, slug);
  assert.equal(roadmapRevisions["45"].previousSlug, "molecular-lab-gpu");
  assert.equal(project.lessons.length, 11);
  assert.match(project.challenge.outcome, /một triệu|1[.\s]000[.\s]000/i);
  assert.match(project.challenge.outcome, /GPU/);
  assert.match(project.challenge.constraints.join(" "), /electron/i);
  assert.match(project.challenge.constraints.join(" "), /CPU/);
  assert.match(project.challenge.constraints.join(" "), /GPU/);
  const migrated = migrateProgressContent(
    {
      completedLessonIds: ["p44-l12", "p45-l01", "p45-l10", "p46-l01"],
      lastLessonId: "p45-l10",
      lastLesson: { id: "p45-l10", title: "old", href: "/projects/molecular-lab-gpu/old" },
      projectContentVersions: { p44: 2, p45: 2 },
    },
    { p45: 3 },
  );
  assert.deepEqual(migrated.completedLessonIds, ["p44-l12", "p46-l01"]);
  assert.equal(migrated.lastLessonId, undefined);
  assert.equal(migrated.lastLesson, undefined);
  assert.equal(migrated.projectContentVersions.p44, 2);
  assert.equal(migrated.projectContentVersions.p45, 3);
  assert.deepEqual(
    migrateProgressContent(
      { completedLessonIds: ["p45-l01"], projectContentVersions: { p45: 3 } },
      { p45: 3 },
    ).completedLessonIds,
    ["p45-l01"],
  );
});

test("all eleven Atomic lessons have seven teaching roles and strictly contiguous real C++/GLSL excerpts", async () => {
  const files = (await readdir(content)).filter((file) => file.endsWith(".mdx")).sort();
  assert.deepEqual(
    files,
    project.lessons.map((lesson) => lesson.slug + ".mdx"),
  );
  assert.deepEqual(Object.keys(lab.modes), modes);
  let cpp = 0,
    glsl = 0;
  for (const [index, lesson] of project.lessons.entries()) {
    assert.equal(lesson.id, `p45-l${String(index + 1).padStart(2, "0")}`);
    assert.equal(lesson.order, index + 1);
    const text = await lessonText(lesson);
    assert.ok(Buffer.byteLength(text) <= 32768, lesson.slug);
    assert.deepEqual(
      lessonSectionUsages(text).map((section) => section.key),
      lessonSections.map((section) => section.key),
    );
    assert.deepEqual(interactiveLabUsages(text, lesson.slug), [{ demo: slug, mode: modes[index] }]);
    assert.doesNotMatch(
      text,
      /^\s*#(?:if|elif|define)\s+LAB_CHECKPOINT/m,
      "learner snippets must be actual snapshots",
    );
    const time = text
      .match(/^Dự kiến (\d+) phút:.+$/m)?.[0]
      .match(/\d+/g)
      .map(Number);
    assert.equal(time?.[0], lesson.estimatedMinutes, lesson.slug);
    assert.equal(
      time?.slice(1).reduce((sum, value) => sum + value, 0),
      lesson.estimatedMinutes,
      lesson.slug,
    );
    assert.ok((text.match(/^### Thí nghiệm \d+ /gm) ?? []).length >= 2, lesson.slug);
    const blocks = [
      ...text.matchAll(/^```(cpp|glsl) title="([^"\r\n]+)"\r?\n([\s\S]*?)\r?\n```$/gm),
    ];
    assert.ok(blocks.length >= 2, lesson.slug + " must explain actual implementation changes");
    const markers = [...text.matchAll(markedSnippetBlockPattern())];
    assert.equal(
      markers.length,
      blocks.length,
      lesson.slug + ": every teaching example has a source marker",
    );
    for (const [indexInLesson, [, language, title, excerpt]] of blocks.entries()) {
      const file = title.split(" — ")[0];
      assert.match(
        file,
        language === "cpp"
          ? /^(?:include|src|tests)\/[\w./-]+\.(?:hpp|cpp)$/
          : /^shaders\/[\w./-]+\.(?:comp|vert|frag|glsl)$/,
      );
      const actual = file.startsWith("tests/")
        ? await readFile(path.join(source, file), "utf8")
        : await checkpoint(index + 1, file);
      assert.ok(isContiguousCodeExcerpt(excerpt, actual), lesson.slug + ": " + title);
      const [, , relative, marker, lang, label] = markers[indexInLesson];
      assert.deepEqual([relative, lang, label], [file, language, title]);
      assert.equal(
        excerpt.replaceAll("\r", ""),
        markedCodeExcerpt(actual.replaceAll("\r", ""), marker),
        lesson.slug + ": " + marker,
      );
      if (language === "cpp") ++cpp;
      else ++glsl;
    }
    if (index < 10)
      assert.ok(text.includes(`](/projects/${slug}/${project.lessons[index + 1].slug})`));
  }
  assert.ok(cpp > 0 && glsl > 0, "both host and actual shader code must be taught");
});

test("Atomic checkpoint gates teach small CPU, GPU, million, rendering, probe, comparison and configuration in order", async () => {
  assert.doesNotMatch(
    await checkpoint(1, "include/atom_app.hpp"),
    /previewTables_ = buildTables\(config_\.primary\)/,
  );
  assert.match(
    await checkpoint(2, "include/atom_app.hpp"),
    /previewTables_ = buildTables\(config_\.primary\)/,
  );
  assert.doesNotMatch(await checkpoint(2, "include/atom_app.hpp"), /points\.push_back\(sampleCpu/);
  assert.match(await checkpoint(3, "include/atom_app.hpp"), /points\.push_back\(sampleCpu/);
  assert.doesNotMatch(
    await checkpoint(3, "include/atom_app.hpp"),
    /const bool published = pane\(index\)\.tick/,
  );
  assert.match(
    await checkpoint(4, "include/atom_app.hpp"),
    /const bool published = pane\(index\)\.tick/,
  );
  assert.match(await checkpoint(4, "include/atom_sampler.hpp"), /count\{16384\}/);
  assert.match(await checkpoint(5, "include/atom_sampler.hpp"), /count\{1000000\}/);
  assert.doesNotMatch(
    await checkpoint(3, "include/atom_gpu.hpp"),
    /program_\(gl, "sample\.comp"\)/,
  );
  assert.match(await checkpoint(4, "include/atom_gpu.hpp"), /program_\(gl, "sample\.comp"\)/);
  assert.match(await checkpoint(4, "include/atom_gpu.hpp"), /batchCount = config_\.count - next_/);
  assert.doesNotMatch(
    await checkpoint(4, "include/atom_gpu.hpp"),
    /batchCount = std::min<std::uint32_t>\(32768/,
  );
  assert.match(
    await checkpoint(5, "include/atom_gpu.hpp"),
    /batchCount = std::min<std::uint32_t>\(32768/,
  );
  assert.doesNotMatch(await checkpoint(5, "include/atom_render.hpp"), /TexImage2D\(/);
  assert.match(await checkpoint(6, "include/atom_render.hpp"), /TexImage2D\(/);
  for (const [order, expression] of [
    [6, /action == Action::palette/],
    [7, /action == Action::clip/],
    [8, /action == Action::probe/],
    [9, /action == Action::compare/],
    [10, /action == Action::save/],
  ]) {
    assert.doesNotMatch(
      await checkpoint(order - 1, "include/atom_events.hpp"),
      expression,
      "introduced early: " + order,
    );
    assert.match(
      await checkpoint(order, "include/atom_events.hpp"),
      expression,
      "missing: " + order,
    );
  }
  assert.doesNotMatch(await checkpoint(7, "include/atom_app.hpp"), /measurement\.request\(/);
  assert.match(await checkpoint(8, "include/atom_app.hpp"), /measurement\.request\(/);
  assert.doesNotMatch(await checkpoint(7, "include/atom_probe.hpp"), /DispatchCompute\(/);
  assert.match(await checkpoint(8, "include/atom_probe.hpp"), /DispatchCompute\(/);
  // Controls alone do not make these learner checkpoints: the underlying
  // shader and the configuration codec must also arrive at their own stages.
  const sectionFile = "shaders/section.glsl";
  assert.doesNotMatch(await checkpoint(6, sectionFile), /bool inSection\(/);
  assert.match(await checkpoint(7, sectionFile), /abs\(coordinate - offset\) <= halfWidth/);
  assert.doesNotMatch(await checkpoint(6, "shaders/cloud.vert"), /!inSection\(/);
  assert.match(await checkpoint(7, "shaders/cloud.vert"), /!inSection\(/);
  assert.doesNotMatch(await checkpoint(9, "include/atom_config.hpp"), /ATOMIC_PLAYGROUND 2/);
  assert.match(await checkpoint(10, "include/atom_config.hpp"), /ATOMIC_PLAYGROUND 2/);
  assert.doesNotMatch(await checkpoint(10, "include/atom_app.hpp"), /make_unique<GpuEvaluation>/);
  assert.match(await checkpoint(11, "include/atom_app.hpp"), /make_unique<GpuEvaluation>/);
  for (let order = 0; order <= 11; ++order) {
    for (const file of [
      "src/main.cpp",
      "include/atom_app.hpp",
      "include/atom_events.hpp",
      "include/atom_sampler.hpp",
    ])
      assert.doesNotMatch(await checkpoint(order, file), /^\s*#.*LAB_CHECKPOINT/m);
  }
  const finalFiles = await walkFiles(path.join(source, "final"));
  assert.ok(finalFiles.length >= 25);
  for (const file of finalFiles) {
    const relative = path.relative(path.join(source, "final"), file);
    assert.deepEqual(
      await readFile(file),
      await readFile(path.join(source, "checkpoints/11", relative)),
      relative,
    );
  }
  const cmake = await readFile(path.join(source, "CMakeLists.txt"), "utf8");
  assert.match(cmake, /set\(PROJECT_CHECKPOINT_COUNT 11\)/);
  assert.match(cmake, /SDL3::SDL3/);
  assert.match(cmake, /SDL3 3\.4\.8 EXACT/);
  assert.match(cmake, /shaders\/\$\{name\}/);
});

test("Atomic native path genuinely evaluates and samples on GPU with bounded lifecycle and independent oracles", async () => {
  const final = (file) => readFile(path.join(source, "final", file), "utf8");
  const sampler = await final("shaders/sample.comp"),
    probe = await final("shaders/probe.comp"),
    gpu = await final("include/atom_gpu.hpp");
  assert.match(sampler, /gl_GlobalInvocationID\.x/);
  assert.match(sampler, /radialCdf/);
  assert.match(sampler, /angularCdf/);
  assert.match(sampler, /orbitalDensity\(/);
  assert.match(sampler, /points\[index\]\s*=\s*PointRecord\(/);
  assert.match(sampler, /pointCount-startIndex|pointCount - startIndex/);
  assert.match(gpu, /ClientWaitSync\(fence_, 0, 0\)/);
  assert.match(gpu, /chrono::seconds\(3\)/);
  assert.match(gpu, /32768/);
  assert.doesNotMatch(gpu, /\.Finish\(/);
  assert.match(probe, /#include "section\.glsl"/);
  assert.match(probe, /bool visible\s*=\s*clipEnabled == 0 \|\| inSection\(/);
  assert.match(probe, /if\s*\(region\)\s*atomicAdd\(measurement\[3\]/);
  assert.match(probe, /if\s*\(visible && region\)\s*atomicAdd\(measurement\[20\]/);
  assert.match(probe, /length\s*\(record\.xyz\)\s*>\s*rMax\s*\*\s*1\.000002/);
  const app = await final("include/atom_app.hpp"),
    scene = await final("include/atom_scene.hpp");
  assert.match(scene, /candidateGeneration_ == requested_/);
  assert.match(scene, /active_ = std::move\(candidate_\)/);
  assert.match(app, /pane\(index\)\.tick\(!measurement\.busy\(\) && evaluationIdle\)/);
  assert.match(app, /const bool evaluationIdle = !evaluation \|\| !evaluation->busy\(\)/);
  assert.match(app, /probeJobGeneration_/);
  assert.match(app, /probeJobRevision_\[index\] != probeRevision_/);
  assert.match(app, /measurement\.values\(\)\[0\] == cloud->accepted\(\)/);
  assert.match(app, /measurement\.values\(\)\[21\] == 0/);
  assert.match(app, /!probesFinished\(\)/);
  assert.match(app, /workload != drawWorkload_/);
  assert.match(app, /drawSamples_\.clear\(\)/);
  assert.match(app, /!primary_\.current\(\)/);
  const report = await final("include/atom_report.hpp");
  assert.match(report, /DRAW_WORKLOAD/);
  assert.match(report, /camera_target=/);
  assert.match(report, /probe_state=pending/);
  assert.match(report, /probe_state=not_current/);
  const capabilities = await final("include/atom_capabilities.hpp");
  assert.match(capabilities, /GL_MAX_SHADER_STORAGE_BLOCK_SIZE/);
  assert.match(capabilities, /GL_MAX_COMPUTE_WORK_GROUP_COUNT/);
  assert.match(capabilities, /SDL_VERSIONNUM\(3, 4, 8\)/);
  const panel = await final("include/atom_panel.hpp");
  assert.match(
    panel,
    /if\s*\(pane\.mode != SamplingMode::weighted\)\s*overlay\.text\([^;]+WRONG SAMPLER/,
  );
  const verifier = await final("include/atom_verify.hpp"),
    tests = await readFile(path.join(source, "tests/tests.cpp"), "utf8");
  assert.match(verifier, /1000003/);
  assert.match(verifier, /std::chrono::seconds\(30\)/);
  assert.match(verifier, /uniformVolume/);
  assert.match(verifier, /affineMu/);
  assert.match(verifier, /referenceRadialHistogram/);
  assert.match(verifier, /candidate\.cancel\(\)/);
  assert.match(verifier, /budget\.reserved == baselineMemory/);
  assert.match(tests, /angularIntegral/);
  assert.match(tests, /radialIntegral/);
  assert.match(tests, /testDefaultTableApproximationAllowance/);
  assert.match(tests, /not a global bound/);
  assert.doesNotMatch(tests, /#include\s*<cassert>|\bassert\s*\(/);
  assert.match(tests, /EXIT_FAILURE/);
  assert.match(tests, /EXIT_SUCCESS/);
});

test("Atomic teaching C++ uses four-space blocks, explicit branches and documented RAII cleanup", async () => {
  const files = [
    ...(await walkFiles(path.join(source, "source-template"))),
    ...(await walkFiles(path.join(source, "tests"))),
  ].filter((file) => /\.(?:cpp|hpp)$/.test(file));
  for (const file of files) {
    const code = await readFile(file, "utf8");
    assert.doesNotMatch(code, /\t|\?[^\r\n:]+:/, file);
    assert.match(code, /^\s*\/\/ /m, file);
    for (const [index, line] of code.split(/\r?\n/).entries()) {
      const spaces = line.match(/^ +(?=\S)/)?.[0].length ?? 0;
      assert.equal(spaces % 4, 0, `${file}:${index + 1}`);
    }
  }
  const main = await readFile(path.join(source, "final/src/main.cpp"), "utf8");
  assert.match(main, /\/\/ Setup:/);
  assert.match(main, /\/\/ Cleanup:/);
});

test("Atomic references and code guides point at the actual files and supplied field glossary", async () => {
  const terms = new Set(atomicPlaygroundGlossaryTerms.map((term) => term.id));
  assert.equal(terms.size, 13);
  assert.deepEqual(
    Object.keys(learning.guides),
    project.lessons.map((lesson) => lesson.id),
  );
  assert.deepEqual(
    Object.keys(learning.references),
    project.lessons.map((lesson) => lesson.id),
  );
  for (const lesson of project.lessons) {
    const guide = learning.guides[lesson.id];
    assert.ok(guide.steps.length >= 3);
    assert.ok(guide.expected.length >= 30);
    for (const file of guide.files)
      assert.ok(
        (
          await stat(
            path.join(source, file.startsWith("tests/") ? file : "source-template/" + file),
          )
        ).isFile(),
        file,
      );
    for (const reference of learning.references[lesson.id])
      if (reference.kind === "Thuật ngữ")
        assert.ok(terms.has(reference.href.split("#")[1]), reference.href);
  }
  const final = await lessonText(project.lessons[10]);
  assert.match(final, /1000003/);
  assert.match(final, /warm-up/);
  assert.match(final, /median/);
  assert.match(final, /p95/);
  assert.match(final, /ma-hoan-chinh-cua-project/);
});

test("Atomic MDX compiles with One Dark, formulas and native gallery slots", async () => {
  const containsMath = (node) =>
    node.type === "math" || node.type === "inlineMath" || (node.children ?? []).some(containsMath);
  const processor = createProcessor(courseMdxOptions);
  assert.ok(containsMath(processor.parse("A real formula: $x^2$.")));
  assert.equal(
    containsMath(processor.parse('```cmake\nset(ROOT "${CMAKE_CURRENT_SOURCE_DIR}")\n```')),
    false,
  );
  for (const lesson of project.lessons) {
    const text = await lessonText(lesson);
    const compiled = String(
      await compile(
        { value: text, path: path.join(content, lesson.slug + ".mdx") },
        courseMdxOptions,
      ),
    );
    assert.match(compiled, /CourseStaticMarkup/);
    assert.match(compiled, /one-dark-pro/);
    assert.ok(new Set(compiled.match(/#[0-9a-f]{6}/gi)).size >= 5, lesson.slug);
    assert.match(compiled, /InteractiveLab/);
    assert.doesNotMatch(compiled, /katex-error/);
    // A shell regex or CMake variable inside a code fence is not a formula.
    if (containsMath(processor.parse(text))) {
      assert.match(compiled, /katex-mathml/);
      assert.match(compiled, /application\/x-tex/);
    }
  }
});

test("Atomic rendered overview and all eleven routes expose real challenges, code and complete source", async () => {
  const response = await render(`/projects/${slug}`);
  assert.equal(response.status, 200);
  const html = (await response.text()).replaceAll("<!-- -->", "");
  assert.match(html, /id="challenge-45"/);
  assert.match(html, /Bàn soi orbital/i);
  assert.match(html, /data-native-media/);
  assert.doesNotMatch(html, /<canvas\b|data-atomic-mode=/i);
  assert.ok(html.includes(lab.native.directory + "/" + lab.native.takes.ring.poster));
  assert.ok(html.includes(`href="/downloads/${directory}.zip"`));
  assert.doesNotMatch(html, /aria-label="Nội dung thuộc bản cũ"/);
  for (const lesson of project.lessons) {
    assert.ok(html.includes(`/projects/${slug}/${lesson.slug}`));
    const route = `/projects/${slug}/${lesson.slug}`,
      response = await render(route);
    assert.equal(response.status, 200, route);
    const body = await response.text();
    assert.ok(Buffer.byteLength(body) < 350 * 1024, route);
    assert.match(body, /one-dark-pro/);
    assert.match(body, /ma-chay-duoc-sau-bai/);
    assert.doesNotMatch(body, /katex-error/);
    assert.equal((body.match(/<h1\b/g) ?? []).length, 1);
    assert.match(body, /data-native-media/);
    assert.doesNotMatch(body, /<canvas\b|data-atomic-mode=/i);
    const name = lab.native.takes[lab.native.lessons[modes[lesson.order - 1]][0]].poster;
    assert.ok(
      body.includes('src="' + lab.native.directory + "/" + name + '"'),
      route + " has the right native frame without JS",
    );
    if (modes[lesson.order - 1] === "probe") {
      const notes = JSON.parse(
        await readFile(path.join(workspace, "course/projects/p45/observations.json"), "utf8"),
      );
      const table = /<table\b[^>]*aria-label="Kết quả đầu dò 1s"[^>]*>[\s\S]*?<\/table>/.exec(
        body,
      )?.[0];
      assert.ok(
        table,
        "The published lesson must expose its native probe counts, without client JS",
      );
      const whole = notes.whole,
        section = notes.sectionZ;
      const expected = [
        [notes.accepted, notes.accepted],
        [whole.visible, section.visible],
        [whole.inSphere, section.inSphere],
        [whole.intersection, section.intersection],
      ].map((row) => row.map((value) => value.toLocaleString("vi-VN")));
      const rows = [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)]
        .map(([, row]) =>
          [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)]
            .map(([, cell]) => cell.replace(/<[^>]*>/g, "").trim())
            .filter((cell) => /^[\d.]+$/.test(cell)),
        )
        .filter((row) => row.length);
      const transpose = [expected.map((row) => row[0]), expected.map((row) => row[1])];
      assert.ok(
        [expected, transpose].some((matrix) => JSON.stringify(matrix) === JSON.stringify(rows)),
        "The table must put each of the eight recorded counts at the correct intersection of measure and view",
      );
    }
  }
});

test("Atomic retired GPU MD URLs redirect to the new overview rather than mismatched lessons", async () => {
  for (const route of [
    "/roadmap/45",
    "/projects/molecular-lab-gpu",
    "/projects/molecular-lab-gpu/01-contract-vao-gpu",
  ]) {
    const response = await render(route);
    assert.ok(response.status >= 300 && response.status < 400, route);
    assert.ok(response.headers.get("location")?.endsWith(`/projects/${slug}`), route);
  }
});

test("the atlas on the web uses real native stills and never ships a second orbital renderer", async () => {
  assert.ok(!lab.native.withDemo);
  assert.deepEqual(Object.keys(lab.native.lessons).sort(), [...modes].sort());
  assert.equal(
    lab.native.overview.length,
    7,
    "The overview covers the five scenes, comparison and region measurement",
  );
  assert.equal(
    Object.keys(lab.native.takes).length,
    9,
    "Include the actual first lattice and CPU-sampling checkpoints",
  );
  const dir = path.join(workspace, "public", lab.native.directory.slice(1));
  const images = new Map();
  for (const [key, take] of Object.entries(lab.native.takes)) {
    assert.ok(take.alt.length > 26 && take.caption.length > 50, key);
    const data = await readFile(path.join(dir, take.poster));
    assert.equal(data.toString("hex", 0, 8), "89504e470d0a1a0a");
    assert.ok(data.readUInt32BE(16) >= 960 && data.readUInt32BE(20) >= 540, key);
    assert.ok(data.length <= 5 * 1024 * 1024, key + " exceeds the native media budget");
    if (key === "lattice" || key === "cpu") {
      // A correctly sized PNG containing just a title on black is not a usable
      // first lesson. Exclude the HUD and check that both 2pz lobes are visible.
      // These counts make no claim about the physical probability of a region.
      const frame = PNG.sync.read(data);
      let area = 0,
        amber = 0,
        teal = 0;
      for (let y = Math.ceil(frame.height * 0.2); y < frame.height * 0.8; ++y) {
        for (let x = Math.ceil(frame.width * 0.2); x < frame.width * 0.8; ++x) {
          const i = 4 * (y * frame.width + x);
          const red = frame.data[i],
            blue = frame.data[i + 2];
          if (red >= 48 && red > 1.4 * blue) ++amber;
          if (blue >= 48 && blue > 1.4 * red) ++teal;
          ++area;
        }
      }
      assert.ok(
        amber >= area / 2000 && teal >= area / 2000,
        key +
          ": both signs should be legible in the field of view, got " +
          amber +
          " warm and " +
          teal +
          " cool pixels",
      );
    }
    for (const frame of images.values())
      assert.ok(!data.equals(frame), key + " duplicates a frame");
    images.set(key, data);
  }
  assert.deepEqual(
    (await readdir(dir)).sort(),
    Object.values(lab.native.takes)
      .map((t) => t.poster)
      .sort(),
  );
  assert.deepEqual(lab.native.lessons.clip, ["shell", "slice"]);
  assert.deepEqual(
    images.get("shell").subarray(16, 24),
    images.get("slice").subarray(16, 24),
    "Keep the same viewport for the same-seed cut",
  );
  const registry = await readFile(path.join(workspace, "course/generated/lab-loaders.ts"), "utf8");
  assert.ok(!registry.includes("atomic-playground-lab"));
  const chunks = await readdir(path.join(workspace, "dist/client/_next/static/chunks"));
  assert.ok(!chunks.some((name) => name.startsWith("atomic-playground-lab-")));
});

test("the section changes visibility, not the probability of the unchanged 1s probe", async () => {
  const notes = JSON.parse(
    await readFile(path.join(workspace, "course/projects/p45/observations.json"), "utf8"),
  );
  assert.equal(notes.orbital, "1s");
  assert.equal(notes.accepted, 1_000_003);
  const { whole, sectionZ: slice } = notes;
  const halfWidth = notes.sectionHalfWidth;
  assert.ok(
    Number.isFinite(halfWidth) &&
      0 < halfWidth &&
      halfWidth < notes.probeRadius &&
      notes.probeRadius < notes.rMax,
  );
  assert.equal(whole.visible, notes.accepted);
  assert.equal(whole.inSphere, whole.intersection);
  assert.equal(slice.inSphere, whole.inSphere);
  for (const n of [slice.visible, slice.intersection, whole.inSphere])
    assert.ok(Number.isSafeInteger(n) && n > 0 && n < notes.accepted);
  assert.ok(
    slice.visible < whole.visible &&
      slice.intersection < whole.inSphere &&
      slice.intersection <= slice.visible,
  );
  // In a 1s orbital all directions are equally likely. At fixed radius r,
  // a centered slab |z| <= h admits min(1,h/r) of those directions. Integrate
  // 4 r²exp(-2r) against that fraction, independent of any code in the viewer.
  const enclosed = (r) => 1 - Math.exp(-2 * r) * (1 + 2 * r + 2 * r * r);
  const slabThrough = (r) =>
    r <= halfWidth
      ? enclosed(r)
      : enclosed(halfWidth) +
        halfWidth *
          ((2 * halfWidth + 1) * Math.exp(-2 * halfWidth) - (2 * r + 1) * Math.exp(-2 * r));
  const retained = enclosed(notes.rMax);
  for (const [name, count, mass] of [
    ["whole sphere", whole.inSphere, enclosed(notes.probeRadius)],
    ["visible slab", slice.visible, slabThrough(notes.rMax)],
    ["slab inside the probe", slice.intersection, slabThrough(notes.probeRadius)],
  ]) {
    const expected = mass / retained;
    const sigma = Math.sqrt((expected * (1 - expected)) / notes.accepted);
    const tableAllowance = 0.0005;
    const error = Math.abs(count / notes.accepted - expected);
    assert.ok(error <= 6 * sigma + tableAllowance, name + ": fraction error " + error);
  }
});
