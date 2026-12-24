/* Used by both the standalone converter and the Exit Kit. No network or storage. */
(function (root) {
  "use strict";
  const maxBytes = 1024 * 1024;
  const pointer = "@AGENTS.md\n";

  async function readRules(file) {
    if (file.size > maxBytes) throw Error("Use a file of 1 MiB or less.");
    const buffer = await file.arrayBuffer();
    try { return new TextDecoder("utf-8", { fatal: true }).decode(buffer); }
    catch { throw Error("Save the file in UTF-8 and try again."); }
  }

  function convert(source) {
    const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    if (text.includes("\0") || !text.trim()) throw Error("Choose a non-empty text file.");
    if (new TextEncoder().encode(text).length > maxBytes) throw Error("Use a file of 1 MiB or less.");
    const lines = text.split("\n");
    const review = [];
    let fence = "";
    let renamed = false;
    let first = true;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (first && line.trim()) {
        first = false;
        // Never prepend a heading to YAML front matter or alter an example.
        if (/^#\s+CLAUDE\.md\s*$/i.test(line)) {
          lines[i] = "# AGENTS.md";
          renamed = true;
          continue;
        }
      }
      if (fence) {
        const tail = line.trim();
        if (tail.startsWith(fence) && !tail.split("").some(c => c !== fence[0])) fence = "";
        continue;
      }
      const start = line.match(/^ {0,3}(`{3,}|~{3,})/);
      if (start) { fence = start[1]; continue; }
      const prose = line.replace(/`[^`]*`/g, "");
      if (/(?:^|\s)@(?:\.\/)*(?:agents|claude)\.md\b/i.test(prose)) {
        throw Error(`Line ${i + 1} already references AGENTS.md or CLAUDE.md. Merge the actual rules first to avoid a circular import.`);
      }
      if (/(?:^|\s)@\S+|\.claude\/|CLAUDE\.md|Claude Code|\/(?:memory|compact|init)\b/i.test(prose)) {
        review.push(i + 1);
      }
    }
    const content = lines.join("\n");
    return { content: content.endsWith("\n") ? content : content + "\n", renamed, review };
  }

  function rulesFiles(source, extra = "") {
    const { content } = convert(source);
    const notes = extra.trim();
    if (notes) convert(notes); // Reject a second pointer or a loop in the companion file.
    return [
      { path: "AGENTS.md", content },
      { path: "CLAUDE.md", content: pointer + (notes ? "\n" + notes + "\n" : "") },
    ];
  }

  // Write drafts together. Visitors can diff them against existing files first.
  function draftScript(files) {
    const lines = [
      "#!/bin/sh", "set -eu", "umask 077",
      'out=$(mktemp -d "./declaude-drafts.XXXXXXXX")',
    ];
    for (const { path, content } of files) {
      if (!/^(?:AGENTS\.md|CLAUDE\.md|LICENSE|DECLAUDE-BADGE\.md|robots\.txt|\.well-known\/tdmrep\.json)$/.test(path)) {
        throw Error("Unrecognized file name.");
      }
      if (path.startsWith(".well-known/")) lines.push('mkdir "$out/.well-known"');
      let end = "DECLAUDE_END";
      // Only a full line can end a quoted here-document.
      const rows = new Set(content.split("\n"));
      for (let n = 2; rows.has(end); n++) end = "DECLAUDE_END_" + n;
      lines.push(`cat > "$out/${path}" <<'${end}'\n${content.replace(/\n$/, "")}\n${end}`);
    }
    lines.push(`printf 'Compare files in %s before using them.\\n' "$out"`);
    return lines.join("\n") + "\n";
  }

  root.DCRepo = { readRules, convert, rulesFiles, maxBytes, draftScript };
})(globalThis);
