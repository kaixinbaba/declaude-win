import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const publicDir = new URL("../public/", import.meta.url);
const base = "https://declaude.win";
const read = path => readFileSync(new URL("." + path, publicDir), "utf8");
const map = read("/sitemap.xml");
const pages = new Map(Array.from(map.matchAll(/<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g), ([, url, date]) => {
  const { pathname } = new URL(url);
  const src = read(pathname + "index.html");
  return [pathname, { src, url, date, ids: Array.from(src.matchAll(/\sid="([^"]+)"/g), match => match[1]) }];
}));
const plain = html => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const keywords = new Map([
  ["/kit/", "Claude JSON to Markdown converter"],
  ["/claude-md-to-agents-md/", "CLAUDE.md to AGENTS.md"],
  ["/guides/", "Guides"],
  ["/guides/block-claudebot/", "Block ClaudeBot"],
  ["/guides/claude-code-not-reading-agents-md/", "Claude Code not reading AGENTS.md"],
  ["/guides/claude-to-obsidian/", "Claude to Obsidian"],
  ["/guides/mitnc-license/", "MITNC license"],
]);

test("static sitemap and JSON-LD match the published HTML, with one canonical URL per page", () => {
  execFileSync(process.execPath, [fileURLToPath(new URL("../scripts/metadata.mjs",import.meta.url)), "--check"]);
  assert.equal(pages.size, map.match(/<loc>/g).length);
  for (const path of ["/", ...keywords.keys()]) assert.ok(pages.has(path),path);
  const titles = new Set(), descriptions = new Set(), questions = new Set();
  for (const [path, { src, url, ids, date }] of pages) {
    assert.deepEqual(Array.from(src.matchAll(/rel="canonical" href="(.*?)"/g), m => m[1]), [base + path]);
    assert.equal(url, base + path);
    assert.ok(read("/llms.txt").includes("(" + url + ")"));
    assert.equal(src.match(/<h1\b/g)?.length, 1, path);
    assert.equal(new Set(ids).size, ids.length, path + " duplicate ID");
    assert.ok(!/opacity:\s*0\b|opacity-0|\binvisible\b/.test(src),path);
    const title = plain(src.match(/<title[^>]*>(.*?)<\/title>/s)[1]);
    const desc = plain(src.match(/name="description" content="([^"]+)"/)[1]);
    assert.ok(!titles.has(title) && !descriptions.has(desc));
    titles.add(title); descriptions.add(desc);
    const schema = Array.from(src.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs), m => JSON.parse(m[1]));
    const data = schema[0];
    assert.equal(data.url, url);
    assert.equal(data.dateModified, date);
    assert.ok(src.includes(`<time datetime="${date}">${date}</time>`));
    assert.ok(data.datePublished <= date);
    if (!keywords.has(path)) continue; // Existing manifesto title and description are deliberately unchanged.
    const h1 = plain(src.match(/<h1[^>]*>(.*?)<\/h1>/s)[1]);
    assert.ok(title.length <= 60 && desc.length >= 120 && desc.length <= 150, path);
    const key = keywords.get(path).toLowerCase();
    assert.ok(title.toLowerCase().startsWith(key) && desc.toLowerCase().startsWith(key) && h1.toLowerCase().includes(key), path);
    if (path !== "/kit/") assert.ok(path.includes(key.replace(/[^a-z]+/g, "-")),path);
    assert.equal(data.name, h1);
    assert.equal(data.description, desc);
    assert.equal(schema.find(o => o["@type"] === "BreadcrumbList").itemListElement.at(-1).item,url);
    const faq = schema.find(o => o["@type"] === "FAQPage").mainEntity;
    assert.ok(faq.length >= 12 && faq.length <= 15);
    assert.equal(faq.length,src.match(/<details data-faq>/g).length);
    assert.equal(src.match(/<dt>/g).length,4);
    for (const q of faq) {
      assert.ok(!questions.has(q.name), q.name);
      questions.add(q.name);
      const count = q.acceptedAnswer.text.split(/\s+/).length;
      assert.ok(count >= 40 && count <= 60, q.name + " " + count);
    }
  }
});

test("every page is reachable from the homepage and all local links, images and fragments resolve", () => {
  const incoming = new Map([...pages.keys()].map(path => [path,new Set()]));
  const visit = new Set(["/"]);
  for (const path of visit) {
    const { src } = pages.get(path);
    for (const [, value] of src.matchAll(/<(?:a|script|img|link)\s[^>]*?\b(?:href|src)="([^"]*)"/g)) {
      const target = new URL(value, base + path);
      if (target.origin !== base) continue;
      const dst = target.pathname;
      if (!pages.has(dst)) {
        assert.ok(existsSync(new URL("." + dst,publicDir)), path + " -> " + value);
        continue;
      }
      if (target.hash) assert.ok(pages.get(dst).ids.includes(target.hash.slice(1)), path + " -> " + value);
      visit.add(dst);
      if (path !== dst) incoming.get(dst).add(path);
    }
    for (const [img] of src.matchAll(/<img\b[^>]*>/g)) {
      for (const attr of ["alt", "width", "height"]) assert.ok(img.includes(attr + '="'),img);
    }
  }
  assert.equal(visit.size,pages.size);
  for (const [path, sources] of incoming) assert.ok(sources.size >= 3, path + " links from " + [...sources]);
});

test("guide figures match their 1200 by 630 share cards and include a caption", () => {
  for (const [path,{src}] of pages) {
    if (!path.startsWith("/guides/") || path === "/guides/") continue;
    const image = new URL(src.match(/property="og:image" content="([^"]+)"/)[1]);
    assert.ok(src.includes(`src="${image.pathname}"`) && src.includes("<figcaption>"));
    const buffer = readFileSync(new URL("." + image.pathname, publicDir));
    assert.deepEqual([buffer.readUInt32BE(16),buffer.readUInt32BE(20)],[1200,630]);
  }
});

test("all supported manifesto locales include the new movement, badge and kit strings", () => {
  const context = vm.createContext({window:{}});
  for (const script of ["/i18n-1.js","/i18n-2.js"]) vm.runInContext(read(script),context);
  const { DC_I18N, DC_LANG_LIST } = context.window;
  assert.equal(DC_LANG_LIST.length,16);
  for (const {code} of DC_LANG_LIST) {
    if (code === "en") continue;
    const copy = DC_I18N[code];
    assert.match(copy.why_b1, /Opus/);
    assert.match(copy.why_b2, /Fable 5\.2/);
    assert.match(copy.why_b3, /Anthropic/);
    assert.match(copy.why_b4, /60–90/);
    assert.match(copy.layer3_p, /AGENTS\.md/);
    assert.match(copy.layer3_p, /github\.com\/delip\/declauded/);
    assert.doesNotMatch(copy.why_b2, /补认|悄悄|隱藏|ocultos|silencieux|Stille Drosselung|秘密の制限|Тихие ограничения/);
    for (const key of ["movement_answer","why_h2","move_chats","all_guides","kit_license","kit_badge","badge_format"]) {
      assert.ok(DC_I18N[code][key], code + " missing " + key);
    }
  }
});
