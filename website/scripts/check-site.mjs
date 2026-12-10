// Check the built site in _site/: links, anchors, assets, the sounds and the design system's page
// contract. A small HTML tree parser is enough for the pages build-site.mjs writes. Artwork, the
// design files and the sounds are compared with the @hugocxl packages in node_modules.
// Run from website/ after npm run build:site.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import { design, designFiles, icon, vector } from "./site-artwork.mjs";

const site = "_site";
const pages = ["index.html", "docs.html"];

// ─── A minimal HTML tree ────────────────────────────────────────────────
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
function parse(html) {
  const root = { tag: "#root", attrs: {}, children: [], parent: null };
  let node = root;
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>|<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/gi;
  const attributes = (text = "") =>
    Object.fromEntries([...text.matchAll(/([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? ""]));
  for (const m of html.matchAll(re)) {
    if (m[1]) node.children.push({ tag: m[1].toLowerCase(), attrs: attributes(m[2]), children: [{ text: m[3] }], parent: node });
    else if (m[5] && m[4]) {
      const tag = m[5].toLowerCase();
      let open = node;
      while (open && open.tag !== tag) open = open.parent;
      assert.ok(open, `unexpected </${tag}>`);
      node = open.parent;
    } else if (m[5]) {
      const element = { tag: m[5].toLowerCase(), attrs: attributes(m[6]), children: [], parent: node };
      node.children.push(element);
      if (!m[7] && !VOID.has(element.tag)) node = element;
    } else if (m[8]) node.children.push({ text: m[8] });
  }
  assert.equal(node, root, "unclosed elements");
  return root;
}
const elements = (node) => (node.children ?? []).filter((child) => child.tag);
const all = (node) => elements(node).flatMap((child) => [child, ...all(child)]);
const has = (element, name) => (element.attrs?.class ?? "").split(/\s+/).includes(name);
const text = (node) => (node.text !== undefined ? node.text : (node.children ?? []).map(text).join(""));
const find = (node, test) => all(node).filter(test);

// _site/design holds @hugocxl/design's stylesheet and scripts verbatim, and nothing else.
assert.deepEqual(readdirSync(`${site}/design`).sort(), [...designFiles].sort(), "design: files");
for (const file of designFiles) {
  assert.ok(readFileSync(join(design, file)).equals(readFileSync(`${site}/design/${file}`)), `design/${file} differs from @hugocxl/design`);
}
const files = readdirSync(site, { recursive: true }).map(String);
assert.deepEqual(files.filter((path) => /\.(woff2?|ttf|otf|css)$/.test(path) && path !== "design/design.css"), [], "no fonts or extra stylesheets");

// The player and the recordings are @hugocxl/sounds as published, one MP3 per sound.
const packageDir = dirname(createRequire(import.meta.url).resolve("@hugocxl/sounds/package.json"));
const { sounds, groups, feedback } = await import("@hugocxl/sounds");
const names = Object.keys(sounds);
for (const file of readdirSync(join(packageDir, "dist")).filter((file) => file.endsWith(".js"))) {
  assert.ok(readFileSync(join(packageDir, "dist", file)).equals(readFileSync(`${site}/lib/dist/${file}`)), `lib/dist/${file} differs from @hugocxl/sounds`);
}
assert.deepEqual(readdirSync(`${site}/lib/assets`).sort(), names.map((name) => `${name}.mp3`).sort(), "lib/assets: one MP3 per sound");
for (const file of ["LICENSE", "NOTICE"]) assert.ok(existsSync(`${site}/lib/${file}`), `lib/${file}`);
assert.match(readFileSync(`${site}/lib/NOTICE`, "utf8"), /Josh W\. Comeau/, "NOTICE credits Button Sounds");

// Every inlined icon and vector is exactly the package's artwork.
const sources = new Map(pages.map((name) => [name, readFileSync(`${site}/${name}`, "utf8")]));
for (const [name, html] of sources) {
  const artworks = [...html.matchAll(/<svg class="ds-(icon|vector)" data-(?:icon|vector)="([\w-]+)"[\s\S]*?<\/svg>/g)];
  assert.equal(artworks.length, html.match(/<svg\b/g)?.length ?? 0, `${name}: svg that is not an inlined icon or vector`);
  for (const [markup, kind, artwork] of artworks) {
    assert.equal(markup, await (kind === "icon" ? icon : vector)(artwork), `${name}: ${kind} ${artwork} differs from @hugocxl/${kind}s`);
  }
}

const docs = new Map(pages.map((name) => [name, parse(sources.get(name))]));
const ids = (doc) => new Set(all(doc).map((el) => el.attrs.id).filter(Boolean));
const local = (href) => !/^(https?:|mailto:|data:)/.test(href);
let links = 0;

for (const [name, doc] of docs) {
  // Links and anchors resolve, and assets exist.
  for (const a of find(doc, (el) => el.tag === "a")) {
    const href = a.attrs.href;
    assert.ok(href, `${name}: link without href`);
    assert.ok(!href.includes("hugocxl.github.io/sounds"), `${name}: absolute link to this site ${href}`);
    if (!local(href)) continue;
    links++;
    const [path, hash] = href.split("#");
    const target = !path ? name : path === "./" ? "index.html" : path;
    assert.ok(existsSync(`${site}/${target}`), `${name}: missing ${href}`);
    if (hash) assert.ok(docs.has(target) && ids(docs.get(target)).has(hash), `${name}: missing anchor ${href}`);
  }
  for (const el of find(doc, (el) => el.attrs.src || (el.tag === "link" && el.attrs.href))) {
    const path = (el.attrs.src || el.attrs.href).split(/[?#]/)[0];
    if (local(path)) assert.ok(existsSync(`${site}/${path}`), `${name}: missing asset ${path}`);
  }
  const allIds = all(doc).map((el) => el.attrs.id).filter(Boolean);
  assert.equal(new Set(allIds).size, allIds.length, `${name}: duplicate id`);

  // Every page is a plain design-system page with the shared masthead and footer.
  const head = find(doc, (el) => el.tag === "head")[0];
  const body = find(doc, (el) => el.tag === "body")[0];
  assert.ok(find(head, (el) => el.tag === "link" && el.attrs.rel === "stylesheet" && el.attrs.href === "design/design.css").length, `${name}: design.css`);
  assert.ok(find(head, (el) => el.tag === "script" && el.attrs.src === "design/theme.js" && !el.attrs.type).length, `${name}: theme.js`);
  assert.ok(find(head, (el) => el.tag === "script" && el.attrs.src === "design/design.js" && el.attrs.type === "module").length, `${name}: design.js`);
  assert.equal(find(head, (el) => el.tag === "title").length, 1, `${name}: title`);
  assert.ok(!find(doc, (el) => el.tag === "style" || "style" in el.attrs).length, `${name}: no CSS of its own`);
  assert.ok(has(body, "ds") && body.attrs["data-layout"] === "plain", `${name}: body.ds plain`);
  const [first, ...rest] = elements(body);
  assert.ok(first.tag === "header" && has(first, "ds-masthead"), `${name}: masthead first`);
  assert.deepEqual(rest.map((el) => el.tag), ["main", "footer"], `${name}: body is masthead, main, footer`);
  assert.ok(has(rest[1], "ds-footer"), `${name}: footer`);

  // Masthead: wordmark, a nav of three icon items, the theme button.
  const linkList = (root) => find(root, (el) => el.tag === "a").map((a) => `${text(a).trim()} ${a.attrs.href}`);
  assert.deepEqual(elements(first).map((el) => el.tag), ["a", "nav", "button"], `${name}: masthead order`);
  assert.ok(has(elements(first)[0], "ds-wordmark"), `${name}: wordmark`);
  assert.deepEqual(linkList(first), [
    "Sounds ./",
    "Docs docs.html",
    "GitHub https://github.com/hugocxl/sounds",
    "npm https://www.npmjs.com/package/@hugocxl/sounds",
  ]);
  const nav = elements(first)[1];
  assert.equal(nav.attrs["aria-label"], "Main", `${name}: nav label`);
  for (const item of elements(nav)) {
    assert.ok(item.tag === "a" && item.children[0]?.tag === "svg" && has(item.children[0], "ds-icon"), `${name}: nav item ${text(item)} starts with an icon`);
  }
  const current = find(first, (el) => el.attrs["aria-current"] === "page").map((el) => el.attrs.href);
  assert.deepEqual(current, name === "index.html" ? [] : [name], `${name}: current nav item`);
  const theme = elements(first).at(-1);
  assert.ok(has(theme, "ds-theme") && "data-ds-theme" in theme.attrs && theme.attrs["aria-label"], `${name}: theme button`);
  assert.equal(elements(theme)[0]?.attrs["data-icon"], "contrast", `${name}: theme icon`);

  // The generic @hugocxl footer.
  const footerLists = elements(rest[1]);
  assert.deepEqual(footerLists.map((ul) => ul.tag), ["ul", "ul"], `${name}: footer lists`);
  assert.equal(text(footerLists[0]).trim(), "© 2026 Hugo Corta", `${name}: footer copyright`);
  assert.deepEqual(linkList(rest[1]), ["GitHub https://github.com/hugocxl", "npm https://www.npmjs.com/~hugocxl"], `${name}: footer links`);

  // Accent budget, one filled button.
  assert.ok(find(doc, (el) => has(el, "ds-accent")).length <= 1, `${name}: accent budget`);
  assert.ok(find(doc, (el) => has(el, "ds-button")).length <= 1, `${name}: one filled button`);

  // Artwork: Stroke icons and vectors only, never glyphs.
  for (const svg of find(body, (el) => el.tag === "svg")) {
    if (has(svg, "ds-icon")) {
      assert.equal(svg.attrs["aria-hidden"], "true", `${name}: icon aria-hidden`);
      assert.equal(svg.attrs.viewbox, "0 0 16 16", `${name}: icon viewBox`);
    } else {
      assert.ok(has(svg, "ds-vector") && svg.attrs.role === "img", `${name}: vector`);
      assert.ok(elements(svg).some((el) => el.tag === "title" && text(el).trim()), `${name}: vector title`);
    }
  }
  const words = text(body).replace("© 2026 Hugo Corta", "").replace(/Copyright \(c\)/g, "");
  assert.doesNotMatch(words, /[←-⇿⌀-⏿■-◿☀-➿⬀-⯿]|\p{Extended_Pictographic}/u, `${name}: symbol or emoji used as an icon`);
  assert.doesNotMatch(words, /!(\s|$)/, `${name}: exclamation mark`);
  for (const button of find(body, (el) => el.tag === "button")) {
    assert.ok(text(button).trim() || button.attrs["aria-label"], `${name}: button without a name`);
  }
  for (const table of find(body, (el) => el.tag === "table")) {
    assert.ok(has(table, "ds-table") && has(table.parent, "ds-table-scroll") && table.parent.attrs.tabindex === "0", `${name}: table wrapper`);
  }
  for (const pre of find(body, (el) => el.tag === "pre")) {
    assert.ok(has(pre.parent, "ds-code") && pre.attrs.tabindex === "0", `${name}: code block`);
  }
}

// ─── Home: cards, every sound playable, grouped as the package groups them ──
const home = docs.get("index.html");
const homeHead = find(home, (el) => el.tag === "head")[0];
assert.ok(find(homeHead, (el) => el.tag === "script" && el.attrs.src === "play.js" && el.attrs.type === "module").length, "home: play.js");
const bento = elements(find(home, (el) => el.tag === "main")[0]);
assert.ok(bento.length === 1 && has(bento[0], "ds-bento"), "home: main holds one ds-bento");
const cards = elements(bento[0]);
assert.ok(cards.every((el) => has(el, "ds-tile") || has(el, "ds-section") || has(el, "ds-cta")), "home: only tiles, sections and the closing row");
const hero = cards[0];
assert.ok(has(hero, "ds-tile") && hero.attrs["data-kind"] === "hero" && find(hero, (el) => el.tag === "h1").length === 1, "home: hero tile first");
const pastel = cards.filter((el) => ["aurora", "meadow", "peach"].includes(el.attrs["data-tone"]));
assert.ok(pastel.length <= 2, "home: pastel tones used scarcely");
for (const group of Object.keys(groups)) {
  const tile = find(home, (el) => el.attrs.id === group)[0];
  assert.ok(tile && has(tile, "ds-tile"), `home: a card for ${group}`);
  const played = find(tile, (el) => el.attrs["data-sound"]).map((el) => el.attrs["data-sound"]);
  assert.deepEqual(played, names.filter((name) => sounds[name].group === group), `home: ${group} lists its sounds in order`);
}
const rows = find(home, (el) => el.attrs["data-sound"]);
assert.equal(rows.length, names.length, "home: one row per sound");
for (const row of rows) {
  assert.ok(row.tag === "a" && row.attrs.href === `lib/assets/${row.attrs["data-sound"]}.mp3` && has(row.parent.parent, "ds-options"), `home: row ${row.attrs["data-sound"]}`);
}
assert.deepEqual(find(home, (el) => el.attrs["data-haptic"]).map((el) => el.attrs["data-haptic"]), Object.keys(feedback), "home: one row per haptic");
const credits = text(find(home, (el) => el.attrs.id === "credits")[0]);
assert.match(credits, /Button Sounds/);
assert.match(credits, /Josh W\. Comeau/);
assert.match(credits, /MIT License/);

// ─── Docs: a column with the title, then docs/USAGE.md section by section ──
const guide = docs.get("docs.html");
const article = find(guide, (el) => el.tag === "article")[0];
assert.ok(article && has(article, "ds-column") && has(article, "ds-opening"), "docs: ds-column ds-opening");
const parts = elements(article);
assert.ok(has(parts[0], "ds-title") && has(parts[1], "ds-meta"), "docs: title and meta");
const headings = [...readFileSync("../docs/USAGE.md", "utf8").matchAll(/^## (.+)$/gm)].map((m) => m[1]);
const sections = parts.slice(2);
assert.ok(sections.every((el) => has(el, "ds-section")), "docs: sections");
assert.ok(!elements(sections[0]).some((el) => el.tag === "h2"), "docs: lead section has no heading");
const rendered = sections.slice(1).map((section) => text(elements(section)[0]));
assert.deepEqual(rendered.filter((heading) => heading !== "Swift"), headings, "docs: every USAGE.md section, in order");
assert.ok(rendered.includes("Swift"), "docs: Swift section");

console.log(`Site verified: ${pages.length} pages, ${links} local links, ${rows.length} sounds.`);
