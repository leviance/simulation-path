import { expect, test, type Page } from "@playwright/test";
import { progressContentVersions } from "../../course/generated/progress/versions";
const overview = "/projects/mandelbulb-explorer";
const lessons = [
  "01-hinh-dau-tien-tu-phep-lap",
  "02-tu-mat-cat-den-ray-3d",
  "03-uoc-luong-khoang-cach",
  "04-normal-va-anh-sang",
  "05-camera-kham-pha",
  "06-doc-chi-phi-va-doi-chieu",
  "07-preview-va-anh-tinh-dan",
  "08-mau-sac-bong-va-khu-rang-cua",
  "09-hoan-thien-mandelbulb-explorer",
];
test.use({ viewport: { width: 1440, height: 1200 }, deviceScaleFactor: 2 });
async function open(page: Page, index: number) {
  await page.goto(overview + "/" + lessons[index], { waitUntil: "domcontentloaded" });
  const gallery = page.locator("[data-native-media]");
  await expect(gallery).toHaveCount(1);
  await expect(page.locator("canvas")).toHaveCount(0);
  return gallery;
}

test("Project 43 navigation keeps dark theme, searchable lessons and real code copy", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    localStorage.setItem("simulation-path-theme", "dark");
  });
  await page.goto(overview + "/" + lessons[0]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const pre = page.locator("figure[data-rehype-pretty-code-figure] [data-code-html] pre").first();
  const code = await pre.locator("code").textContent();
  expect((code ?? "").trim().length).toBeGreaterThan(20);
  await expect(
    page
      .locator("figure[data-rehype-pretty-code-figure]")
      .filter({ hasText: "sphericalPower" })
      .first(),
  ).toBeVisible();
  await pre.getByRole("button", { name: "Sao chép đoạn code", exact: true }).click();
  // The Windows clipboard converts LF to CRLF; preserve every other byte of the code.
  await expect
    .poll(() =>
      page.evaluate(async () => (await navigator.clipboard.readText()).replaceAll("\r\n", "\n")),
    )
    .toBe(code?.replaceAll("\r\n", "\n"));
  await expect(pre).toHaveCSS("overflow-x", "auto");
  await expect(pre).toHaveCSS("background-color", "rgb(40, 44, 52)");
  await page.getByRole("link", { name: /BÀI TIẾP/ }).click();
  await expect(page).toHaveURL(overview + "/" + lessons[1]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
  const search = page.getByRole("dialog", { name: "Tìm kiếm bài học" });
  await search.getByRole("textbox", { name: "Từ khóa tìm kiếm" }).fill("Mandelbulb");
  await expect(
    search.getByRole("link", { name: /Khám phá fractal Mandelbulb/ }).first(),
  ).toBeVisible();
});

test("Project 43 challenge, nine lessons, ZIP and isolated progress survive reload", async ({
  page,
}) => {
  await page.addInitScript((currentProject42Revision) => {
    if (localStorage.getItem("p43-fixture")) return;
    localStorage.setItem("p43-fixture", "set");
    localStorage.setItem(
      "simulation-path-progress-v2",
      JSON.stringify({
        version: 2,
        completedLessonIds: ["p42-l01", "p43-l01"],
        projectContentVersions: { p42: currentProject42Revision, p43: 2 },
        lastLessonId: "p43-l01",
      }),
    );
  }, progressContentVersions.p42);
  await page.goto(overview);
  await expect(page.locator("#challenge-43")).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Các bài của Dự án 43" }).getByRole("link"),
  ).toHaveCount(9);
  const zip = await page.request.get("/downloads/project-43-mandelbulb-explorer.zip");
  expect(zip.status()).toBe(200);
  expect([...(await zip.body()).subarray(0, 4)]).toEqual([80, 75, 3, 4]);
  await open(page, 0);
  const button = page.getByRole("button", { name: "Đánh dấu hoàn thành", exact: true });
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await button.click();
  const progress = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("simulation-path-progress-v2")!),
  );
  expect(progress.completedLessonIds).toEqual(["p42-l01", "p43-l01"]);
  expect(progress.projectContentVersions.p43).toBe(3);
  await page.reload();
  await expect(page.getByRole("button", { name: "Đã hoàn thành", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
test("the gallery loads six distinct native 960×540 images and compares the same fold", async ({
  page,
}) => {
  await page.goto(overview, { waitUntil: "domcontentloaded" });
  const gallery = page.locator("[data-native-media]").first();
  const choices = gallery.getByRole("button");
  const landmark = gallery.locator("[data-native-landmark]");
  async function landmarkOnOverview() {
    await expect(landmark).toBeVisible();
    const pin = (await landmark.boundingBox())!;
    const frame = (await gallery.getByRole("img").boundingBox())!;
    expect((pin.x + pin.width / 2 - frame.x) / frame.width).toBeCloseTo(0.56, 2);
    expect((pin.y + pin.height / 2 - frame.y) / frame.height).toBeCloseTo(0.41, 2);
  }
  await expect(choices).toHaveCount(6);
  await expect(choices.first()).toBeEnabled();
  const names = new Set<string>();
  for (const button of await choices.all()) {
    await button.click();
    const image = gallery.getByRole("img");
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(async (element) => (element as HTMLImageElement).decode());
    const picture = await image.evaluate((element) => {
      const img = element as HTMLImageElement;
      return {
        path: new URL(img.currentSrc).pathname,
        dimensions: [img.naturalWidth, img.naturalHeight],
      };
    });
    expect(picture.dimensions).toEqual([960, 540]);
    expect(picture.path).toMatch(/^\/field-notes\/mandelbulb-expedition\//);
    if (picture.path.endsWith("/toan-canh.png")) {
      await landmarkOnOverview();
    } else {
      await expect(landmark).toHaveCount(0);
    }
    names.add(picture.path.split("/").at(-1)!);
  }
  expect([...names].sort()).toEqual(
    [
      "toan-canh.png",
      "go-da-chon.png",
      "nep-gap.png",
      "buoc-tia.png",
      "vong-lap.png",
      "power-6.png",
    ].sort(),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await choices.first().click();
  await landmarkOnOverview();
  await choices.nth(1).click();
  await expect(landmark).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("each lesson opens with its own C++ image and never requests a Mandelbulb renderer", async ({
  page,
}) => {
  const first = [
    "lat-cat-xz.png",
    "tia-buoc-deu.png",
    "tia-uoc-luong.png",
    "phap-tuyen-nep-gap.png",
    "toan-canh.png",
    "nep-gap.png",
    "anh-xem-nhanh.png",
    "go-mot-mau.png",
    "toan-canh.png",
  ];
  const forbidden: string[] = [],
    errors: string[] = [];
  page.on("request", (req) => {
    if (
      /mandelbulb-explorer-lab|\/lib\/labs\/mandelbulb-explorer\/|\/components\/labs\/mandelbulb-explorer\//.test(
        new URL(req.url()).pathname,
      )
    )
      forbidden.push(req.url());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  for (const [i, file] of first.entries()) {
    const gallery = await open(page, i);
    const img = gallery.getByRole("img");
    const url = "/field-notes/mandelbulb-expedition/" + file;
    await expect(img).toHaveAttribute("src", url);
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth))
      .toBe([0, 1, 2, 6].includes(i) ? 1280 : 960);
    await expect(gallery.getByRole("link", { name: /Mở ảnh gốc/ })).toHaveAttribute("href", url);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    if (i === 2 || i === 7) {
      const next = gallery.getByRole("group", { name: "Chọn cảnh" }).getByRole("button").nth(1);
      await next.focus();
      await next.press("Enter");
      await expect(next).toHaveAttribute("aria-pressed", "true");
      await expect(img).toHaveAttribute(
        "src",
        "/field-notes/mandelbulb-expedition/" + (i === 2 ? "tia-buoc-deu.png" : "go-da-chon.png"),
      );
    }
  }
  expect(errors).toEqual([]);
  expect(forbidden).toEqual([]);
});
