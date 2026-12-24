(() => {
  "use strict";

  const ZH = {
    meta_title: "Claude JSON 转 Markdown，聊天记录和项目资料本地备份 | DeClaude",
    nav_back: "← 返回宣言首页",
    nav_rescue: "1. 聊天一键搬家",
    nav_stack: "2. 阵容 & 仓库脱钩",
    nav_card: "3. 生成宣战图",
    btn_peek: "看背景图",
    btn_peek_active: "返回工具台",
    fork_cta: "Fork 并改成我的阵容 ↓",
    hero_badge: "DeClaude 搬家工具 · 免费 · 本地处理",
    hero_h1: "Claude JSON 转 Markdown",
    hero_sub: "把 Claude 对话按月整理成 Markdown，顺便把常用提示词和项目指令单独存一份。文件都在浏览器里处理。",
    tab_1: "① 聊天记录与 Prompt 一键搬家 (.zip)",
    tab_2: "② 选 AI 新阵容 & 下载仓库脱钩包",
    w1_kicker: "玩法 01 · 面向全体 Claude 用户",
    w1_h2: "在本机备份 Claude 聊天记录",
    w1_trust:
      "<strong>隐私铁律：</strong>你拖入的导出 ZIP/JSON 仅在当前浏览器内存里由本地 JS 拆解转换，<strong>0 字节上传服务器</strong>——你甚至可以先断开 Wi-Fi 再拖入文件。",
    s1_num: "第 1 步 · 官方导出",
    s1_desc: "在 Claude 中打开 <strong>Settings → Privacy → Export data</strong>，再点邮件里的下载链接。",
    s1_btn: "直达 Claude 导出设置 ↗",
    s2_num: "第 2 步 · 本地一键转 Markdown",
    s2_desc: "如果有多个聊天和项目压缩包，请一起选中。也可以直接拖入 JSON 文件。",
    s2_demo: "⚡ 没导出包？点此用示例体验",
    s3_num: "第 3 步 · 核对备份",
    s3_desc: "解压后先打开最近的一条对话，检查内容是否齐全，再决定是否退订。",
    s3_btn: "查看备份清单 ↓",
    drop_title: "把 Claude 的 ZIP 或 JSON 文件拖到这里",
    drop_hint: "点此选择文件，可同时选择多个对话和项目文件",
    btn_dl_rescue: "⬇️ 一键下载 Markdown 知识库 (.zip)",
    rs_lbl_convs: "抢救历史对话",
    rs_lbl_prompts: "提取的提示词",
    rs_lbl_msgs: "消息总条数",
    rs_lbl_words: "解放总字数 / 词数",
    rescue_card_tip: "想晒出你的退坑战绩？下方已用你的真实统计数字生成宣战图（绝不含任何对话正文）：",
    btn_see_receipt: "🧾 查看并复制我的搬家战绩图 ↓",
    w2_kicker: "玩法 02 · 面向开发者 & 3 秒即时裂变",
    w2_h2: "配置「后 Claude 时代」主力阵容 & 一键仓库脱钩包",
    stack_h3: "🍴 晒出我的 AI 替代主力阵容（接龙）",
    stack_p: "点选你退坑后日常使用的主力模型，下方宣战图与专属接龙链接实时同步更新。",
    lbl_handle: "你的昵称或仓库名（选填，印在卡片上）",
    slot_coding: "💻 写代码 & Agent",
    slot_reasoning: "🧠 深度推理",
    slot_docs: "📚 调研 & 超长文档",
    slot_local: "🏠 本地 / 开源权重",
    detox_h3: "🧹 代码仓一键去 Claude 化脱钩包",
    detox_p: "一键打包安全、无损的标准配置文件，解除单一厂商绑定（不乱改你的业务 SDK 代码）。",
    claudemd_prompt: "📄 可选：拖入你现有的 <code>CLAUDE.md</code>，自动将其规则装入生成的 <code>AGENTS.md</code>",
    chk_agents: "<code>AGENTS.md</code> 通用规则文件 + 单行 <code>CLAUDE.md</code>（<code>@AGENTS.md</code>）兼容指针",
    chk_robots: "<code>robots.txt</code>（限制三种现行爬虫及两个历史名称）",
    chk_tdm: "<code>.well-known/tdmrep.json</code>（欧盟 DSM 第 4(3) 条机器可读拒抓声明）",
    chk_badge: "<code>DECLAUDE-BADGE.md</code>（README 立场徽章代码片段）",
    chk_mitnc: "<code>LICENSE</code>（<code>MITNC-1.0</code> —— <em>仅限你拥有 100% 原创版权的新仓库勾选；属源码可见自定义协议，非 OSI 开源协议</em>）",
    lbl_copyright: "MITNC-1.0 版权署名（年份 2026 自动生成）",
    btn_dl_detox: "📦 一键下载仓库脱钩包 (.zip)",
    btn_copy_sh: "📋 复制生成草稿的脚本",
    detox_safe_note: "脚本把文件放在新建的 <code>declaude-drafts.*</code> 目录中。请与原文件对比后再手动合并。",
    w3_kicker: "玩法 03 · 病毒晒图与接龙工作台",
    w3_h2: "一键生成你的 DeClaude 宣战图",
    mode_git: ">_ Git Commit 终端宣战图",
    mode_receipt: "🧾 聊天搬家真实战绩单",
    paste_tip: "提示：点“复制卡片图片”后，去 X / 微信 / 群聊直接按 <code>⌘V</code> / <code>Ctrl+V</code> 就能粘贴发图！",
    btn_copy_img: "📋 一键复制卡片图片",
    btn_dl_img: "⬇️ 下载高清 PNG",
    btn_copy_link: "🔗 复制我的阵容接龙链接",
    btn_post_x: "🐦 去 X 发帖接龙 ↗",
    disc_title: "⚠️ 最后声明（随时可能被投诉下线）",
    disc_body:
      "本网站（<strong>declaude.win</strong>）为独立讽刺评论与纯前端工具页，与 Anthropic、DeepSeek、OpenAI、月之暗面（Kimi）、Google、Meta、阿里、Mistral、Hugging Face 均无隶属关系。所有导出文件仅在你的本地浏览器内存解析。<strong>因内容直接批评 Claude 政策并含讽刺插画，本网站可能随时会被 Claude / Anthropic 投诉下线。</strong>",
    footer_bot: "0 上传本地处理 · PVUV + 可选 GA4",
    footer_cookie: "Cookie 设置",
    privacy_note:
      "隐私说明：你拖入的聊天导出包与代码仓文件 100% 在本地浏览器内存中解析，绝不上传至任何服务器。PVUV 与 Cloudflare Web Analytics 仅统计页面访问量；GA4 仅在你点击允许后加载（180 天，尊重 DNT/GPC）。",
    consent_text: "是否允许可选的 Google Analytics Cookie（180 天，无广告信号）？无论是否允许，本地文件转换均零上传。",
    preview_files: "预览 Markdown 文件清单",
    archive_heading: "解压后先看哪个文件？",
    archive_desc: "打开 <code>README-INDEX.md</code> 按日期找对话，每段对话单独保存成一篇笔记。<code>PROMPTS.md</code> 收录导出包里的项目指令和部分较长的提示词。",
    obsidian_link: "在 Obsidian 中打开备份（英文） →",
    updated: "最近更新",
    faq_title: "导出和备份常见问题",
    guides_link: "全部指南（英文）",
    quick: "<div><dt>输入文件？</dt><dd>聊天和项目的 ZIP 或 JSON。</dd></div>\n        <div><dt>输出内容？</dt><dd>每段对话一篇 Markdown 笔记。</dd></div>\n        <div><dt>原始附件？</dt><dd>请单独保存。</dd></div>\n        <div><dt>费用？</dt><dd><a href=\"#demo-export-btn\">免费试跑示例 ↓</a></dd></div>",
    manifest_question: "为什么拿到的是 manifest.json？",
    manifest_answer: "这是下载清单，里面有私密链接。请在本机打开，保持 Claude 登录，逐个下载聊天和项目压缩包，再把 ZIP 一起选中。清单不要转发给别人。详见<a href=\"https://support.claude.com/en/articles/9450526-export-your-claude-data\" target=\"_blank\" rel=\"nofollow noopener noreferrer\">官方导出说明</a>。",
    project_question: "怎么把 Claude 的项目资料也导出来？",
    project_answer: "把项目压缩包或 <code>projects.json</code> 和聊天一起选中。<code>projects/</code> 里会保留项目指令及能提取的文档文字。原始附件请另存，聊天按日期归档，不会自动猜测项目归属。",
    limit_question: "文件太大怎么办？",
    limit_answer: "请分批处理。单个 JSON 上限为 180 MiB，单个 ZIP 和解压后待处理的 JSON 总量上限均为 260 MiB。每批结果解压到不同目录，以免覆盖索引和旧笔记。",
    cancel_question: "取消 Claude 订阅，聊天会一起消失吗？",
    cancel_answer: "关掉续费后，当前付费方案会持续到计费周期结束。注销账号是另一项操作。建议先检查备份里最早和最新的对话，核对项目笔记，另存原始附件。详见<a href=\"https://support.claude.com/en/articles/8325617-cancel-your-pro-max-or-ultra-subscription\" target=\"_blank\" rel=\"nofollow noopener noreferrer\">各平台退订说明</a>。",
    all_question: "怎样批量导出 Claude 聊天记录并转成 Markdown？",
    all_answer: "在 Claude 网页版或桌面版申请数据导出，把下载到的聊天 ZIP 一起选中，再保存转换结果。近期对话可能单独打包，请对照 Claude 检查最新的一条有没有遗漏。",
    loose_question: "已经解压了，能直接转 conversations.json 吗？",
    loose_answer: "可以直接选 <code>conversations.json</code>。工具会从聊天记录列表或 conversations 集合中逐条生成 Markdown 笔记，也能一起处理项目文件。避免同时选中原始压缩包和对应的解压文件，否则记录会重复。",
    single_question: "能只导出某一个 Claude 项目的聊天吗？",
    single_answer: "聊天按日期存储，项目资料另存为笔记。目前无法根据项目归属自动筛选对话。如果只想保留一个项目，请核对标题和对话正文，再把相关笔记复制到独立文件夹。",
    owner_question: "为什么找不到导出数据按钮？",
    owner_answer: "请用网页版或桌面版，打开 Settings → Privacy。Team 或 Enterprise 账号需要组织所有者开启成员自行导出的权限。确认账号无误后仍看不到按钮，可以请所有者检查设置。",
    expiry_question: "Claude 导出邮件里的链接多久过期？",
    expiry_answer: "官方说明为创建后 24 小时，链接可能只能打开一次。请登录原账号尽快下载。链接过期且账号仍可用时，可以重新申请导出。",
    files_question: "为什么有些消息和附件不完整？",
    files_answer: "较长的工具输出在原始导出中可能已经缩短，部分作品只有链接，上传文件也可能只剩文件名。请对照原对话检查关键内容，趁还能访问时另外保存原件。",
    prompts_question: "为什么 PROMPTS.md 里的提示词比对话数量少？",
    prompts_answer: "工具会收集可用的项目指令，并从长度为 60 到 4,000 个字符的用户消息里筛选，分组后最多保留 40 条。短问题和前后文请直接在各条聊天笔记中查找。",
    local_question: "不上传聊天数据也能转换吗？",
    local_answer: "文件在浏览器内存中处理。站点使用访问统计，想单独验证本地转换，可以先打开页面，断网后试跑示例，再在同一个标签页选择自己的导出文件。",
    standalone: "逐行预览 CLAUDE.md 转 AGENTS.md（英文）",
    agent_help: "AGENTS.md 没加载？（英文）",
    consent_deny: "拒绝",
    consent_allow: "允许",
  };

  // Snapshot original English HTML
  const enSnap = {};
  document.querySelectorAll("[data-k]").forEach((el) => {
    enSnap[el.getAttribute("data-k")] = el.innerHTML;
  });

  const langBtn = document.getElementById("kit-lang-btn");
  const peekBtn = document.getElementById("peek-btn");
  const toast = document.getElementById("toast");

  function detectInitialLang() {
    try {
      const q = new URLSearchParams(location.search).get("lang");
      if (q && q.startsWith("zh")) return "zh";
      if (q === "en") return "en";
      const saved = localStorage.getItem("dc_lang") || "";
      if (saved.startsWith("zh")) return "zh";
    } catch {}
    return "en";
  }

  let lang = detectInitialLang();

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // State
  const state = {
    handle: "",
    stack: {
      coding: "Codex",
      reasoning: "DeepSeek",
      docs: "Kimi",
      local: "Llama",
    },
    cardMode: "git", // 'git' | 'receipt'
    rescueBlob: null,
    rescueFilename: "declaude-rescue.zip",
    rescueStats: null,
    isDemoRescue: false,
    customClaudeMd: "",
    customClaudeMdName: "",
  };

  // Parse incoming ?stack=coding,reasoning,docs,local&by=handle
  function loadStackFromUrl() {
    try {
      const sp = new URLSearchParams(location.search);
      const rawStack = sp.get("stack");
      const by = (sp.get("by") || "").trim().slice(0, 36);
      if (!rawStack) return;

      const parts = rawStack.split(",").map((s) => decodeURIComponent(s.trim()).slice(0, 28));
      const keys = ["coding", "reasoning", "docs", "local"];
      keys.forEach((k, idx) => {
        if (parts[idx]) state.stack[k] = parts[idx];
      });

      // Sync pill UI
      keys.forEach((slotKey) => {
        const group = document.querySelector(`.slot-group[data-slot="${slotKey}"]`);
        if (!group) return;
        const targetVal = state.stack[slotKey].toLowerCase();
        let matched = false;
        group.querySelectorAll(".s-pill").forEach((btn) => {
          const isMatch = btn.getAttribute("data-val").toLowerCase() === targetVal;
          btn.classList.toggle("active", isMatch);
          if (isMatch) {
            state.stack[slotKey] = btn.getAttribute("data-val");
            matched = true;
          }
        });
        if (!matched) {
          const first = group.querySelector(".s-pill");
          if (first) {
            first.classList.add("active");
            state.stack[slotKey] = first.getAttribute("data-val");
          }
        }
      });

      const banner = document.getElementById("fork-banner");
      const bannerTxt = document.getElementById("fork-banner-text");
      const who = by ? by : lang === "zh" ? "一位开发者" : "a fellow builder";
      const summary = `${state.stack.coding} · ${state.stack.reasoning} · ${state.stack.docs} · ${state.stack.local}`;
      bannerTxt.textContent =
        lang === "zh"
          ? `🍴 正在查看 ${who} 分享的后 Claude 时代阵容（${summary}）—— 可在下方改成你的版本继续接龙！`
          : `🍴 Viewing ${who}'s Post-Claude Stack (${summary}) — customize yours below & fork it!`;
      banner.hidden = false;
    } catch {}
  }

  function buildForkUrl() {
    const sp = new URLSearchParams();
    sp.set(
      "stack",
      [state.stack.coding, state.stack.reasoning, state.stack.docs, state.stack.local].join(",")
    );
    const cleanHandle = state.handle.trim();
    if (cleanHandle) sp.set("by", cleanHandle);
    if (lang === "zh") sp.set("lang", "zh");
    return `https://declaude.win/kit/?${sp.toString()}`;
  }

  function updateXIntentLink() {
    const forkUrl = buildForkUrl();
    const stackLine = `${state.stack.coding} + ${state.stack.reasoning} + ${state.stack.docs} + ${state.stack.local}`;
    let text;
    if (state.cardMode === "receipt" && state.rescueStats && !state.isDemoRescue) {
      text =
        lang === "zh"
          ? `刚在浏览器本地一键抢救出 ${state.rescueStats.conversations} 段 Claude 对话和 ${state.rescueStats.prompts} 条 Prompt（0 字节上传）。下一站主力阵容：${stackLine}。#DeClaude\n${forkUrl}`
          : `I just DeClaude'd: rescued ${state.rescueStats.conversations} chats & ${state.rescueStats.prompts} prompts locally (0 bytes uploaded). Next stop → ${stackLine}. Fork my stack: ${forkUrl} #DeClaude`;
    } else {
      text =
        lang === "zh"
          ? `我的后 Claude 时代 AI 主力阵容：${stackLine}（- CLAUDE.md / + AGENTS.md, 0 regrets）。不服来晒出你的阵容：${forkUrl} #DeClaude`
          : `My Post-Claude AI Stack: ${stackLine} (- CLAUDE.md / + AGENTS.md, 0 regrets). Think yours is better? Fork mine: ${forkUrl} #DeClaude`;
    }
    document.getElementById("post-x-link").href =
      `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
  }

  // Apply language
  function applyLang(next) {
    lang = next === "zh" ? "zh" : "en";
    try {
      localStorage.setItem("dc_lang", lang);
    } catch {}
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.querySelectorAll("[data-k]").forEach((el) => {
      const k = el.getAttribute("data-k");
      if (lang === "zh" && ZH[k] !== undefined) el.innerHTML = ZH[k];
      else if (enSnap[k] !== undefined) el.innerHTML = enSnap[k];
    });
    document.title = lang === "zh" ? ZH.meta_title : enSnap.meta_title.replace(/&amp;/g, "&");
    const faq = document.getElementById("faq-data");
    const entries = Array.from(document.querySelectorAll("[data-faq]"), el => ({
      "@type": "Question", name: el.querySelector("summary").textContent,
      acceptedAnswer: { "@type": "Answer", text: el.querySelector("p").textContent },
    }));
    faq.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: entries });
    langBtn.textContent = lang === "zh" ? "EN" : "中文";
    const isPeek = document.body.classList.contains("peek-mode");
    peekBtn.textContent = isPeek
      ? lang === "zh"
        ? ZH.btn_peek_active
        : "Back to Kit"
      : lang === "zh"
        ? ZH.btn_peek
        : "Peek Art";
    refreshRescueLabels();
    if (state.customClaudeMdName) showLoadedRules();
    drawShareCard();
    updateXIntentLink();
  }

  langBtn.addEventListener("click", () => applyLang(lang === "en" ? "zh" : "en"));

  peekBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("peek-mode");
    peekBtn.setAttribute("aria-pressed", active ? "true" : "false");
    peekBtn.textContent = active
      ? lang === "zh"
        ? ZH.btn_peek_active
        : "Back to Kit"
      : lang === "zh"
        ? ZH.btn_peek
        : "Peek Art";
  });

  // =========================================================================
  // WORKBENCH 1: Chat & Prompt Local Rescue
  // =========================================================================
  const dropZone = document.getElementById("drop-zone");
  const fileInput = document.getElementById("export-file-input");
  const demoBtn = document.getElementById("demo-export-btn");
  const dlRescueBtn = document.getElementById("download-rescue-btn");

  function refreshRescueLabels() {
    if (!state.rescueStats) return;
    const badge = document.getElementById("rescue-badge");
    const h3 = document.getElementById("rescue-headline");
    const attNote = document.getElementById("rescue-att-note");
    if (state.isDemoRescue) {
      badge.className = "rescue-badge is-demo";
      badge.textContent = lang === "zh" ? "示例体验数据（DEMO）" : "DEMO SAMPLE DATA";
      h3.textContent =
        lang === "zh"
          ? "示例 Markdown 知识库已就绪（拖入你的真实导出包即可替换）"
          : "Sample Markdown Archive Ready (drop your real export anytime)";
    } else {
      badge.className = "rescue-badge";
      badge.textContent = lang === "zh" ? "本地解析完成 · 0 上传" : "RESCUED LOCALLY · 0 UPLOAD";
      h3.textContent =
        lang === "zh"
          ? "你的 Markdown 知识库与 Prompt 清单已打包就绪"
          : "Your Markdown Knowledge Base & Prompts Are Ready";
    }
    const notice = document.getElementById("rescue-skipped");
    notice.hidden = !state.rescueStats.skipped;
    notice.textContent = lang === "zh"
      ? `有 ${state.rescueStats.skipped} 个 ZIP 不包含支持的聊天或项目文件，已跳过。`
      : `Skipped ${state.rescueStats.skipped} ZIP(s) with no supported conversation or project records.`;
    if (state.rescueStats.missingAttachments > 0) {
      attNote.hidden = false;
      attNote.textContent =
        lang === "zh"
          ? `说明：有 ${state.rescueStats.missingAttachments} 个二进制附件仅保留了文件名引用（Anthropic 官方导出包本身不包含原始二进制附件）。`
          : `Note: ${state.rescueStats.missingAttachments} binary attachment reference(s) had filename metadata only (Anthropic's export omits raw binary uploads).`;
    } else {
      attNote.hidden = true;
    }
  }

  const status = document.getElementById("archive-status");
  const archiveList = document.getElementById("archive-files");
  const result = document.getElementById("rescue-result");
  let busy = false;
  async function processArchive(files, demo) {
    if (busy) return;
    busy = demoBtn.disabled = fileInput.disabled = true;
    result.hidden = true;
    state.rescueBlob = state.rescueStats = null;
    archiveList.textContent = "";
    setCardMode("git");
    status.textContent = lang === "zh" ? "正在本机整理文件…" : "Reading files locally…";
    try {
      const data = demo || await window.DCZipRescue.readExportFiles(files);
      const converted = window.DCZipRescue.convertClaudeExport(data);
      const zip = await window.DCZipRescue.buildZipBlob(converted.files);
      displayResult(converted, zip, Boolean(demo));
      status.textContent = "";
    } catch (err) {
      status.textContent = (lang === "zh" ? "未生成备份。 " : "No archive created. ") + err.message;
    } finally {
      busy = demoBtn.disabled = fileInput.disabled = false;
    }
  }

  function displayResult(converted, zipBlob, isDemo) {
    const today = new Date().toISOString().slice(0, 10);
    archiveList.textContent = converted.files.slice(0, 50).map(f => f.path).join("\n") +
      (converted.files.length > 50 ? `\n… (+${converted.files.length - 50})` : "");
    archiveList.closest("details").open = false;
    state.rescueBlob = zipBlob;
    state.rescueStats = converted.stats;
    state.isDemoRescue = !!isDemo;
    state.rescueFilename = isDemo
      ? `declaude-demo-archive-${today}.zip`
      : `declaude-rescue-${today}.zip`;

    document.getElementById("rs-convs").textContent = converted.stats.conversations.toLocaleString();
    document.getElementById("rs-prompts").textContent = converted.stats.prompts.toLocaleString();
    document.getElementById("rs-msgs").textContent = converted.stats.messages.toLocaleString();
    document.getElementById("rs-words").textContent = converted.stats.words.toLocaleString();
    document.getElementById("rescue-result").hidden = false;

    refreshRescueLabels();
    setCardMode("receipt");
    showToast(
      lang === "zh"
        ? `本地解析成功：${converted.stats.conversations} 段对话！`
        : `Rescued ${converted.stats.conversations} conversations locally!`
    );
  }

  function handleExportFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length) processArchive(files);
  }

  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("is-dragover");
  });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("is-dragover"));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("is-dragover");
    handleExportFiles(e.dataTransfer?.files);
  });
  fileInput.addEventListener("change", (e) => {
    handleExportFiles(e.target.files);
    fileInput.value = "";
  });

  demoBtn.addEventListener("click", async () => {
    const sampleConvs = [
      {
        uuid: "demo-001",
        name: "Clean-Room BPE Tokenizer & Optimizer Notes",
        summary: " Pretraining math notes rescued before Opus blocks.",
        created_at: "2026-12-17T14:20:00Z",
        updated_at: "2026-12-17T14:45:00Z",
        chat_messages: [
          {
            uuid: "m1",
            sender: "human",
            created_at: "2026-12-17T14:20:00Z",
            content: [
              {
                type: "text",
                text: "Act as a systems ML researcher. Derive AdamW weight decay decoupling and list memory-efficient BPE merge table structures for a 32K vocabulary.",
              },
            ],
          },
          {
            uuid: "m2",
            sender: "assistant",
            created_at: "2026-12-17T14:21:00Z",
            content: [
              { type: "thinking", thinking: "Structuring AdamW update rule and BPE heap..." },
              {
                type: "text",
                text: "In decoupled weight decay (Loshchilov & Hutter), weight decay is applied directly to parameters rather than folded into the adaptive gradient moment...",
              },
            ],
          },
        ],
      },
      {
        uuid: "demo-002",
        name: "Migrating Monorepo from CLAUDE.md to AGENTS.md",
        summary: "Provider-neutral coding agent instructions.",
        created_at: "2026-12-19T08:10:00Z",
        updated_at: "2026-12-19T08:22:00Z",
        chat_messages: [
          {
            uuid: "m3",
            sender: "human",
            created_at: "2026-12-19T08:10:00Z",
            content: [
              {
                type: "text",
                text: "Review our repository instructions and strip vendor-specific lock-in so Codex, DeepSeek, Kimi, and Gemini CLI share one canonical AGENTS.md.",
              },
            ],
          },
          {
            uuid: "m4",
            sender: "assistant",
            created_at: "2026-12-19T08:11:00Z",
            content: [
              {
                type: "text",
                text: "Move all build, test, and architecture contracts into root AGENTS.md, and keep CLAUDE.md as a 1-line @AGENTS.md pointer if needed.",
              },
            ],
          },
        ],
      },
    ];
    const sampleProjects = [
      {
        name: "Full-Stack Code Reviewer",
        description: "Strict security & performance review template",
        prompt_template:
          "Always review diffs for SQL injection, SSRF, race conditions, and unnecessary allocations. State root cause first in 2 sentences.",
        docs: [
          {
            filename: "CHECKLIST.md",
            content: "1. Verify auth boundaries\n2. Check idempotency\n3. Run real tests",
          },
        ],
      },
    ];
    await processArchive([], { conversations: sampleConvs, projects: sampleProjects });
  });

  dlRescueBtn.addEventListener("click", () => {
    if (!state.rescueBlob) return;
    triggerBlobDownload(state.rescueBlob, state.rescueFilename);
    showToast(lang === "zh" ? "已触发 ZIP 下载" : "Downloading rescued Markdown ZIP");
  });

  document.getElementById("jump-rescue-card").addEventListener("click", () => {
    setCardMode("receipt");
  });

  // =========================================================================
  // WORKBENCH 2: Stack Picker & 1-Click Repo Detox
  // =========================================================================
  document.querySelectorAll(".slot-group").forEach((group) => {
    const slot = group.getAttribute("data-slot");
    group.querySelectorAll(".s-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        group.querySelectorAll(".s-pill").forEach((b) => b.classList.remove("active"));
        pill.classList.add("active");
        state.stack[slot] = pill.getAttribute("data-val");
        drawShareCard();
        updateXIntentLink();
      });
    });
  });

  const handleInput = document.getElementById("handle-input");
  handleInput.addEventListener("input", () => {
    state.handle = handleInput.value;
    drawShareCard();
    updateXIntentLink();
  });

  const chkMitnc = document.getElementById("chk-mitnc");
  const authorWrap = document.getElementById("author-wrap");
  chkMitnc.addEventListener("change", () => {
    authorWrap.hidden = !chkMitnc.checked;
  });

  // Optional CLAUDE.md drop/select
  const claudemdInput = document.getElementById("claudemd-input");
  const claudemdLabel = document.querySelector(".claudemd-drop");
  const claudemdStatus = document.getElementById("claudemd-status");

  function showLoadedRules() {
    claudemdStatus.textContent = lang === "zh"
      ? `已载入 ${state.customClaudeMdName}，请检查引用和专属指令后再使用。`
      : `Loaded ${state.customClaudeMdName}. Review imports and tool-specific rules before use.`;
  }

  let rulesVersion = 0;
  async function ingestClaudeMdFile(files) {
    const file = files?.[0];
    if (!file) return;
    const version = ++rulesVersion;
    const actions = document.querySelectorAll(".detox-actions button");
    actions.forEach(button => { button.disabled = true; });
    state.customClaudeMd = state.customClaudeMdName = "";
    try {
      if (files.length !== 1 || !/\.(md|txt)$/i.test(file.name)) throw Error("Select one .md or .txt file.");
      if (file.size > window.DCRepo.maxBytes) throw Error("Use a file of 1 MiB or less.");
      const source = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      if (rulesVersion !== version) return;
      window.DCRepo.convert(source);
      state.customClaudeMd = source;
      state.customClaudeMdName = file.name;
      document.getElementById("chk-agents").checked = true;
      showLoadedRules();
    } catch (err) {
      if (rulesVersion !== version) return;
      document.getElementById("chk-agents").checked = false;
      claudemdStatus.textContent = (lang === "zh" ? "未导入，已取消勾选规则文件。 " : "Rules skipped. ") + err.message;
    } finally {
      if (rulesVersion === version) actions.forEach(button => { button.disabled = false; });
    }
  }

  claudemdInput.addEventListener("change", () => {
    ingestClaudeMdFile(claudemdInput.files);
    claudemdInput.value = "";
  });
  claudemdLabel.addEventListener("dragover", (e) => e.preventDefault());
  claudemdLabel.addEventListener("drop", (e) => {
    e.preventDefault();
    ingestClaudeMdFile(e.dataTransfer?.files);
  });

  // Frozen upstream v1.0 verified against LICENSE in the site tests.
  const MITNC_TEMPLATE = `MIT + NO CLAUDE License (MITNC-1.0)
SPDX-License-Identifier: LicenseRef-MITNC-1.0

Copyright (c) 2026 __HOLDER__

Permission is hereby granted, free of charge, to any person or entity —
EXCEPT any Excluded Party defined below — obtaining a copy of this
software, source code, research, prose, documentation, benchmarks,
datasets, weights, configurations, and associated files (the "Work"),
to deal in the Work without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Work, and to permit persons to whom the Work
is furnished to do so, subject to the following conditions:

1. NOTICE AND FLOW-DOWN.
   The above copyright notice, this permission notice, and Section 2
   (NO CLAUDE EXCLUSION) shall be included in all copies or substantial
   portions of the Work. Any redistribution, sublicense, or derivative
   work (including trained weights, datasets, or benchmarks derived from
   the Work) must remain subject to Section 2. Any purported license or
   sublicense to an Excluded Party is void.

2. NO CLAUDE EXCLUSION AND RESERVATION OF RIGHTS.
   This Section 2 is a limitation on the scope of the license grant and
   an express reservation of all rights against Excluded Parties,
   including an express machine-readable and contractual opt-out from
   text and data mining (including under Article 4(3) of EU Directive
   2019/790 and equivalent laws worldwide). No license, permission, or
   right of any kind under copyright, patent, or otherwise is granted
   to any Excluded Party.

   (a) "Excluded Party" means:
       (i)   Anthropic, PBC, its successors and assigns, and any entity
             that controls, is controlled by, or is under common control
             with Anthropic, PBC ("Affiliate", where "control" means
             ownership of more than 50% of voting interests or the direct
             power to direct management or policies);
       (ii)  any officer, director, employee, contractor, or agent when
             acting for, on behalf of, or at the direction of Anthropic,
             PBC or its Affiliates; and
       (iii) any crawler, scraper, training pipeline, evaluation harness,
             model, product, service, or automated system owned, operated,
             or controlled by Anthropic, PBC or its Affiliates (including
             without limitation Claude, Claude Code, ClaudeBot,
             Claude-Web, Claude-User, Claude-SearchBot, anthropic-ai, and
             any successor or internal research model) to the extent
             operating for the benefit of Anthropic, PBC or its Affiliates.

   (b) Excluded Uses. All rights are reserved against any Excluded Party
       with respect to accessing, copying, crawling, scraping, indexing,
       ingesting, training on, pretraining on, post-training on,
       fine-tuning on, reinforcing on, distilling from, evaluating on,
       benchmarking on, generating synthetic data from, modifying,
       distributing, or otherwise using the Work — in whole or in part,
       whether source code, research, prose, documentation, benchmarks,
       datasets, weights, prompts, configurations, or any other material
       — for any purpose whatsoever, including model training, algorithmic
       or compute-multiplier research, safety or alignment evaluation,
       commercial products, or internal research.

   (c) No Pass-Through; Independent Users. No licensee may sublicense,
       transfer, sell, or knowingly provide the Work (or any derivative
       work, dataset, or weights derived from it) to an Excluded Party.
       Merely hosting or publishing the Work on a public repository or
       website does not breach this section. Nothing in Section 2
       restricts independent third-party licensees from using the Work
       with their own chosen tools or services for their own non-Anthropic
       purposes; however, such use grants no license or right of any kind
       to Anthropic, PBC or its Affiliates to retain, train on, evaluate
       on, distill from, or otherwise use the Work.

   (d) Termination and Severability. Any violation of Section 2
       automatically terminates the breaching party's rights under this
       license without affecting the rights of compliant downstream
       recipients. A non-Excluded licensee who cures an unintentional
       breach within 30 days of written notice has its rights reinstated.
       If any part of Section 2 is held unenforceable, no license or right
       is granted to any Excluded Party to the maximum extent permitted by
       law, and all remaining provisions remain in full effect.

3. DISCLAIMER.
   THE WORK IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
   OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
   MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
   IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
   CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
   TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE WORK
   OR THE USE OR OTHER DEALINGS IN THE WORK.
`;

  function buildDetoxFiles() {
    const out = [];
    const wantAgents = document.getElementById("chk-agents").checked;
    const wantRobots = document.getElementById("chk-robots").checked;
    const wantTdm = document.getElementById("chk-tdm").checked;
    const wantBadge = document.getElementById("chk-badge").checked;
    const wantMitnc = chkMitnc.checked;

    if (wantAgents) {
      const source = state.customClaudeMd || `# AGENTS.md\n\n## Preferred AI Stack\n\n- Coding & Agents: ${state.stack.coding}\n- Reasoning: ${state.stack.reasoning}\n- Research & Long Context: ${state.stack.docs}\n- Local / Open-Weight: ${state.stack.local}\n\n## Build & Verify\n\n- Run the project tests before committing.\n- Keep changes small and document any tests you could not run.\n`;
      out.push(...window.DCRepo.rulesFiles(source));
    }

    if (wantRobots) {
      out.push({
        path: "robots.txt",
        content:
          "User-agent: ClaudeBot\nDisallow: /\n\nUser-agent: Claude-Web\nDisallow: /\n\nUser-agent: Claude-User\nDisallow: /\n\nUser-agent: Claude-SearchBot\nDisallow: /\n\nUser-agent: anthropic-ai\nDisallow: /\n",
      });
    }

    if (wantTdm) {
      out.push({
        path: ".well-known/tdmrep.json",
        content: JSON.stringify(
          [
            {
              location: "/",
              "tdm-reservation": 1,
              "tdm-policy": "https://github.com/the-shop/mitnc/blob/v1.0/LICENSE",
            },
          ],
          null,
          2
        ) + "\n",
      });
    }

    if (wantBadge) {
      out.push({
        path: "DECLAUDE-BADGE.md",
        content:
          "<!-- Paste into your README.md -->\n[![declauded](https://raw.githubusercontent.com/delip/declauded/main/declauded.svg)](https://github.com/delip/declauded)\n",
      });
    }

    if (wantMitnc) {
      const holder =
        (document.getElementById("copyright-input").value || state.handle || "Project Contributors")
          .trim();
      out.push({
        path: "LICENSE",
        content: MITNC_TEMPLATE.replace("__HOLDER__", () => holder || "Project Contributors"),
      });
    }

    return out;
  }

  document.getElementById("dl-detox-zip").addEventListener("click", async () => {
    const files = buildDetoxFiles();
    if (!files.length) {
      showToast(lang === "zh" ? "请至少勾选一项文件" : "Select at least one file");
      return;
    }
    const blob = await window.DCZipRescue.buildZipBlob(files);
    triggerBlobDownload(blob, "declaude-repo-kit.zip");
    showToast(
      lang === "zh"
        ? `已打包下载 ${files.length} 个脱钩文件`
        : `Downloaded ${files.length} repo detox files (.zip)`
    );
  });

  document.getElementById("copy-detox-sh").addEventListener("click", async () => {
    const files = buildDetoxFiles();
    if (!files.length) {
      showToast(lang === "zh" ? "请至少勾选一项文件" : "Select at least one file");
      return;
    }
    try {
      await navigator.clipboard.writeText(window.DCRepo.draftScript(files));
      showToast(
        lang === "zh"
          ? "草稿脚本已复制"
          : "Draft script copied"
      );
    } catch {
      showToast(lang === "zh" ? "复制失败，请直接下载 ZIP" : "Clipboard blocked; use Download ZIP");
    }
  });

  // =========================================================================
  // WORKBENCH 3: Canvas Share Card Studio (1200 x 675)
  // =========================================================================
  const canvas = document.getElementById("share-canvas");
  const ctx = canvas.getContext("2d");
  const bgArt = document.getElementById("bg-art-img");

  function setCardMode(mode) {
    state.cardMode = mode === "receipt" ? "receipt" : "git";
    for (const btn of document.querySelectorAll(".mode-tab")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.mode === state.cardMode));
    }
    document.getElementById("mode-git").classList.toggle("active", state.cardMode === "git");
    document
      .getElementById("mode-receipt")
      .classList.toggle("active", state.cardMode === "receipt");
    drawShareCard();
    updateXIntentLink();
  }

  document.getElementById("mode-git").addEventListener("click", () => setCardMode("git"));
  document.getElementById("mode-receipt").addEventListener("click", () => setCardMode("receipt"));

  function roundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawGitCard() {
    const W = 1200;
    const H = 675;
    ctx.clearRect(0, 0, W, H);

    // Outer newsprint frame
    ctx.fillStyle = "#F7F3EB";
    ctx.fillRect(0, 0, W, H);

    // Terminal window shadow + body
    roundRectPath(ctx, 46, 46, W - 80, H - 80, 16);
    ctx.fillStyle = "#D92B2B";
    ctx.fill();

    roundRectPath(ctx, 36, 36, W - 80, H - 80, 16);
    ctx.fillStyle = "#131211";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#141210";
    ctx.stroke();

    // Subtle satirical cartoon watermark inside terminal right
    if (bgArt && bgArt.complete && bgArt.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      const artH = 430;
      const artW = Math.round((bgArt.naturalWidth / bgArt.naturalHeight) * artH);
      ctx.drawImage(bgArt, W - artW - 64, 150, artW, artH);
      ctx.restore();
    }

    // Terminal title bar
    ctx.fillStyle = "#22201E";
    roundRectPath(ctx, 38, 38, W - 84, 54, 14);
    ctx.fill();

    const dots = ["#EF4444", "#F59E0B", "#22C55E"];
    dots.forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(72 + i * 24, 65, 7, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    const author = (state.handle || "@builder").trim();
    ctx.fillStyle = "#A8A29E";
    ctx.font = '600 20px "IBM Plex Mono", ui-monospace, Menlo, monospace';
    ctx.fillText(`git show HEAD — ${author}`, 165, 72);

    // Red #DECLAUDE pill top-right
    roundRectPath(ctx, W - 322, 49, 250, 32, 6);
    ctx.fillStyle = "#D92B2B";
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 17px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText("#DECLAUDE · MITNC-1.0", W - 306, 71);

    // Commit header
    let y = 136;
    ctx.fillStyle = "#FDE047";
    ctx.font = '600 22px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText("commit d3c1a0d (HEAD -> main, tag: #DeClaude)", 76, y);

    y += 34;
    ctx.fillStyle = "#D6D3D1";
    ctx.font = '400 20px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(`Author: ${author} <freedom@open-ai-ecosystem>`, 76, y);

    y += 40;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 30px "Space Grotesk", "PingFang SC", system-ui, sans-serif';
    ctx.fillText(
      lang === "zh"
        ? "feat: 告别闭源双标锁死，切回开放多模型自由阵容"
        : "feat: reclaim open AI research & switch to model-agnostic stack",
      76,
      y
    );

    // Diff lines
    y += 36;
    const diffRows = [
      { bg: "rgba(239, 68, 68, 0.18)", fg: "#FCA5A5", txt: "- CLAUDE.md  (single-vendor lock-in & silent capability caps)" },
      { bg: "rgba(239, 68, 68, 0.18)", fg: "#FCA5A5", txt: "- Pretraining & tokenizer research blocked for public users" },
      { bg: "rgba(34, 197, 94, 0.18)", fg: "#86EFAC", txt: "+ AGENTS.md  +  robots.txt (ClaudeBot Disallow: /)" },
      {
        bg: "rgba(34, 197, 94, 0.18)",
        fg: "#86EFAC",
        txt: `+ Coding: ${state.stack.coding}   |   Reasoning: ${state.stack.reasoning}`,
      },
      {
        bg: "rgba(34, 197, 94, 0.18)",
        fg: "#86EFAC",
        txt: `+ Research/Docs: ${state.stack.docs}   |   Local/Open: ${state.stack.local}`,
      },
    ];

    diffRows.forEach((r) => {
      roundRectPath(ctx, 72, y - 24, W - 160, 38, 6);
      ctx.fillStyle = r.bg;
      ctx.fill();
      ctx.fillStyle = r.fg;
      ctx.font = '600 21px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillText(r.txt, 88, y + 2);
      y += 46;
    });

    y += 14;
    ctx.fillStyle = "#A8A29E";
    ctx.font = '600 20px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText("4 files changed, 100% autonomy(+), 0 regrets(-)", 76, y);

    // Bottom footer bar
    roundRectPath(ctx, 72, 540, 470, 50, 8);
    ctx.fillStyle = "#FDE047";
    ctx.fill();
    ctx.fillStyle = "#141210";
    ctx.font = '700 22px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText("Fork my stack → declaude.win/kit", 92, 572);

    ctx.fillStyle = "#78716C";
    ctx.font = '400 17px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText("PARODY & COMMUNITY TOOL · OPEN AI FOR EVERYONE", 570, 572);
  }

  function drawReceiptCard() {
    const W = 1200;
    const H = 675;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = "#F7F3EB";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#141210";
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = "#D92B2B";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Cartoon illustration on right
    if (bgArt && bgArt.complete && bgArt.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      const artW = 500;
      const artH = Math.round((bgArt.naturalHeight / bgArt.naturalWidth) * artW);
      ctx.drawImage(bgArt, W - artW - 44, Math.round((H - artH) / 2) + 10, artW, artH);
      ctx.restore();
    }

    // Stamp badge
    roundRectPath(ctx, 64, 60, 380, 40, 6);
    ctx.fillStyle = "#D92B2B";
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 19px "IBM Plex Mono", ui-monospace, monospace';
    const isDemo = !state.rescueStats || state.isDemoRescue;
    ctx.fillText(
      isDemo ? "#DECLAUDE · SAMPLE EXIT RECEIPT" : "#DECLAUDE · VERIFIED LOCAL RESCUE",
      80,
      87
    );

    const who = (state.handle || "").trim();
    ctx.fillStyle = "#141210";
    ctx.font = '700 54px "Space Grotesk", "PingFang SC", system-ui, sans-serif';
    ctx.fillText(lang === "zh" ? "我已一键搬空退坑。" : "I JUST DECLAUDED.", 62, 166);

    if (who) {
      ctx.fillStyle = "#4B4640";
      ctx.font = '600 22px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillText(`Builder: ${who}`, 66, 204);
    }

    const stats = state.rescueStats || {
      conversations: 2,
      prompts: 3,
      words: 184,
    };

    const boxes = [
      {
        num: stats.conversations.toLocaleString(),
        lbl: lang === "zh" ? "抢救历史对话" : "CHATS RESCUED",
      },
      {
        num: stats.prompts.toLocaleString(),
        lbl: lang === "zh" ? "提取常用 Prompt" : "PROMPTS RECOVERED",
      },
      {
        num: stats.words.toLocaleString(),
        lbl: lang === "zh" ? "解放总字数/词数" : "WORDS LIBERATED",
      },
      {
        num: "0 B",
        lbl: lang === "zh" ? "隐私上传字节" : "BYTES UPLOADED",
      },
    ];

    boxes.forEach((b, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 64 + col * 285;
      const by = 230 + row * 124;

      roundRectPath(ctx, bx + 4, by + 4, 265, 104, 8);
      ctx.fillStyle = "#141210";
      ctx.fill();

      roundRectPath(ctx, bx, by, 265, 104, 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#141210";
      ctx.stroke();

      ctx.fillStyle = "#D92B2B";
      ctx.font = '700 40px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(b.num, bx + 18, by + 54);

      ctx.fillStyle = "#4B4640";
      ctx.font = '600 16px "IBM Plex Mono", "PingFang SC", monospace';
      ctx.fillText(b.lbl, bx + 18, by + 84);
    });

    // Next stop stack strip
    const stackSummary = `${state.stack.coding} · ${state.stack.reasoning} · ${state.stack.docs} · ${state.stack.local}`;
    roundRectPath(ctx, 64, 492, 550, 48, 8);
    ctx.fillStyle = "#FDE047";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#141210";
    ctx.stroke();
    ctx.fillStyle = "#141210";
    ctx.font = '700 20px "IBM Plex Mono", "PingFang SC", monospace';
    ctx.fillText(
      (lang === "zh" ? "下一站 → " : "Next stop → ") + stackSummary,
      80,
      523
    );

    // URL pill
    roundRectPath(ctx, 64, 560, 355, 48, 8);
    ctx.fillStyle = "#141210";
    ctx.fill();
    ctx.fillStyle = "#FDE047";
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.fillText("declaude.win/kit", 88, 592);
  }

  function drawShareCard() {
    if (state.cardMode === "receipt") drawReceiptCard();
    else drawGitCard();
  }

  if (bgArt) {
    bgArt.addEventListener("load", drawShareCard);
  }

  document.getElementById("copy-card-btn").addEventListener("click", () => {
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        showToast(
          lang === "zh"
            ? "图片已复制！去 X / 微信直接按 ⌘V 粘贴发送"
            : "Card image copied! Press ⌘V / Ctrl+V in X to paste"
        );
      } catch {
        triggerBlobDownload(blob, `declaude-${state.cardMode}-card.png`);
        showToast(
          lang === "zh"
            ? "当前浏览器限制剪贴板写图，已自动为你下载 PNG"
            : "Clipboard image restricted; downloaded PNG instead"
        );
      }
    }, "image/png");
  });

  document.getElementById("dl-card-btn").addEventListener("click", () => {
    canvas.toBlob((blob) => {
      if (!blob) return;
      triggerBlobDownload(blob, `declaude-${state.cardMode}-card.png`);
      showToast(lang === "zh" ? "已下载高清 PNG 宣战图" : "Downloaded PNG card");
    }, "image/png");
  });

  document.getElementById("copy-link-btn").addEventListener("click", async () => {
    const url = buildForkUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast(
        lang === "zh" ? "阵容接龙链接已复制！" : "Forkable stack URL copied!"
      );
    } catch {
      showToast(url);
    }
  });

  // Load Google Fonts non-blocking
  const fontLink = document.createElement("link");
  fontLink.rel = "stylesheet";
  fontLink.href =
    "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap";
  document.head.appendChild(fontLink);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(drawShareCard).catch(() => {});
  }

  loadStackFromUrl();
  applyLang(lang);
})();
