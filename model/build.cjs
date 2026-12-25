const fs = require("node:fs");
process.chdir(__dirname + "/..");
fs.mkdirSync("docs/assets/media", { recursive: true });
fs.copyFileSync("model/zijingang.jpeg", "docs/assets/media/zijingang.jpeg");
require("esbuild").buildSync({
  entryPoints: ["model/rig.js"],
  bundle: true,
  format: "iife",
  globalName: "Yanran",
  minify: true,
  loader: { ".png": "dataurl" },
  outfile: "docs/yanran.js",
  banner: { js: "/*! Three.js – MIT License. See assets/three-LICENSE.txt */" },
});
fs.copyFileSync("node_modules/three/LICENSE", "docs/assets/three-LICENSE.txt");
