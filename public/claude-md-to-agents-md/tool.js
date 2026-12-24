(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const source = $("source");
  const extra = $("private-rules");
  const picker = $("rules-file");
  const copy = $("copy");
  const download = $("download");
  const output = $("output");
  const status = $("tool-status");
  const buttons = [$("show-shared"), $("show-pointer")];
  let version = 0;
  let selected = 0;
  let drafts = [];

  function message(text, error = false) {
    status.textContent = text;
    status.classList.toggle("error", error);
  }

  function preview() {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === selected)));
    copy.textContent = "Copy " + buttons[selected].textContent;
    copy.disabled = download.disabled = !drafts.length;
    $("file-count").textContent = drafts.length + " files";
    output.textContent = drafts[selected]?.content ?? "Your converted rules will appear here.";
  }

  function render() {
    ++version;
    drafts = [];
    $("example").disabled = Boolean(source.value || extra.value);
    if (!source.value.trim()) {
      message(extra.value ? "Add shared rules above before exporting." : "Try the example to inspect both files.");
    } else {
      try {
        const { review, renamed } = DCRepo.convert(source.value);
        drafts = DCRepo.rulesFiles(source.value, extra.value);
        const label = renamed ? "Renamed the first heading. " : "Kept the original headings. ";
        message(label + (review.length
          ? "Check tool-specific text on lines " + review.slice(0, 10).join(", ") + (review.length > 10 ? " and more." : ".")
          : "Review both files before replacing any existing rules."));
      } catch (error) {
        message(error.message, true);
      }
    }
    preview();
  }

  async function ingest(files) {
    const request = ++version;
    const file = files[0];
    if (!file) return;
    try {
      if (files.length !== 1 || !/\.(md|txt)$/i.test(file.name)) throw Error("Select one .md or .txt file.");
      if (file.size > DCRepo.maxBytes) throw Error("Use a file of 1 MiB or less.");
      const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      if (version !== request) return;
      if (!text.trim() || text.includes("\0")) throw Error("Choose a non-empty Markdown file.");
      if ((source.value || extra.value) && !window.confirm("Replace the current draft and Claude-only notes with this file?")) return;
      source.value = text;
      extra.value = "";
      selected = 0;
      render();
    } catch (error) {
      if (version === request) {
        drafts = [];
        preview();
        message("File not loaded. " + error.message, true);
      }
    }
  }

  [source, extra].forEach(el => el.addEventListener("input", render));
  buttons.forEach((button, i) => button.addEventListener("click", () => {
    selected = i;
    preview();
  }));
  picker.addEventListener("change", () => {
    ingest(Array.from(picker.files));
    picker.value = "";
  });
  source.addEventListener("dragover", event => {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    source.classList.add("drag");
  });
  source.addEventListener("dragleave", () => source.classList.remove("drag"));
  source.addEventListener("drop", event => {
    if (!event.dataTransfer.files.length) return;
    event.preventDefault();
    source.classList.remove("drag");
    ingest(Array.from(event.dataTransfer.files));
  });
  $("example").addEventListener("click", () => {
    source.value = "# CLAUDE.md\n\n## Build\n\n- Use Node 24.\n- Run npm test before each pull request.\n\n## Docs\n\n- Keep examples under docs/examples/ in sync.";
    extra.value = "Use /memory to verify the shared rules in Claude Code.";
    $("extras").open = true;
    selected = 0;
    render();
  });
  $("clear").addEventListener("click", () => {
    source.value = extra.value = "";
    $("extras").open = false;
    selected = 0;
    render();
    source.focus();
  });
  copy.addEventListener("click", async () => {
    const draft = drafts[selected];
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.content);
      if (draft === drafts[selected]) message("Copied " + draft.path + ".");
    } catch {
      message("Select the preview and copy it manually.", true);
    }
  });
  download.addEventListener("click", async () => {
    const request = version;
    if (!drafts.length) return;
    try {
      const blob = await DCZipRescue.buildZipBlob(drafts);
      if (version !== request) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "declaude-rules.zip";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      message("Could not create the ZIP. Copy each preview instead.", true);
    }
  });
  render();
})();
