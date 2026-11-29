import { expect, test, type Locator, type Page } from "@playwright/test";

const project = "/projects/shader-hot-reload-lab";
const finalLesson = project + "/07-kiem-chung-bong-bam-san";
async function openStage(page: Page, url = finalLesson) {
  await page.goto(url);
  const canvas = page.getByTestId("stage-canvas");
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute("data-rendered", "true");
  return canvas;
}
async function fingerprint(canvas: Locator) {
  return canvas.evaluate((el) => {
    const c = el as HTMLCanvasElement,
      ctx = c.getContext("2d")!;
    const rgba = ctx.getImageData(0, 0, c.width, c.height).data;
    let hash = 2166136261;
    for (let i = 0; i < rgba.length; i += 28) hash = Math.imul(hash ^ rgba[i], 16777619);
    return hash >>> 0;
  });
}
test("P35 both generations of bookmarks reach the new lesson, and all seven lessons, native gallery and ZIP are served", async ({
  page,
  request,
}) => {
  for (const old of ["/10-hoan-thien-shader-gallery", "/07-kiem-chung-nang-qua-cua-chop"]) {
    await page.goto(project + old);
    await expect(page).toHaveURL(new RegExp(finalLesson + "$"));
  }
  await expect(
    page.getByRole("heading", { name: "Toàn bộ mã nguồn của dự án", exact: true }),
  ).toBeAttached();
  const zip = page.locator("a[href='/downloads/project-35-shader-hot-reload-lab.zip']").first();
  await expect(zip).toBeAttached();
  expect((await request.head((await zip.getAttribute("href"))!)).ok()).toBeTruthy();
  const native = page.locator("[data-native-media]");
  const buttons = native.getByRole("group", { name: "Chọn cảnh" }).getByRole("button");
  await expect(buttons).toHaveCount(3);
  await buttons.nth(1).click();
  const photo = native.locator("img");
  await expect
    .poll(() => photo.evaluate((node) => (node as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(400);
  await page.goto(project);
  await expect(page.getByRole("heading", { name: /Sân khấu bóng đổ/i }).first()).toBeVisible();
  await expect(
    page
      .locator("[data-native-media]")
      .getByRole("group", { name: "Chọn cảnh" })
      .getByRole("button"),
  ).toHaveCount(4);
  const routes = await page
    .locator("#lessons a[href]")
    .evaluateAll((items) => items.map((a) => a.getAttribute("href")!));
  expect(routes).toHaveLength(7);
  for (const route of routes) expect((await request.get(route)).status(), route).toBe(200);
});

test("P35 real Canvas moves a world shadow with the lamp and ship, not with the viewing camera", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const canvas = await openStage(page),
    world = page.getByTestId("stage-world-shadow");
  await page.getByTestId("stage-preset-grounded").click();
  const contact = await world.innerText(),
    frame0 = await fingerprint(canvas);
  await page.getByTestId("stage-preset-raised").click();
  await expect(world).not.toHaveText(contact);
  await expect.poll(() => fingerprint(canvas)).not.toBe(frame0);
  const raised = await world.innerText(),
    frame1 = await fingerprint(canvas);
  await page.getByTestId("stage-preset-other-view").click();
  await expect(world).toHaveText(raised);
  await expect.poll(() => fingerprint(canvas)).not.toBe(frame1);
  await page.getByTestId("stage-preset-relit").click();
  await expect(world).not.toHaveText(raised);
  const relit = await world.innerText();
  await page.getByTestId("stage-preset-other-view").click();
  await expect(page.getByTestId("stage-light")).toHaveValue("38");
  await expect(page.getByTestId("stage-lift")).toHaveValue("1.15");
  await expect(world).toHaveText(relit);
  await page.getByTestId("stage-layer").selectOption("depth");
  await expect.poll(() => fingerprint(canvas)).not.toBe(frame1);
  const depthFrame = await fingerprint(canvas);
  await page.getByTestId("stage-camera").press("ArrowRight");
  await expect(page.getByTestId("stage-camera")).toHaveValue("-149");
  expect(await fingerprint(canvas)).toBe(depthFrame);
  await page.getByTestId("stage-layer").selectOption("mask");
  await expect.poll(() => fingerprint(canvas)).not.toBe(depthFrame);
  await page.getByTestId("stage-filter").uncheck();
  const hard = await fingerprint(canvas);
  await page.getByTestId("stage-filter").check();
  await expect.poll(() => fingerprint(canvas)).not.toBe(hard);
  await expect(world).toHaveText(relit);
  expect(errors).toEqual([]);
});
test("P35 only exposes taught controls, cancels captured drags and remains usable without animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openStage(page, project + "/01-dat-tau-len-san-khau");
  await expect(page.getByTestId("shadow-stage")).toHaveAttribute("data-stage", "1");
  await expect(page.getByTestId("stage-layer")).toHaveCount(0);
  await expect(page.getByTestId("stage-light")).toHaveCount(0);
  const canvas = await openStage(page),
    board = page.getByTestId("shadow-stage"),
    light = page.getByTestId("stage-light");
  await expect(page.getByTestId("stage-run")).toBeDisabled();
  const rect = (await canvas.boundingBox())!,
    x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await expect(board).toHaveAttribute("data-captured", "true");
  await page.mouse.move(x + rect.width * 0.22, y);
  await expect(light).not.toHaveValue("-115");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(board).toHaveAttribute("data-captured", "false");
  await expect(light).toHaveValue("-115");
  await canvas.press("ArrowRight");
  await expect(light).toHaveValue("-110");
  await page.getByTestId("stage-drag").selectOption("lift");
  await canvas.press("ArrowUp");
  await expect(page.getByTestId("stage-lift")).toHaveValue("1.2");
  await page.getByTestId("stage-drag").selectOption("camera");
  const world = await page.getByTestId("stage-world-shadow").innerText();
  await canvas.press("ArrowLeft");
  await expect(page.getByTestId("stage-camera")).toHaveValue("138");
  await expect(page.getByTestId("stage-world-shadow")).toHaveText(world);
  await page.getByTestId("stage-step").click();
  await expect(light).toHaveValue("-105");
  await expect(board).toHaveAttribute("data-paused", "true");
  await page.getByTestId("stage-reset").click();
  await expect(light).toHaveValue("-115");
});
test("P35 playback is opt-in and stops stepping as soon as the learner pauses it", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openStage(page);
  const run = page.getByTestId("stage-run"),
    board = page.getByTestId("shadow-stage"),
    light = page.getByTestId("stage-light");
  await expect(board).toHaveAttribute("data-paused", "true");
  await run.click();
  await expect(run).toHaveAttribute("aria-pressed", "true");
  await expect(light).not.toHaveValue("-115");
  await run.click();
  await expect(board).toHaveAttribute("data-paused", "true");
  const stopped = await light.inputValue();
  await page.getByTestId("stage-layer").selectOption("depth");
  await expect(light).toHaveValue(stopped);
});
