const fs = require("node:fs"),
  p = require("node:path"),
  hl = require("highlight.js"),
  katex = require("katex");
process.chdir(__dirname + "/..");
// Historical URL overrides only. The vault directories determine the navigation.
const courseIds = require("./course-ids.json");
const noteIds = require("./note-ids.json");
const vault =
  process.env.KNOWLEDGEBASE_PATH ||
  ["../../KnowledgeBase", "../KnowledgeBase"].find((candidate) =>
    fs.existsSync(p.join(candidate, "本科课程")),
  );
if (!vault) throw new Error("找不到知识库，请检查 KNOWLEDGEBASE_PATH。");
const dir = p.resolve(vault) + "/";
function directories(folder) {
  return fs
    .readdirSync(p.join(dir, folder), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => folder + "/" + entry.name)
    .sort();
}
const folders = ["本科课程", "技术积累"].flatMap((section) =>
  directories(section).flatMap(directories),
);
if (!folders.some((folder) => folder.startsWith("本科课程/")))
  throw new Error("未找到课程目录，停止同步");
const out = "assets/";
fs.mkdirSync(out + "media", { recursive: true });
for (const name of ["zijingang.jpeg", "statue.jpg", "yanran-poster.webp"]) {
  fs.copyFileSync("model/" + name, out + "media/" + name);
}
fs.copyFileSync("node_modules/three/LICENSE", out + "three-LICENSE.txt");
const stamp = (s) =>
  require("node:crypto")
    .createHash("sha256")
    .update(s)
    .digest("hex")
    .slice(0, 12);
for (let f of ["katex.min.css", "fonts"])
  fs.cpSync("node_modules/katex/dist/" + f, out + f, { recursive: true });
for (let lib of ["katex", "highlight.js"])
  fs.copyFileSync(
    "node_modules/" + lib + "/LICENSE",
    out + lib + "-LICENSE.txt",
  );
let groups = [],
  notes = [],
  missing = new Set(),
  media = new Map(),
  errors = [],
  edges = 0;
function walkCourse(folder) {
  const g = groups.length;
  const [section, field, topic] = folder.split("/");
  const technical = section === "技术积累";
  const key = field + "/" + topic;
  const name = p.basename(folder);
  groups.push({
    id: technical ? stamp(folder) : courseIds[key] || stamp(folder),
    folder,
    field,
    technical,
    name,
    map: require("./course-map.cjs")(
      p.join(dir, folder, name + ".excalidraw.md"),
    ),
  });
  for (const rel of fs
    .readdirSync(dir + folder, { recursive: true })
    .map((v) => v.replaceAll("\\", "/"))
    .sort()) {
    const parts = rel.split("/");
    if (
      !rel.endsWith(".md") ||
      rel.endsWith(".excalidraw.md") ||
      parts.some((part) => part.startsWith("."))
    )
      continue;
    const file = folder + "/" + rel;
    if (!fs.lstatSync(dir + file).isFile()) continue;
    const source = fs.readFileSync(dir + file, "utf8").replace(/\r/g, "");
    if (/^publish:\s*false/m.test(source.slice(0, 300))) continue;
    let raw = source
      .replace(/^\uFEFF?---\n[\s\S]*?\n---\n/, "")
      .replace(/^课程主页[：:].*$/gm, "")
      .trim();
    if (!raw) continue;
    if (technical)
      raw = raw
        .replace(/^(\s*email\s*=\s*)\S+@\S+/gim, "$1user@example.com")
        .replace(/\bzjh\b/g, "user")
        .replace(/\b192\.168\.\d+\.\d+\b/g, "192.0.2.10");
    notes.push({
      id: technical
        ? stamp(file)
        : noteIds[key + "/" + rel] || stamp(key + "/" + rel),
      title: p.basename(file, ".md"),
      chapter: parts.slice(0, -1).join(" / "),
      g,
      raw,
      refs: [],
    });
  }
}
folders.forEach(walkCourse);
const ids = new Set();
for (const { id } of [...groups, ...notes]) {
  if (!/^[a-f0-9]{12}$/.test(id) || ids.has(id))
    throw new Error("无效或重复的网页 ID：" + id);
  ids.add(id);
}

// Pasted images can still be in the attachment root before classification.
function findImage(g, name) {
  if (!/\.(png|jpe?g|webp|gif)$/i.test(name)) return;
  for (const folder of [groups[g].folder, ""]) {
    const file = p.join("_Attachments", folder, name);
    if (fs.lstatSync(dir + file, { throwIfNoEntry: false })?.isFile())
      return file;
  }
}
const md = require("markdown-it")({
  breaks: true,
  highlight(code, lang) {
    return hl.getLanguage(lang)
      ? hl.highlight(code, { language: lang }).value
      : "";
  },
})
  .use(require("markdown-it-mark"))
  .use(require("markdown-it-footnote"))
  .use(require("markdown-it-task-lists"));
let esc = md.utils.escapeHtml,
  slots = [];
md.inline.ruler.before("escape", "slot", (s, silent) => {
  if (s.src[s.pos] !== "\uE000") return false;
  let m = /^\uE000(\d+)\uE001/.exec(s.src.slice(s.pos));
  if (!m) return false;
  if (!silent) s.push("html_inline", "", 0).content = slots[m[1]] || "";
  s.pos += m[0].length;
  return true;
});
for (let n of notes) {
  slots = [];
  const save = (h) => "\uE000" + (slots.push(h) - 1) + "\uE001";
  let body = n.raw
    .replace(/%%[\s\S]*?%%/g, "")
    .replace(
      /^(\s*> *)\[!(\w+)\][+-]? *(.*)$/gm,
      (_, q, k, t) => q + "**" + (t || k) + "**",
    );
  body = body.replace(
    /^\x60{3,}[^\n]*\n[\s\S]*?^\x60{3,}|\x60[^\n\x60]+\x60|\$\$[\s\S]*?\$\$|(?<!\\)\$(?!\s)(?:\\.|[^$\n\\])+?\$|!?\[\[[^\]\n]+\]\]/gm,
    (v) => {
      if (v[0] === "\x60") return v;
      if (v[0] === "$") {
        let displayMode = v.startsWith("$$"),
          k = displayMode ? 2 : 1,
          tex = v.slice(k, -k).trim().replace(/^> */gm, "");
        tex = tex.replaceAll(
          String.raw`\newcommand{\oiint}{{\subset\!\supset}\mathllap{\iint}}`,
          "",
        );
        let html = katex.renderToString(tex, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "html",
          maxExpand: 1000,
          macros: {
            "\\R": "\\mathbb{R}",
            "\\C": "\\mathbb{C}",
            "\\N": "\\mathbb{N}",
          },
        });
        if (html.includes("katex-error"))
          errors.push([
            n.title,
            tex.slice(0, 55),
            html.match(/title="([^"]+)/)?.[1].slice(0, 85),
          ]);
        return save(html);
      }
      let [dest, alias] = v
          .replace(/^!?\[\[/, "")
          .slice(0, -2)
          .split("|"),
        [path, anchor] = dest.split("#"),
        key = p.basename(path, ".md"),
        label = esc(alias || key || anchor || "");
      const src = v[0] === "!" && findImage(n.g, key);
      if (src) {
        if (!media.has(src)) {
          let url =
            out + "media/" + stamp(fs.readFileSync(dir + src)) + p.extname(src);
          fs.copyFileSync(dir + src, url);
          media.set(src, url);
        }
        return save(
          '<img loading="lazy" src="' +
            media.get(src) +
            '" alt="' +
            esc(key) +
            '" ' +
            (/^\d+$/.test(alias) ? 'width="' + alias + '"' : "") +
            ">",
        );
      }
      let to = path
        ? notes.find((x) => x.title === key && x.g === n.g) ||
          notes.find((x) => x.title === key)
        : n;
      if (to) {
        if (to !== n && !n.refs.includes(to.id)) {
          n.refs.push(to.id);
          edges++;
        }
        return save(
          '<a href="#note/' +
            to.id +
            (anchor ? "/" + encodeURIComponent(anchor) : "") +
            '">' +
            label +
            "</a>",
        );
      }
      let g = groups.findIndex((x) => x.name === key);
      if (g >= 0)
        return save('<a href="#group/' + groups[g].id + '">' + label + "</a>");
      missing.add(key);
      return save(label);
    },
  );
  // A display equation followed immediately by a horizontal rule must not
  // become a Markdown setext heading. Separate the rule before parsing.
  body = body.replace(
    /(^|\n)([ \t]*)(\uE000(\d+)\uE001)[ \t]*\n(?=[ \t]*-{3,}[ \t]*(?:\n|$))/g,
    (match, start, indent, token, slot) =>
      slots[slot]?.includes('class="katex-display"')
        ? start + indent + token + "\n\n"
        : match,
  );
  n.html = md
    .render(body)
    .replace(/<table>/g, '<div class="scroll"><table>')
    .replace(/<\/table>/g, "</table></div>");
  n.html = n.html.replace(/\uE000(\d+)\uE001/g, (_, i) => slots[i]);
  n.text = n.raw
    .replace(/!\[\[.*?\]\]|^\s*[#>*+-]+ /gm, "")
    .replace(/[\[\]*=$\x60]/g, "");
  if (n.text.length < 20 && !n.html.includes("<img"))
    n.html +=
      "<blockquote><p>这篇笔记还在整理中，可以先阅读上面的前置知识。</p></blockquote>";
  delete n.raw;
  delete n.text;
  delete n.refs;
}
// Remove only obsolete files created by this generator.
const keep = new Set(media.values());
for (const name of fs.readdirSync(out + "media")) {
  const file = out + "media/" + name;
  if (
    /^(?:\d+|[a-f0-9]{12})\.(?:png|jpg|jpeg|webp|gif)$/i.test(name) &&
    !keep.has(file)
  ) {
    fs.unlinkSync(file);
  }
}
fs.writeFileSync(out + "course-data.json", JSON.stringify({ notes, groups }));
console.log(
  notes.length,
  groups.map((x) => x.name),
  edges,
  "links",
  media.size,
  "images",
  missing.size,
  "unresolved",
  Array.from(missing).slice(0, 15),
  errors.length,
  "math errors",
  errors.slice(0, 5),
);
