import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { replayLesson, snapshot, workPaths } from "../scripts/voxel-workbook-replay.mjs";
import { compile } from "@mdx-js/mdx";
import { courseMdxOptions } from "../lib/mdx-options.mjs";
import { markedCodeExcerpt, markedSnippetBlockPattern } from "../scripts/code-snippets.mjs";
import "./projects-35-tooling.cases.mjs";
const root = new URL("../", import.meta.url);
const native = "examples/project-35-shader-hot-reload-lab/";
const course = "content/shader-hot-reload-lab/";
const read = (file) => readFile(new URL(file, root), "utf8");
const manifest = (await import("../course/projects/p35/manifest.ts")).default;
const lab = (await import("../course/projects/p35/lab.ts")).default;

test("P35 renders seven runnable lessons; every teaching excerpt comes from the checkpoint the reader builds", async () => {
  const files = (await readdir(new URL(course, root))).filter((f) => f.endsWith(".mdx")).sort();
  assert.deepEqual(
    files,
    manifest.lessons.map((l) => l.slug + ".mdx"),
  );
  assert.equal(files.length, 7);
  for (const [i, file] of files.entries()) {
    const text = await read(course + file);
    const html = String(await compile(text, courseMdxOptions));
    assert.match(html, /one-dark-pro/);
    assert.match(html, /InteractiveLab/);
    for (const heading of [
      "Vấn đề cần giải quyết",
      "Hiểu ý tưởng trước khi viết code",
      "Viết code từng bước",
      "Ghép các phần lại",
      "Thử làm sai để hiểu đúng",
      "Tự kiểm tra kết quả",
      "Bài tập mở rộng",
    ])
      assert.ok(text.includes("## " + heading), file + " " + heading);
    const blocks = [...text.matchAll(markedSnippetBlockPattern())];
    assert.ok(blocks.length >= 3, file + " needs complete working examples");
    for (const [block, , relative, marker] of blocks) {
      const code = markedCodeExcerpt(
        await read(native + "checkpoints/0" + (i + 1) + "/" + relative),
        marker,
      );
      assert.ok(block.replaceAll("\r", "").includes("\n" + code + "\n"), file + " " + marker);
    }
    assert.ok(text.includes("project_35_work"), file);
  }
  for (const target of Object.values(manifest.lessonAliases))
    assert.ok(files.includes(target + ".mdx"));
});

test("P35 adds the light framebuffer before comparing shadows, filtering and live reload", async () => {
  const cp = (stage, file) => read(native + "checkpoints/0" + stage + "/" + file);
  assert.doesNotMatch(
    await read(native + "starter/include/shadow_stage.hpp"),
    /inline Mat4 shipModel/,
  );
  assert.match(await cp(1, "include/shadow_stage.hpp"), /inline Mat4 shipModel/);
  assert.doesNotMatch(await cp(1, "include/shadow_stage.hpp"), /inline Vec3 lampPosition/);
  assert.match(await cp(2, "include/shadow_stage.hpp"), /inline Vec3 lampPosition/);
  assert.doesNotMatch(await cp(2, "include/stage_drawing.hpp"), /recordDepth\(gl,/);
  assert.match(await cp(3, "include/shadow_target.hpp"), /GL_DEPTH_ATTACHMENT/);
  assert.match(await cp(3, "include/stage_drawing.hpp"), /recordDepth\(gl,/);
  assert.doesNotMatch(await cp(3, "shaders/stage.frag"), /float compareDepth/);
  assert.match(await cp(4, "shaders/stage.frag"), /texture\(uShadow,/);
  assert.doesNotMatch(await cp(4, "shaders/stage.frag"), /float filteredVisibility/);
  assert.match(await cp(5, "shaders/stage.frag"), /sum \/ 9\.0/);
  assert.doesNotMatch(await cp(5, "include/shader_application.hpp"), /inline bool reloadMaterial/);
  assert.match(await cp(6, "include/shader_application.hpp"), /inline bool reloadMaterial/);
  assert.match(await cp(7, "include/shader_validation.hpp"), /GL_DEPTH_COMPONENT, GL_FLOAT/);
});

test("P35 builds the entire work tree by following just the seven lessons in order", async () => {
  const dir = (name) => fileURLToPath(new URL(native + name, root));
  const work = snapshot(dir("starter"));
  let previous = snapshot(dir("starter"));
  for (const [i, lesson] of manifest.lessons.entries()) {
    const reference = snapshot(dir("checkpoints/0" + (i + 1)));
    const files = workPaths(await read(course + lesson.slug + ".mdx"), "35", i + 1);
    assert.ok(replayLesson(work, previous, reference, files) > 0);
    previous = reference;
  }
  assert.deepEqual(work, snapshot(dir("final")));
});

test("P34 and P35 packages carry the same spacecraft geometry, palette and loader", async () => {
  const viewer = "examples/project-34-dual-renderer-cube/";
  const model = "assets/low-poly-rocket.obj";
  const obj = await read(viewer + model);
  assert.equal(await read(native + model), obj);
  assert.ok(obj.split("\n").filter((line) => line.startsWith("usemtl ")).length >= 6);
  for (const file of [
    "obj21/geometry.hpp",
    "obj21/mesh.hpp",
    "obj21/obj-parser.hpp",
    "ship-palette.hpp",
  ]) {
    assert.equal(
      await read(native + "final/include/" + file),
      await read(viewer + "final/include/" + file),
    );
  }
});

test("P35 exposes distinct native captures including a second view of the same raised ship", async () => {
  const media = lab.native;
  assert.ok(media.withDemo);
  assert.deepEqual(media.lessons["stage-camera"].slice(0, 2), ["raised", "orbit"]);
  const images = new Set();
  for (const { poster, source } of Object.values(media.takes)) {
    assert.match(source, /C\+\+\/SDL3\/OpenGL/);
    const data = await readFile(new URL("public" + media.directory + "/" + poster, root));
    assert.equal(data.readUInt32BE(0), 0x89504e47);
    assert.ok(data.readUInt32BE(16) >= 900 && data.readUInt32BE(20) >= 600);
    images.add(data.toString("base64"));
  }
  assert.equal(images.size, 5);
  const shaders = await readdir(new URL(native + "final/shaders/", root));
  assert.deepEqual(shaders.sort(), ["depth.frag", "depth.vert", "stage.frag", "stage.vert"]);
  const gpu = await read(native + "final/include/shader_validation.hpp");
  for (const label of [
    "camera orbit leaves every shadow texel unchanged",
    "same world anchor is dark in the second view",
    "moving the lamp frees the old floor anchor",
    "lowering the hull uncovers the exact same floor texel",
    "GL_DEPTH_COMPONENT",
    'reject(candidate, "fragment")',
    'reject(candidate, "link")',
    'reject(candidate, "uColor")',
    "last-good program and pixel intact",
  ])
    assert.ok(gpu.includes(label), label);
});
