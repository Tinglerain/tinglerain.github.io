const fs = require("node:fs");
const { decompressFromBase64 } = require("lz-string");
module.exports = function readCourseMap(file) {
  if (!fs.existsSync(file)) return;
  const payload = fs
    .readFileSync(file, "utf8")
    .split("compressed-json")[1]
    .split(String.fromCharCode(96))[0];
  const scene = JSON.parse(decompressFromBase64(payload.replace(/\s/g, "")));
  return scene.elements
    .filter((e) => !e.isDeleted)
    .map((e) => ({
      type: e.type,
      x: e.x,
      y: e.y,
      w: e.width,
      h: e.height,
      points: e.points,
      text: e.text,
      size: e.fontSize,
      align: e.textAlign,
      color: e.strokeColor,
      end: e.endArrowhead,
      start: e.startArrowhead,
    }));
};
