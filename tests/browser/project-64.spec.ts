import { expect, test } from "@playwright/test";

test.describe("native media without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the original clip remains a real link", async ({ page }) => {
    await page.goto("/projects/voxel-sandbox/01-tuyet-roi-giua-rung-thong");
    const original = page.getByRole("link", { name: "Mở video gốc" });
    await expect(original).toBeVisible();
    await expect(original).toHaveAttribute("href", /flakes\.webm$/);
  });
});

test("native footage uses the shared playback panel and keyboard seeking", async ({ page }) => {
  let clipsRequested = 0;
  page.on("request", (request) => {
    if (request.url().endsWith(".webm")) clipsRequested++;
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/voxel-sandbox/01-tuyet-roi-giua-rung-thong");
  const gallery = page.locator("[data-native-media]");
  const panel = gallery.getByRole("group", { name: "Phát video", exact: true });
  const video = gallery.locator("video");
  await expect(video).toHaveJSProperty("paused", true);
  await expect(video).toHaveJSProperty("controls", false);
  await expect(panel.getByRole("link", { name: "Mở video gốc" })).toHaveAttribute(
    "href",
    /flakes\.webm$/,
  );
  const play = panel.getByRole("button", { name: "Phát video", exact: true });
  await expect(play).toBeEnabled();
  expect(clipsRequested).toBe(0);
  await play.press("Enter");
  const pause = panel.getByRole("button", { name: "Tạm dừng video" });
  await expect(pause).toBeVisible();
  await pause.press("Enter");
  await expect(video).toHaveJSProperty("paused", true);
  const scrub = panel.getByRole("slider");
  await expect(scrub).toBeEnabled();
  await scrub.press("Home");
  await scrub.press("ArrowRight");
  await expect
    .poll(() => video.evaluate((el) => (el as HTMLVideoElement).currentTime))
    .toBeCloseTo(0.1, 1);
  expect(clipsRequested).toBe(1);
  const expand = panel.getByRole("button", { name: "Toàn màn hình", exact: true });
  if (await expand.count()) {
    await expand.press("Enter");
    await expect(panel.getByRole("button", { name: "Thoát toàn màn hình" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await panel.getByRole("button", { name: "Thoát toàn màn hình" }).press("Enter");
    await expect(expand).toHaveAttribute("aria-pressed", "false");
  }
});
test("P64: compare actual sunlight at one pose by keyboard on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/voxel-sandbox/02-mot-mat-troi-chung");
  const gallery = page.locator("[data-native-media]");
  const afternoon = gallery.getByRole("button", { name: "Buổi chiều · 17 giờ" });
  await expect(gallery.locator("img")).toHaveAttribute("src", /sunrise\.png$/);
  await expect(afternoon).toBeEnabled();
  await afternoon.focus();
  await afternoon.press("Space");
  await expect(gallery.locator("img")).toHaveAttribute("src", /sunset\.png$/);
  await expect(afternoon).toHaveAttribute("aria-pressed", "true");
  const box = await gallery.locator("img").boundingBox();
  expect(box!.width).toBeLessThanOrEqual(390);
});
test("P64: if snow footage fails, the native first frame and descriptive caption remain", async ({
  page,
}) => {
  await page.route("**/flakes.webm", (route) => route.abort());
  await page.goto("/projects/voxel-sandbox/01-tuyet-roi-giua-rung-thong");
  const gallery = page.locator("[data-native-media]");
  await expect(gallery).toHaveAttribute("data-ready", "true");
  await gallery.getByRole("button", { name: "Phát video", exact: true }).click();
  await expect(gallery.getByRole("status")).toContainText("Không phát được video");
  await expect(gallery.locator("img")).toHaveAttribute("src", /flakes\.png$/);
  await expect(gallery.locator("img")).toHaveAttribute("alt", /tán thông/);
});
