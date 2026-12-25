import * as T from "three";
import { mask } from "./outline";
import { animator } from "./eyes";
import art from "./yanran.png";

const W = 1672,
  H = 941;
const smooth = (lo, hi, x) => T.MathUtils.smoothstep(x, lo, hi);
const { sin, cos, exp, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, H - y, z);
const image = new Image();
image.src = art;

const plate = new Image();
plate.src = "assets/media/zijingang.jpeg";
export const ready = Promise.all([image.decode(), plate.decode()]).catch(
  () => {},
);
// Orthographic relief, in reference-image pixels. Fit torso, skull, two
// bent arms, rigid blade and the fluted skirt in the same coordinate space.
function depth(x, y) {
  const dome = (cx, cy, rx, ry) =>
    exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  function limb(ax, ay, bx, by, r) {
    const u = bx - ax,
      v = by - ay,
      t = Math.min(
        1,
        Math.max(0, ((x - ax) * u + (y - ay) * v) / (u * u + v * v)),
      );
    return exp(-(((x - ax - u * t) ** 2 + (y - ay - v * t) ** 2) / (r * r)));
  }
  const hair = -48 + 20 * sin((x - 2 * y) * 0.026) + 17 * cos(0.013 * y);
  const body =
    -4 + 103 * dome(1248, 520, 193, 277) + 48 * dome(1330, 531, 95, 85);
  const head = 161 * dome(1198, 290, 159, 174);
  const arms = Math.max(
    174 * limb(1095, 121, 1386, 243, 77),
    191 * limb(1383, 262, 1192, 408, 70),
    192 * limb(1438, 627, 1167, 564, 77),
  );
  const skirt =
    (26 + 68 * cos((x - 1210) / 230) + 18 * sin((x + 0.47 * y) / 28)) *
    smooth(664, 841, y);
  const sword = limb(951, 36, 1362, 935, 57);
  const surface = Math.max(body, head, arms, skirt);
  const outer = smooth(1360, 1555, x) * (1 - smooth(680, 860, y));
  return T.MathUtils.lerp(
    T.MathUtils.lerp(surface, hair, outer),
    200,
    smooth(0.13, 0.85, sword),
  );
}
function createRig() {
  const scene = new T.Scene();
  // Overscan keeps moving tips and the bottom crop outside the viewport.
  const zoom = 1.068,
    ox = 1100 * (1 - 1 / zoom),
    oy = 95 * (1 - 1 / zoom);
  const camera = new T.OrthographicCamera(
    ox,
    ox + W / zoom,
    H - oy,
    H - oy - H / zoom,
    1,
    2400,
  );
  camera.position.z = 1200;
  const paint = document.createElement("canvas");
  paint.width = W;
  paint.height = H;
  const brush = paint.getContext("2d");
  mask(brush);
  brush.globalCompositeOperation = "source-in";
  brush.drawImage(image, 0, 0);
  brush.globalCompositeOperation = "source-over";
  const pixels = brush.getImageData(0, 0, W, H).data;
  const eyes = animator(brush);
  const tex = new T.CanvasTexture(paint);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  const bones = [];
  function joint(name, x, y, z, parent) {
    const bone = new T.Bone();
    bone.name = name;
    bone.position.copy(V(x, y, z));
    if (parent) bone.position.sub(parent.getWorldPosition(new T.Vector3()));
    (parent || scene).add(bone);
    bones.push(bone);
    return bone;
  }
  const base = joint("Balance", 1218, 858, 45);
  const upper = joint("Guard", 1231, 722, 60, base);
  const train = joint("Pleats", 1190, 755, 20, base);
  const hair = joint("Windward", 1400, 375, -20, upper);
  const ends = joint("Tips", 1554, 406, -50, hair);
  const lower = joint("Backlocks", 1456, 570, -35, upper);
  const streamer = joint("Tassel", 911, 357, 120, upper);
  const skirtTip = joint("Hem", 990, 804, 24, train);
  const pos = [],
    uv = [],
    idx = [],
    weights = [],
    ids = [];
  const cols = 212,
    rows = 189;
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const x = 640 + ((W - 640) * i) / cols,
        y = (H * j) / rows;
      pos.push(x, H - y, depth(x, y));
      uv.push(x / W, 1 - y / H);
      // No independent deformation of hands, face or grip. The sword stays
      // on the guard joint from pommel to tip, including below the belt.
      const blade = 1 - smooth(30, 90, Math.abs(x - 934 - y * 0.455));
      const cloth =
        smooth(669, 843, y) * (1 - blade) * (1 - smooth(1080, 1240, x));
      const tip = smooth(1100, 1320, 2220 - x);
      const tails =
        smooth(1390 + 87 * smooth(410, 590, y), 1614, x) *
        (1 - smooth(639, 797, y));
      const end = smooth(1490, 1665, x);
      const back = smooth(390, 576, y);
      const charm =
        (1 - smooth(943, 1055, x)) *
        smooth(339, 520, y) *
        (1 - smooth(530, 648, y));
      if (cloth > 0) {
        ids.push(1, 2, 7, 0);
        weights.push(1 - cloth, cloth * (1 - tip), cloth * tip, 0);
      } else if (tails > 0) {
        ids.push(1, 3, 4, 5);
        weights.push(
          1 - tails,
          tails * (1 - back) * (1 - end),
          tails * (1 - back) * end,
          tails * back,
        );
      } else {
        ids.push(1, 6, 0, 0);
        weights.push(1 - charm, charm, 0, 0);
      }
      if (i && j) {
        const k = j * (cols + 1) + i,
          l = k - cols - 1;
        let filled = false;
        for (let dy = -7; dy <= 2 && !filled; dy++)
          for (let dx = -7; dx <= 2; dx++) {
            if (
              pixels[4 * ((Math.round(y) + dy) * W + Math.round(x) + dx) + 3]
            ) {
              filled = true;
              break;
            }
          }
        if (filled) idx.push(l - 1, k - 1, l, l, k - 1, k);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setIndex(idx);
  for (let [key, data, count] of [
    ["position", pos, 3],
    ["uv", uv, 2],
    ["skinIndex", ids, 4],
    ["skinWeight", weights, 4],
  ])
    geo.setAttribute(
      key,
      key === "skinIndex"
        ? new T.Uint16BufferAttribute(data, count)
        : new T.Float32BufferAttribute(data, count),
    );
  geo.computeVertexNormals();
  const skin = new T.SkinnedMesh(
    geo,
    new T.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.025,
      side: T.DoubleSide,
    }),
  );
  skin.name = "Yanran · front relief";
  skin.frustumCulled = false;
  scene.add(skin);
  scene.updateMatrixWorld(true);
  skin.bind(new T.Skeleton(bones));
  const locks = [];
  // Secondary strands are tapered 3D curves. The root is fixed in guard
  // space, the travel time of a gust grows with distance from the root.
  function strand(points, color, r, phase) {
    const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    const segments = 38,
      geometry = new T.BufferGeometry(),
      indices = [];
    const positions = new T.BufferAttribute(
      new Float32Array(6 * (segments + 1)),
      3,
    );
    geometry.setAttribute("position", positions);
    const origin = upper.getWorldPosition(new T.Vector3());
    const path = curve.getPoints(segments).map((p) => p.sub(origin));
    for (let i = 0; i < segments * 2; i += 2)
      indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    geometry.setIndex(indices);
    const mesh = new T.Mesh(
      geometry,
      new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    );
    mesh.frustumCulled = false;
    mesh.name = "Silk";
    upper.add(mesh);
    locks.push((t, gust) => {
      for (let i = 0; i <= segments; i++) {
        const q = i / segments,
          a = t * 1.84 + phase - q * 3.4;
        const p = path[i],
          dy = gust * q * q * (13 * sin(a) + 5 * cos(1.66 * a));
        const width = r * Math.pow(sin(q * Math.PI), 0.83);
        const x = p.x + gust * q * q * 5 * sin(a),
          z = p.z + gust * q * 12 * cos(a);
        positions.setXYZ(2 * i, x, p.y + dy - width, z);
        positions.setXYZ(2 * i + 1, x, p.y + dy + width, z + 0.65 * width);
      }
      positions.needsUpdate = true;
    });
  }
  strand(
    [
      [1397, 317, 42],
      [1462, 312, 54],
      [1554, 260, 69],
      [1696, 200, 45],
    ],
    0xffdacc,
    1.2,
    0.7,
  );
  strand(
    [
      [1390, 336, 35],
      [1480, 351, 48],
      [1574, 296, 65],
      [1690, 312, 64],
    ],
    0xff709e,
    2.1,
    0.3,
  );
  strand(
    [
      [1430, 443, 31],
      [1519, 469, 40],
      [1635, 416, 36],
      [1702, 408, 10],
    ],
    0xffb2c8,
    1.3,
    0.52,
  );
  strand(
    [
      [1011, 470, 65],
      [935, 558, 78],
      [985, 646, 89],
      [1111, 693, 115],
    ],
    0xbb3b71,
    7.4,
    1.8,
  );
  strand(
    [
      [1011, 470, 66],
      [933, 558, 80],
      [982, 646, 91],
      [1111, 693, 116],
    ],
    0xfc89a5,
    2.6,
    1.8,
  );
  strand(
    [
      [1005, 483, 80],
      [861, 556, 65],
      [857, 655, 56],
      [981, 696, 52],
    ],
    0xd63c76,
    3.2,
    1.2,
  );
  strand(
    [
      [1005, 483, 81],
      [859, 556, 67],
      [855, 655, 58],
      [981, 696, 53],
    ],
    0xffdaa8,
    1.15,
    1.2,
  );
  strand(
    [
      [1028, 340, 58],
      [974, 443, 57],
      [846, 577, 62],
      [917, 676, 77],
    ],
    0xff9bab,
    1.4,
    2,
  );
  strand(
    [
      [1021, 365, 60],
      [950, 478, 58],
      [819, 562, 65],
      [831, 632, 78],
    ],
    0xffded0,
    1.1,
    1.7,
  );
  let shut = 0;

  // The pelvis stays planted. Only the small chest lift is passed to the
  // head, hands and blade. Gusts act on the hair and loose fabric alone.
  function wind(t) {
    const gust = 0.82 + 0.13 * cos(0.77 * t) + 0.09 * sin(0.43 * t);
    return (
      gust *
      (0.72 * sin(1.89 * t + 0.35 * sin(0.63 * t)) +
        0.22 * sin(3.31 * t + 0.72) +
        0.16 * sin(1.16 * t - 0.81))
    );
  }
  function pose(t, impulse, blink) {
    const breath = sin(1.42 * t) + 0.1 * sin(2.84 * t - 0.28);
    upper.position.y = 136 + 1.32 * breath;
    upper.rotation.x = -0.0032 * breath;
    const push = 1 + 0.14 * impulse;
    // Follow the same gust with increasing delay along each strand.
    hair.rotation.z = 0.079 * wind(t - 0.08) * push;
    hair.rotation.y = 0.018 * wind(t - 0.17);
    ends.rotation.z = 0.1 * wind(t - 0.51) * push;
    lower.rotation.z = 0.071 * wind(t - 0.44) * push;
    streamer.rotation.z = 0.029 * wind(t - 0.28) * push;
    // Cloth is heavier than hair and damps the short gusts.
    const cloth = (delay) =>
      0.56 * wind(t - delay) + 0.44 * wind(t - delay - 0.36);
    train.rotation.z = -0.042 * cloth(0.33) * push;
    skirtTip.rotation.z = -0.057 * cloth(0.68) * push;
    const breeze = 1.18 + 0.19 * sin(0.77 * t) + 0.22 * impulse;
    for (let move of locks) move(t, breeze);
    if (shut !== blink) {
      brush.drawImage(image, 1102, 290, 165, 70, 1102, 290, 165, 70);
      if (blink) eyes(blink);
      tex.needsUpdate = true;
      shut = blink;
    }
    scene.updateMatrixWorld(true);
  }
  const point = (x, y) => {
    const p = upper.localToWorld(V(x, y, depth(x, y)).sub(V(1231, 722, 60)));
    return [(p.x - ox) * zoom, (H - p.y - oy) * zoom];
  };
  return { scene, camera, pose, point, skin, bones };
}
let rig,
  renderer,
  unavailable = false;
function animateYanran(canvas) {
  let start,
    hit = -10,
    next = 2.2,
    last = 0,
    blink = -5;
  const host = canvas.parentElement;
  function draw(now) {
    if (
      unavailable ||
      !image.complete ||
      !plate.complete ||
      !image.naturalWidth ||
      !plate.naturalWidth
    )
      return;
    if (!renderer) {
      try {
        renderer = new T.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: false,
        });
        renderer.setSize(W, H, false);
        canvas.addEventListener("webglcontextlost", () =>
          canvas.parentElement?.classList.remove("modeled"),
        );
        rig = createRig();
      } catch (err) {
        unavailable = true;
        console.warn("3D unavailable", err);
        return;
      }
    }

    start ??= now;
    const t = (last = (now - start) / 1000);
    if (t >= next) {
      blink = t;
      next = t + 3.4 + Math.random() * 2.7;
    }
    const phase = t - blink,
      elapsed = t - hit;
    const close = Math.min(
      smooth(0, 0.105, phase),
      1 - smooth(0.14, 0.312, phase),
    );
    rig.pose(t, elapsed < 1.8 ? sin((elapsed * Math.PI) / 1.8) ** 2 : 0, close);
    if (renderer.getContext().isContextLost()) return;
    renderer.render(rig.scene, rig.camera);
    host.classList.add("modeled");
  }
  draw.react = () => {
    if (last - hit > 1.6) {
      hit = last;
      next = last + 0.12;
    }
  };
  draw.point = (x, y) => (rig ? rig.point(x, y) : [x, y]);
  return draw;
}
export function mount(canvas) {
  if (!renderer || renderer.domElement === canvas) return canvas;
  canvas.replaceWith(renderer.domElement);
  return renderer.domElement;
}
export { animateYanran, createRig, image };
