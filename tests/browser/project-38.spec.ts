import { test, expect } from "@playwright/test";
import project from "../../course/projects/p38/manifest";

const route = "/projects/kestrel-dust-wake";
test("compare native frames with a keyboard, open source and follow all seven Kestrel lessons", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(route);
  const gallery = page.locator("[data-native-media]");
  const choices = gallery.getByRole("group", {name:"Chọn cảnh"}).getByRole("button");
  await expect(choices).toHaveCount(3);
  const files = ["before.png","passage.png","coast.png"];
  for (const [index,name] of files.entries()) {
    await choices.nth(index).focus();
    await choices.nth(index).press("Enter");
    await expect(choices.nth(index)).toHaveAttribute("aria-pressed","true");
    const img = gallery.getByRole("img").first();
    await img.scrollIntoViewIfNeeded();
    const src = await img.evaluate(async el => {
      const picture = el as HTMLImageElement;
      await picture.decode();
      return { url: picture.currentSrc, width: picture.naturalWidth, height: picture.naturalHeight };
    });
    expect(src.url).toContain("/field-notes/kestrel-dust-wake/"+name);
    expect(src.width).toBeGreaterThanOrEqual(960);
    expect(src.height).toBeGreaterThanOrEqual(540);
  }
  for (const lesson of project.lessons) {
    await page.goto(route+"/"+lesson.slug);
    await expect(page.getByRole("heading",{name:lesson.title,exact:true}).first()).toBeVisible();
    await expect(page.locator("[data-native-media]")).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
  }
  await expect(page.locator('a[href="/downloads/project-38-kestrel-dust-wake.zip"]').first()).toHaveAttribute("href",/\.zip$/);
  await page.goto("/projects/charged-particle-chamber/04-boris-va-moc-thoi-gian");
  await expect(page).toHaveURL(new RegExp(route+"$"));
  expect(errors).toEqual([]);
});
