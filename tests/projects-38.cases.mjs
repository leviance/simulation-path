import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { compile } from "@mdx-js/mdx";
import remarkMath from "remark-math";
import { findLessonSection } from "../lib/lesson-sections.mjs";
import { migrateProgressContent } from "../lib/progress-content.ts";
import { isContiguousCodeExcerpt } from "../scripts/code-snippets.mjs";

const dir = "examples/project-38-kestrel-dust-wake";
const read = (name) => readFile(name, "utf8");

test("Project 38 replaces the chamber without transferring a single completion to the wake", async () => {
  const entry = JSON.parse(await read("course/projects.json")).find((p) => p.id === "38");
  assert.deepEqual([entry.slug, entry.demoId, entry.sourceDirectory, entry.contentRevision, entry.checkpointCount],
    ["kestrel-dust-wake", "kestrel-dust-wake", "project-38-kestrel-dust-wake", 3, 7]);
  assert.equal(entry.shaderRuntimePerTarget, true);
  const old = {projectContentVersions: {p38: 2}, completedLessonIds: ["p37-l11", "p38-l01", "p38-l12", "p39-l01"],
    lastLessonId: "p38-l12", lastLesson: {id:"p38-l12", title:"Buồng hạt", href:"/projects/charged-particle-chamber"}};
  const migrated = migrateProgressContent(old, {p38: 3});
  assert.deepEqual(migrated.completedLessonIds, ["p37-l11","p39-l01"]);
  assert.equal(migrated.lastLesson, undefined);
  const latest = {...migrated, completedLessonIds:[...migrated.completedLessonIds,"p38-l01"]};
  assert.deepEqual(migrateProgressContent(latest, {p38: 3}), latest);
});

test("each Kestrel lesson compiles, teaches through real excerpts, and has an independent workbook step", async () => {
  const articles = "content/kestrel-dust-wake";
  const files = (await readdir(articles)).filter((file)=>file.endsWith(".mdx")).sort();
  assert.equal(files.length,7);
  for (const [i,file] of files.entries()) {
    const text = await read(path.join(articles,file));
    await compile(text, {remarkPlugins:[remarkMath]});
    const roles = [...text.matchAll(/^## (.+)$/gm)].map(m=>findLessonSection(m[1])?.key).filter(Boolean);
    assert.deepEqual(roles, ["problem","model","code","assembly","experiments","validation","extensions"],file);
    assert.match(text, /<CourseWorkFile /, file);
    const blocks = [...text.matchAll(/^\x60{3}(?:cpp|glsl) title="([^"]+)"\r?\n([\s\S]*?)\r?\n\x60{3}/gm)];
    assert.ok(blocks.length >= 3, file+" requires three source-bound teaching examples");
    for (const [,title,code] of blocks) {
      const rel = title.split(" — ")[0];
      const origin = rel.startsWith("tests/") ? dir : path.join(dir,"checkpoints",String(i+1).padStart(2,"0"));
      assert.ok(isContiguousCodeExcerpt(code,await read(path.join(origin,rel))), file+" "+title);
    }
  }
});

test("rendering reads particle positions, not a scripted wake; validation is not part of the frame loop", async () => {
  const src = dir+"/source-template/";
  const kernel = await read(src+"shaders/update.comp");
  const vertex = await read(src+"shaders/dust.vert");
  const main = await read(src+"src/main.cpp");
  assert.match(kernel, /if \(id >= count\) return;[\s\S]+dust\[id\] = p;/);
  assert.match(kernel, /endPoint - startPoint/);
  assert.match(vertex, /dust\[gl_VertexID\]/);
  assert.doesNotMatch(vertex, /startPoint|endPoint|uniform\s+float\s+time/);
  assert.doesNotMatch(main.slice(main.indexOf("while (running)")), /GetBufferSubData|dust\.probe\(/);
  const verifier = await read(src+"include/wake_verify.hpp");
  assert.match(verifier, /while \(checked < dust.count\)/);
  assert.match(verifier, /!std::isfinite\(dp\)/);
});
