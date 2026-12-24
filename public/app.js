import { advanceClock, tickDuration } from "./boost-clock.js";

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

  const EN_STRINGS = {
    page_title: document.title,
    btn_peek_active: "Back to Text",
    btn_copied: "Copied!",
    toast_copied: "Copied to clipboard",
    toast_copy_fail: "Select & copy manually",
    join_btn_sub: "Tap +1 · Hold for Heavy Smash",
    join_cooldown_tpl: "Stress-Bag Mode · next +1 in {s}s (tap/hold to smash!)",
    join_toast_ok: "Counted! +1 for #DeClaude.",
    join_toast_smash: "CRITICAL SMASH! +1 for #DeClaude!",
    join_toast_cd: "🥊 Stress-Bag Combo ×{c}! (Next real +1 in {s}s)",
    join_toast_err: "Counter temporarily unavailable. Try again soon.",
    charge_hold_tpl: "⚡ Charging Smash... {p}%",
    charge_max: "🔥 MAX SMASH READY — RELEASE!",
    sfx_on: "🔊 SFX",
    sfx_off: "🔇 Mute",
    live_world_tpl: "⚡ +{n} live worldwide!",
    dnt_note:
      "Your browser sends a privacy signal (Do Not Track or Global Privacy Control), so GA4 stays off.",
  };

  const langList = window.DC_LANG_LIST || [{ code: "en", label: "English", dir: "ltr" }];
  const dictMap = window.DC_I18N || {};
  const FX = window.DCFX || null;

  const langSelect = document.getElementById("lang-select");
  const peekBtn = document.getElementById("peek-btn");
  const sfxBtn = document.getElementById("sfx-btn");
  const livePulsePill = document.getElementById("live-pulse-pill");
  const toast = document.getElementById("toast");

  const boostBtn = document.getElementById("join-counter-btn");
  const boostNum = document.getElementById("join-count-num");
  const boostSub = document.getElementById("join-btn-sub");
  const boostBar = document.getElementById("join-cd-bar");
  const boostPop = document.getElementById("boost-pop");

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
  let scoreClock = null;
  let scoreTimer = null;
  let displayedScore = null;
  let cooldownUntilMs = 0;
  let cdTimer = null;
  let bagCombo = 0;
  let isCharging = false;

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

  function syncSfxButton() {
    if (!sfxBtn || !FX) return;
    const on = FX.isSfxEnabled();
    sfxBtn.setAttribute("aria-pressed", on ? "true" : "false");
    sfxBtn.textContent = on ? t("sfx_on") : t("sfx_off");
  }

  if (sfxBtn && FX) {
    sfxBtn.addEventListener("click", () => {
      FX.setSfxEnabled(!FX.isSfxEnabled());
      syncSfxButton();
    });
  }

  function renderCooldown() {
    if (isCharging) return true;
    const remSec = Math.max(0, Math.ceil((cooldownUntilMs - Date.now()) / 1000));
    if (remSec > 0) {
      boostBtn.classList.add("is-cooldown");
      boostSub.textContent = t("join_cooldown_tpl").replace("{s}", String(remSec));
      boostBar.style.width = `${Math.min(100, (remSec / 60) * 100)}%`;
      return true;
    }
    bagCombo = 0;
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

  function formatCount(n) {
    try {
      return Number(n).toLocaleString("en-US");
    } catch {
      return String(n);
    }
  }

  // Advance from the server's tick boundary, not from page load or the visitor's wall clock.
  function renderScore(playSound = false) {
    clearTimeout(scoreTimer);
    if (!scoreClock || document.hidden) return;
    const now = performance.now();
    advanceClock(scoreClock, now);
    scoreTimer = setTimeout(renderScore, Math.ceil(scoreClock.nextAt - now));
    const score = scoreClock.auto + scoreClock.count;
    if (score === displayedScore) return;
    displayedScore = score;
    const formatted = formatCount(score);
    if (FX && FX.setOdometer) {
      FX.setOdometer(boostNum, score, formatted, playSound);
    } else {
      boostNum.textContent = formatted;
    }
  }

  function syncScore({ count, score, tickSeed, nextTickMs }) {
    if (![count, score, tickSeed, nextTickMs].every(Number.isSafeInteger) ||
        tickSeed <= 0 || tickSeed > 0xffffffff ||
        nextTickMs <= 0 || nextTickMs > tickDuration(tickSeed)) return 0;
    const delta = scoreClock ? count - scoreClock.count : 0;
    if (delta < 0) return 0; // A late GET must not undo a successful tap.
    const auto = score - count;
    if (!scoreClock || auto > scoreClock.auto) {
      scoreClock = { auto, count, seed: tickSeed, nextAt: performance.now() + nextTickMs };
    } else {
      scoreClock.count = count;
    }
    renderScore(delta > 0);
    return delta;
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
    syncSfxButton();
    renderCooldown();
  }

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

  function triggerAnim(cls) {
    boostBtn.classList.remove(cls);
    void boostBtn.offsetWidth;
    boostBtn.classList.add(cls);
  }

  function popPlusText(label) {
    boostPop.textContent = label;
    boostPop.classList.remove("show");
    void boostPop.offsetWidth;
    boostPop.classList.add("show");
  }

  async function fetchCurrentCount(isBackgroundPoll = false) {
    if (!isBackgroundPoll) {
      try {
        const savedCd = Number(localStorage.getItem("dc_cd_until") || "0");
        if (savedCd > Date.now()) {
          startCooldown(Math.ceil((savedCd - Date.now()) / 1000));
        }
      } catch {}
    }
    try {
      const voterId = getVoterId();
      const res = await fetch("/api/join", {
        method: "GET",
        headers: voterId ? { "X-Voter-Id": voterId } : {},
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      // Only actual manual boosts trigger the worldwide activity notification.
      const delta = syncScore(data);
      if (isBackgroundPoll && delta > 0) {
        if (FX) FX.fireRemotePulse(boostBtn.getBoundingClientRect(), delta);
        if (livePulsePill) {
          livePulsePill.textContent = t("live_world_tpl").replace("{n}", String(delta));
          livePulsePill.hidden = false;
          clearTimeout(fetchCurrentCount._pt);
          fetchCurrentCount._pt = setTimeout(() => {
            livePulsePill.hidden = true;
          }, 4200);
        }
      }
      if (!isBackgroundPoll && data.retryAfter > 0) {
        startCooldown(Number(data.retryAfter));
      }
    } catch {}
  }

  document.addEventListener("visibilitychange", () => {
    renderScore();
    if (!document.hidden && !inFlightPost) fetchCurrentCount(true);
  });

  // Poll for manual boosts only. Automatic ticks need no requests.
  setInterval(() => {
    if (document.visibilityState === "visible" && !isCharging && !inFlightPost) {
      fetchCurrentCount(true);
    }
  }, 12000);

  // =========================================================================
  // Press-and-Hold Power Charge + Stress-Bag Sandbox + Real +1 Submission
  // =========================================================================
  const CHARGE_FULL_MS = 900;
  let pointerDownAt = 0;
  let chargeRaf = null;
  let humStarted = false;
  let lastPointerReleaseAt = 0;
  let inFlightPost = false;

  async function executePunchAction(power) {
    const remSec = Math.max(0, Math.ceil((cooldownUntilMs - Date.now()) / 1000));
    const rect = boostBtn.getBoundingClientRect();
    const heavy = power >= 0.35;
    const maxHit = power >= 0.9;

    // Stress-Bag Sandbox Mode during 60s cooldown: full arcade fun, zero server spam!
    if (remSec > 0) {
      bagCombo++;
      const tag = maxHit ? `MAX KO ×${bagCombo}!` : `COMBO ×${bagCombo}`;
      if (FX) FX.firePunch({ rect, power: Math.max(power, 0.28), isCooldown: true, customWord: tag });
      triggerAnim(heavy ? "is-bump" : "is-shake");
      popPlusText(`×${bagCombo}`);
      showToast(
        t("join_toast_cd")
          .replace("{c}", String(bagCombo))
          .replace("{s}", String(remSec))
      );
      return;
    }

    if (inFlightPost) return;
    inFlightPost = true;
    if (FX) {
      FX.firePunch({
        rect,
        power,
        isCooldown: false,
        customWord: maxHit ? "SUPER KO! +1" : heavy ? "SMASH! +1" : "+1!",
      });
    }
    triggerAnim("is-bump");
    popPlusText("+1");

    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voterId: getVoterId() }),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      syncScore(data);

      if (res.ok && data.accepted) {
        startCooldown(Number(data.retryAfter || 60));
        const pb = document.getElementById("post-boost-kit");
        if (pb) pb.hidden = false;
        showToast(heavy ? t("join_toast_smash") : t("join_toast_ok"));
      } else if (res.status === 429) {
        const wait = Math.max(1, Number(data.retryAfter || 60));
        startCooldown(wait);
        bagCombo = 1;
        showToast(t("join_toast_cd").replace("{c}", "1").replace("{s}", String(wait)));
      } else {
        showToast(t("join_toast_err"));
      }
    } catch {
      showToast(t("join_toast_err"));
    } finally {
      inFlightPost = false;
    }
  }

  function stepCharge() {
    if (!isCharging) return;
    const elapsed = performance.now() - pointerDownAt;
    const prog = Math.min(1, elapsed / CHARGE_FULL_MS);

    if (prog >= 0.14) {
      boostBtn.classList.add("is-charging");
      if (!humStarted && FX) {
        FX.startChargeHum();
        humStarted = true;
      }
      if (FX) FX.updateChargeVisual(boostBtn.getBoundingClientRect(), prog);

      if (prog >= 0.96) {
        boostBtn.classList.add("is-max-charge");
        boostSub.textContent = t("charge_max");
      } else {
        boostSub.textContent = t("charge_hold_tpl").replace(
          "{p}",
          String(Math.round(prog * 100))
        );
      }
    }
    chargeRaf = requestAnimationFrame(stepCharge);
  }

  function endPointerCharge(shouldFire) {
    if (!isCharging) return;
    const elapsed = performance.now() - pointerDownAt;
    const power = Math.min(1, elapsed / CHARGE_FULL_MS);
    isCharging = false;
    humStarted = false;
    if (chargeRaf) {
      cancelAnimationFrame(chargeRaf);
      chargeRaf = null;
    }
    boostBtn.classList.remove("is-charging", "is-max-charge");
    if (FX) {
      FX.stopChargeHum();
      FX.updateChargeVisual(null, 0);
    }
    renderCooldown();

    if (shouldFire) {
      lastPointerReleaseAt = Date.now();
      executePunchAction(power);
    }
  }

  boostBtn.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    isCharging = true;
    humStarted = false;
    pointerDownAt = performance.now();
    try {
      boostBtn.setPointerCapture(e.pointerId);
    } catch {}
    chargeRaf = requestAnimationFrame(stepCharge);
  });

  boostBtn.addEventListener("pointerup", (e) => {
    try {
      boostBtn.releasePointerCapture(e.pointerId);
    } catch {}
    endPointerCharge(true);
  });

  boostBtn.addEventListener("pointercancel", () => endPointerCharge(false));

  // Keyboard (Enter / Space) & synthetic accessibility click fallback
  boostBtn.addEventListener("click", () => {
    if (Date.now() - lastPointerReleaseAt < 450) return;
    executePunchAction(0.22);
  });

  langSelect.addEventListener("change", (e) => {
    applyLang(e.target.value);
  });

  peekBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("peek-mode");
    peekBtn.setAttribute("aria-pressed", active ? "true" : "false");
    peekBtn.textContent = active ? t("btn_peek_active") : t("btn_peek");
  });

  const badge = document.getElementById("copy-badge");
  const markdown = badge.textContent;
  const format = document.getElementById("badge-format");
  function renderBadge() {
    badge.textContent = format.value === "html"
      ? '<a href="https://github.com/delip/declauded"><img src="https://raw.githubusercontent.com/delip/declauded/main/declauded.svg" alt="declauded" width="94" height="20"></a>'
      : markdown;
  }
  format.addEventListener("change", renderBadge);
  renderBadge();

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
  fetchCurrentCount(false);
})();
