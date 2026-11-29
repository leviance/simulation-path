import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import test from "node:test";
import lab from "../course/projects/p38/lab.ts";

test("every Kestrel lesson uses a real native frame, and the comparison contains three distinct PNGs", async () => {
  const {directory,takes,overview,lessons} = lab.native;
  assert.deepEqual(overview,["before","passage","coast"]);
  assert.deepEqual(Object.keys(lessons).sort(),Object.keys(lab.modes).sort());
  const sizes = new Set(), digests = new Set();
  for (const key of overview) {
    const png = await readFile("public"+directory+"/"+key+".png");
    assert.ok(takes[key].alt.length>10);
    assert.ok(png.subarray(0,8).equals(Buffer.from("89504e470d0a1a0a","hex")));
    assert.ok(png.readUInt32BE(16)>=960 && png.readUInt32BE(20)>=540);
    sizes.add(png.readUInt32BE(16)+"x"+png.readUInt32BE(20));
    digests.add(createHash("sha256").update(png).digest("hex"));
  }
  assert.equal(sizes.size,1);
  assert.equal(digests.size,3);
});
