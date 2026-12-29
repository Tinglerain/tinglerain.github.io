const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const server = require("./preview.cjs");
const assert = require("node:assert/strict");
(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 920 },
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const root = path.resolve("dist");
    await page.goto(base);
    await page.waitForSelector(".landscape.modeled");
    assert.equal(await page.locator(".md-footer").count(), 1);
    assert.equal(await page.locator(".md-tabs").count(), 1);
    assert.equal(
      await page
        .locator("#course-directory section:first-child .indexCourses a")
        .count(),
      fs
        .readdirSync("docs/courses", { recursive: true })
        .filter((name) => name.endsWith("index.md")).length,
    );
    await page.evaluate(
      () => (window.originalCharacter = document.querySelector("#character")),
    );
    if (
      await page.evaluate(
        () => typeof document.startViewTransition === "function",
      )
    ) {
      await page.locator(".indexCourses a").first().click();
      await page.waitForFunction(
        () => document.documentElement.dataset.revealAnimation === "homeReveal",
      );
      await page.waitForFunction(
        () => !document.documentElement.classList.contains("home-reveal"),
      );
      await page.evaluate(
        () => delete document.documentElement.dataset.revealAnimation,
      );
      await page.locator(".md-logo").first().click();
      await page.waitForFunction(
        () => document.documentElement.dataset.revealAnimation === "homeReveal",
      );
      await page.waitForFunction(
        () => !document.documentElement.classList.contains("home-reveal"),
      );
      await page.waitForSelector(".landscape.modeled");
      assert.ok(
        await page.evaluate(
          () =>
            window.originalCharacter === document.querySelector("#character"),
        ),
      );
    }
    const tabs = page.locator(".section-tabs a");
    assert.deepEqual(await tabs.allTextContents(), [
      "首页",
      "本科课程",
      "技术积累",
    ]);
    const techFields = await page
      .locator("#tech-directory h3")
      .allTextContents();
    assert.ok(
      techFields.includes("Computer Science") && techFields.includes("Tools"),
    );
    await tabs.filter({ hasText: "技术积累" }).click();
    await page.waitForURL("**/tech/Git/index.html");
    await page
      .locator(".md-nav--primary a", { hasText: /^\s*Linux\s*$/ })
      .first()
      .click();
    await page.waitForURL("**/tech/Linux/index.html");
    await tabs.filter({ hasText: "本科课程" }).click();
    await page.waitForURL("**/courses/Math/*/index.html");
    await tabs.filter({ hasText: "首页" }).click();
    await page.waitForSelector(".scene");
    const file = fs
      .readdirSync(path.join(root, "courses"), { recursive: true })
      .find((name) => name.endsWith("3f1d963a0273.html"));
    await page.goto(base + "courses/" + file.replaceAll("\\", "/"));
    await page.waitForSelector(".md-content .katex");
    assert.ok((await page.locator(".md-nav--secondary a").count()) > 0);
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 2,
      ),
    );
    await page.setViewportSize({ width: 1440, height: 920 });

    const searchInput = page.locator(".md-search__input");
    await searchInput.fill("波特图");
    await page.waitForFunction(
      () =>
        document
          .querySelector(".md-search-result__list")
          ?.textContent.includes("波特图"),
      {},
      { timeout: 15000 },
    );
    assert.deepEqual(errors, []);
    console.log(
      "Material homepage, formulas, navigation, mobile layout and search passed",
    );
  } finally {
    await browser.close();
    server.close();
  }
})();
