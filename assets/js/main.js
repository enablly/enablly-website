(() => {
  const THEME_KEY = "enablly-theme";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
      btn.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved || (prefersDark ? "dark" : "light");
    applyTheme(initial);

    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
      });
    }
  }

  // Every "Book a scoping call" button ([data-cta]) points to CALENDAR_URL (config.js).
  // If the booking link is still the placeholder, fall back to the homepage contact
  // section so nobody lands on a broken link.
  function initCTAs() {
    const raw = window.CALENDAR_URL || "";
    const isPlaceholder = !raw || raw.indexOf("REPLACE-WITH") !== -1;
    const onHome = !!document.getElementById("intake-form");
    const url = isPlaceholder ? (onHome ? "#contact" : "index.html#contact") : raw;
    document.querySelectorAll("[data-cta]").forEach((el) => {
      el.setAttribute("href", url);
      if (!isPlaceholder) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });

    // Secondary WhatsApp link — final CTA section on the homepage only.
    const waUrl = window.CTA_URL || "";
    document.querySelectorAll("[data-wa]").forEach((el) => {
      if (waUrl) {
        el.setAttribute("href", waUrl);
      } else {
        el.closest(".cta-alt")?.remove();
      }
    });
  }

  // Intake form (final CTA section).
  // - If FORM_ENDPOINT (config.js) is set: POST the three fields there.
  // - While FORM_ENDPOINT is empty: open a prefilled email to chris@sales.enablly.com.
  function initIntakeForm() {
    const form = document.getElementById("intake-form");
    if (!form) return;
    const status = document.getElementById("intake-status");
    const MAIL_TO = "chris@sales.enablly.com";

    function setStatus(msg) {
      if (status) status.textContent = msg;
    }

    function openEmail(task, hours, tools) {
      const subject = "Workflow to automate";
      const body = [
        "The task your team repeats: " + task,
        "Hours a week it takes: " + hours,
        "Tools you use: " + tools,
      ].join("\n");
      window.location.href =
        "mailto:" + MAIL_TO +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const task = String(data.get("task") || "").trim();
      const hours = String(data.get("hours") || "").trim();
      const tools = String(data.get("tools") || "").trim();
      const endpoint = (window.FORM_ENDPOINT || "").trim();

      // Not connected yet: email fallback.
      if (!endpoint) {
        openEmail(task, hours, tools);
        setStatus("Your email app should open with your answers filled in. Just press send.");
        return;
      }

      // Connected: POST the fields to the endpoint.
      const btn = form.querySelector("button[type=submit]");
      if (btn) btn.disabled = true;
      setStatus("Sending…");
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data,
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        setStatus("Thanks — we've got it and will reply soon.");
      } catch (_) {
        // If the endpoint fails, fall back to email so the request isn't lost.
        setStatus("That didn't send, so we've opened an email with your answers instead.");
        openEmail(task, hours, tools);
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  function getTooltip() {
    let tip = document.getElementById("stage-tooltip");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "stage-tooltip";
      tip.className = "stage-tooltip";
      document.body.appendChild(tip);
    }
    return tip;
  }

  function attachStageTooltips(svg) {
    const tip = getTooltip();
    svg.querySelectorAll(".node").forEach((node) => {
      const titleEl = node.querySelector(".stage-title");
      const numEl = node.querySelector(".stage-num");
      const label = [numEl?.textContent?.trim(), titleEl?.textContent?.trim()].filter(Boolean).join(" — ");
      if (!label) return;

      const show = (e) => {
        const rect = node.getBoundingClientRect();
        tip.textContent = label;
        tip.style.left = `${rect.left + rect.width / 2}px`;
        tip.style.top = `${rect.top}px`;
        tip.classList.add("is-visible");
      };
      const hide = () => tip.classList.remove("is-visible");

      node.addEventListener("mouseenter", show);
      node.addEventListener("mouseleave", hide);
      node.addEventListener("touchstart", (e) => {
        show(e);
        setTimeout(hide, 1800);
      }, { passive: true });
    });
  }

  async function initAnimations() {
    const slots = document.querySelectorAll("[data-anim]:not(.uc-tab)");
    await Promise.all(Array.from(slots).map(async (slot) => {
      const src = slot.getAttribute("data-anim");
      const accent = slot.getAttribute("data-accent");
      try {
        const res = await fetch(src);
        if (!res.ok) return;
        const text = await res.text();
        slot.innerHTML = text;
        const svg = slot.querySelector("svg");
        if (svg) {
          if (accent) svg.style.setProperty("--accent", accent);
          attachStageTooltips(svg);
          if (slot.id === "player-stage") {
            initStepPlayer(svg);
          }
        }
      } catch (_) {
        // Ignore fetch errors in non-server contexts
      }
    }));
  }

  function initStepPlayer(svg) {
    const capEl = document.getElementById("player-caption");
    const toggleBtn = document.getElementById("player-toggle");
    const prevBtn = document.getElementById("player-prev");
    const nextBtn = document.getElementById("player-next");
    const stagesData = window.ENABLLY_STAGES || [];
    if (!capEl || !toggleBtn || !prevBtn || !nextBtn || !stagesData.length) return;

    let current = -1; // -1 = free-running loop
    let paused = false;

    function renderStep() {
      svg.querySelectorAll(".node").forEach((n) => n.classList.remove("is-active-stage"));
      if (current < 0) {
        svg.classList.remove("is-stepping");
        capEl.innerHTML = "<strong>Playing full workflow</strong> — click Prev / Next to step through each stage.";
        return;
      }
      svg.classList.add("is-stepping");
      const stageId = `stage-${current + 1}`;
      const target = svg.querySelector(`#${stageId}`);
      if (target) target.classList.add("is-active-stage");
      const item = stagesData[current];
      capEl.innerHTML = `<strong>Stage ${current + 1} of ${stagesData.length}:</strong> ${item}`;
    }

    toggleBtn.addEventListener("click", () => {
      paused = !paused;
      svg.classList.toggle("is-paused", paused);
      toggleBtn.textContent = paused ? "Play" : "Pause";
    });

    prevBtn.addEventListener("click", () => {
      current = current <= 0 ? stagesData.length - 1 : current - 1;
      renderStep();
    });

    nextBtn.addEventListener("click", () => {
      current = current >= stagesData.length - 1 ? 0 : current + 1;
      renderStep();
    });

    svg.querySelectorAll(".node").forEach((node) => {
      const m = /^stage-(\d+)$/.exec(node.id);
      if (!m) return;
      node.addEventListener("click", () => {
        const idx = parseInt(m[1], 10) - 1;
        if (idx >= 0 && idx < stagesData.length) {
          current = idx;
          renderStep();
        }
      });
    });

    renderStep();
  }

  function initHeroShowcase() {
    const tabs = document.querySelectorAll(".uc-tab");
    const stageCard = document.getElementById("hero-stage-card");
    const stageAnim = document.getElementById("hero-stage-anim");
    const stageCat = document.getElementById("hero-stage-cat");
    const stageTitle = document.getElementById("hero-stage-title");
    const stageDesc = document.getElementById("hero-stage-desc");
    const stageLink = document.getElementById("hero-stage-link");
    if (!tabs.length || !stageCard || !stageAnim) return;

    const svgCache = new Map();
    let activeSlug = null;

    // If default SVG is already inline in #hero-stage-anim, wire it immediately
    const initialTab = tabs[0];
    const initialSvg = stageAnim.querySelector("svg");
    if (initialTab && initialSvg) {
      activeSlug = initialTab.getAttribute("data-slug");
      const initialAccent = initialTab.getAttribute("data-accent");
      const initialAnim = initialTab.getAttribute("data-anim");
      if (initialAccent) initialSvg.style.setProperty("--accent", initialAccent);
      if (initialAnim) svgCache.set(initialAnim, stageAnim.innerHTML);
      attachStageTooltips(initialSvg);
    }

    async function selectTab(tab) {
      const slug = tab.getAttribute("data-slug");
      if (!slug || slug === activeSlug) return;
      activeSlug = slug;

      const title = tab.getAttribute("data-title");
      const desc = tab.getAttribute("data-desc");
      const cat = tab.getAttribute("data-category");
      const accent = tab.getAttribute("data-accent");
      const animSrc = tab.getAttribute("data-anim");

      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      stageCard.classList.add("is-switching");
      stageCard.style.setProperty("--card-accent", accent);
      stageCat.textContent = cat;
      stageCat.style.setProperty("--card-accent", accent);
      stageTitle.textContent = title;
      stageDesc.textContent = desc;
      stageLink.setAttribute("href", `use-cases/${slug}.html`);

      let svgText = svgCache.get(animSrc);
      if (!svgText) {
        try {
          const res = await fetch(animSrc);
          if (res.ok) {
            svgText = await res.text();
            svgCache.set(animSrc, svgText);
          }
        } catch (_) {
          // Fallback to <img> below
        }
      }

      if (activeSlug !== slug) return;
      if (svgText) {
        stageAnim.innerHTML = svgText;
        const svg = stageAnim.querySelector("svg");
        if (svg) {
          if (accent) svg.style.setProperty("--accent", accent);
          attachStageTooltips(svg);
        }
      } else {
        stageAnim.innerHTML = `<img src="${animSrc}" alt="${title}" style="width:100%;height:100%;display:block;" />`;
      }
      requestAnimationFrame(() => stageCard.classList.remove("is-switching"));
      scheduleAutoAdvance();
    }

    const LOOP_MS = 9000;
    const showcase = stageCard.closest(".hero-showcase") || stageCard;
    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let autoTimer = null;
    let isHovered = false;

    function clearAutoAdvance() {
      if (autoTimer !== null) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
    }

    function scheduleAutoAdvance() {
      clearAutoAdvance();
      if (prefersReducedMotion || isHovered || document.hidden || tabs.length < 2) return;
      autoTimer = setTimeout(() => {
        autoTimer = null;
        // Advance in tab order (Reports → CRM → …) so the ops examples lead.
        const list = Array.from(tabs);
        const idx = list.findIndex((t) => t.getAttribute("data-slug") === activeSlug);
        const nextTab = list[(idx + 1) % list.length];
        if (nextTab) selectTab(nextTab);
      }, LOOP_MS);
    }

    showcase.addEventListener("mouseenter", () => {
      isHovered = true;
      clearAutoAdvance();
    });

    showcase.addEventListener("mouseleave", () => {
      isHovered = false;
      scheduleAutoAdvance();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearAutoAdvance();
      } else {
        scheduleAutoAdvance();
      }
    });

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        scheduleAutoAdvance();
        selectTab(tab);
      });
    });

    if (!initialSvg && initialTab) {
      selectTab(initialTab);
    } else {
      scheduleAutoAdvance();
    }
  }

  function initWhatsAppFloat() {
    if (document.querySelector(".wa-float")) return;
    const url = window.CTA_URL || "#contact";
    const btn = document.createElement("a");
    btn.className = "wa-float";
    btn.href = url;
    btn.target = "_blank";
    btn.rel = "noopener noreferrer";
    btn.setAttribute("aria-label", "Chat with us on WhatsApp");
    btn.innerHTML = `
      <span class="wa-float-tip">Chat with us on WhatsApp</span>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 3C8.82 3 3 8.82 3 16c0 2.31.61 4.56 1.77 6.55L3 29l6.63-1.74A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.6c-2.01 0-3.98-.54-5.7-1.56l-.41-.24-3.93 1.03 1.05-3.83-.27-.42A10.56 10.56 0 0 1 5.4 16C5.4 10.16 10.16 5.4 16 5.4S26.6 10.16 26.6 16 21.84 26.6 16 26.6zm5.8-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.58-.94-.84-1.58-1.88-1.76-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.48 4.84.77.33 1.37.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.88-.77 2.15-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.61-.37z"/>
      </svg>
    `;
    document.body.appendChild(btn);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initCTAs();
    initIntakeForm();
    initHeroShowcase();
    initAnimations();
    // Floating WhatsApp button disabled: WhatsApp now appears only as the secondary
    // link in the homepage's final CTA section. Re-enable by uncommenting.
    // initWhatsAppFloat();
  });
})();
