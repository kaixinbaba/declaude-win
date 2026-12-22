/* Pure-frontend 60fps interaction & motion engine for declaude.win:
   1. Cursor & scroll 3D depth parallax + idle cartoon breathing
   2. Full-viewport Canvas comic shockwaves, starbursts, charge ring & BONK particles
   3. Zero-asset Web Audio synthesizer (rising charge hum + normal punch + critical smash + odometer tick)
   4. Mechanical rolling slot-machine odometer (strict-CSP data-attribute driven)
   5. IntersectionObserver scroll-driven rubber-stamp slam & yellow marker highlight sweep */
(function (root) {
  "use strict";

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =========================================================================
  // 1. Web Audio Synthesizer (0 external audio files)
  // =========================================================================
  let audioCtx = null;
  let chargeNodes = null;
  let sfxEnabled = true;
  try {
    const saved = localStorage.getItem("dc_sfx");
    if (saved === "0") sfxEnabled = false;
  } catch {}

  function ensureAudio() {
    if (!sfxEnabled) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      try {
        audioCtx = new Ctx();
      } catch {
        return null;
      }
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function setSfxEnabled(on) {
    sfxEnabled = !!on;
    try {
      localStorage.setItem("dc_sfx", sfxEnabled ? "1" : "0");
    } catch {}
    if (!sfxEnabled) stopChargeHum();
    return sfxEnabled;
  }

  function isSfxEnabled() {
    return sfxEnabled;
  }

  function startChargeHum() {
    const ctx = ensureAudio();
    if (!ctx || chargeNodes) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.95);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(650, now);
      filter.frequency.linearRampToValueAtTime(1800, now + 0.95);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.12);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      chargeNodes = { osc, gain };
    } catch {}
  }

  function stopChargeHum() {
    if (!chargeNodes || !audioCtx) {
      chargeNodes = null;
      return;
    }
    try {
      const now = audioCtx.currentTime;
      chargeNodes.gain.gain.cancelScheduledValues(now);
      chargeNodes.gain.gain.setValueAtTime(chargeNodes.gain.gain.value || 0.02, now);
      chargeNodes.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      chargeNodes.osc.stop(now + 0.06);
    } catch {}
    chargeNodes = null;
  }

  function playPunchSfx(power) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const heavy = power >= 0.35;
      const maxHit = power >= 0.9;

      // Sub/body impact thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = heavy ? "triangle" : "sine";
      osc.frequency.setValueAtTime(heavy ? 210 : 165, now);
      osc.frequency.exponentialRampToValueAtTime(heavy ? 36 : 52, now + (heavy ? 0.22 : 0.13));

      gain.gain.setValueAtTime(heavy ? 0.24 : 0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.24 : 0.14));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);

      // Comic noise snap
      const bufLen = Math.floor(ctx.sampleRate * (heavy ? 0.11 : 0.055));
      const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(heavy ? 1150 : 1500, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(heavy ? 0.18 : 0.09, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.11 : 0.055));
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      // Victory cartoon star chime on max smash
      if (maxHit) {
        [660, 880, 1175].forEach((freq, idx) => {
          const chime = ctx.createOscillator();
          const cg = ctx.createGain();
          const t0 = now + 0.04 + idx * 0.045;
          chime.type = "sine";
          chime.frequency.setValueAtTime(freq, t0);
          cg.gain.setValueAtTime(0.065, t0);
          cg.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.14);
          chime.connect(cg);
          cg.connect(ctx.destination);
          chime.start(t0);
          chime.stop(t0 + 0.15);
        });
      }
    } catch {}
  }

  function playTickSfx() {
    if (!audioCtx || !sfxEnabled || audioCtx.state !== "running") return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.035);
      g.gain.setValueAtTime(0.04, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    } catch {}
  }

  // =========================================================================
  // 2. Mechanical Rolling Slot-Machine Odometer
  // =========================================================================
  let lastOdoValue = null;

  function setOdometer(container, numValue, formattedStr, playSound = true) {
    if (!container) return;
    const str = formattedStr || String(numValue);
    container.setAttribute("aria-label", str);

    if (reducedMotion) {
      container.textContent = str;
      lastOdoValue = numValue;
      return;
    }

    const chars = [...str];
    // Rebuild columns only if character structure length or separators changed
    const existingCols = [...container.querySelectorAll(".odo-item")];
    const structureSame =
      existingCols.length === chars.length &&
      existingCols.every((col, i) => {
        const isDigit = /\d/.test(chars[i]);
        return isDigit ? col.classList.contains("odo-digit") : col.textContent === chars[i];
      });

    if (!structureSame) {
      container.textContent = "";
      const frag = document.createDocumentFragment();
      chars.forEach((ch) => {
        if (/\d/.test(ch)) {
          const col = document.createElement("span");
          col.className = "odo-item odo-digit";
          col.setAttribute("aria-hidden", "true");
          const ribbon = document.createElement("span");
          ribbon.className = "odo-ribbon";
          for (let d = 0; d <= 9; d++) {
            const cell = document.createElement("span");
            cell.textContent = String(d);
            ribbon.appendChild(cell);
          }
          // Start slightly offset on initial mount for crisp entrance roll
          ribbon.setAttribute("data-d", lastOdoValue === null ? "0" : ch);
          col.appendChild(ribbon);
          frag.appendChild(col);
          if (lastOdoValue === null) {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                if (lastOdoValue === numValue) ribbon.setAttribute("data-d", ch);
              });
            });
          }
        } else {
          const sep = document.createElement("span");
          sep.className = "odo-item odo-sep";
          sep.setAttribute("aria-hidden", "true");
          sep.textContent = ch;
          frag.appendChild(sep);
        }
      });
      container.appendChild(frag);
    } else {
      existingCols.forEach((col, i) => {
        if (col.classList.contains("odo-digit")) {
          const ribbon = col.firstElementChild;
          if (ribbon && ribbon.getAttribute("data-d") !== chars[i]) {
            ribbon.setAttribute("data-d", chars[i]);
          }
        }
      });
    }

    if (playSound && lastOdoValue !== null && numValue > lastOdoValue) {
      playTickSfx();
    }
    lastOdoValue = numValue;
  }

  // =========================================================================
  // 3. Full-Viewport Canvas Shockwaves, Charge Ring & Comic BONK Particles
  // =========================================================================
  const fxCanvas = document.getElementById("fx-canvas");
  const fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  const particles = [];
  const rings = [];
  const labels = [];
  let chargeGauge = null; // { x, y, w, h, progress }
  let fxRaf = null;

  function resizeFxCanvas() {
    if (!fxCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    if (fxCtx) fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (fxCanvas) {
    resizeFxCanvas();
    window.addEventListener("resize", resizeFxCanvas, { passive: true });
  }

  function ensureFxLoop() {
    if (!fxRaf && fxCtx) {
      fxRaf = requestAnimationFrame(stepFx);
    }
  }

  function updateChargeVisual(rect, progress) {
    if (!fxCtx || reducedMotion) return;
    if (!rect || progress <= 0.05) {
      chargeGauge = null;
      return;
    }
    chargeGauge = {
      cx: rect.left + rect.width / 2,
      cy: rect.top + rect.height / 2,
      rx: rect.width / 2 + 12,
      ry: rect.height / 2 + 12,
      progress: Math.min(1, progress),
    };
    // Emit tiny charging sparks inward/upward at high charge
    if (progress > 0.35 && Math.random() < 0.45) {
      const angle = Math.random() * Math.PI * 2;
      particles.push({
        x: chargeGauge.cx + Math.cos(angle) * chargeGauge.rx,
        y: chargeGauge.cy + Math.sin(angle) * chargeGauge.ry,
        vx: -Math.cos(angle) * 2.2,
        vy: -Math.sin(angle) * 2.2 - 1.2,
        size: 4 + Math.random() * 4,
        color: progress >= 0.92 ? "#FDE047" : "#FF4D4D",
        life: 1,
        decay: 0.08,
        star: true,
        rot: Math.random() * 6,
      });
    }
    ensureFxLoop();
  }

  const COMIC_WORDS_HEAVY = ["BONK!", "POW!", "SMASH!", "KO!", "WHAM!", "DECLAUDE!"];
  const COMIC_WORDS_LIGHT = ["+1!", "POP!", "BONK!"];

  function firePunch({ rect, power = 0.2, isCooldown = false, customWord = "" }) {
    chargeGauge = null;
    stopChargeHum();
    playPunchSfx(power);

    if (reducedMotion || !fxCtx || !rect) return;

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const heavy = power >= 0.35;
    const maxHit = power >= 0.9;

    // Screen micro-shake on page wrapper
    const wrap = document.querySelector(".page-wrap");
    if (wrap && heavy) {
      const cls = maxHit ? "screen-shake-heavy" : "screen-shake";
      wrap.classList.remove("screen-shake", "screen-shake-heavy");
      void wrap.offsetWidth;
      wrap.classList.add(cls);
      setTimeout(() => wrap.classList.remove(cls), 260);
    }

    // Expanding comic shockwave ring(s)
    rings.push({
      x: cx,
      y: cy,
      r: Math.min(rect.width, rect.height) * 0.35,
      maxR: heavy ? (maxHit ? 340 : 240) : 150,
      color: maxHit ? "#FDE047" : "#D92B2B",
      width: maxHit ? 9 : heavy ? 6 : 4,
      life: 1,
    });
    if (maxHit) {
      rings.push({
        x: cx,
        y: cy,
        r: 24,
        maxR: 260,
        color: "#141210",
        width: 5,
        life: 0.95,
      });
    }

    // Comic flying sparks & stars
    const count = maxHit ? 34 : heavy ? 22 : 12;
    const palette = ["#D92B2B", "#FDE047", "#1D4ED8", "#141210", "#22C55E"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = (heavy ? 5.5 : 3.4) + Math.random() * (maxHit ? 9.5 : 5.5);
      particles.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (heavy ? 2.2 : 1.2),
        size: (heavy ? 7 : 5) + Math.random() * (maxHit ? 8 : 5),
        color: palette[i % palette.length],
        life: 1,
        decay: 0.024 + Math.random() * 0.018,
        star: i % 2 === 0,
        rot: Math.random() * Math.PI,
      });
    }

    // Comic callout word tag ("BONK!" / "KO!" / "+1")
    const pool = heavy ? COMIC_WORDS_HEAVY : COMIC_WORDS_LIGHT;
    const word =
      customWord ||
      (isCooldown && !heavy
        ? "BONK!"
        : pool[Math.floor(Math.random() * pool.length)]);
    labels.push({
      text: word,
      x: cx + (Math.random() - 0.5) * 90,
      y: rect.top - 6,
      vy: heavy ? -2.8 : -2.1,
      scale: maxHit ? 1.35 : heavy ? 1.12 : 0.92,
      rot: (Math.random() - 0.5) * 0.28,
      bg: maxHit ? "#FDE047" : "#D92B2B",
      fg: maxHit ? "#141210" : "#FFFFFF",
      life: 1,
    });

    ensureFxLoop();
  }

  function fireRemotePulse(rect, delta) {
    if (reducedMotion || !fxCtx || !rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    rings.push({
      x: cx,
      y: cy,
      r: 45,
      maxR: 220,
      color: "#1D4ED8",
      width: 5,
      life: 1,
    });
    labels.push({
      text: `🌐 +${delta}`,
      x: cx + 70,
      y: rect.top + 4,
      vy: -1.8,
      scale: 0.95,
      rot: 0.08,
      bg: "#FDE047",
      fg: "#141210",
      life: 1,
    });
    ensureFxLoop();
  }

  function drawStar(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const a2 = a1 + Math.PI / 5;
      ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
      ctx.lineTo(Math.cos(a2) * (r * 0.45), Math.sin(a2) * (r * 0.45));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function stepFx() {
    if (!fxCtx || !fxCanvas) return;
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // 1. Charge gauge ellipse/rounded halo around button
    if (chargeGauge) {
      const g = chargeGauge;
      fxCtx.save();
      fxCtx.beginPath();
      const startA = -Math.PI / 2;
      const endA = startA + Math.PI * 2 * g.progress;
      fxCtx.ellipse(g.cx, g.cy, g.rx, g.ry, 0, startA, endA);
      fxCtx.strokeStyle = g.progress >= 0.92 ? "#FDE047" : "#D92B2B";
      fxCtx.lineWidth = g.progress >= 0.92 ? 8 : 6;
      fxCtx.lineCap = "round";
      fxCtx.stroke();
      fxCtx.restore();
    }

    // 2. Shockwave rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * 0.17;
      rg.life -= 0.045;
      if (rg.life <= 0) {
        rings.splice(i, 1);
        continue;
      }
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, rg.life);
      fxCtx.beginPath();
      fxCtx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      fxCtx.strokeStyle = rg.color;
      fxCtx.lineWidth = rg.width * rg.life;
      fxCtx.stroke();
      fxCtx.restore();
    }

    // 3. Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.24; // comic gravity
      p.vx *= 0.97;
      p.rot += 0.12;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.fillStyle = p.color;
      if (p.star) {
        drawStar(fxCtx, p.x, p.y, p.size, p.rot);
      } else {
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    // 4. Comic burst callout labels
    for (let i = labels.length - 1; i >= 0; i--) {
      const lb = labels[i];
      lb.y += lb.vy;
      lb.life -= 0.026;
      if (lb.life <= 0) {
        labels.splice(i, 1);
        continue;
      }
      fxCtx.save();
      fxCtx.globalAlpha = Math.min(1, lb.life * 1.3);
      fxCtx.translate(lb.x, lb.y);
      fxCtx.rotate(lb.rot);
      fxCtx.scale(lb.scale, lb.scale);
      fxCtx.font = '800 24px "Space Grotesk", system-ui, sans-serif';
      const tw = fxCtx.measureText(lb.text).width;
      const bw = tw + 24;
      const bh = 36;
      fxCtx.fillStyle = "#141210";
      fxCtx.fillRect(-bw / 2 + 3, -bh / 2 + 3, bw, bh);
      fxCtx.fillStyle = lb.bg;
      fxCtx.fillRect(-bw / 2, -bh / 2, bw, bh);
      fxCtx.strokeStyle = "#141210";
      fxCtx.lineWidth = 2.5;
      fxCtx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      fxCtx.fillStyle = lb.fg;
      fxCtx.textAlign = "center";
      fxCtx.textBaseline = "middle";
      fxCtx.fillText(lb.text, 0, 1);
      fxCtx.restore();
    }

    if (chargeGauge || rings.length || particles.length || labels.length) {
      fxRaf = requestAnimationFrame(stepFx);
    } else {
      fxRaf = null;
    }
  }

  // =========================================================================
  // 4. Cursor & Scroll 3D Depth Parallax on Cartoon Backdrop
  // =========================================================================
  function initParallax() {
    if (reducedMotion) return;
    const backdrop = document.querySelector(".art-backdrop");
    const heroCard = document.querySelector(".hero-art-card");
    if (!backdrop) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let scrollYOffset = 0;
    let rafId = null;

    function tickParallax() {
      curX += (targetX - curX) * 0.11;
      curY += (targetY - curY) * 0.11;
      const rot = (curX / 22) * 1.1;
      backdrop.style.transform = `translate3d(${curX.toFixed(2)}px, ${(curY + scrollYOffset).toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      if (heroCard) {
        heroCard.style.transform = `translate3d(${(-curX * 0.28).toFixed(2)}px, ${(-curY * 0.22).toFixed(2)}px, 0)`;
      }
      if (Math.abs(targetX - curX) > 0.08 || Math.abs(targetY - curY) > 0.08) {
        rafId = requestAnimationFrame(tickParallax);
      } else {
        rafId = null;
      }
    }

    function schedule() {
      if (!rafId) rafId = requestAnimationFrame(tickParallax);
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        targetX = -nx * 20;
        targetY = -ny * 15;
        schedule();
      },
      { passive: true }
    );

    window.addEventListener(
      "scroll",
      () => {
        scrollYOffset = Math.max(-36, Math.min(36, -window.scrollY * 0.035));
        schedule();
      },
      { passive: true }
    );
  }

  // =========================================================================
  // 5. Scroll-Driven Rubber-Stamp Slam & Yellow Marker Highlight Reveal
  // =========================================================================
  function initScrollReveals() {
    const targets = document.querySelectorAll(".section, .hero .stamp-pill, .disclaimer-box");
    if (!targets.length) return;
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("in-view"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
    );
    targets.forEach((el) => io.observe(el));
  }

  initParallax();
  initScrollReveals();

  root.DCFX = {
    setSfxEnabled,
    isSfxEnabled,
    startChargeHum,
    stopChargeHum,
    updateChargeVisual,
    firePunch,
    fireRemotePulse,
    setOdometer,
  };
})(typeof window !== "undefined" ? window : globalThis);
