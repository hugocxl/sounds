// Build the GitHub Pages site from website/ into _site/.
// Pages follow @hugocxl/design, with Stroke icons from @hugocxl/icons and vectors from
// @hugocxl/vectors. The sounds, their catalog and the player come from the published
// @hugocxl/sounds; the docs page is docs/USAGE.md. All are npm devDependencies.
// Run from website/ after npm ci: npm run build:site
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { design, designFiles, icon, vector } from "./site-artwork.mjs";

const out = "_site";
const read = (path) => readFileSync(path, "utf8");
const escape = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const inline = (text) =>
  escape(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
const code = (source) =>
  `<div class="ds-code"><pre tabindex="0"><code>${escape(source)}</code></pre><button type="button">Copy</button></div>`;

// ─── The sounds, grouped as the package groups them ──────────────────────
const { sounds, groups, feedback } = await import("@hugocxl/sounds");
const packageDir = dirname(createRequire(import.meta.url).resolve("@hugocxl/sounds/package.json"));
const { version } = JSON.parse(read(join(packageDir, "package.json")));
const names = Object.keys(sounds);
// The site's words for each group, and where its card sits: keyboard on a wide split card, the
// others two by two, short lists beside short lists.
const groupNotes = {
  keyboard: "Mechanical and low-profile keys, spacebars and a volume knob, from four keyboards.",
  mouse: "Clicks from three mice and a trackball.",
  toggle: "Pairs that turn something on and off: a guitar toggle, tonal and synth buttons, and a lock.",
  gamepad: "Face buttons, paddles and bumpers from a DualSense, a Steam Deck and an arcade controller.",
  misc: "Remotes, radios, poppers, latches and other everyday buttons.",
};
const groupLayout = {
  keyboard: { span: 12, split: true },
  mouse: { span: 6 },
  toggle: { span: 6 },
  gamepad: { span: 6 },
  misc: { span: 6 },
};
const missing = Object.keys(groups).filter((group) => !groupLayout[group]);
if (missing.length) throw new Error(`No card for the sound groups ${missing.join(", ")}`);

const row = (name) =>
  `<li><a href="lib/assets/${name}.mp3" data-sound="${name}" title="${escape(sounds[name].description)}"><span>{{icon play}}${escape(sounds[name].title)}</span><span class="ds-label">${name}</span></a></li>`;
const groupTile = (group) => {
  const members = names.filter((name) => sounds[name].group === group);
  const words = `<span class="ds-label">${members.length} sounds</span><h2>${escape(groups[group])}</h2><p>${escape(groupNotes[group])}</p>`;
  const list = `<ul class="ds-options">${members.map(row).join("")}</ul>`;
  const { span, split } = groupLayout[group];
  return split
    ? `<section class="ds-tile" id="${group}" data-span="${span}" data-layout="split"><div>${words}</div>${list}</section>`
    : `<section class="ds-tile" id="${group}" data-span="${span}">${words}${list}</section>`;
};
const order = Object.keys(groupLayout);
const listen = order.map(groupTile).join("\n    ");
const haptics = `<ul class="ds-options">${Object.entries(feedback)
  .map(([kind, { sound }]) => `<li><a href="lib/assets/${sound}.mp3" data-haptic="${kind}"><span>{{icon vibrate}}${kind}</span><span class="ds-label">${sound}</span></a></li>`)
  .join("")}</ul>`;

// ─── Docs: docs/USAGE.md as sections ─────────────────────────────────────
function markdown(source) {
  const lines = source.split("\n");
  const sections = [{ id: "", heading: "", html: [] }];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("# ") || !line.trim()) continue;
    if (line.startsWith("## ")) {
      const heading = line.slice(3).trim();
      sections.push({ id: heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), heading, html: [] });
    } else if (line.startsWith("```")) {
      const body = [];
      while (!lines[++i].startsWith("```")) body.push(lines[i]);
      sections.at(-1).html.push(code(body.join("\n")));
    } else if (line.startsWith("|")) {
      const rows = [];
      for (; lines[i]?.startsWith("|"); i++) rows.push(lines[i].slice(1, -1).split("|").map((cell) => cell.trim()));
      i--;
      const [head, , ...body] = rows;
      sections.at(-1).html.push(
        `<div class="ds-table-scroll" tabindex="0"><table class="ds-table"><thead><tr>${head.map((cell) => `<th>${inline(cell)}</th>`).join("")}</tr></thead><tbody>${body
          .map((cells) => `<tr>${cells.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table></div>`,
      );
    } else {
      sections.at(-1).html.push(`<p>${inline(line)}</p>`);
    }
  }
  return sections;
}
const swift = {
  id: "swift",
  heading: "Swift",
  html: [
    "<p>The same sounds ship as the <code>Sounds</code> Swift library, for macOS 12, iOS 15, tvOS 15 and watchOS 8 or later. <span class=\"ds-muted\">It plays the bundled MP3 sprites through <code>AVAudioEngine</code>, and <code>haptic</code> also taps the trackpad or the device where it can.</span></p>",
    code('.package(url: "https://github.com/hugocxl/sounds.git", from: "1.0.0")\n// target dependency: .product(name: "Sounds", package: "sounds")'),
    code('import Sounds\n\nDSSound.uhkSoft.press()\nDSSound.uhkSoft.release()\nDSSounds.shared.haptic(.success)\n\nDSSounds.shared.volume = 0.4\nDSSounds.shared.isEnabled = false'),
  ],
};
// Links to this site from the guide stay on the site.
const usage = markdown(read("../docs/USAGE.md").replaceAll("https://hugocxl.github.io/sounds/", "./"));
usage.splice(usage.findIndex((section) => section.id === "credits-and-license"), 0, swift);
const docs = usage
  .map(({ id, heading, html }) =>
    heading
      ? `<section class="ds-section" id="${id}">\n        <h2>${escape(heading)}</h2>\n        ${html.join("\n        ")}\n      </section>`
      : `<section class="ds-section">\n        ${html.join("\n        ")}\n      </section>`,
  )
  .join("\n      ");

// ─── Templates ───────────────────────────────────────────────────────────
const pages = ["index.html", "docs.html"];
const values = { version, count: String(names.length), listen, haptics, docs };
const partial = (name) => read(`partials/${name}.html`).replace(/\n$/, "");
const fill = (template, page) =>
  template
    .replace(/\{\{head ([^}]*)\}\}/, (_, args) => {
      const attributes = Object.fromEntries([...args.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
      return partial("head").replace(/\{\{(\w+)\}\}/g, (__, key) => attributes[key] ?? "");
    })
    .replace("{{masthead}}", partial("masthead").replace(`<a href="${page}">`, `<a href="${page}" aria-current="page">`))
    .replace("{{footer}}", partial("footer"))
    .replace(/\{\{([\w-]+)\}\}/g, (match, key) => (key in values ? values[key] : match));
const filled = new Map(pages.map((page) => [page, fill(read(page), page)]));

// Artwork the pages name, from the packages.
const artwork = async (kind, markup) => {
  const wanted = new Set([...filled.values()].flatMap((html) => [...html.matchAll(new RegExp(`\\{\\{${kind} ([\\w-]+)\\}\\}`, "g"))].map((m) => m[1])));
  return new Map(await Promise.all([...wanted].map(async (name) => [name, await markup(name)])));
};
const icons = await artwork("icon", icon);
const vectors = await artwork("vector", vector);

rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/design`, { recursive: true });
for (const file of designFiles) cpSync(join(design, file), `${out}/design/${file}`);
// The player and the recordings, as @hugocxl/sounds publishes them: lib/dist/engine.js loads
// ../assets/<name>.mp3, so the package's own default base URL works unchanged.
mkdirSync(`${out}/lib/dist`, { recursive: true });
for (const file of readdirSync(join(packageDir, "dist")).filter((file) => file.endsWith(".js"))) {
  cpSync(join(packageDir, "dist", file), `${out}/lib/dist/${file}`);
}
cpSync(join(packageDir, "assets"), `${out}/lib/assets`, { recursive: true });
for (const file of ["LICENSE", "NOTICE"]) cpSync(join(packageDir, file), `${out}/lib/${file}`);
cpSync("play.js", `${out}/play.js`);

for (const [page, html] of filled) {
  const done = html
    .replace(/\{\{icon ([\w-]+)\}\}/g, (_, name) => icons.get(name))
    .replace(/\{\{vector ([\w-]+)\}\}/g, (_, name) => vectors.get(name));
  const unknown = done.match(/\{\{[^}]*\}\}/);
  if (unknown) throw new Error(`${page}: unknown template value ${unknown[0]}`);
  writeFileSync(`${out}/${page}`, done);
}
writeFileSync(`${out}/.nojekyll`, "");
console.log(`Built the Sounds site with ${names.length} sounds from @hugocxl/sounds ${version}.`);
