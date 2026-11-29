import { expect, test } from "@playwright/test";
import project from "../../course/projects/p45/manifest";
import { progressContentVersions } from "../../course/generated/progress/versions";

const overview = "/projects/atomic-playground";
const progressKey = "simulation-path-progress-v2";
test.use({ viewport: { width: 1440, height: 1050 }, contextOptions: { reducedMotion: "reduce" } });

test("the seven atlas views open real images, including the same-camera 2s cut; keyboard and narrow layout work", async ({
  page,
}) => {
  await page.goto(overview);
  const gallery = page.locator("[data-native-media]");
  const choices = gallery.getByRole("group", { name: "Chọn cảnh" }).getByRole("button");
  const image = gallery.getByRole("img");
  // A plain figure already names its caption; no generated ID is needed to hydrate a still.
  await expect(gallery.locator("figcaption")).not.toHaveAttribute("id", /.+/);
  await expect(choices).toHaveCount(7);
  const previous = new Set<string>();
  for (let i = 0; i < (await choices.count()); ++i) {
    const choice = choices.nth(i);
    await expect(choice).toBeEnabled();
    await choice.focus();
    await choice.press("Enter");
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    await image.scrollIntoViewIfNeeded();
    const url = await image.evaluate(async (el) => {
      const pic = el as HTMLImageElement;
      await pic.decode();
      if (pic.naturalWidth < 960 || pic.naturalHeight < 540)
        throw Error("Unexpected native resolution");
      return new URL(pic.currentSrc).pathname;
    });
    expect(previous.has(url)).toBe(false);
    previous.add(url);
    await expect(gallery.getByRole("link", { name: /Mở ảnh gốc/ })).toHaveAttribute("href", url);
  }
  expect([...previous]).toEqual(
    expect.arrayContaining(
      ["vanh-3dz2.png", "lat-cat-2s.png", "lop-2s.png", "so-sanh-cung-thang.png"].map(
        (file) => "/field-notes/orbital-atlas/" + file,
      ),
    ),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await choices.first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("eleven lessons show the correct actual checkpoint/native view without downloading a CPU cloud", async ({
  page,
}) => {
  const first = [
    "luoi-mat-do.png",
    "luoi-mat-do.png",
    "mau-cpu.png",
    "mau-cpu.png",
    "vanh-3dz2.png",
    "vanh-3dz2.png",
    "lop-2s.png",
    "dau-do-1s.png",
    "so-sanh-cung-thang.png",
    "lat-cat-2s.png",
    "vanh-3dz2.png",
  ];
  const retired: string[] = [],
    errors: string[] = [];
  page.on("request", (req) => {
    if (
      /atomic-playground-lab|\/lib\/labs\/atomic-playground\/|\/components\/labs\/atomic-playground\//.test(
        new URL(req.url()).pathname,
      )
    )
      retired.push(req.url());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  for (const [i, lesson] of project.lessons.entries()) {
    const response = await page.goto(overview + "/" + lesson.slug, {
      waitUntil: "domcontentloaded",
    });
    expect(response?.ok()).toBe(true);
    const gallery = page.locator("[data-native-media]"),
      img = gallery.getByRole("img");
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(lesson.title);
    await expect(img).toHaveAttribute("src", "/field-notes/orbital-atlas/" + first[i]);
    await img.scrollIntoViewIfNeeded();
    await img.evaluate(async (el) => (el as HTMLImageElement).decode());
    if (i === 7) await expect(page.getByRole("table", { name: "Kết quả đầu dò 1s" })).toBeVisible();
  }
  expect(retired).toEqual([]);
  expect(errors).toEqual([]);
});

test("Atomic edition redirects old URLs, migrates only retired progress and preserves dark navigation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(
    ({ key, current46 }) => {
      localStorage.setItem("simulation-path-theme", "dark");
      if (!localStorage.getItem(key))
        localStorage.setItem(
          key,
          JSON.stringify({
            version: 2,
            completedLessonIds: ["p44-l12", "p45-l01", "p45-l10", "p46-l01"],
            projectContentVersions: { p44: 2, p45: 2, p46: current46 },
          }),
        );
    },
    { key: progressKey, current46: progressContentVersions.p46 },
  );
  await page.goto("/projects/molecular-lab-gpu");
  await expect(page).toHaveURL(new RegExp(overview + "$"));
  await expect(page.locator("#challenge-45")).toBeVisible();
  await expect(page.locator(".lesson-list > a")).toHaveCount(11);
  await expect(page.getByLabel("Nội dung thuộc bản cũ", { exact: true })).toHaveCount(0);
  await expect(
    page.locator('a[href="/downloads/project-45-atomic-playground.zip"]').first(),
  ).toBeVisible();
  await page.locator(".lesson-list > a").first().click();
  await expect(page).toHaveURL(new RegExp(project.lessons[0].slug + "$"));
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const complete = page.getByRole("button", { name: "Đánh dấu hoàn thành", exact: true });
  await expect(complete).toHaveAttribute("aria-pressed", "false");
  await complete.click();
  const state = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), progressKey);
  expect(state.completedLessonIds).toEqual(["p44-l12", "p46-l01", "p45-l01"]);
  expect(state.projectContentVersions.p45).toBe(3);
  await page.reload();
  await expect(page.getByRole("button", { name: "Đã hoàn thành", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(errors).toEqual([]);
});

test("Atomic final exposes complete source, copy and ZIP links without download tracking or file chooser", async ({
  page,
  context,
}) => {
  const requested: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/project-sources/")) requested.push(request.url());
  });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`${overview}/${project.lessons[10].slug}`);
  await expect(page.locator("#ma-hoan-chinh-cua-project")).toHaveText("Toàn bộ mã nguồn của dự án");
  await expect(
    page.locator('a[href="/downloads/project-45-atomic-playground.zip"]').first(),
  ).toBeVisible();
  const cmake = page
    .locator(".checkpoint-source details.source-file")
    .filter({ has: page.locator("summary code", { hasText: /^CMakeLists\.txt$/ }) });
  await expect(cmake).toHaveAttribute("data-ready", "true");
  await cmake.locator("summary").click();
  await expect(cmake.locator("pre code")).toContainText("cmake_minimum_required(VERSION 3.24)");
  const copy = cmake.getByRole("button", { name: "Sao chép đoạn code", exact: true });
  await copy.click();
  await expect(copy).toHaveText("ĐÃ CHÉP");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("SDL3::SDL3");
  const main = page
    .locator(".checkpoint-source details.source-file")
    .filter({ has: page.locator("summary code", { hasText: /^src\/main\.cpp$/ }) });
  await expect(main).toHaveAttribute("data-ready", "true");
  await main.locator("summary").click();
  await expect(main.locator("pre code")).toContainText("atom::Application app");
  expect(requested.length).toBeGreaterThanOrEqual(2);
  expect(requested.every((url) => new URL(url).pathname.startsWith("/project-sources/45/"))).toBe(
    true,
  );
});
