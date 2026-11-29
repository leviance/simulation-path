import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { render, workspace } from "./site-support.mjs";

const href = "/projects/kestrel-dust-wake";
test("Project 38 production renders all seven articles and native media, without a dedicated canvas chunk", async () => {
  const chunks = await readdir(path.join(workspace,"dist/client/_next/static/chunks"));
  assert.ok(!chunks.some((name)=>/^(charged-particle-chamber|kestrel-dust-wake)-lab-.+\.js$/.test(name)));
  const files = (await readdir(path.join(workspace,"content/kestrel-dust-wake"))).filter(f=>f.endsWith(".mdx")).sort();
  assert.equal(files.length,7);
  for (const file of files) {
    const response = await render(href+"/"+file.slice(0,-4));
    assert.equal(response.status,200,file);
    const html = await response.text();
    assert.match(html,/data-native-media/,file);
    assert.match(html,/checkpoint-source/,file);
    assert.doesNotMatch(html,/Unhandled Script Error|Transform failed|Invalid Character/,file);
    if (file.startsWith("07")) {
      assert.match(html,/project-38-kestrel-dust-wake\.zip/);
      assert.ok(html.includes('href="/projects/million-object-city"'));
    }
  }
  const response = await render(href);
  assert.equal(response.status,200);
  const overview = await response.text();
  assert.match(overview,/Tàu rẽ màn bụi/);
  assert.match(overview,/project-38-kestrel-dust-wake\.zip/);
});
test("both chamber links send the learner to the new overview, not an unrelated same-number lesson", async () => {
  for (const old of ["/projects/charged-particle-chamber","/projects/charged-particle-chamber/04-boris-va-moc-thoi-gian"]) {
    const response = await render(old);
    assert.ok([307,308].includes(response.status),old+" "+response.status);
    assert.equal(new URL(response.headers.get("location"),"http://local").pathname,href);
  }
  assert.equal((await render("/projects/five-million-particle-fountain/10-hoan-thien-dai-phun-5-trieu-hat")).status,404);
});
