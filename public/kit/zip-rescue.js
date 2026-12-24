/* Pure-frontend ZIP reader/writer (native CompressionStream/DecompressionStream)
   + Claude official data export (conversations.json + projects.json) converter.
   Zero external dependencies, zero network requests, 100% browser memory. */
(function (root) {
  "use strict";

  const MAX_SINGLE_ENTRY_BYTES = 180 * 1024 * 1024; // 180 MB
  const MAX_TOTAL_UNZIP_BYTES = 260 * 1024 * 1024;  // 260 MB
  const enc = new TextEncoder();
  const dec = new TextDecoder("utf-8", { fatal: true });

  // Precompute standard CRC-32 table
  const CRC_TABLE = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    CRC_TABLE[n] = c >>> 0;
  }

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  async function streamTransform(bytes, streamInstance) {
    const reader = new Blob([bytes]).stream().pipeThrough(streamInstance).getReader();
    const chunks = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_SINGLE_ENTRY_BYTES) {
        await reader.cancel();
        throw new Error("Entry exceeds safe local memory limit (180 MiB).");
      }
      chunks.push(value);
    }
    const out = new Uint8Array(total);
    let offset = 0;
    for (const ch of chunks) {
      out.set(ch, offset);
      offset += ch.byteLength;
    }
    return out;
  }

  function inflateRaw(bytes) {
    let decoder;
    try { decoder = new DecompressionStream("deflate-raw"); }
    catch { throw Error("Unzip locally and select the JSON files. This browser cannot open compressed ZIPs."); }
    return streamTransform(bytes, decoder);
  }

  function deflateRaw(bytes) {
    let encoder;
    try { encoder = new CompressionStream("deflate-raw"); }
    catch { return bytes; } // Older implementations can still write a stored ZIP.
    return streamTransform(bytes, encoder);
  }

  function safeRelPath(rawPath) {
    return String(rawPath || "")
      .replace(/\\/g, "/")
      .split("/")
      .filter((seg) => seg && seg !== "." && seg !== "..")
      .join("/");
  }

  // Manifests contain private download links. Never follow or echo them.
  const manifestHelp = "Open the manifest privately and download the chat and project ZIPs first. Drop the ZIPs here.";
  function addRecords(batch, json, type) {
    let data;
    try { data = JSON.parse(json.replace(/^\uFEFF/, "")); }
    catch { throw Error("Invalid JSON. Check the export files and try again."); }
    if (data?.data_files && !Array.isArray(data)) throw Error(manifestHelp);
    if (!type) {
      const item = Array.isArray(data) ? data[0] : data;
      type = item && typeof item === "object" && ("projects" in item || "docs" in item || "prompt_template" in item || "system_prompt" in item)
        ? "projects" : "conversations";
    }
    const items = Array.isArray(data) ? data : Array.isArray(data?.[type]) ? data[type] : [data];
    for (const item of items) {
      const ok = item && typeof item === "object" && !Array.isArray(item) &&
        (type === "projects" ? ("name" in item || "docs" in item || "prompt_template" in item || "system_prompt" in item)
          : Array.isArray(item.chat_messages) || Array.isArray(item.messages));
      if (!ok) throw Error(`Unrecognized ${type} file. Select Claude chat and project exports only.`);
      batch[type].push(item);
    }
  }

  function countBytes(batch, size) {
    batch.total += size;
    if (size > MAX_SINGLE_ENTRY_BYTES || batch.total > MAX_TOTAL_UNZIP_BYTES) {
      throw Error("Try a smaller batch (180 MiB per JSON file, 260 MiB total).");
    }
  }

  async function readExportFiles(files) {
    const batch = { conversations: [], projects: [], total: 0, skipped: 0 };
    for (const file of files) {
      if (file.size > MAX_TOTAL_UNZIP_BYTES) throw Error("Select files no larger than 260 MiB each.");
      if (/\.zip$/i.test(file.name)) {
        await readZip(await file.arrayBuffer(), batch);
      } else if (/\.json$/i.test(file.name)) {
        if (/^manifest[.-]/i.test(file.name)) throw Error(manifestHelp);
        countBytes(batch, file.size);
        addRecords(batch, dec.decode(await file.arrayBuffer()), /^projects\.json$/i.test(file.name) ? "projects" : null);
      } else throw Error("Choose a ZIP or JSON file.");
    }
    return batch;
  }

  // Read only recognized data entries, including separate projects/<id>.json.
  async function readZip(arrayBuffer, batch) {
    const u8 = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    const len = u8.length;
    if (len < 22) throw new Error("Invalid ZIP file (too small).");

    // Locate End of Central Directory (0x06054b50)
    const minPos = Math.max(0, len - 65557);
    let eocd = -1;
    for (let i = len - 22; i >= minPos; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error("Could not find ZIP directory header.");

    const totalEntries = dv.getUint16(eocd + 10, true);
    const cdSize = dv.getUint32(eocd + 12, true);
    const cdOffset = dv.getUint32(eocd + 16, true);
    if (cdOffset + cdSize > len) {
      throw new Error("Corrupted ZIP central directory.");
    }

    let matched = false;
    let pos = cdOffset;
    for (let idx = 0; idx < totalEntries; idx++) {
      if (pos + 46 > len || dv.getUint32(pos, true) !== 0x02014b50) throw Error("Incomplete ZIP directory.");

      const flags = dv.getUint16(pos + 8, true);
      const checksum = dv.getUint32(pos + 16, true);
      const method = dv.getUint16(pos + 10, true);
      const compSize = dv.getUint32(pos + 20, true);
      const uncompSize = dv.getUint32(pos + 24, true);
      const nameLen = dv.getUint16(pos + 28, true);
      const extraLen = dv.getUint16(pos + 30, true);
      const commentLen = dv.getUint16(pos + 32, true);
      const localOffset = dv.getUint32(pos + 42, true);

      const rawName = dec.decode(u8.subarray(pos + 46, pos + 46 + nameLen));
      const cleanName = safeRelPath(rawName);
      pos += 46 + nameLen + extraLen + commentLen;

      if (!cleanName || rawName.endsWith("/")) continue;
      const base = cleanName.split("/").pop().toLowerCase();
      const project = base === "projects.json" || /(?:^|\/)projects\/[^/]+\.json$/i.test(cleanName);
      if (base !== "conversations.json" && !project) continue;
      matched = true;
      countBytes(batch, uncompSize);
      if (flags & 1) throw Error("Please unpack encrypted files first.");

      if (localOffset + 30 > len || dv.getUint32(localOffset, true) !== 0x04034b50) {
        throw new Error(`Invalid local header for ${base}.`);
      }
      const lNameLen = dv.getUint16(localOffset + 26, true);
      const lExtraLen = dv.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      if (dataStart + compSize > cdOffset) throw Error("Truncated ZIP file.");
      const compBytes = u8.subarray(dataStart, dataStart + compSize);

      let rawBytes;
      if (method === 0) {
        rawBytes = compBytes;
      } else if (method === 8) {
        rawBytes = await inflateRaw(compBytes);
      } else {
        throw new Error(`Unsupported ZIP compression method (${method}) on ${base}.`);
      }

      if (rawBytes.length !== uncompSize || crc32(rawBytes) !== checksum) throw Error("Damaged ZIP data. Download the export again.");
      addRecords(batch, dec.decode(rawBytes), project ? "projects" : "conversations");
    }
    if (!matched) batch.skipped++;
  }

  // Build standard UTF-8 ZIP Blob from [{ path, content }]
  async function buildZipBlob(entries) {
    if (entries.length >= 65535) throw Error("Too many files for one ZIP. Convert smaller batches.");
    const now = new Date();
    const dosTime =
      ((now.getHours() & 0x1f) << 11) |
      ((now.getMinutes() & 0x3f) << 5) |
      ((now.getSeconds() >> 1) & 0x1f);
    const dosDate =
      (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
      (((now.getMonth() + 1) & 0x0f) << 5) |
      (now.getDate() & 0x1f);

    const localParts = [];
    const cdParts = [];
    let offset = 0;

    for (const item of entries) {
      const cleanPath = safeRelPath(item.path);
      if (!cleanPath) continue;
      const nameBytes = enc.encode(cleanPath);
      const rawBytes =
        item.content instanceof Uint8Array
          ? item.content
          : enc.encode(String(item.content ?? ""));
      const crc = crc32(rawBytes);

      let method = 0;
      let compBytes = rawBytes;
      if (rawBytes.length >= 140 && typeof CompressionStream !== "undefined") {
        const deflated = await deflateRaw(rawBytes);
        if (deflated.length < rawBytes.length) {
          method = 8;
          compBytes = deflated;
        }
      }

      // Local file header (30 + nameBytes)
      const lfh = new Uint8Array(30 + nameBytes.length);
      const ldv = new DataView(lfh.buffer);
      ldv.setUint32(0, 0x04034b50, true);
      ldv.setUint16(4, 20, true); // version needed 2.0
      ldv.setUint16(6, 0x0800, true); // UTF-8 flag
      ldv.setUint16(8, method, true);
      ldv.setUint16(10, dosTime, true);
      ldv.setUint16(12, dosDate, true);
      ldv.setUint32(14, crc, true);
      ldv.setUint32(18, compBytes.length, true);
      ldv.setUint32(22, rawBytes.length, true);
      ldv.setUint16(26, nameBytes.length, true);
      ldv.setUint16(28, 0, true);
      lfh.set(nameBytes, 30);

      // Central directory header (46 + nameBytes)
      const cdh = new Uint8Array(46 + nameBytes.length);
      const cdv = new DataView(cdh.buffer);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true);
      cdv.setUint16(6, 20, true);
      cdv.setUint16(8, 0x0800, true);
      cdv.setUint16(10, method, true);
      cdv.setUint16(12, dosTime, true);
      cdv.setUint16(14, dosDate, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, compBytes.length, true);
      cdv.setUint32(24, rawBytes.length, true);
      cdv.setUint16(28, nameBytes.length, true);
      cdv.setUint16(30, 0, true);
      cdv.setUint16(32, 0, true);
      cdv.setUint16(34, 0, true);
      cdv.setUint16(36, 0, true);
      cdv.setUint32(38, 0, true);
      cdv.setUint32(42, offset, true);
      cdh.set(nameBytes, 46);

      localParts.push(lfh, compBytes);
      cdParts.push(cdh);
      offset += lfh.length + compBytes.length;
    }

    let cdSize = 0;
    for (const p of cdParts) cdSize += p.length;

    const eocd = new Uint8Array(22);
    const edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(4, 0, true);
    edv.setUint16(6, 0, true);
    edv.setUint16(8, cdParts.length, true);
    edv.setUint16(10, cdParts.length, true);
    edv.setUint32(12, cdSize, true);
    edv.setUint32(16, offset, true);
    edv.setUint16(20, 0, true);

    return new Blob([...localParts, ...cdParts, eocd], {
      type: "application/zip",
    });
  }

  function sanitizeSlug(title, fallback = "Untitled") {
    const cleaned = String(title || "")
      .replace(/[#'&?!@$%^*()+=[\]{}<>|\\/:;"~`\r\n\t]+/g, " ")
      .trim()
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");
    const name = Array.from(cleaned.normalize("NFC").replace(/[\x00-\x1f]/g, "")).slice(0, 56)
      .join("").replace(/^\.+|\.+$/g, "") || fallback;
    return /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(name) ? "_" + name : name;
  }

  function uniqueStem(used, stem) {
    const key = stem.toLowerCase();
    let name = stem;
    let suffix = used.get(key) ?? 2;
    while (used.has(name.toLowerCase())) name = stem + "_" + suffix++;
    used.set(name.toLowerCase(), 2);
    used.set(key, suffix);
    return name;
  }

  function linkLabel(text) {
    return String(text).replace(/[\r\n]/g, " ").replace(/[\\[\]]/g, "\\$&");
  }

  function countWordsAndCjk(str) {
    if (!str) return 0;
    const cjk = (str.match(/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7af]/g) || []).length;
    const latin = str
      .replace(/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7af]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    return cjk + latin;
  }

  function parseIsoDateParts(iso) {
    const d = iso ? new Date(iso) : null;
    if (!d || Number.isNaN(d.getTime())) {
      return { year: "unknown", month: "00", ymd: "00000000", iso: "unknown", ts: 0 };
    }
    const y = String(d.getUTCFullYear());
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return {
      year: y,
      month: m,
      ymd: `${y}${m}${day}`,
      iso: d.toISOString().replace("T", " ").slice(0, 19) + " UTC",
      ts: d.getTime(),
    };
  }

  // Prompts may contain their own fenced examples.
  function fenced(value, language) {
    const text = String(value);
    let width = 3;
    for (const [run] of text.matchAll(/`{3,}/g)) width = Math.max(width, run.length + 1);
    const fence = "`".repeat(width);
    return fence + language + "\n" + text + "\n" + fence;
  }

  function renderMessageMarkdown(msg) {
    const senderRaw = String(msg.sender || msg.role || "unknown").toLowerCase();
    const isHuman = senderRaw === "human" || senderRaw === "user";
    const header = isHuman ? "### 👤 Human" : "### 🤖 Assistant";
    const timeStr = msg.created_at ? ` · _${parseIsoDateParts(msg.created_at).iso}_` : "";
    const parts = [`${header}${timeStr}\n`];

    const blocks = Array.isArray(msg.content) ? msg.content : [];
    let wrotePrimary = false;

    for (const blk of blocks) {
      if (!blk || typeof blk !== "object") continue;
      if (blk.type === "text" && blk.text) {
        parts.push(String(blk.text).trim() + "\n");
        wrotePrimary = true;
      } else if (blk.type === "thinking" && blk.thinking) {
        parts.push(
          `<details>\n<summary>💭 Thinking</summary>\n\n${String(blk.thinking).trim()}\n\n</details>\n`
        );
        wrotePrimary = true;
      } else if (blk.type === "tool_use") {
        const inputJson = blk.input ? JSON.stringify(blk.input, null, 2) : "";
        parts.push(
          `<details>\n<summary>🔧 Tool Use: ${blk.name || "tool"}</summary>\n\n${fenced(inputJson, "json")}\n\n</details>\n`
        );
        wrotePrimary = true;
      } else if (blk.type === "tool_result") {
        const resTxt =
          typeof blk.content === "string"
            ? blk.content
            : JSON.stringify(blk.content || "", null, 2);
        parts.push(
          `<details>\n<summary>📎 Tool Result</summary>\n\n${fenced(resTxt, "text")}\n\n</details>\n`
        );
        wrotePrimary = true;
      }
    }

    if (!wrotePrimary && msg.text) {
      parts.push(String(msg.text).trim() + "\n");
    }

    let missingBinaries = 0;
    let humanPlain = "";
    if (isHuman) {
      const textBlocks = blocks
        .filter((b) => b && b.type === "text" && b.text)
        .map((b) => String(b.text).trim());
      humanPlain = (textBlocks.length ? textBlocks.join("\n") : String(msg.text || "")).trim();
    }

    if (Array.isArray(msg.attachments)) {
      for (const att of msg.attachments) {
        if (!att || typeof att !== "object") continue;
        const fn = att.file_name || "attachment";
        if (att.extracted_content) {
          parts.push(
            `<details>\n<summary>📄 Attachment: ${fn}</summary>\n\n${fenced(String(att.extracted_content).trim(), "text")}\n\n</details>\n`
          );
        } else {
          missingBinaries++;
          parts.push(`> 📎 _Referenced attachment (${fn}) — binary content not included in official export._\n`);
        }
      }
    }

    if (Array.isArray(msg.files)) {
      for (const f of msg.files) {
        if (!f || typeof f !== "object") continue;
        const fn = f.file_name || f.name || "file";
        missingBinaries++;
        parts.push(`> 📎 _Referenced file (${fn}) — binary file not included in official export._\n`);
      }
    }

    return {
      markdown: parts.join("\n"),
      isHuman,
      humanPlain,
      missingBinaries,
    };
  }

  function convertClaudeExport({ conversations: convRaw = [], projects: projRaw = [], skipped = 0 }) {
    if (!convRaw.length && !projRaw.length) {
      throw Error("No chats or projects found. Select your conversation or project ZIPs or JSON files.");
    }
    const usedPaths = new Map();
    const convRecords = [];
    const promptFreq = new Map();
    let totalMessages = 0;
    let totalWords = 0;
    let missingAttachmentRefs = 0;
    const outputFiles = [];

    for (const c of convRaw) {
      if (!c || typeof c !== "object") continue;
      const title = String(c.name || c.title || "Untitled").trim() || "Untitled";
      const dt = parseIsoDateParts(c.created_at || c.updated_at);
      const msgs = Array.isArray(c.chat_messages)
        ? c.chat_messages
        : Array.isArray(c.messages)
          ? c.messages
          : [];

      const baseStem = `${dt.ymd}--${sanitizeSlug(title)}`;
      const folder = `conversations/${dt.year}/${dt.month}`;
      const relPath = `${folder}/${uniqueStem(usedPaths, baseStem)}.md`;

      const renderedMsgs = [];
      for (const m of msgs) {
        if (!m || typeof m !== "object") continue;
        const r = renderMessageMarkdown(m);
        renderedMsgs.push(r.markdown);
        totalMessages++;
        totalWords += countWordsAndCjk(r.markdown);
        missingAttachmentRefs += r.missingBinaries;

        if (r.isHuman && r.humanPlain.length >= 60 && r.humanPlain.length <= 4000) {
          const normKey = r.humanPlain.replace(/\s+/g, " ").slice(0, 240);
          const prev = promptFreq.get(normKey);
          if (prev) {
            prev.count++;
          } else {
            promptFreq.set(normKey, {
              text: r.humanPlain,
              count: 1,
              sourceTitle: title,
            });
          }
        }
      }

      const mdDoc =
        `---\n` +
        `title: ${JSON.stringify(title)}\n` +
        `uuid: ${JSON.stringify(String(c.uuid || ""))}\n` +
        `created_at: ${JSON.stringify(String(c.created_at || ""))}\n` +
        `updated_at: ${JSON.stringify(String(c.updated_at || ""))}\n` +
        `messages: ${renderedMsgs.length}\n` +
        `---\n\n` +
        `# ${title}\n\n` +
        (c.summary ? `> **Summary:** ${String(c.summary).trim()}\n\n` : "") +
        renderedMsgs.join("\n---\n\n") +
        "\n";

      outputFiles.push({ path: relPath, content: mdDoc });
      convRecords.push({
        title,
        relPath,
        dateIso: dt.iso,
        ts: dt.ts,
        msgCount: renderedMsgs.length,
      });
    }

    // Parse projects.json (custom system prompts & project knowledge docs)
    const projectInstructions = [];
    const projectNames = new Map();
    const projectLinks = [];
    for (const pr of projRaw) {
      if (!pr || typeof pr !== "object") continue;
      const pName = String(pr.name || "Untitled Project").trim();
      const slug = uniqueStem(projectNames, sanitizeSlug(pName, "Project").replace(/(?:\.md)+$/i, "") || "Project");
      const docNames = new Map();
      projectLinks.push(`- [${linkLabel(pName)}](./projects/${slug}.md)`);
      const promptTpl = String(pr.prompt_template || pr.system_prompt || "").trim();
      if (promptTpl) {
        projectInstructions.push({ name: pName, prompt: promptTpl });
      }
      const docs = Array.isArray(pr.docs) ? pr.docs.filter(doc => doc && typeof doc === "object") : [];
      let pMd = `# Project: ${pName}\n\n`;
      if (pr.description) pMd += `${String(pr.description).trim()}\n\n`;
      if (promptTpl) {
        pMd += `## Custom Instructions (System Prompt)\n\n${fenced(promptTpl, "markdown")}\n\n`;
      }
      if (docs.length) {
        pMd += `## Project Knowledge Docs (${docs.length})\n\n`;
        docs.forEach((doc, i) => {
          const rawDocName = String(doc.filename || `doc_${i + 1}`).replace(/\.md$/i, "");
          const fn = uniqueStem(docNames, sanitizeSlug(rawDocName, `doc_${i + 1}`));
          const body = String(doc.content || "");
          totalWords += countWordsAndCjk(body);
          outputFiles.push({
            path: `projects/${slug}/${fn}.md`,
            content: `# ${doc.filename || fn}\n\n${body}\n`,
          });
          pMd += `- [${linkLabel(doc.filename || fn)}](./${slug}/${fn}.md)\n`;
        });
      }
      outputFiles.push({ path: `projects/${slug}.md`, content: pMd });
    }

    // Build high-value PROMPTS.md
    const sortedReusable = [...promptFreq.values()]
      .sort((a, b) => b.count - a.count || b.text.length - a.text.length)
      .slice(0, 40);

    const totalPromptsRecovered = projectInstructions.length + sortedReusable.length;
    const promptLines = [
      `# Rescued Prompts & Project Instructions\n`,
      `Generated locally in your browser via **https://declaude.win/kit/** (0 bytes uploaded).\n`,
      `- **Project System Prompts:** ${projectInstructions.length}`,
      `- **Top Structured / Repeated User Prompts:** ${sortedReusable.length}\n`,
    ];

    if (projectInstructions.length) {
      promptLines.push(`## 1. Project System Instructions\n`);
      projectInstructions.forEach((pi, idx) => {
        promptLines.push(
          `### 1.${idx + 1} ${pi.name}\n\n${fenced(pi.prompt, "markdown")}\n`
        );
      });
    }

    if (sortedReusable.length) {
      promptLines.push(`## 2. Reusable User Prompts\n`);
      sortedReusable.forEach((item, idx) => {
        const badge = item.count > 1 ? ` _(used ${item.count}×)_` : "";
        promptLines.push(
          `### 2.${idx + 1} From "${item.sourceTitle}"${badge}\n\n${fenced(item.text, "markdown")}\n`
        );
      });
    }
    outputFiles.unshift({ path: "PROMPTS.md", content: promptLines.join("\n") });

    // Build chronological README-INDEX.md
    convRecords.sort((a, b) => b.ts - a.ts);
    const indexLines = [
      `# DeClaude Local Archive Index\n`,
      `Converted 100% locally in your browser via **https://declaude.win/kit/** (0 bytes uploaded).\n`,
      `- **Conversations rescued:** ${convRecords.length}`,
      `- **Total messages:** ${totalMessages}`,
      `- **Projects rescued:** ${projRaw.length}`,
      `- **Prompts recovered:** ${totalPromptsRecovered}`,
      `- **Approx. words / characters:** ${totalWords.toLocaleString("en-US")}`,
    ];
    if (missingAttachmentRefs > 0) {
      indexLines.push(
        `- **Note on binary attachments:** ${missingAttachmentRefs} file reference(s) had metadata only because Anthropic's export ZIP omits raw binary uploads.`
      );
    }
    indexLines.push(`\n## Quick Links\n\n- [Recovered Prompts & System Instructions](./PROMPTS.md)\n`);
    if (projectLinks.length) indexLines.push("## Projects\n", projectLinks.join("\n"), "");
    indexLines.push(`## Conversations (Newest First)\n`);
    for (const rec of convRecords) {
      indexLines.push(
        `- **${rec.dateIso.slice(0, 10)}** — [${linkLabel(rec.title)}](./${rec.relPath}) _(${rec.msgCount} msgs)_`
      );
    }
    outputFiles.unshift({ path: "README-INDEX.md", content: indexLines.join("\n") });

    return {
      stats: {
        skipped,
        conversations: convRecords.length,
        messages: totalMessages,
        projects: projRaw.length,
        prompts: totalPromptsRecovered,
        words: totalWords,
        missingAttachments: missingAttachmentRefs,
      },
      files: outputFiles,
    };
  }

  root.DCZipRescue = {
    readExportFiles,
    buildZipBlob,
    convertClaudeExport,
  };
})(typeof window !== "undefined" ? window : globalThis);
