import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const catalog: { slug: string }[] = JSON.parse(
  readFileSync(new URL("../../course/projects.json", import.meta.url), "utf8"),
);

// Measure the entire panel (legend, content row, gutters and position), not a single button.
async function profiles(page: Page) {
  return await page.locator("[data-lab-ui]").evaluateAll((shells) =>
    shells.map((shell) => {
      const areas = [...shell.querySelectorAll<HTMLElement>(".lab-controls")];
      const visible = (el: Element) => el.getClientRects().length > 0;
      const rect = shell.getBoundingClientRect();
      const first = areas.find(visible)?.getBoundingClientRect();
      const scene = [...shell.querySelectorAll("canvas")].find((el) => !el.closest("button"));
      return {
        noOrphans: [...shell.querySelectorAll("input,button,select,textarea")].every(
          (el) => !!el.closest(".lab-controls"),
        ),
        nested: !!shell.querySelector(".lab-controls .lab-controls"),
        emptyVisible: areas.some(
          (el) =>
            visible(el) && !el.querySelector("button, input, select, textarea, summary, a[href]"),
        ),
        inOrder:
          !scene ||
          (!!areas[0] &&
            !!(areas[0].compareDocumentPosition(scene) & Node.DOCUMENT_POSITION_FOLLOWING) &&
            (!first || !visible(scene) || first.bottom <= scene.getBoundingClientRect().top + 1) &&
            !scene.closest(".lab-controls")),
        edges: first ? [first.left - rect.left, rect.right - first.right] : [],
        groups: areas.map((el) => {
          const title = el.querySelector(":scope > legend"),
            row = el.querySelector(":scope > .lab-control-row");
          if (!title || !row || !title.textContent?.trim()) return null;
          const box = getComputedStyle(el),
            content = getComputedStyle(row),
            font = getComputedStyle(title);
          return [
            box.backgroundColor,
            box.color,
            box.borderBottom,
            box.padding,
            box.margin,
            box.borderRadius,
            content.display,
            content.flexWrap,
            content.gap,
            font.fontFamily,
            font.fontSize,
            font.fontWeight,
            font.color,
          ];
        }),
      };
    }),
  );
}
async function load(page: Page, path: string) {
  const response = await page.goto("/projects/" + path, { waitUntil: "domcontentloaded" });
  expect(response?.ok(), path).toBe(true);
  await expect(page.locator("[data-lab-ui]").first()).toBeAttached();
  await page.waitForFunction(() =>
    [...document.querySelectorAll("[data-lab-ui]")].every((el) =>
      el.hasAttribute("data-native-media")
        ? el.getAttribute("data-ready") === "true"
        : !!el.querySelector("canvas") && !!el.querySelector(".lab-controls"),
    ),
  );
}
const unusualLessons = [
  "mandelbulb-explorer/07-preview-va-anh-tinh-dan",
  "falling-sand/01-ve-luoi-vat-lieu",
  "heat-plate/06-buoc-thoi-gian-on-dinh",
  "sph-water-gpu/02-mo-hinh-sph-ba-chieu",
  "volume-slicer/03-dung-ba-mat-cat",
  "volume-ray-marching/09-do-chat-luong-va-thoi-gian",
  "voxel-chunk/06-doc-tung-lop-block",
  "atomic-playground/10-luu-cau-hinh-va-reset",
  "tiny-flex/03-chia-phan-du",
];
const slugs = [...catalog.map((project) => project.slug), ...unusualLessons];
for (let start = 0; start < slugs.length; start += 10) {
  test("panel layout across the catalog: " + slugs[start], async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await load(page, "hello-pixels");
    const standard = (await profiles(page))[0],
      reference = standard.groups[0];
    expect(reference).toBeTruthy();
    const desktop = page.viewportSize()!;
    for (const slug of slugs.slice(start, start + 10)) {
      await load(page, slug);
      for (const profile of await profiles(page)) {
        expect.soft(profile.noOrphans, slug).toBe(true);
        expect.soft(profile.nested, slug).toBe(false);
        expect.soft(profile.emptyVisible, slug).toBe(false);
        expect.soft(profile.inOrder, slug).toBe(true);
        for (const [index, edge] of profile.edges.entries())
          expect
            .soft(Math.abs(edge - standard.edges[index]), slug + " panel inset")
            .toBeLessThanOrEqual(1);
        for (const group of profile.groups) expect.soft(group, slug).toEqual(reference);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      const spilling = await page
        .locator(".lab-controls")
        .evaluateAll((panels) =>
          panels
            .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
            .map((el) => el.querySelector("legend")?.textContent),
        );
      expect.soft(spilling, slug + " at 390px").toEqual([]);
      await page.setViewportSize(desktop);
    }
  });
}
