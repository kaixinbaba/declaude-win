(() => {
  // If opened with ?stack=... on root, route directly to /kit/?stack=...
  try {
    const sp = new URLSearchParams(location.search);
    if (sp.has("stack")) {
      location.replace("/kit/" + location.search);
      return;
    }
  } catch {}

  const enSnapshot = {};
  const nodes = document.querySelectorAll("[data-i18n]");
  nodes.forEach((el) => {
    enSnapshot[el.getAttribute("data-i18n")] = el.innerHTML;
  });

  // Extra EN runtime strings
  const EN_STRINGS = {
    page_title: document.title,
    btn_peek_active: "Back to Text",
    btn_copied: "Copied!",
    toast_copied: "Copied to clipboard",
    toast_copy_fail: "Select & copy manually",
    join_btn_sub: "Tap to boost the count · 1 min cooldown",
    join_cooldown_tpl: "Cooldown · wait {s}s to boost again",
    join_toast_ok: "Counted! +1 for #DeClaude.",
    join_toast_cd: "Already counted — wait {s}s to boost again.",
    join_toast_err: "Counter temporarily unavailable. Try again soon.",
    dnt_note:
      "Your browser sends a privacy signal (Do Not Track or Global Privacy Control), so GA4 stays off.",
  };

  const langList = window.DC_LANG_LIST || [{ code: "en", label: "English", dir: "ltr" }];
  const dictMap = window.DC_I18N || {};

  const langSelect = document.getElementById("lang-select");
  const peekBtn = document.getElementById("peek-btn");
  const toast = document.getElementById("toast");

  const boostBtn = document.getElementById("join-counter-btn");
  const boostNum = document.getElementById("join-count-num");
  const boostSub = document.getElementById("join-btn-sub");
  const boostBar = document.getElementById("join-cd-bar");
  const boostPop = document.getElementById("boost-pop");

  // Populate 16-language selector
  langList.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = item.code;
    opt.textContent = item.label;
    langSelect.appendChild(opt);
  });

  function resolveInitialLang() {
    try {
      const qs = new URLSearchParams(location.search).get("lang");
      if (qs && (qs === "en" || dictMap[qs])) return qs;
      const saved = localStorage.getItem("dc_lang");
      if (saved && (saved === "en" || dictMap[saved])) return saved;
    } catch {}
    return "en";
  }

  let lang = resolveInitialLang();
  let cooldownUntilMs = 0;
  let cdTimer = null;

  function t(key) {
    if (lang !== "en" && dictMap[lang] && dictMap[lang][key] !== undefined) {
      return dictMap[lang][key];
    }
    return EN_STRINGS[key] !== undefined ? EN_STRINGS[key] : enSnapshot[key] || "";
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2300);
  }

  function renderCooldown() {
    const remSec = Math.max(0, Math.ceil((cooldownUntilMs - Date.now()) / 1000));
    if (remSec > 0) {
      boostBtn.classList.add("is-cooldown");
      boostSub.textContent = t("join_cooldown_tpl").replace("{s}", String(remSec));
      boostBar.style.width = `${Math.min(100, (remSec / 60) * 100)}%`;
      return true;
    }
    boostBtn.classList.remove("is-cooldown");
    boostSub.textContent = t("join_btn_sub");
    boostBar.style.width = "0%";
    if (cdTimer) {
      clearInterval(cdTimer);
      cdTimer = null;
    }
    return false;
  }

  function startCooldown(seconds) {
    if (!seconds || seconds <= 0) {
      cooldownUntilMs = 0;
      renderCooldown();
      return;
    }
    cooldownUntilMs = Date.now() + seconds * 1000;
    try {
      localStorage.setItem("dc_cd_until", String(cooldownUntilMs));
    } catch {}
    renderCooldown();
    if (!cdTimer) {
      cdTimer = setInterval(renderCooldown, 500);
    }
  }

  function applyLang(next) {
    const valid = next === "en" || dictMap[next] ? next : "en";
    lang = valid;
    try {
      localStorage.setItem("dc_lang", lang);
    } catch {}
    const meta = langList.find((x) => x.code === lang) || { dir: "ltr" };
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
    document.documentElement.dir = meta.dir || "ltr";
    document.title = t("page_title");
    langSelect.value = lang;

    nodes.forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (lang !== "en" && dictMap[lang] && dictMap[lang][key] !== undefined) {
        el.innerHTML = dictMap[lang][key];
      } else if (enSnapshot[key] !== undefined) {
        el.innerHTML = enSnapshot[key];
      }
    });

    const isPeek = document.body.classList.contains("peek-mode");
    peekBtn.textContent = isPeek ? t("btn_peek_active") : t("btn_peek");
    renderCooldown();
  }

  // Stable browser voter ID (used strictly for the 60s cooldown, stored only in localStorage)
  function getVoterId() {
    try {
      let id = localStorage.getItem("dc_voter_id");
      if (!id || !/^[a-zA-Z0-9_-]{12,80}$/.test(id)) {
        id =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : "v-" + Date.now() + "-" + Math.random().toString(36).slice(2, 14);
        localStorage.setItem("dc_voter_id", id);
      }
      return id;
    } catch {
      return "";
    }
  }

  function formatCount(n) {
    try {
      return Number(n).toLocaleString(lang === "zh" ? "zh-CN" : lang);
    } catch {
      return String(n);
    }
  }

  function updateCountUI(val) {
    if (typeof val === "number" && Number.isFinite(val)) {
      boostNum.textContent = formatCount(val);
    }
  }

  function triggerAnim(cls) {
    boostBtn.classList.remove(cls);
    void boostBtn.offsetWidth;
    boostBtn.classList.add(cls);
  }

  async function fetchCurrentCount() {
    try {
      const savedCd = Number(localStorage.getItem("dc_cd_until") || "0");
      if (savedCd > Date.now()) {
        startCooldown(Math.ceil((savedCd - Date.now()) / 1000));
      }
    } catch {}
    try {
      const voterId = getVoterId();
      const res = await fetch("/api/join", {
        method: "GET",
        headers: voterId ? { "X-Voter-Id": voterId } : {},
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      updateCountUI(Number(data.count));
      if (data.retryAfter > 0) startCooldown(Number(data.retryAfter));
    } catch {
      // Leave placeholder gracefully if API offline in local file preview
    }
  }

  boostBtn.addEventListener("click", async () => {
    const remSec = Math.max(0, Math.ceil((cooldownUntilMs - Date.now()) / 1000));
    if (remSec > 0) {
      triggerAnim("is-shake");
      showToast(t("join_toast_cd").replace("{s}", String(remSec)));
      return;
    }

    boostBtn.disabled = true;
    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voterId: getVoterId() }),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (typeof data.count === "number") updateCountUI(data.count);

      if (res.ok && data.accepted) {
        triggerAnim("is-bump");
        boostPop.classList.remove("show");
        void boostPop.offsetWidth;
        boostPop.classList.add("show");
        startCooldown(Number(data.retryAfter || 60));
        const pb = document.getElementById("post-boost-kit");
        if (pb) pb.hidden = false;
        showToast(t("join_toast_ok"));
      } else if (res.status === 429) {
        triggerAnim("is-shake");
        const wait = Math.max(1, Number(data.retryAfter || 60));
        startCooldown(wait);
        showToast(t("join_toast_cd").replace("{s}", String(wait)));
      } else {
        showToast(t("join_toast_err"));
      }
    } catch {
      showToast(t("join_toast_err"));
    } finally {
      boostBtn.disabled = false;
    }
  });

  langSelect.addEventListener("change", (e) => {
    applyLang(e.target.value);
    const cur = Number(boostNum.textContent.replace(/[^\d]/g, ""));
    if (!Number.isNaN(cur) && boostNum.textContent !== "—") {
      updateCountUI(cur);
    }
  });

  peekBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("peek-mode");
    peekBtn.setAttribute("aria-pressed", active ? "true" : "false");
    peekBtn.textContent = active ? t("btn_peek_active") : t("btn_peek");
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.getAttribute("data-copy"));
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent);
        btn.textContent = t("btn_copied");
        showToast(t("toast_copied"));
        setTimeout(() => {
          btn.textContent = t("btn_copy");
        }, 1600);
      } catch {
        showToast(t("toast_copy_fail"));
      }
    });
  });

  // Non-blocking webfont loader (avoids inline onload for strict CSP)
  const fontLink = document.createElement("link");
  fontLink.rel = "stylesheet";
  fontLink.href =
    "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap";
  document.head.appendChild(fontLink);

  applyLang(lang);
  fetchCurrentCount();
})();
