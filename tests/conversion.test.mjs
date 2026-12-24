import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, posix } from "node:path";
import "../public/kit/repo-files.js";
import "../public/kit/zip-rescue.js";

const { convert, rulesFiles, draftScript, maxBytes } = globalThis.DCRepo;
const { buildZipBlob, readExportFiles, convertClaudeExport } = globalThis.DCZipRescue;
const chat = (title) => ({
  name: title, created_at: "2026-12-19T08:10:00Z",
  chat_messages: [{ sender: "human", text: "What should I check first?".repeat(4) },
    { sender: "assistant", content: [{ type: "text", text: "Open the logs." }] }],
});
async function archive(path, data) {
  return new File([await buildZipBlob([{ path, content: JSON.stringify(data) }])], "part.zip");
}

test("migrate only a leading title and preserve code, indentation, imports and non-English text", () => {
  const content = "\uFEFF# CLAUDE.md\r\n\r\n  中文  \r\n~~~md\r\n# CLAUDE.md\r\n@AGENTS.md\r\n~~~\r\n@docs/test.md";
  assert.deepEqual(convert(content), {
    content: "# AGENTS.md\n\n  中文  \n~~~md\n# CLAUDE.md\n@AGENTS.md\n~~~\n@docs/test.md\n",
    renamed: true, review: [8],
  });
  assert.equal(convert("---\ntitle: notes\n---\n# Project\n").content, "---\ntitle: notes\n---\n# Project\n");
  assert.equal(rulesFiles("Run tests.", "Use /memory")[1].content, "@AGENTS.md\n\nUse /memory\n");
});

test("reject empty, oversized, binary and already linked drafts", () => {
  for (const text of [" ", "A\0", "A".repeat(maxBytes+1), "@AGENTS.md", "@./CLAUDE.md", "Load @./AGENTS.md"]) {
    assert.throws(() => rulesFiles(text));
  }
  assert.throws(() => rulesFiles("use npm", "@AGENTS.md"));
});

test("the script stages drafts without changing existing files or interpreting Markdown", () => {
  const cwd = mkdtempSync(join(tmpdir(),"dc-draft-"));
  try {
    writeFileSync(join(cwd,"AGENTS.md"),"original");
    const files = rulesFiles("DECLAUDE_END\nDECLAUDE_END_2\n$HOME\n  run tests  \n");
    files.push({ path: ".well-known/tdmrep.json", content: "[]\n" });
    execFileSync("/bin/sh", [], { input:draftScript(files), cwd });
    assert.equal(readFileSync(join(cwd,"AGENTS.md"),"utf8"),"original");
    const folder = readdirSync(cwd).find(x => x.startsWith("declaude-drafts."));
    for (const f of files) assert.equal(readFileSync(join(cwd,folder,f.path),"utf8"), f.content);
  } finally { rmSync(cwd,{recursive:true,force:true}); }
});

test("the kit preserves all clauses of the repository's MITNC-1.0 license", () => {
  const js = readFileSync(new URL("../public/kit/kit.js",import.meta.url),"utf8");
  const text = js.split("const MITNC_TEMPLATE = `")[1].split("`;")[0];
  assert.equal(text.replace("__HOLDER__", "declaude.win contributors"),
    readFileSync(new URL("../LICENSE",import.meta.url),"utf8"));
  assert.doesNotMatch(js, /mitnc\/blob\/main\/LICENSE/);
});

test("combine separate chat ZIPs, per-project JSON and loose files into a navigable archive", async () => {
  const project = { name: "Demo", prompt_template:"Check totals", docs: [
    { filename:"Team.md",content:"A" }, { filename:"team.md",content:"B" },
  ] };
  const files = [
    await archive("conversations.json", [chat("Draft [one]")]),
    await archive("folder/conversations.json", { conversations: [chat("draft ONE")] }),
    await archive("projects/abc.json",project),
    new File([JSON.stringify([project])],"projects.json"),
    await archive("users.json", [{ name: "IGNORED" }]),
  ];
  const result = convertClaudeExport(await readExportFiles(files));
  assert.equal(result.stats.skipped,1);
  assert.equal(result.stats.projects,2);
  assert.equal(result.stats.conversations,2);
  assert.equal(result.stats.messages,4);
  const paths = result.files.map(f => f.path);
  assert.equal(new Set(paths.map(p=>p.toLowerCase())).size,paths.length);
  assert.ok(paths.includes("projects/Demo_2/team_2.md"));
  assert.match(result.files[1].content,/Check totals/);
  assert.doesNotMatch(JSON.stringify(result),/IGNORED/);
  for (const f of result.files) {
    for (const [,target] of f.content.matchAll(/\]\((\.\/[^)]+)\)/g)) {
      assert.ok(paths.includes(posix.join(posix.dirname(f.path),target)),target);
    }
  }
});

test("attachments without bytes are counted and different conversations never overwrite one another", async () => {
  const a = chat('a "title" \\\n'), b = chat("🤖".repeat(120));
  a.chat_messages[0].files=[{file_name:"missing.pdf"}];
  const result=convertClaudeExport(await readExportFiles([new File([JSON.stringify([a,b])],"conversations.json")]));
  assert.equal(result.stats.missingAttachments,1);
  assert.match(result.files[2].content,/missing\.pdf/);
  for(const note of result.files) assert.ok(Buffer.byteLength(posix.basename(note.path)) <= 255);
});

test("reject damaged ZIPs, unsupported data, oversized input and manifests without revealing links", async () => {
  const bytes = new Uint8Array(await (await archive("projects.json",[{name:"Site"}])).arrayBuffer());
  bytes[45] ^= 1;
  await assert.rejects(readExportFiles([new File([bytes],"bad.zip")]), /Damaged/);
  await assert.rejects(readExportFiles([{ size: 261*1024**2, name:"big.zip" }]),/260/);
  for (const name of ["manifest.json","renamed.json"]) {
    await assert.rejects(readExportFiles([new File(['{"data_files":[{"export_url":"private-value"}]}'],name)]),
       e => /manifest/.test(e.message) && !e.message.includes("private-value"));
  }
  await assert.rejects(readExportFiles([new File(["{"],"projects.json")]),/Invalid JSON/);
  await assert.rejects(readExportFiles([new File(["[{}]"],"conversations.json")]),/Unrecognized/);
  assert.throws(()=>convertClaudeExport({ conversations: [], projects: [] }),/No chats/);
});

test("reserve numbered names and keep project notes separate from document folders", () => {
  const result = convertClaudeExport({
    conversations: ["Note", "Note_2", "note", "Note", "Note_2"].map(chat),
    projects: ["Plan", "Plan.md.md"].map(name => ({ name, docs: [null, {filename:"todo",content:"OK"}] })),
  });
  const names = result.files.map(f => f.path.toLowerCase());
  assert.equal(new Set(names).size, names.length);
  for (const file of names) assert.ok(!names.includes(posix.dirname(file)));
  assert.ok(names.includes("projects/plan_2/todo.md"));
});

test("empty attachment slots and embedded code fences do not break the rest of an archive", async () => {
  const code = ["Read the example below before making changes to the build script.", "```js", "run()", "```", "Then check it."].join("\n");
  const data = { name:"Build", messages: [null, {sender:"human", text:code, files:[null],
    attachments: [null, { file_name:"Test.txt", extracted_content:code }]}] };
  const batch = await readExportFiles([await archive("conversations.json",[data]),
    await archive("projects.json",[{ name:"Tools", prompt_template:code, docs:[{filename:"Guide.md", content:"Hello"}] }])]);
  const {stats,files} = convertClaudeExport(batch);
  assert.equal(stats.messages,1);
  assert.equal(stats.missingAttachments,0);
  assert.ok(files[0].content.includes("(1 msgs)"));
  assert.ok(files[2].content.includes("messages: 1"));
  for (const index of [1,2,4]) assert.ok(files[index].content.includes("\n" + code + "\n````"));
  assert.ok(files[4].content.includes("\n````\n\n## Project Knowledge Docs"));
  assert.ok(files[4].content.includes("](./Tools/Guide.md)"));
});

test("stored ZIP fallback still works when the browser lacks raw compression", async () => {
  const previous = globalThis.CompressionStream;
  try {
    globalThis.CompressionStream = class { constructor() { throw new TypeError("No raw stream"); } };
    const part = await archive("conversations.json", [chat("Sample")]);
    const output = convertClaudeExport(await readExportFiles([part]));
    assert.equal(output.stats.conversations,1);
  } finally { globalThis.CompressionStream = previous; }
});

test("both draft tools reject invalid file encodings and never imply a license in a TDM reservation", async () => {
  const { readRules } = globalThis.DCRepo;
  assert.equal(await readRules(new File(["Run tests"],"a.md")), "Run tests");
  await assert.rejects(readRules(new File([Uint8Array.of(255,254,128)],"b.md")), /UTF-8/);
  await assert.rejects(readRules({size: maxBytes+1}), /1 MiB/);
  const kit = readFileSync(new URL("../public/kit/kit.js",import.meta.url),"utf8");
  assert.match(kit, /"tdm-reservation": 1/);
  assert.doesNotMatch(kit, /"tdm-policy"/);
});
