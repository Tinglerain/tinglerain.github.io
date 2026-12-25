const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..", "dist");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
};
const server = http.createServer((req, res) => {
  let file;
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    file = path.resolve(root, "." + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + path.sep))
      throw Error("Invalid path");
    if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.statSync(file).isFile()) throw Error("Not a file");
  } catch {
    res.writeHead(404).end();
    return;
  }
  // Material checks sitemap URLs (including their port) before instant navigation.
  // Keep the published sitemap unchanged and adapt it only for local preview.
  if (file === path.join(root, "sitemap.xml")) {
    const origin = "http://127.0.0.1:" + server.address().port;
    const xml = fs
      .readFileSync(file, "utf8")
      .replaceAll("https://tinglerain.github.io", origin);
    res.writeHead(200, {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(xml);
    return;
  }
  res.writeHead(200, {
    "Content-Type": types[path.extname(file)] || "application/octet-stream",
    "Cache-Control": "no-store",
  });
  fs.createReadStream(file).pipe(res);
});
if (require.main === module) server.listen(43128, "127.0.0.1");
module.exports = server;
