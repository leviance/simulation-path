import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { createHash } from "node:crypto";
import { PNG } from "playwright-core/lib/utilsBundle";
import { compile } from "@mdx-js/mdx";
import project from "../course/projects/p46/manifest.ts";
import lab from "../course/projects/p46/lab.ts";
import learning from "../course/projects/p46/learning.ts";
import { migrateProgressContent } from "../lib/progress-content.ts";
import { courseMdxOptions } from "../lib/mdx-options.mjs";
import { lessonSections } from "../lib/lesson-sections.mjs";
import {
  isContiguousCodeExcerpt,
  markedCodeExcerpt,
  markedSnippetBlockPattern,
} from "../scripts/code-snippets.mjs";
import { interactiveLabUsages, lessonSectionUsages } from "../scripts/mdx-contracts.mjs";
import { projectCatalog, render, workspace } from "./site-support.mjs";
import { checksum, countMaterials } from "../lib/labs/falling-sand/model.ts";
import { makeWorkshopScene } from "../lib/labs/falling-sand/presets.ts";
import { stepGrid } from "../lib/labs/falling-sand/rules.ts";
import { releaseSluice, waterInBasin } from "../lib/labs/falling-sand/sluice.ts";

const slug = "falling-sand";
const source = path.join(workspace, "examples", `project-46-${slug}`);
const content = path.join(workspace, "content", slug);
const checkpoint = (stage, file) =>
  readFile(
    path.join(source, stage ? `checkpoints/${String(stage).padStart(2, "0")}` : "starter", file),
    "utf8",
  );

test("Project 46 publishes a real 512x320 challenge, nine lessons and its own progress revision", () => {
  const entry = projectCatalog.find((item) => item.id === "46");
  assert.equal(entry.checkpointCount, 9);
  assert.equal(entry.contentRevision, 3);
  assert.equal(project.lessons.length, 9);
  assert.match(project.challenge.outcome, /512\s*×\s*320/);
  assert.match(project.challenge.mission, /cửa xả/i);
  const contract = [...project.challenge.constraints, ...project.challenge.requirements].join(" ");
  assert.match(contract, /Empty/);
  assert.match(contract, /Water/);
  assert.match(contract, /không.{0,70}(phương trình|nghiệm|solver|áp suất)/i);
  assert.match(project.prerequisites.join(" "), /không.{0,35}OpenGL/i);
  assert.deepEqual(project.lessonAliases, {
    "07-kiem-chung-va-hoan-thien": "09-kiem-chung-va-hoan-thien",
  });
  const migrated = migrateProgressContent(
    {
      completedLessonIds: ["p45-l01", "p46-l01", "p46-l07", "p47-l01"],
      lastLessonId: "p46-l07",
      projectContentVersions: { p45: 3, p46: 2 },
    },
    { p46: 3 },
  );
  assert.deepEqual(migrated.completedLessonIds, ["p45-l01", "p47-l01"]);
  assert.equal(migrated.lastLessonId, undefined);
  assert.equal(migrated.projectContentVersions.p45, 3);
  assert.equal(migrated.projectContentVersions.p46, 3);
  assert.deepEqual(
    migrateProgressContent(
      { completedLessonIds: ["p46-l09"], projectContentVersions: { p46: 3 } },
      { p46: 3 },
    ).completedLessonIds,
    ["p46-l09"],
  );
});

test("all nine sand lessons teach a coherent step with strictly contiguous real checkpoint code", async () => {
  const files = (await readdir(content)).filter((file) => file.endsWith(".mdx")).sort();
  assert.deepEqual(
    files,
    project.lessons.map((lesson) => lesson.slug + ".mdx"),
  );
  assert.deepEqual(
    Object.keys(lab.modes),
    project.lessons.map((lesson) => `sand-${lesson.order}`),
  );
  let excerpts = 0;
  for (const lesson of project.lessons) {
    const text = await readFile(path.join(content, lesson.slug + ".mdx"), "utf8");
    assert.deepEqual(
      lessonSectionUsages(text).map((section) => section.key),
      lessonSections.map((section) => section.key),
    );
    assert.deepEqual(interactiveLabUsages(text), [{ demo: slug, mode: `sand-${lesson.order}` }]);
    assert.ok(learning.guides[lesson.id]);
    assert.doesNotMatch(text, /^# /m, "The page shell already provides the lesson title");
    assert.match(text, /<CourseWorkFile\b/);
    const exact = [...text.matchAll(markedSnippetBlockPattern())];
    assert.equal(
      exact.length,
      [...text.matchAll(/^```cpp /gm)].length,
      lesson.slug + ": every C++ excerpt needs a marker",
    );
    for (const [block, annotation, relative, marker, language, title] of exact) {
      const actual = relative.startsWith("tests/")
        ? await readFile(path.join(source, relative), "utf8")
        : await checkpoint(lesson.order, relative);
      assert.equal(title.split(" — ")[0], relative);
      const code = markedCodeExcerpt(actual.replaceAll("\r", ""), marker);
      assert.equal(
        block.slice(annotation.length).replaceAll("\r", ""),
        "```" + language + ' title="' + title + '"\n' + code + "\n```",
        lesson.slug + ": " + marker,
      );
    }
    for (const relative of learning.guides[lesson.id].files)
      await readFile(
        path.join(
          source,
          relative.startsWith("tests/")
            ? relative
            : `checkpoints/${String(lesson.order).padStart(2, "0")}/${relative}`,
        ),
      );
    for (const [, title, snippet] of text.matchAll(
      /```cpp title="([^"]+)"\r?\n([\s\S]*?)\r?\n```/g,
    )) {
      const relative = title.split(" — ")[0];
      const actual = relative.startsWith("tests/")
        ? await readFile(path.join(source, relative), "utf8")
        : await checkpoint(lesson.order, relative);
      assert.ok(isContiguousCodeExcerpt(snippet, actual), `${lesson.slug}: ${title}`);
      for (const line of snippet.split("\n")) assert.equal(line.match(/^ */)[0].length % 4, 0);
      excerpts += 1;
    }
    const compiled = String(await compile(text, { ...courseMdxOptions, development: false }));
    assert.doesNotMatch(compiled, /katex-error/);
    assert.match(compiled, /one-dark-pro/);
  }
  assert.ok(excerpts >= 35);
});

test("sand snapshots introduce visible drawing, input, rules, clock, texture, controls then validation", async () => {
  for (let stage = 0; stage <= 9; stage += 1) {
    const main = await checkpoint(stage, "src/main.cpp");
    const rules = await checkpoint(stage, "include/rules.hpp");
    const workshop = await checkpoint(stage, "include/workshop.hpp");
    assert.equal(
      main.includes("sand::drawGrid("),
      stage >= 1 && stage < 7,
      `stage ${stage} small renderer`,
    );
    assert.equal(main.includes("sand::pollInput("), true, `stage ${stage} SDL system events`);
    assert.equal(workshop.includes("inline void stamp("), stage >= 2, `stage ${stage} brush`);
    assert.equal(rules.includes("inline StepStats stepGrid("), stage >= 3, `stage ${stage} rules`);
    assert.equal(rules.includes("x + direction, y + 1"), stage >= 4, `stage ${stage} diagonal`);
    assert.equal(
      rules.includes("grid.cells[source] == Cell::Sand && grid.cells[destination] == Cell::Water"),
      stage >= 5,
      `stage ${stage} swap`,
    );
    assert.equal(main.includes("sand::planSteps("), stage >= 6, `stage ${stage} clock`);
    assert.equal(main.includes("sand::uploadGrid("), stage >= 7, `stage ${stage} texture`);
    assert.equal(
      main.includes("sand::drawPanel("),
      stage >= 7,
      `stage ${stage} large-grid readout`,
    );
    assert.equal(main.includes("sand::runBenchmark("), stage >= 9, `stage ${stage} benchmark`);
    assert.equal(main.includes("state.drawing && state.previousValid"), stage >= 8);
    assert.equal(workshop.includes("state.drawing && state.previousValid"), false);
    assert.doesNotMatch(main, /OpenGL|glDispatchCompute/);
  }
  const presets = await checkpoint(9, "include/presets.hpp");
  assert.match(presets, /int columns = 512, int rows = 320/);
  assert.match(presets, /Grid grid\(columns, rows\)/);
  const view = await checkpoint(9, "include/view.hpp");
  assert.match(view, /SDL_PIXELFORMAT_RGBA32, SDL_TEXTUREACCESS_STREAMING/);
  assert.match(view, /SDL_LockTexture/);
  assert.match(view, /pitch/);
});

test("sand docs distinguish vacancy rules, fake water, timed work and testing the student's code", async () => {
  const readLesson = (order) =>
    readFile(path.join(content, project.lessons[order - 1].slug + ".mdx"), "utf8");
  assert.match(await readLesson(3), /Empty/);
  assert.match(await readLesson(4), /thứ tự/);
  assert.match(await readLesson(5), /áp suất/);
  assert.match(await readLesson(6), /speed/);
  assert.match(await readLesson(7), /pitch/);
  assert.match(await readLesson(7), /không phải GPU time/i);
  assert.match(await readLesson(8), /seed/i);
  const final = await readLesson(9);
  assert.match(final, /oracle/i);
  assert.match(final, /work\/include/);
  assert.match(final, /ctest[^\n]+-C Debug/);
  assert.match(final, /ctest[^\n]+-C Release/);
  assert.match(final, /--benchmark/);
  const tests = await readFile(path.join(source, "tests/tests.cpp"), "utf8");
  assert.match(tests, /524100528U/);
  assert.match(tests, /3694149450U/);
  assert.match(tests, /std::set/);
  assert.doesNotMatch(tests, /#include\s*<cassert>|\bassert\s*\(/);
});

test("Project 46 renders its nine lessons, complete source and migrated final URL", async () => {
  const overview = await render(`/projects/${slug}`);
  assert.equal(overview.status, 200);
  const html = await overview.text();
  assert.match(html, /THỬ SỨC TRƯỚC KHI XEM LỜI GIẢI/i);
  assert.match(html, /512×320/);
  assert.match(html, /data-native-media/);
  assert.ok(
    html.includes(lab.native.directory + "/" + lab.native.takes[lab.native.overview[0]].poster),
  );
  assert.doesNotMatch(html, /Bản xây lại đang nghiệm thu/);
  for (const lesson of project.lessons) {
    const route = `/projects/${slug}/${lesson.slug}`;
    const response = await render(route);
    assert.equal(response.status, 200, route);
    const body = await response.text();
    assert.ok(Buffer.byteLength(body) < 350 * 1024, route);
    assert.match(body, /one-dark-pro/);
    assert.match(body, /ma-chay-duoc-sau-bai/);
    assert.doesNotMatch(body, /katex-error/);
    if (lesson.order === 9) assert.match(body, /ma-hoan-chinh-cua-project/);
  }
  const old = await render(`/projects/${slug}/07-kiem-chung-va-hoan-thien`);
  assert.equal(old.status, 308);
  assert.equal(old.headers.get("location"), `/projects/${slug}/09-kiem-chung-va-hoan-thien`);
});

test("P46: three distinct readable native records; interactive lessons are not replaced by snapshots", async () => {
  assert.equal(Object.keys(lab.native.takes).length, 3);
  assert.equal(lab.native.overview.length, 3);
  assert.deepEqual(lab.native.lessons, {});
  const fingerprints = new Set();
  let dimensions;
  for (const key of lab.native.overview) {
    const take = lab.native.takes[key];
    assert.ok(take.alt.length > 32 && take.caption.length > 60);
    const file = await readFile(
      path.join(workspace, "public", lab.native.directory.slice(1), take.poster),
    );
    assert.ok(file.length > 3000 && file.length <= 5 * 1024 * 1024);
    const { width, height, data } = PNG.sync.read(file);
    assert.ok(width >= 960 && height >= 540);
    if (dimensions) assert.deepEqual([width, height], dimensions);
    dimensions = [width, height];
    let waterColors = 0,
      sandColors = 0;
    // Exclude the SDL shortcut legend and frame. Everything inside must describe an actual cell.
    const colors = new Set();
    for (let y = Math.floor(height / 4); y < height * 0.9; y += 2) {
      for (let x = Math.floor(width * 0.04); x < width * 0.94; x += 2) {
        const p = (y * width + x) * 4,
          r = data[p],
          g = data[p + 1],
          b = data[p + 2];
        const rgb = (r << 16) | (g << 8) | b;
        colors.add(rgb);
        if (rgb === 0x419ddc) ++waterColors;
        if (rgb === 0xe5c07b) ++sandColors;
      }
    }
    assert.deepEqual(colors, new Set([0x0b111c, 0x506074, 0xe5c07b, 0x419ddc]), take.poster);
    assert.ok(
      waterColors > 550 && sandColors > 550,
      take.poster + ": both water and the sand bank must be visible",
    );
    fingerprints.add(createHash("sha256").update(file).digest("hex"));
  }
  assert.equal(fingerprints.size, 3);
});

test("P46: an independent web replay reproduces each recorded native grid, not just its palette", async () => {
  const notes = JSON.parse(
    await readFile(path.join(workspace, "course/projects/p46/observations.json"), "utf8"),
  );
  assert.equal(notes.width * notes.height, 163840);
  const closed = makeWorkshopScene(0, notes.seed),
    open = makeWorkshopScene(0, notes.seed);
  function compare(grid, row) {
    const [, walls, sand, water] = countMaterials(grid);
    assert.deepEqual(
      [grid.tick, walls, sand, water, waterInBasin(grid), checksum(grid)],
      [row.tick, row.walls, row.sand, row.water, row.basinWater, row.checksum],
    );
  }
  compare(closed, notes.initial);
  const removed = releaseSluice(open);
  assert.equal(removed, notes.initial.walls - notes.opened.walls);
  assert.ok(removed > 0);
  compare(open, notes.opened);
  for (let i = 0; i < notes.basin.tick; ++i) {
    stepGrid(closed);
    stepGrid(open);
    if (open.tick === notes.stream.tick) compare(open, notes.stream);
  }
  compare(closed, notes.sealed);
  compare(open, notes.basin);
  assert.equal(notes.sealed.basinWater, 0);
  assert.ok(notes.basin.basinWater > notes.stream.basinWater);
  const body = await (await render("/projects/" + slug + "/" + project.lessons.at(-1).slug)).text();
  const table = /<table\b[^>]*aria-label="Đếm vật liệu tại cửa xả"[^>]*>[\s\S]*?<\/table>/.exec(
    body,
  )?.[0];
  assert.ok(table, "The final lesson must render its native reference numbers without JavaScript");
  for (const n of [
    notes.basin.basinWater,
    notes.initial.water,
    notes.initial.sand,
    notes.basin.tick,
  ])
    assert.ok(table.includes(n.toLocaleString("vi-VN")), String(n));
});
