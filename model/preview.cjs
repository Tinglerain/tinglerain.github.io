const { chromium } = require("playwright");
process.chdir(__dirname + "/..");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage();
    p.on("pageerror", (e) => {
      console.log(e.message);
      process.exitCode = 1;
    });
    const url =
      process.argv[2] ||
      require("url").pathToFileURL(process.cwd() + "/dist/index.html").href;
    for (let [width, height, name] of [
      [1440, 810, "desktop"],
      [1024, 768, "tablet"],
      [390, 844, "phone"],
    ]) {
      await p.setViewportSize({ width, height });
      await p.goto(url);
      await p.waitForSelector(".modeled", { timeout: 12000 });
      await p.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter((a) => a.effect.getTiming().iterations !== Infinity)
            .map((a) => a.finished.catch(() => {})),
        ),
      );
      await p.waitForTimeout(420);
      await p.screenshot({ path: "model/zijingang-" + name + ".png" });
      console.log(name, await p.title());
    }
  } finally {
    await b.close();
  }
})();
