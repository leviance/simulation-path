import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { inspectLabPanels } from "./lab-panel-inspection.mjs";
import { authoredLessons, projectSlugs, render, walkFiles, workspace } from "./site-support.mjs";

test("lab components do not override individual controls or recreate the shared toolbar", async () => {
  const { default: ts } = await import("typescript");
  const dir = path.join(workspace, "components/labs");
  const fieldTags = new Set(["button", "select", "input", "textarea", "LabControls"]);
  const issues = [];
  for (const file of (await walkFiles(dir)).filter((name) => name.endsWith(".tsx"))) {
    const source = ts.createSourceFile(
      file,
      await readFile(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    function visit(node) {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source);
        for (const attr of node.attributes.properties) {
          const key = attr.name?.getText(source);
          if (
            (fieldTags.has(tag) && key === "style") ||
            (key === "className" &&
              attr.initializer?.getText(source).includes("lab-controls") &&
              file !== path.join(dir, "lab-controls.tsx"))
          ) {
            issues.push(
              path.relative(dir, file) +
                ":" +
                (1 + source.getLineAndCharacterOfPosition(attr.getStart(source)).line),
            );
          }
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  assert.deepEqual(issues, []);
});

test("the panel audit resolves streamed Suspense in document order", () => {
  const sections =
    '<section data-lab-ui=""><!--$?--><template id="B:0"></template><button>stale fallback</button><!--/$--></section>';
  const row =
    '<fieldset class="lab-controls"><legend>Góc nhìn</legend><div class="lab-control-row"><button>Đặt lại</button></div></fieldset>';
  const streamed = (contents) =>
    sections + '<div hidden id="S:0">' + contents + '</div><script>$RC("B:0","S:0")</script>';
  const ok = inspectLabPanels(streamed(row + "<canvas></canvas>"));
  assert.deepEqual(ok.issues, []);
  assert.deepEqual(ok.frames, [{ native: false, groups: 1, fields: 1, scenes: 1 }]);
  assert.ok(
    inspectLabPanels(streamed("<canvas></canvas>" + row)).issues.includes(
      "scene before primary controls",
    ),
  );
  assert.ok(
    inspectLabPanels(streamed(row + '<select aria-label="test"></select>')).issues.includes(
      "ungrouped select: test",
    ),
  );
});

test("every published overview and lesson uses the common panel for its server-rendered controls", async (t) => {
  const failures = new Map();
  const lessons = await authoredLessons();
  let groups = 0,
    fields = 0,
    canvases = 0,
    media = 0;
  for (const route of [
    ...projectSlugs.map((slug) => "/projects/" + slug),
    ...lessons.map((lesson) => lesson.route),
  ]) {
    const result = await render(route);
    assert.equal(result.status, 200, route);
    const { frames, issues } = inspectLabPanels(await result.text());
    for (const frame of frames) {
      groups += frame.groups;
      fields += frame.fields;
      if (frame.native) media++;
      else canvases++;
    }
    for (const issue of issues) {
      const examples = failures.get(issue) ?? [];
      if (examples.length < 4) examples.push(route);
      failures.set(issue, examples);
    }
  }
  t.diagnostic(
    `${projectSlugs.length} overviews, ${lessons.length} lessons, ${canvases} Canvas frames, ${media} native galleries, ${groups} groups, ${fields} form controls at SSR`,
  );
  assert.ok(canvases && media && groups && fields, "Must actually inspect lab contents");
  assert.deepEqual(Object.fromEntries(failures), {});
});
