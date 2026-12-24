// Refresh the checked-in, no-build site after editing visible questions or dates.
// Usage: node scripts/metadata.mjs [--check]
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, dirname, relative, sep } from "node:path";

const base = "https://declaude.win";
const root = fileURLToPath(new URL("../public/", import.meta.url));
const check = process.argv.includes("--check");
const pages = readdirSync(root, { recursive: true }).filter(file => file.endsWith("index.html")).sort();
const plain = html => html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/\s+/g, " ").trim();
const write = (path, content) => {
  const target = join(root, path);
  if (existsSync(target) && readFileSync(target, "utf8") === content) return;
  if (check) throw Error(`Metadata changed in ${path}. Run node scripts/metadata.mjs.`);
  writeFileSync(target, content);
};
function block(id, value) {
  const source = JSON.stringify({ "@context": "https://schema.org", ...value }).replaceAll("<", "\\u003c");
  return `  <script type="application/ld+json" id="${id}">${source}</script>`;
}

const entries = [];
for (const file of pages) {
  const folder = relative(root, dirname(join(root, file))).split(sep).join("/");
  const route = folder ? `/${folder}/` : "/";
  const url = base + route;
  const src = readFileSync(join(root, file), "utf8");
  const date = src.match(/<time datetime="(\d{4}-\d{2}-\d{2})">/)[1];
  const page = JSON.parse(src.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  if (page.url !== url || page.dateModified !== date) throw Error(`Check URL and date in ${file}`);
  const priority = route === "/" ? "1.0" : route === "/kit/" ? "0.9" : "";
  entries.push({ route, url, date, priority, name: page.name, summary: page.description });
  if (route === "/") continue;

  const questions = Array.from(src.matchAll(/<details data-faq>\s*<summary[^>]*>(.*?)<\/summary>\s*<p[^>]*>(.*?)<\/p>\s*<\/details>/gs),
    ([, question, answer]) => ({
      "@type": "Question", name: plain(question), acceptedAnswer: { "@type": "Answer", text: plain(answer) },
    }));
  if (questions.length !== (src.match(/<details data-faq>/g) || []).length) throw Error(`Check FAQ markup in ${file}`);
  const trail = [["DeClaude", base + "/"]];
  if (route.startsWith("/guides/") && route !== "/guides/") trail.push(["Guides", base + "/guides/"]);
  trail.push([page.name, url]);
  const blocks = [block("breadcrumbs", { "@type": "BreadcrumbList", itemListElement: trail.map(([name, item], i) =>
    ({ "@type": "ListItem", position: i + 1, name, item })) })];
  if (questions.length) blocks.push(block("faq-data", { "@type": "FAQPage", mainEntity: questions }));
  const stripped = src.replace(/^  <script type="application\/ld\+json" id="(?:faq-data|breadcrumbs)">.*?<\/script>\n/gm, "");
  write(file, stripped.replace("</head>", () => blocks.join("\n") + "\n</head>"));
}

entries.sort((a, b) => Number(b.priority) - Number(a.priority) || a.route.localeCompare(b.route));
const urls = entries.map(({ url, date, priority }) => {
  const hints = priority ? `\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>` : "";
  return `  <url>\n    <loc>${url}</loc>\n    <lastmod>${date}</lastmod>${hints}\n  </url>`;
});
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`);
const links = entries.map(item => "- [" + item.name + "](" + item.url + ") — " + item.summary);
write("llms.txt", "# DeClaude\n\n> An independent community project about Claude research restrictions, local exports and repository instructions.\n\n## Pages and tools\n\n" + links.join("\n") + "\n");
console.log(`${entries.length} static pages · ${check ? "metadata verified" : "metadata refreshed"}`);
