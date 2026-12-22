(() => {
  const I18N_ZH = {
    nav_why: "事件起因",
    nav_voices: "X 社区声音",
    nav_protocol: "MITNC-1.0",
    nav_join: "加入大军",
    btn_peek: "看背景图",
    btn_peek_active: "返回正文",
    hero_pill: "非官方社区抗议页 · #DECLAUDE · 2026年12月",
    hero_h1_1: "是时候",
    hero_h1_2: "去 CLAUDE 化了。",
    hero_sub:
      "一家把外部用户的 AI 预训练研究全部封死、却把自家内部模型特权留给自己的公司，凭什么继续白嫖全球开源社区的代码、论文与基准？开源与自由的 AI，属于每一个人。",
    hero_cta_1: "加入反对 Claude 的大军",
    hero_cta_2: "一键复制 MITNC-1.0 工具包",
    hero_cta_3: "围观杨立昆原帖 ↗",
    hero_art_cap: "讽刺卡通插画：DeepSeek、OpenAI、Kimi 等各路 AI 形象联手“教育”达里奥。",
    stat_1: "<code>the-shop/mitnc</code> GitHub 星标（72 小时）",
    stat_2: "Hacker News 热度 · 529 条评论",
    stat_3: "杨立昆 “Time to declaude” 原帖浏览量",
    stat_4: "48 小时内据报改用 MITNC 的仓库数",
    stats_note: "数据核验于 2026-12-22：来自 GitHub API、Hacker News、X（fxtwitter）及 mitncpulse.dev 报道。",
    why_kicker: "01 · 导火索",
    why_h2: "2026 年 12 月 18 日发生了什么？",
    why_lead:
      '2026 年 12 月 18 日，Anthropic 联合创始人兼负责任扩展事务主管 Sam McCandlish 发布 <a href="https://www.anthropic.com/news/expanding-safeguards-ai-research" target="_blank" rel="noopener noreferrer"><em>《Expanding our safeguards on AI research》</em></a>，正式宣布对外部开发者和研究者全面加锁：',
    why_b1:
      "<strong>封杀 LLM 预训练研究：</strong>从下一代 Opus 模型开始，Claude 默认拦截一切关于预训练数据、分词器、模型架构、优化器和规模扩展的请求——<em>无论模型大小</em>，哪怕是学生和个人做小模型实验也会被拦。",
    why_b2:
      "<strong>承认此前悄悄“降智”：</strong>官方补认早在 11 月发布的公开版 <strong>Fable 5.2</strong> 中，就已经通过训练改动主动削弱了它在预训练、AI 架构和 GPU 内核研发上的能力。",
    why_b3:
      "<strong>彻底引爆众怒的双标特权：</strong>原文直白写道：<em>“our research models don’t have the limits described above（我们的内部研究模型不受上述限制）。”</em> 你不能用，但我自己可以满血冲刺。",
    why_b4:
      "<strong>鼓吹强制监管门禁：</strong>该文还呼吁对前沿模型开发者施加强制 <strong>60–90 天等待期</strong>，并赋予政府叫停训练或发布的权力。",
    why_callout:
      "<strong>一句话总结：</strong>所谓“安全”，不该是在吸干公开互联网代码与论文之后，反手抽梯子。",
    voices_kicker: "02 · X 与业界声音",
    voices_h2: "为什么大批开发者集体退订出走",
    source_link: "查看原帖 ↗",
    q_alex:
      "“太糟糕了，简直反人类……官方正式把所有训练研究（哪怕是小模型）都封死了……Anthropic 想要一个只有他们拥有前沿智能的未来……是时候去 Claude 化了（time to declaude）。”",
    role_hf: "Hugging Face CEO",
    q_clement:
      "“这是一个极其糟糕的决定。它加速把极端权力与能力集中在极少数人手里，反而让世界变得更不安全。”",
    role_xai: "xAI 创始人",
    q_elon: "批评其限制措施的“波及半径（blast radius）”大得离谱，警告宽泛护栏会误伤正常软件与技术研发。",
    via_toms: "据 Tom's Guide 报道",
    proto_kicker: "03 · DECLAUDE 协议与许可证",
    proto_h2: "什么是 DECLAUDE 协议？",
    proto_intro:
      "<strong>“DeClaude” 不是 Anthropic 发布的协议，而是全球开发者发起的反制协议。</strong>在 12 月 18 日公告后 24 小时内迅速成型，分为三层，把代码、网站和工作流的主导权夺回来：",
    layer1_tag: "第 1 层 · 开源排他许可",
    layer1_p:
      '由 <a href="https://github.com/the-shop/mitnc" target="_blank" rel="noopener noreferrer"><code>the-shop/mitnc</code></a> 推出（SPDX：<code>LicenseRef-MITNC-1.0</code>）。保留给<strong>全世界其他人</strong>的标准 MIT 自由，但白纸黑字排除 Anthropic, PBC 及其关联方、爬虫、训练/微调/蒸馏/评估流水线与内部研究模型，并声明欧盟 DSM 指令第 4(3) 条文本与数据挖掘保留权。',
    layer2_tag: "第 2 层 · 爬虫封禁与 CI",
    layer2_p:
      '在网站与文档中封锁 <code>ClaudeBot</code>、<code>Claude-Web</code>、<code>Claude-User</code>、<code>Claude-SearchBot</code>、<code>anthropic-ai</code>。社区还推出了零依赖工具 <a href="https://github.com/no-claude/guard" target="_blank" rel="noopener noreferrer"><code>no-claude/guard</code></a>，支持 TDM 声明、IP 封禁、钩子拦截与一键开关恢复。',
    layer3_tag: "第 3 层 · 工作流去绑定",
    layer3_p:
      '告别单一厂商的 <code>CLAUDE.md</code>，迁移到通用 <code>AGENTS.md</code>，随时在 DeepSeek、OpenAI Codex、Kimi、Gemini、Cursor 等模型间自由切换；并可在 README 挂上 <a href="https://github.com/delip/declauded" target="_blank" rel="noopener noreferrer"><code>delip/declauded</code></a> 徽章表明立场。',
    proto_legal:
      "<strong>客观法律说明：</strong>由于 OSI 开源定义第 5 条禁止歧视特定公司或群体，<code>MITNC-1.0</code> 属于<strong>源码可见（source-available）</strong>自定义协议，并非 OSI 认证开源许可；仅可用于你拥有版权的原创作品，切勿篡改上游 MIT/Apache/GPL 声明。其法律可执行性在业界仍有争议。",
    kit_h3: "一键去 Claude 化工具包",
    kit_robots: "1. 在 robots.txt 封杀 Anthropic 爬虫（本站点已启用）",
    kit_license: "2. 给你的原创仓库换上 MITNC-1.0 LICENSE",
    kit_guard: "3. 零依赖命令行一键配置爬虫 / CI / 钩子防护",
    kit_badge: "4. 在 README 添加 declauded 立场徽章",
    btn_copy: "复制",
    join_kicker: "04 · 集结号",
    join_h2: "一起加入反对 Claude 的大军",
    join_lead:
      "学习大模型原理、训练小模型、做自由软件，不需要旧金山任何一家闭源公司批准。用你的订阅钱包、仓库协议和日常工具投票。",
    step_1: "<strong>取消订阅、停止锁死：</strong>导出历史数据，复盘你的 API 开销，停止供养限制你技术好奇心的闭源围墙。",
    step_2: "<strong>工作流全面去绑定：</strong>把项目规则迁到 <code>AGENTS.md</code>，让代码库随时能无缝切换其他模型与开源权重。",
    step_3: "<strong>拥抱多元竞争与开源 AI：</strong>把你的日常开发和算力投给更开放、更有竞争力的生态：",
    step_4: "<strong>筑起防线并扩散声量：</strong>封禁 Anthropic 爬虫、给新仓库挂上 <code>MITNC-1.0</code>，带 <code>#DeClaude</code> 标签分享你的迁移经验。",
    btn_pledge: "我已加入去 Claude 化阵营",
    btn_pledge_done: "已打卡：加入 #DeClaude 阵营",
    btn_share_x: "去 X 发帖 #DeClaude ↗",
    pledge_hint: "仅在你本地浏览器记录打卡状态，不追踪访客，不伪造全网人数。",
    disc_title: "⚠️ 最后声明（随时可能被投诉下线）",
    disc_body:
      "本网站（<strong>declaude.win</strong>）为独立讽刺评论与社区聚合页面，与 Anthropic、DeepSeek、OpenAI、月之暗面（Kimi）、Google、Meta、Mistral 或 Hugging Face 均无任何隶属或背书关系。背景卡通画为轻松向的讽刺漫画创作。<strong>因内容直接批评 Claude 新政并含讽刺插画，本网站可能随时会被 Claude / Anthropic 投诉下线。</strong>",
    disc_links:
      '核心参考：<a href="https://github.com/the-shop/mitnc" target="_blank" rel="noopener noreferrer">the-shop/mitnc</a> · <a href="https://github.com/no-claude/guard" target="_blank" rel="noopener noreferrer">no-claude/guard</a> · <a href="https://github.com/delip/declauded" target="_blank" rel="noopener noreferrer">delip/declauded</a> · <a href="https://de-claude.net/" target="_blank" rel="noopener noreferrer">de-claude.net</a> · <a href="https://www.anthropic.com/news/expanding-safeguards-ai-research" target="_blank" rel="noopener noreferrer">Anthropic 12月18日原文</a>',
    footer_bot: "已在 robots.txt 封锁 ClaudeBot · PVUV + 可选 GA4",
    footer_cookie: "Cookie 设置",
    privacy_note: "隐私说明：PVUV 轻量统计（第一方 Cookie：_pv_id / _pv_ft / _pv_sid）与 Cloudflare Web Analytics 用于基础访问统计。Google Analytics 4 仅在你点击“允许”后加载（使用 _ga / _ga_3S7K4KQ8Y6 Cookie，同意有效期 180 天，尊重 DNT/GPC 信号，关闭广告与信号个性化）。可随时点“Cookie 设置”撤回。",
    consent_text: "是否允许使用可选的 Google Analytics Cookie（180 天有效期，关闭广告信号）来统计访问量？无论是否允许，基础 PVUV 统计仍正常运行。",
    consent_deny: "拒绝",
    consent_allow: "允许",
  };

  const enSnapshot = {};
  const nodes = document.querySelectorAll("[data-i18n]");
  nodes.forEach((el) => {
    const key = el.getAttribute("data-i18n");
    enSnapshot[key] = el.innerHTML;
  });

  const langBtn = document.getElementById("lang-btn");
  const peekBtn = document.getElementById("peek-btn");
  const pledgeBtn = document.getElementById("pledge-btn");
  const toast = document.getElementById("toast");

  let lang = localStorage.getItem("dc_lang") || "en";
  let pledged = localStorage.getItem("dc_pledged") === "1";

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2000);
  }

  function applyPledgeState() {
    pledgeBtn.setAttribute("aria-pressed", pledged ? "true" : "false");
    if (lang === "zh") {
      pledgeBtn.textContent = pledged ? I18N_ZH.btn_pledge_done : I18N_ZH.btn_pledge;
    } else {
      pledgeBtn.textContent = pledged
        ? "Pledged Locally — Welcome to #DeClaude"
        : enSnapshot.btn_pledge;
    }
  }

  function applyLang(next) {
    lang = next === "zh" ? "zh" : "en";
    localStorage.setItem("dc_lang", lang);
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    nodes.forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (lang === "zh" && I18N_ZH[key]) {
        el.innerHTML = I18N_ZH[key];
      } else if (enSnapshot[key]) {
        el.innerHTML = enSnapshot[key];
      }
    });
    langBtn.textContent = lang === "zh" ? "EN" : "中文";
    peekBtn.textContent = document.body.classList.contains("peek-mode")
      ? lang === "zh"
        ? I18N_ZH.btn_peek_active
        : "Back to Text"
      : lang === "zh"
        ? I18N_ZH.btn_peek
        : "Peek Art";
    applyPledgeState();
  }

  langBtn.addEventListener("click", () => {
    applyLang(lang === "en" ? "zh" : "en");
  });

  peekBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("peek-mode");
    peekBtn.setAttribute("aria-pressed", active ? "true" : "false");
    peekBtn.textContent = active
      ? lang === "zh"
        ? I18N_ZH.btn_peek_active
        : "Back to Text"
      : lang === "zh"
        ? I18N_ZH.btn_peek
        : "Peek Art";
  });

  pledgeBtn.addEventListener("click", () => {
    pledged = !pledged;
    localStorage.setItem("dc_pledged", pledged ? "1" : "0");
    applyPledgeState();
    showToast(
      pledged
        ? lang === "zh"
          ? "已打卡：欢迎加入 #DeClaude！"
          : "Pledge saved locally. #DeClaude!"
        : lang === "zh"
          ? "已取消本地打卡"
          : "Local pledge cleared"
    );
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-copy");
      const target = document.getElementById(id);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent);
        const prev = btn.textContent;
        btn.textContent = lang === "zh" ? "已复制" : "Copied!";
        showToast(lang === "zh" ? "已复制到剪贴板" : "Copied to clipboard");
        setTimeout(() => {
          btn.textContent = lang === "zh" ? "复制" : prev;
        }, 1600);
      } catch {
        showToast(lang === "zh" ? "复制失败，请手动选中" : "Select & copy manually");
      }
    });
  });

  // Non-blocking webfont loader (avoids inline onload for strict CSP)
  const fontLink = document.createElement("link");
  fontLink.rel = "stylesheet";
  fontLink.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap";
  document.head.appendChild(fontLink);

  applyLang(lang);
})();
