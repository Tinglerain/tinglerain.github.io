const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 1672, height: 941 } });
    p.on("pageerror", (e) => console.log(e.message));
    p.on("console", (m) => {
      if (m.type() === "error" || m.type() === "warning")
        console.log(m.text().slice(0, 180));
    });
    await p.goto(
      process.argv[2] ||
        require("url").pathToFileURL(process.cwd() + "/dist/index.html").href,
    );
    await p.waitForSelector(".modeled", { timeout: 9000 });
    for (let t of [1000, 2320, 5100]) {
      await p.waitForTimeout(250);
      await p.screenshot({
        path: "node_modules/trmodel" + t + ".png",
        clip: { x: 720, y: 0, width: 952, height: 941 },
      });
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(500);
    await p.screenshot({ path: "node_modules/trmodelmobile.png" });
  } finally {
    await b.close();
  }
})();
