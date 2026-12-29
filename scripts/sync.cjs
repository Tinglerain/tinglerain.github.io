const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
process.chdir(__dirname + "/..");
execFileSync(process.execPath, ["scripts/convert-notes.cjs"], {
  stdio: "inherit",
});
const data = JSON.parse(fs.readFileSync("assets/course-data.json", "utf8"));
const notes = data.notes,
  groups = data.groups;
const docs = "docs";
// Recreate generated course sources and media on every update.
for (const folder of ["courses", "tech", "assets"]) {
  const target = path.resolve(docs, folder);
  if (path.dirname(target) !== path.resolve(docs))
    throw new Error("Invalid generated directory");
  fs.rmSync(target, { recursive: true, force: true });
}
const write = (name, content) => {
  const target = path.join(docs, name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
};
const fields = ["Math", "Physics", "ISEE", "Computer Science"];

const routes = new Map();
const originalTopics = new Set([
  "Computer Science/Git",
  "Computer Science/Linux",
  "Tools/Obsidian",
]);
for (const g of groups) {
  const field = g.field;
  if (!fields.includes(field)) fields.push(field);
  routes.set(
    g.id,
    (g.technical
      ? "tech/" + (originalTopics.has(field + "/" + g.name) ? g.name : g.id)
      : "courses/" + field + "/" + g.id) + "/index.md",
  );
}
for (const n of notes)
  routes.set(
    n.id,
    routes.get(groups[n.g].id).replace("index.md", n.id + ".md"),
  );
const relative = (from, to) =>
  path.posix.relative(path.posix.dirname(from), to);
const url = (from, id) =>
  relative(from, routes.get(id).replace(/\.md$/, ".html"));
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const title = (s) => s.replaceAll("\n", " ");
const headingText = (value) =>
  value
    .replace(/<[^>]+>/g, "")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .trim();
const headingId = (value) =>
  "section-" +
  require("node:crypto")
    .createHash("sha256")
    .update(headingText(value))
    .digest("hex")
    .slice(0, 12);
const bodies = new Map(notes.map((note) => [note.id, note.html]));
// Keep published fragment links after two subsections were merged.
const legacyAnchors = {
  "3b46273ab82f": {
    "1. 反馈组态判别": ["判断流程总结", "反馈类型的其他判断"],
  },
};
const headings = new Map(
  [...bodies].map(([id, body]) => [
    id,
    [...body.matchAll(/<h([1-6])>(.*?)<\/h\1>/gs)].map((match) => ({
      level: +match[1],
      text: match[2],
      id: headingId(match[2]),
    })),
  ]),
);
function anchorFor(id, anchor) {
  if (!anchor) return "";
  const wanted = decodeURIComponent(anchor);
  const item =
    (headings.get(id) || []).find((h) => headingText(h.text) === wanted) ||
    (headings.get(id) || []).find((h) => headingText(h.text).includes(wanted));
  return item ? "#" + item.id : "";
}
const nav = [],
  tech = [];
for (const field of fields) {
  const courses = [],
    topics = [];
  for (const [i, g] of groups.entries()) {
    const from = routes.get(g.id);
    if (g.field !== field) continue;
    const units = new Map();
    for (const n of notes.filter((n) => n.g === i)) {
      const unit = n.chapter || "笔记";
      if (!units.has(unit)) units.set(unit, []);
      units.get(unit).push({ [n.title]: routes.get(n.id) });
      let html = bodies.get(n.id);
      const minLevel = Math.min(
        ...(headings.get(n.id) || []).map((h) => h.level),
      );
      html = html.replace(
        /href="#(?:note|group)\/([a-f0-9]{12})(?:\/([^"]+))?"/g,
        (_, id, anchor) =>
          'href="' + url(routes.get(n.id), id) + anchorFor(id, anchor) + '"',
      );
      html = html.replace(
        /src="assets\/media\//g,
        'src="' + relative(routes.get(n.id), "assets/media") + "/",
      );
      html = html.replace(/<h([1-6])>(.*?)<\/h\1>/gs, (_, level, heading) => {
        if (heading.includes('class="katex-display"'))
          return (
            '\n\n<div id="' + headingId(heading) + '">' + heading + "</div>\n\n"
          );
        const aliases = legacyAnchors[n.id]?.[headingText(heading)] ?? [];
        const anchors = aliases
          .map((old) => `<span id="${headingId(old)}"></span>`)
          .join("");
        // Markdown headings must stay on one line; KaTeX SVG path data may
        // contain line breaks inside HTML attributes.
        return (
          (anchors ? "\n\n" + anchors : "") +
          "\n\n" +
          "#".repeat(Math.min(6, +level - minLevel + 2)) +
          " " +
          heading.replace(/\r?\n\s*/g, " ") +
          " {#" +
          headingId(heading) +
          "}\n\n"
        );
      });
      write(routes.get(n.id), "# " + title(n.title) + "\n\n" + html + "\n");
    }
    let map = "";
    if (g.map?.length) {
      const pts = g.map.flatMap((e) =>
        e.points
          ? e.points.map(([x, y]) => [e.x + x, e.y + y])
          : [
              [e.x, e.y],
              [e.x + e.w, e.y + e.h],
            ],
      );
      const x = Math.min(...pts.map((p) => p[0])) - 25,
        y = Math.min(...pts.map((p) => p[1])) - 25;
      const w = Math.max(...pts.map((p) => p[0])) - x + 25,
        h = Math.max(...pts.map((p) => p[1])) - y + 25;
      const lines = g.map
        .filter((e) => e.type === "arrow")
        .map(
          (e) =>
            '<polyline fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.6" points="' +
            e.points.map(([a, b]) => [a + e.x, b + e.y].join(",")).join(" ") +
            '" ' +
            (e.end ? 'marker-end="url(#arrow)"' : "") +
            "/>",
        )
        .join("");
      const nodes = g.map
        .filter((e) => e.type === "text")
        .map((e) => {
          const n = notes.find(
            (n) => n.g === i && n.title === e.text.replaceAll("\n", "").trim(),
          );
          const label =
            '<rect x="' +
            (e.x - 6) +
            '" y="' +
            (e.y - 3) +
            '" width="' +
            (e.w + 12) +
            '" height="' +
            (e.h + 6) +
            '" rx="6"/>' +
            e.text
              .split("\n")
              .map(
                (line, j) =>
                  '<text x="' +
                  (e.x + e.w / 2) +
                  '" y="' +
                  (e.y + ((j + 0.5) * e.h) / e.text.split("\n").length) +
                  '" font-size="' +
                  e.size +
                  '">' +
                  esc(line) +
                  "</text>",
              )
              .join("");
          return n
            ? '<g role="link" tabindex="0" data-note-href="' +
                url(from, n.id) +
                '" aria-label="' +
                esc(n.title) +
                '">' +
                label +
                "</g>"
            : "<g>" + label + "</g>";
        })
        .join("");
      map =
        '<div class="knowledge-map"><svg viewBox="' +
        [x, y, w, h].join(" ") +
        '" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M1 1 L6 3.5 L1 6" fill="none" stroke="currentColor"/></marker></defs>' +
        lines +
        nodes +
        "</svg></div>\n\n";
    }
    write(
      from,
      "# " +
        g.name +
        "\n\n" +
        map +
        (units.size || map ? "" : "暂时还没有笔记。\n") +
        [...units]
          .map(
            ([name, items]) =>
              "## " +
              name +
              "\n\n" +
              items
                .map((item) => {
                  const [label, target] = Object.entries(item)[0];
                  return "- [" + label + "](" + relative(from, target) + ")";
                })
                .join("\n"),
          )
          .join("\n\n"),
    );
    (g.technical ? topics : courses).push({
      [g.name]: [
        { [g.technical ? "主题概览" : "课程主页"]: from },
        ...[...units].map(([name, items]) => ({ [name]: items })),
      ],
    });
  }
  if (courses.length) nav.push({ [field]: courses });
  if (topics.length) tech.push({ [field]: topics });
}
write(
  "index.md",
  "---\ntemplate: home.html\nhide:\n  - navigation\n  - toc\n---\n\n# Tinglerain\n\n" +
    groups
      .map((g) => "- [" + g.name + "](" + routes.get(g.id) + ")")
      .join("\n"),
);
fs.mkdirSync(docs + "/assets", { recursive: true });
for (const f of [
  "media",
  "fonts",
  "katex.min.css",
  "katex-LICENSE.txt",
  "highlight.js-LICENSE.txt",
  "three-LICENSE.txt",
])
  fs.cpSync("assets/" + f, docs + "/assets/" + f, { recursive: true });

const yaml = require("yaml");
const config = yaml.parse(fs.readFileSync("mkdocs.yml", "utf8"));
config.nav = [
  { 首页: "index.md" },
  { 本科课程: nav },
  ...(tech.length ? [{ 技术积累: tech }] : []),
];
fs.writeFileSync("mkdocs.yml", yaml.stringify(config));
console.log("Synchronized", notes.length, "notes into", docs);
