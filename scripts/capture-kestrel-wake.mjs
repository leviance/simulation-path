// Capture the actual GL framebuffer at three deterministic ticks, never a Canvas reconstruction.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (process.argv.length !== 3) throw new Error("Usage: node scripts/capture-kestrel-wake.mjs <project_38_final>");
const exe = path.resolve(process.argv[2]);
const scratch = path.join(root, ".validation");
mkdirSync(scratch, { recursive: true });
const temp = mkdtempSync(path.join(scratch, "kestrel-stills-"));
const dest = path.join(root, "public/field-notes/kestrel-dust-wake");
mkdirSync(dest, { recursive: true });
const frames = ["before", "passage", "coast"];
try {
  for (const name of frames) {
    const png = path.join(temp, name + ".png");
    const run = spawnSync(exe, ["--scene", name, "--seed", "38", "--count", "1000003", "--capture", png],
      { cwd: path.dirname(exe), timeout: 25000, windowsHide: true, encoding: "utf8" });
    if (run.error || run.status !== 0) throw run.error ?? Error(run.stderr || "Native capture failed");
    if (!readFileSync(png).subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) throw Error("Incomplete PNG");
    process.stdout.write(run.stdout);
  }
  for (const name of frames) renameSync(path.join(temp, name + ".png"), path.join(dest, name + ".png"));
} finally {
  rmSync(temp, {recursive: true, force: true});
}
