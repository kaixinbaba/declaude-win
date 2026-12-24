(() => {
  const picker = document.querySelector(".bot-picker");
  const rules = document.getElementById("rules");
  const status = document.getElementById("rules-status");
  const copy = document.getElementById("copy-rules");
  function refresh() {
    const groups = Array.from(picker.querySelectorAll("input:checked"), bot =>
      `User-agent: ${bot.value}\nDisallow: /`);
    rules.textContent = groups.join("\n\n") || "No groups selected.";
    copy.disabled = !groups.length;
    status.textContent = "";
  }
  picker.addEventListener("change", refresh);
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(rules.textContent + "\n");
      status.textContent = "Copied.";
    } catch {
      status.textContent = "Select the rules above and copy manually.";
    }
  });
  refresh();
})();
