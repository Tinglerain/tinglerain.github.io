export function animator(ctx) {
  const sockets = [
    {
      mask: new Path2D(
        "M1111 315 Q1124 308 1143 316 Q1166 328 1176 339 L1179 349 Q1164 356 1139 353 Q1117 352 1111 315",
      ),
      a: [1112, 323, 1130, 311, 1162, 327, 1174, 343],
      b: [1114, 331, 1128, 353, 1150, 354, 1172, 346],
      sign: 1,
    },
    {
      mask: new Path2D(
        "M1207 340 Q1216 316 1253 297 L1263 306 L1263 324 L1218 349 L1207 345Z",
      ),
      a: [1262, 307, 1246, 304, 1219, 319, 1210, 341],
      b: [1262, 311, 1248, 328, 1228, 345, 1210, 342],
      sign: -1,
    },
  ];
  function eyelid(eye, f) {
    const { mask, a, b, sign } = eye;
    const [x, y, u, v, r, s, i, j] = a.map((n, k) => n + (b[k] - n) * f);
    ctx.save();
    ctx.clip(mask);
    const shade = ctx.createLinearGradient(0, 308, 0, 352);
    shade.addColorStop(0, "#f3b5b7");
    shade.addColorStop(0.6, "#f8c1c0");
    shade.addColorStop(1, "#ffd7d3");
    ctx.fillStyle = shade;
    if (f > 0.8) {
      ctx.globalAlpha = (f - 0.8) * 5;
      ctx.fillRect(1100, 280, 180, 80);
      ctx.globalAlpha = 1;
    }
    ctx.beginPath();
    ctx.moveTo(x - sign * 8, 275);
    ctx.lineTo(x - sign * 8, y);
    ctx.lineTo(x, y);
    ctx.bezierCurveTo(u, v, r, s, i, j);
    ctx.lineTo(i + sign * 6, j + 1);
    ctx.lineTo(i + sign * 6, 275);
    ctx.fill();
    ctx.strokeStyle = "#bb666e";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.bezierCurveTo(u, v - 7, r, s - 5, i, j - 4);
    ctx.stroke();
    ctx.fillStyle = "#45091f";
    ctx.beginPath();
    ctx.moveTo(x - sign * 5, y - 4);
    ctx.bezierCurveTo(u, v - 5, r, s - 2, i + sign * 2, j);
    ctx.bezierCurveTo(r, s + 1, u, v + 3, x - sign * 3, y + 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + sign * 11, y + f * 7);
    ctx.lineTo(x - sign * 4, y - 6);
    ctx.lineTo(x + sign * 4, y + 3);
    ctx.fill();
    ctx.restore();
  }
  return (f) => {
    ctx.save();
    ctx.clip(new Path2D("M1105 305 L1264 293 L1264 319 L1204 356 L1105 355 Z"));
    for (let eye of sockets) eyelid(eye, f);
    ctx.restore();
  };
}
