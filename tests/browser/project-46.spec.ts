import { expect, test, type Locator, type Page } from "@playwright/test";
import project from "../../course/projects/p46/manifest";
import { progressContentVersions } from "../../course/generated/progress/versions";
import observations from "../../course/projects/p46/observations.json" with { type: "json" };

const overview = "/projects/falling-sand";
const progressKey = "simulation-path-progress-v2";
const row = (page: Page, label: string) =>
  page
    .locator(".lab-readout > div")
    .filter({ has: page.getByText(label, { exact: true }) })
    .locator("dd");

test.use({
  viewport: { width: 1440, height: 1100 },
  deviceScaleFactor: 1.5,
  contextOptions: { reducedMotion: "reduce" },
});

async function open(page: Page, order = 9) {
  await page.goto(`${overview}/${project.lessons[order - 1].slug}`);
  await expect(page.locator(".lesson-hero h1")).toHaveText(project.lessons[order - 1].title);
  const canvas = page.getByLabel("Hộp cát ô lưới", { exact: true });
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      canvas.evaluate((element) => {
        const context = (element as HTMLCanvasElement).getContext("2d");
        return context?.getImageData(0, 0, 1, 1).data[3] ?? 0;
      }),
    )
    .toBe(255);
  return canvas;
}

async function point(canvas: Locator, x: number, y: number) {
  await canvas.scrollIntoViewIfNeeded();
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Missing Canvas bounds");
  const scale = Math.min((bounds.width - 32) / 512, (bounds.height - 32) / 320);
  return {
    x: bounds.x + (bounds.width - 512 * scale) / 2 + (x + 0.5) * scale,
    y: bounds.y + (bounds.height - 320 * scale) / 2 + (y + 0.5) * scale,
  };
}

test("native overview opens three C++ frames, keyboard-accessible and usable at 390px", async ({
  page,
}) => {
  await page.goto(overview);
  const gallery = page.locator("[data-native-media]");
  const choices = gallery.getByRole("group", { name: "Chọn cảnh" }).getByRole("button");
  const img = gallery.getByRole("img");
  await expect(choices).toHaveCount(3);
  await expect(page.locator("canvas")).toHaveCount(0);
  const seen = new Set<string>();
  for (let i = 0; i < 3; ++i) {
    const button = choices.nth(i);
    await expect(button).toBeEnabled();
    await button.focus();
    await button.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await img.scrollIntoViewIfNeeded();
    const src = await img.evaluate(async (e) => {
      const im = e as HTMLImageElement;
      await im.decode();
      if (im.naturalWidth < 960) throw Error("Native frame too small");
      return new URL(im.currentSrc).pathname;
    });
    seen.add(src);
    await expect(gallery.getByRole("link", { name: /Mở ảnh gốc/ })).toHaveAttribute("href", src);
  }
  expect(seen.size).toBe(3);
  await page.setViewportSize({ width: 390, height: 844 });
  await choices.first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("open the real gate, replay to the recorded tick, then restore the closed reservoir", async ({
  page,
}) => {
  const canvas = await open(page);
  const gate = page.getByRole("button", { name: "Mở cửa xả", exact: true });
  await expect(row(page, "Checksum vật liệu")).toHaveText(String(observations.initial.checksum));
  await canvas.focus();
  await canvas.press("g");
  await expect(gate).toBeDisabled();
  await expect(row(page, "Tick")).toHaveText("0");
  await expect(row(page, "Checksum vật liệu")).toHaveText(String(observations.opened.checksum));
  const advance = page.getByRole("button", { name: "Tiến 30 tick", exact: true });
  for (let t = 0; t < observations.basin.tick; t += 30) await advance.click();
  await expect(row(page, "Tick")).toHaveText(String(observations.basin.tick));
  await expect(row(page, "Ô nước trong bể dưới")).toHaveText(String(observations.basin.basinWater));
  await expect(row(page, "Checksum vật liệu")).toHaveText(String(observations.basin.checksum));
  await expect(page.getByRole("table", { name: "Đếm vật liệu tại cửa xả" })).toBeVisible();
  await page.getByRole("button", { name: "Đặt lại", exact: true }).click();
  await expect(row(page, "Checksum vật liệu")).toHaveText(String(observations.initial.checksum));
  // The visible wall strip is the actual hit target. There is no separate control drawn above it.
  const at = await point(canvas, 166, 95);
  await page.mouse.click(at.x, at.y);
  await expect(row(page, "Checksum vật liệu")).toHaveText(String(observations.opened.checksum));
  await page.getByRole("button", { name: "Đặt lại", exact: true }).click();
  await gate.click();
  await expect(row(page, "Tick")).toHaveText("0");
  await expect(row(page, "Số ô cát / nước")).toHaveText(
    observations.initial.sand + " / " + observations.initial.water,
  );
  await canvas.press("n");
  const afterOne = await row(page, "Checksum vật liệu").textContent();
  const marks = page.getByRole("checkbox", { name: "Đánh dấu ô vừa di chuyển" });
  await canvas.press("F2");
  await expect(marks).toBeChecked();
  await expect(row(page, "Tick")).toHaveText("1");
  await marks.uncheck();
  await expect(row(page, "Checksum vật liệu")).toHaveText(afterOne!);
});

test("all nine sand modes expose only the operations being taught and render the real grid", async ({
  page,
}) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (let order = 1; order <= 9; order += 1) {
    const canvas = await open(page, order);
    await expect(row(page, "Lưới")).toHaveText(
      order < 7 ? "96 × 64 · 6144 ô" : "512 × 320 · 163840 ô",
    );
    await expect(page.getByRole("combobox", { name: "Vật liệu", exact: true })).toHaveCount(
      order >= 2 ? 1 : 0,
    );
    await expect(page.getByRole("combobox", { name: "Tốc độ mô phỏng", exact: true })).toHaveCount(
      order >= 6 ? 1 : 0,
    );
    await expect(page.getByRole("combobox", { name: "Thứ tự quét", exact: true })).toHaveCount(
      order >= 8 ? 1 : 0,
    );
    await expect(page.getByRole("button", { name: "Mở cửa xả", exact: true })).toHaveCount(
      order >= 8 ? 1 : 0,
    );
    await expect(page.getByRole("button", { name: "Kiểm các ca nhỏ", exact: true })).toHaveCount(
      order >= 9 ? 1 : 0,
    );
    if (order < 3)
      await expect(page.getByRole("button", { name: "Tiến một tick", exact: true })).toBeDisabled();
    else
      await expect(page.getByRole("button", { name: "Tiến một tick", exact: true })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Chạy", exact: true })).toBeDisabled();
    await expect
      .poll(() =>
        canvas.evaluate((element) => {
          const canvas = element as HTMLCanvasElement;
          const context = canvas.getContext("2d");
          if (!context || canvas.width === 0) return 0;
          const bytes = context.getImageData(0, 0, canvas.width, canvas.height).data;
          let visible = 0;
          for (let i = 0; i < bytes.length; i += 16)
            if (bytes[i] > 60 || bytes[i + 1] > 60 || bytes[i + 2] > 60) visible += 1;
          return visible;
        }),
      )
      .toBeGreaterThan(100);
  }
  expect(errors).toEqual([]);
});

test("sand keyboard, brush interpolation, pointer capture, reset and validation act on one model", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const canvas = await open(page);
  await page.getByRole("combobox", { name: "Cảnh mẫu", exact: true }).selectOption("4");
  await page.getByRole("slider", { name: /Bán kính bút/ }).press("Home");
  await canvas.focus();
  await canvas.press("Enter");
  await expect(row(page, "Số ô cát / nước")).toHaveText("1 / 0");
  await page.getByRole("button", { name: "Tiến một tick", exact: true }).click();
  await expect(row(page, "Tick")).toHaveText("1");
  await expect(row(page, "Ô đã xét / swap")).toHaveText("163840 / 1");
  const before = await row(page, "Checksum vật liệu").textContent();
  await page.getByRole("button", { name: "Kiểm các ca nhỏ", exact: true }).click();
  await expect(row(page, "Fixture chuẩn riêng")).toContainText("PASS");
  await expect(row(page, "Tick")).toHaveText("1");
  await expect(row(page, "Checksum vật liệu")).toHaveText(before!);
  await page.getByRole("button", { name: "Xóa lưới", exact: true }).click();
  const from = await point(canvas, 40, 80),
    to = await point(canvas, 80, 80);
  await canvas.evaluate((element) => {
    element.addEventListener("gotpointercapture", () =>
      element.setAttribute("data-test-capture", "yes"),
    );
  });
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await expect(canvas).toHaveAttribute("data-test-capture", "yes");
  await page.mouse.move(to.x, to.y, { steps: 1 });
  await page.mouse.up();
  await expect(row(page, "Số ô cát / nước")).toHaveText("41 / 0");
  await page.mouse.click(from.x, from.y, { button: "right" });
  await expect(row(page, "Số ô cát / nước")).toHaveText("40 / 0");
  await page.setViewportSize({ width: 1180, height: 900 });
  await expect(row(page, "Số ô cát / nước")).toHaveText("40 / 0");
  await page.getByRole("button", { name: "Đặt lại", exact: true }).click();
  await expect(row(page, "Tick")).toHaveText("0");
  await expect(row(page, "Số ô cát / nước")).toHaveText("0 / 0");
  expect(errors).toEqual([]);
});

test("sand presets, seed validation, order, speed and reduced motion preserve the last valid scene", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("combobox", { name: "Cảnh mẫu", exact: true }).selectOption("3");
  const checksum = await row(page, "Checksum vật liệu").textContent();
  await page.getByLabel("Seed cảnh", { exact: true }).fill("4294967296");
  await page.getByRole("button", { name: "Áp dụng seed", exact: true }).click();
  await expect(page.getByLabel("Seed cảnh", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(row(page, "Checksum vật liệu")).toHaveText(checksum!);
  await page.getByLabel("Seed cảnh", { exact: true }).fill("47");
  await page.getByRole("button", { name: "Áp dụng seed", exact: true }).click();
  await expect(row(page, "Seed đang áp dụng")).toContainText("47");
  await expect(row(page, "Checksum vật liệu")).not.toHaveText(checksum!);
  await page.getByRole("combobox", { name: "Thứ tự quét", exact: true }).selectOption("3");
  await expect(row(page, "Thứ tự đang áp dụng")).toContainText("Từ trên xuống");
  await page.getByRole("combobox", { name: "Tốc độ mô phỏng", exact: true }).selectOption("2");
  await page.getByRole("combobox", { name: "FPS hiển thị tối đa", exact: true }).selectOption("15");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "Chạy", exact: true }).click();
  await expect(row(page, "Tick")).not.toHaveText("0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Chạy", exact: true })).toBeDisabled();
  const paused = await row(page, "Tick").textContent();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForTimeout(200);
  await expect(row(page, "Tick")).toHaveText(paused!);
  await page.getByRole("button", { name: "Đặt lại", exact: true }).click();
  await expect(row(page, "Tick")).toHaveText("0");
  await expect(row(page, "Trạng thái")).toHaveText("Đang dừng");
});

test("sand legacy lesson URL, progress migration and dark navigation retain the correct edition", async ({
  page,
}) => {
  await page.addInitScript(
    ({ key, current45 }) => {
      localStorage.setItem("simulation-path-theme", "dark");
      if (!localStorage.getItem(key))
        localStorage.setItem(
          key,
          JSON.stringify({
            version: 2,
            completedLessonIds: ["p45-l01", "p46-l07", "p47-l01"],
            projectContentVersions: { p45: current45, p46: 2, p47: 2 },
          }),
        );
    },
    { key: progressKey, current45: progressContentVersions.p45 },
  );
  await page.goto(`${overview}/07-kiem-chung-va-hoan-thien`);
  await expect(page).toHaveURL(`${overview}/09-kiem-chung-va-hoan-thien`);
  await expect(page.locator(".lesson-hero h1")).toHaveText(project.lessons[8].title);
  await expect
    .poll(() =>
      page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).completedLessonIds,
        progressKey,
      ),
    )
    .toEqual(["p45-l01", "p47-l01"]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() =>
      page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).projectContentVersions.p46,
        progressKey,
      ),
    )
    .toBe(3);
  await page.locator(".lesson-nav a").first().click();
  await expect(page.locator(".lesson-hero h1")).toHaveText(project.lessons[7].title);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(
    page.locator('a[href="/downloads/project-46-falling-sand.zip"]').first(),
  ).toBeAttached();
});

test("sand final exposes complete source, copies CMake and serves the actual ZIP without download tracking", async ({
  page,
  context,
}) => {
  const requested: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/project-sources/")) requested.push(request.url());
  });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await expect(page.locator("#ma-hoan-chinh-cua-project")).toHaveText("Toàn bộ mã nguồn của dự án");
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
  await expect(main.locator("pre code")).toContainText("sand::drawTexture");
  const link = page.locator('a[href="/downloads/project-46-falling-sand.zip"]').first();
  await expect(link).toBeAttached();
  const response = await context.request.get((await link.getAttribute("href"))!, { timeout: 5000 });
  expect(response.status()).toBe(200);
  const bytes = await response.body();
  expect(bytes.subarray(0, 2).toString("ascii")).toBe("PK");
  expect(requested.length).toBeGreaterThanOrEqual(2);
  expect(requested.every((url) => new URL(url).pathname.startsWith("/project-sources/46/"))).toBe(
    true,
  );
});
