/* ==========================================================================
   EvidenceWeave — Unified Light-Palette Interactive Architecture & Charts
   ========================================================================== */
(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 1. Sticky Topbar Progress, Scroll Spy & Pointer-Reactive Hero Glow */
  const topbar = document.querySelector(".topbar");
  const progressEl = document.getElementById("scroll-progress");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const spyLinks = Array.from(document.querySelectorAll("[data-spy]"));
  const heroEl = document.querySelector(".hero");

  if (heroEl && !reducedMotion.matches) {
    heroEl.addEventListener("pointermove", (e) => {
      const r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty("--mx", (((e.clientX - r.left) / Math.max(r.width, 1)) * 100).toFixed(1) + "%");
      heroEl.style.setProperty("--my", (((e.clientY - r.top) / Math.max(r.height, 1)) * 100).toFixed(1) + "%");
    }, { passive: true });
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const open = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    siteNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        siteNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  let scrollTick = false;
  function updateScroll() {
    scrollTick = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const frac = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progressEl) progressEl.style.setProperty("--progress", frac.toFixed(4));
    if (topbar) topbar.classList.toggle("is-scrolled", window.scrollY > 10);

    const line = window.scrollY + 150;
    let activeId = "";
    spyLinks.forEach((link) => {
      const id = link.getAttribute("href").slice(1);
      const sec = document.getElementById(id);
      if (sec && sec.offsetTop <= line) activeId = id;
    });
    spyLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + activeId);
    });
  }
  window.addEventListener("scroll", () => {
    if (!scrollTick) {
      scrollTick = true;
      requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  updateScroll();

  /* 2. Staggered Scroll-Reveal & Animated Bar Fill */
  function initRevealAndBars() {
    const nodes = Array.from(document.querySelectorAll("[data-reveal]"));
    document.querySelectorAll("[data-stagger-group]").forEach((grp) => {
      Array.from(grp.children).forEach((child, idx) => {
        child.setAttribute("data-reveal", "");
        child.style.setProperty("--stagger", String(idx));
        if (!nodes.includes(child)) nodes.push(child);
      });
    });

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -20px 0px" });

    nodes.forEach((n) => {
      const b = n.getBoundingClientRect();
      if (reducedMotion.matches || (b.top < window.innerHeight + 40 && b.bottom > -40)) {
        n.classList.add("is-in");
      } else {
        obs.observe(n);
      }
    });
    document.documentElement.classList.add("reveal-ready");

    document.querySelectorAll("[data-bar-group]").forEach((bg) => {
      const b = bg.getBoundingClientRect();
      if (reducedMotion.matches || b.top < window.innerHeight + 40) {
        bg.classList.add("is-filled");
      } else {
        const barObs = new IntersectionObserver(([en]) => {
          if (en.isIntersecting) {
            bg.classList.add("is-filled");
            barObs.disconnect();
          }
        }, { threshold: 0.15 });
        barObs.observe(bg);
      }
    });
  }
  initRevealAndBars();

  /* 3. Exponential Count-Up KPI Numbers */
  function initCountUp() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const from = parseFloat(el.dataset.from || "0");
      const decimals = parseInt(el.dataset.decimals || "1", 10);
      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";
      if (!Number.isFinite(target) || reducedMotion.matches) return;

      const finalStr = prefix + target.toFixed(decimals) + suffix;
      if (window.innerHeight >= 2400) {
        el.textContent = finalStr;
        return;
      }

      let started = false;
      const obs = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        obs.disconnect();
        const dur = 720;
        const t0 = performance.now();
        function frame(now) {
          const p = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(2, -10 * p);
          const val = from + (target - from) * eased;
          el.textContent = prefix + val.toFixed(decimals) + suffix;
          if (p < 1) requestAnimationFrame(frame);
          else el.textContent = finalStr;
        }
        requestAnimationFrame(frame);
      }, { threshold: 0.2 });
      obs.observe(el);
    });
  }
  initCountUp();

  /* 4. Luminous Light-Mode Click-Driven Interactive DAG Simulator */
  const THEATER_STEPS = [
    {
      pill: "Stage 1 / 5 · Naive Leak",
      pillClass: "vp-pill--bad",
      title: "Naming the bridge—or asking a prose-stated fact—bypasses both drawings",
      v1State: "is-bypassed",
      v1Pill: "Skipped",
      v1PillClass: "vp-pill--bad",
      v2State: "is-bypassed",
      v2Pill: "Bypassed via prose",
      v2PillClass: "vp-pill--bad",
      kicker: "Naive Multi-Hop Draft",
      prompt: '\u201CIn Steven Holl Architects\u2019 exploded axonometric diagram for the Kennedy Center REACH expansion, <span class="tok-bad">which studio sits immediately to the right of Studio F</span>?\u201D',
      verdict: '<strong style="color:var(--crimson-ink)">Why it leaks:</strong> Naming \u201CStudio F\u201D skips Drawing 1, and press articles already state in text that <strong>Studio J</strong> sits adjacent—no image needed.',
      circuitMode: "leak"
    },
    {
      pill: "Stage 2 / 5 · Premise Mask",
      pillClass: "vp-pill--amber",
      title: "Mask each upstream premise to rule out side-clue shortcuts",
      v1State: "is-indigo",
      v1Pill: "Producer link",
      v1PillClass: "vp-pill--ind",
      v2State: "is-indigo",
      v2Pill: "14 rooms ambiguous",
      v2PillClass: "vp-pill--amber",
      kicker: "Counterfactual Premise Intervention",
      prompt: '\u201CIn the REACH exploded axonometric legend, what number designates <span class="tok-amb">[MASKED UPSTREAM STUDIO]</span>?\u201D (Extra side hints like <span class="tok-bad">\u201Cbetween K and J\u201D</span> are rejected.)',
      verdict: '<strong style="color:var(--amber-ink)">Outcome:</strong> With [Studio F] masked and Drawing 2 still visible, 14 numbered rooms remain indistinguishable—proving hop 2 truly requires the premise.',
      circuitMode: "premise"
    },
    {
      pill: "Stage 3 / 5 · Web-Text Probe",
      pillClass: "vp-pill--ok",
      title: "Hide the target image and attack with live open-web text search",
      v1State: "is-active",
      v1Pill: "Visual-only",
      v1PillClass: "vp-pill--ok",
      v2State: "is-withheld",
      v2Pill: "Hidden during probe",
      v2PillClass: "vp-pill--amber",
      kicker: "Source-Withheld Web Text Attack",
      prompt: 'Probe gets <span class="tok-amb">Studio F</span> + live web search (Drawing 2 hidden): press prose reveals <span class="tok-bad">Studio J is adjacent</span>, but never transcribes <span class="tok-em">axonometric legend #17</span>.',
      verdict: '<strong style="color:var(--emerald-ink)">Outcome:</strong> Prose-recoverable Studio J is downgraded; pixel-exclusive <strong>legend number 17</strong> is certified as a true visual requirement.',
      circuitMode: "probe"
    },
    {
      pill: "Stage 4 / 5 · Implicit Weaving",
      pillClass: "vp-pill--ind",
      title: "Replace intermediate entities with defining relations—0 supplied images",
      v1State: "is-indigo",
      v1Pill: "Left online to find",
      v1PillClass: "vp-pill--ind",
      v2State: "is-indigo",
      v2Pill: "Left online to find",
      v2PillClass: "vp-pill--ind",
      kicker: "Final EvidenceWeave Prompt (59.2% Pure-Text Entry)",
      prompt: '\u201CIn Steven Holl Architects\u2019 exploded axonometric diagram and legend for the REACH expansion of the John F. Kennedy Center for the Performing Arts, <span class="tok-em">what number designates</span> <span class="tok-ind">the studio space labeled with callout 14 in the project\u2019s architectural section drawing</span>?\u201D',
      verdict: '<strong style="color:var(--indigo)">Outcome:</strong> Neither drawing is handed to the solver in the prompt; Studio F stays implicit without free-form LLM paraphrasing leaks.',
      circuitMode: "weave"
    },
    {
      pill: "Stage 5 / 5 · Verified SFT",
      pillClass: "vp-pill--ok",
      title: "Teacher demonstrates online visual discovery & local cropping for 27B SFT",
      v1State: "is-active",
      v1Pill: "Searched & cropped",
      v1PillClass: "vp-pill--ok",
      v2State: "is-active",
      v2Pill: "Searched & cropped",
      v2PillClass: "vp-pill--ok",
      kicker: "Verified Multimodal Trajectory \u2192 Student Post-Training",
      prompt: '<code>Qwen3.7-Plus</code> runs <span class="tok-em">text_image_search</span> \u2192 <span class="tok-em">image_crop</span> (<span class="tok-ind">14 = Studio F</span>) \u2192 <span class="tok-em">text_image_search</span> \u2192 <span class="tok-em">image_crop</span> \u2192 verifies <span class="tok-em">17</span>.',
      verdict: '<strong style="color:var(--emerald-ink)">Transfer:</strong> Fine-tuning Qwen3.5-27B on 335M tokens lifts 5-suite deep search from <strong>39.4% to 46.4% (+7.0 pp)</strong> and quadruples <code>search \u2192 crop</code> chains.',
      circuitMode: "sft"
    }
  ];

  function buildLightCircuitSVG(mode) {
    const isLeak = mode === "leak";
    const isPrem = mode === "premise";
    const isProbe = mode === "probe";
    const isWeave = mode === "weave";
    const isSft = mode === "sft";

    const edgeCol = isLeak ? "var(--svg-dash-stroke)" : (isSft ? "var(--emerald)" : "var(--indigo-mid)");
    const edgeCls = (!isLeak) ? "flow-anim" : "";

    const n2Fill   = isLeak ? "var(--crimson-wash)" : (isSft || isProbe ? "var(--emerald-soft)" : "var(--surface-elev)");
    const n2Stroke = isLeak ? "var(--crimson-border)" : (isSft || isProbe ? "var(--emerald)" : "var(--indigo-border)");
    const n2Kicker = isLeak ? "var(--crimson-ink)" : (isSft || isProbe ? "var(--emerald-ink)" : "var(--indigo)");

    const n3Fill   = isPrem ? "var(--amber-soft)" : (isLeak ? "var(--crimson-soft)" : "var(--indigo-soft)");
    const n3Stroke = isPrem ? "var(--amber)" : (isLeak ? "var(--crimson)" : "var(--indigo)");
    const n3Kicker = isPrem ? "var(--amber-ink)" : (isLeak ? "var(--crimson-ink)" : "var(--indigo)");
    const n3Text   = isPrem ? "[MASKED ?]" : (isWeave ? "Implicit Clause" : "Bridge: Studio F");

    const n4Fill   = isLeak ? "var(--crimson-wash)" : (isProbe ? "var(--amber-soft)" : (isSft ? "var(--emerald-soft)" : "var(--surface-elev)"));
    const n4Stroke = isLeak ? "var(--crimson-border)" : (isProbe ? "var(--amber)" : (isSft ? "var(--emerald)" : "var(--indigo-border)"));
    const n4Kicker = isLeak ? "var(--crimson-ink)" : (isProbe ? "var(--amber-ink)" : (isSft ? "var(--emerald-ink)" : "var(--indigo)"));
    const n4Sub    = isProbe ? "Hidden in web probe" : (isLeak ? "Bypassed via prose" : "Online Axonometric");

    const ansFill   = isLeak ? "var(--crimson-soft)" : (isSft ? "var(--emerald-soft)" : "var(--indigo-soft)");
    const ansStroke = isLeak ? "var(--crimson)" : (isSft ? "var(--emerald)" : "var(--indigo-mid)");
    const ansKicker = isLeak ? "var(--crimson-ink)" : (isSft ? "var(--emerald-ink)" : "var(--indigo)");
    const ansTxt    = isLeak ? "Studio J (Leaked)" : (isPrem ? "Undetermined" : "Legend #17");

    let svg = `<svg class="circuit-svg" viewBox="0 0 920 88" role="img" aria-label="Evidence dependency graph state">
      <g font-family="Plus Jakarta Sans, Inter, sans-serif">
        <line x1="146" y1="34" x2="198" y2="34" stroke="${edgeCol}" stroke-width="2.3" class="${edgeCls}"/>
        <line x1="354" y1="34" x2="406" y2="34" stroke="${edgeCol}" stroke-width="2.3" class="${edgeCls}"/>
        <line x1="548" y1="34" x2="598" y2="34" stroke="${isProbe ? "var(--amber)" : edgeCol}" stroke-width="2.3" class="${edgeCls}"/>
        <line x1="756" y1="34" x2="794" y2="34" stroke="${edgeCol}" stroke-width="2.3" class="${edgeCls}"/>

        <rect x="8" y="12" width="138" height="44" rx="10" fill="var(--surface-elev)" stroke="var(--line-strong)" stroke-width="1.5"/>
        <text x="77" y="30" font-size="9.6" font-weight="700" fill="var(--muted)" text-anchor="middle">PUBLIC ANCHOR</text>
        <text x="77" y="45" font-size="11.3" font-weight="700" fill="var(--ink)" text-anchor="middle">REACH · Callout 14</text>

        <rect x="198" y="12" width="156" height="44" rx="10" fill="${n2Fill}" stroke="${n2Stroke}" stroke-width="1.6" ${isLeak ? 'stroke-dasharray="4 3"' : ""}/>
        <text x="276" y="30" font-size="9.6" font-weight="700" fill="${n2Kicker}" text-anchor="middle">${isLeak ? "SKIPPED (\u00D7)" : "ONLINE VISUAL 1"}</text>
        <text x="276" y="45" font-size="11.3" font-weight="700" fill="var(--ink)" text-anchor="middle">Section Drawing</text>

        <rect x="406" y="12" width="142" height="44" rx="10" fill="${n3Fill}" stroke="${n3Stroke}" stroke-width="1.7"/>
        <text x="477" y="30" font-size="9.6" font-weight="700" fill="${n3Kicker}" text-anchor="middle">${isPrem ? "PREMISE MASK" : (isWeave ? "IMPLICIT WEAVE" : "BRIDGE ENTITY")}</text>
        <text x="477" y="45" font-size="11.3" font-weight="700" fill="var(--ink)" text-anchor="middle">${n3Text}</text>

        <rect x="598" y="12" width="158" height="44" rx="10" fill="${n4Fill}" stroke="${n4Stroke}" stroke-width="1.6" ${isLeak || isProbe ? 'stroke-dasharray="4 3"' : ""}/>
        <text x="677" y="30" font-size="9.6" font-weight="700" fill="${n4Kicker}" text-anchor="middle">${isLeak ? "BYPASSED (\u00D7)" : (isProbe ? "SOURCE HIDDEN" : "ONLINE VISUAL 2")}</text>
        <text x="677" y="45" font-size="11.1" font-weight="700" fill="var(--ink)" text-anchor="middle">${n4Sub}</text>

        <rect x="794" y="12" width="118" height="44" rx="10" fill="${ansFill}" stroke="${ansStroke}" stroke-width="1.7"/>
        <text x="853" y="30" font-size="9.6" font-weight="700" fill="${ansKicker}" text-anchor="middle">ANSWER</text>
        <text x="853" y="45" font-size="11.0" font-weight="700" fill="var(--ink)" text-anchor="middle">${ansTxt}</text>`;

    if (isLeak) {
      svg += `
        <path d="M 477 56 C 534 82, 786 82, 850 58" fill="none" stroke="var(--crimson)" stroke-width="2.1" class="flow-anim"/>
        <rect x="556" y="64" width="218" height="19" rx="9.5" fill="var(--circuit-bg)"/>
        <rect x="556" y="64" width="218" height="19" rx="9.5" fill="var(--crimson-soft)" stroke="var(--crimson-border)" stroke-width="1.2"/>
        <text x="665" y="77" font-size="9.7" font-weight="700" fill="var(--crimson-ink)" text-anchor="middle">Web press prose shortcut \u2192 Studio J</text>`;
    } else if (isSft) {
      svg += `<text x="460" y="77" font-size="10.4" font-weight="700" fill="var(--emerald-ink)" text-anchor="middle">Verified rollout: text_image_search \u2192 image_crop (14 = Studio F) \u2192 text_image_search \u2192 image_crop (#17)</text>`;
    } else if (isProbe) {
      svg += `<text x="460" y="77" font-size="10.4" font-weight="700" fill="var(--amber-ink)" text-anchor="middle">Web text search solves Studio J without Drawing 2 (downgraded) · Legend #17 resists prose search (kept!)</text>`;
    } else if (isPrem) {
      svg += `<text x="460" y="77" font-size="10.4" font-weight="700" fill="var(--amber-ink)" text-anchor="middle">Removing [Studio F] leaves 14 numbered rooms ambiguous \u2192 upstream premise is strictly required</text>`;
    } else if (isWeave) {
      svg += `<text x="460" y="77" font-size="10.4" font-weight="700" fill="var(--indigo)" text-anchor="middle">0 supplied images in prompt · Agent must discover and inspect both drawings on the open web</text>`;
    }

    svg += `</g></svg>`;
    return svg;
  }

  const thSteps = Array.from(document.querySelectorAll(".th-step"));
  const thCircuit = document.getElementById("th-circuit");
  const thPrev = document.getElementById("th-prev");
  const thNext = document.getElementById("th-next");
  const thCount = document.getElementById("th-count");
  let curStep = 0;

  function setTheaterStep(idx) {
    curStep = (idx + THEATER_STEPS.length) % THEATER_STEPS.length;
    const s = THEATER_STEPS[curStep];

    thSteps.forEach((btn, i) => {
      const active = i === curStep;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (thCount) thCount.textContent = `Stage ${curStep + 1} / ${THEATER_STEPS.length}`;
    if (thCircuit) thCircuit.innerHTML = buildLightCircuitSVG(s.circuitMode);

    const v1 = document.getElementById("vp-1");
    const v2 = document.getElementById("vp-2");
    const v1p = document.getElementById("vp-1-pill");
    const v2p = document.getElementById("vp-2-pill");
    if (v1) v1.className = "vp-card " + s.v1State;
    if (v2) v2.className = "vp-card " + s.v2State;
    if (v1p) { v1p.className = "vp-pill " + s.v1PillClass; v1p.textContent = s.v1Pill; }
    if (v2p) { v2p.className = "vp-pill " + s.v2PillClass; v2p.textContent = s.v2Pill; }

    const cp = document.getElementById("th-pill");
    if (cp) { cp.className = "vp-pill " + s.pillClass; cp.textContent = s.pill; }
    const ct = document.getElementById("th-title");
    if (ct) ct.textContent = s.title;
    const ck = document.getElementById("th-kicker");
    if (ck) ck.textContent = s.kicker;
    const cpr = document.getElementById("th-prompt");
    if (cpr) cpr.innerHTML = s.prompt;
    const cv = document.getElementById("th-verdict");
    if (cv) cv.innerHTML = s.verdict;
  }

  if (thSteps.length) {
    thSteps.forEach((btn, i) => btn.addEventListener("click", () => setTheaterStep(i)));
    if (thPrev) thPrev.addEventListener("click", () => setTheaterStep(curStep - 1));
    if (thNext) thNext.addEventListener("click", () => setTheaterStep(curStep + 1));
    setTheaterStep(0);
  }

  /* 5. Interactive 3-Tier Access Strip (Luminous Light Readout) */
  const TIER_DATA = [
    {
      title: "Tier 1 · Closed-Book & Supplied Media (\u03BB\u2080)",
      desc: "Tests whether prompt wording, supplied images, and parametric memory already solve the question without external search.",
      statBig: "4.7%",
      statSub: "Direct 4-try bypass on EvidenceWeave (vs. 8.1%–12.2% on public sets & 26.3% w/ exposed entities).",
      tools: [["Prompt + Input Media", true], ["text_search", false], ["fetch_webpage", false], ["text_image_search", false], ["image_search", false], ["image_crop (online)", false]]
    },
    {
      title: "Tier 2 · Open-Web Text Search & Browsing (\u03BB\u209C)",
      desc: "Keeps all premises while hiding the target visual source, attacking with live web search and webpage reading to catch prose leaks.",
      statBig: "6.2%",
      statSub: "8-try solve rate on Qwen3.5-27B without online visual tools (\u221239.1 pp drop from 45.3%).",
      tools: [["Prompt + Input Media", true], ["text_search", true], ["fetch_webpage", true], ["text_image_search", false], ["image_search", false], ["image_crop (online)", false]]
    },
    {
      title: "Tier 3 · Full Multimodal Web Discovery & Cropping (\u03BB\u2098)",
      desc: "Unlocks text-to-image search, reverse image search, and high-resolution local cropping across discovered web images.",
      statBig: "45.3% / 77.7%",
      statSub: "Qwen3.5-27B solve rate (45.3%, +39.1 pp over text-only) & Qwen3.7-Plus teacher solve rate (77.7%).",
      tools: [["Prompt + Input Media", true], ["text_search", true], ["fetch_webpage", true], ["text_image_search", true], ["image_search", true], ["image_crop (online)", true]]
    }
  ];

  const tierTabs = Array.from(document.querySelectorAll("[data-tier-idx]"));
  const tierDetail = document.getElementById("tier-detail");

  function renderTier(idx) {
    tierTabs.forEach((b, i) => {
      b.classList.toggle("is-active", i === idx);
      b.setAttribute("aria-selected", String(i === idx));
    });
    if (!tierDetail) return;
    const d = TIER_DATA[idx];
    const pills = d.tools.map(([name, on]) =>
      `<span class="tool-pill tool-pill--${on ? "on" : "off"}">${on ? "\u2713 " : ""}${name}</span>`
    ).join("");
    tierDetail.innerHTML = `
      <div>
        <div style="font-size:0.96rem;font-weight:750;color:var(--ink);margin-bottom:4px">${d.title}</div>
        <div style="font-size:0.84rem;color:var(--ink-2);line-height:1.5">${d.desc}</div>
        <div class="tier-detail__tools">${pills}</div>
      </div>
      <div style="padding:14px 16px;border-radius:12px;background:var(--surface-elev);border:1px solid var(--line);box-shadow:var(--shadow-sm)">
        <div style="font-family:var(--font-mono);font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--muted);margin-bottom:3px">Solve Rate at This Tier</div>
        <div style="font-size:1.58rem;font-weight:800;color:var(--emerald-ink);letter-spacing:-0.03em;line-height:1.1;margin-bottom:5px">${d.statBig}</div>
        <div style="font-size:0.78rem;color:var(--ink-2);line-height:1.42">${d.statSub}</div>
      </div>`;
  }
  if (tierTabs.length) {
    tierTabs.forEach((b, i) => b.addEventListener("click", () => renderTier(i)));
    renderTier(2);
  }

  /* 6. Interactive Side-by-Side Case Studio */
  const STUDIO_CASES = [
    {
      badBadge: "Bridge-Only Check Leaks",
      badTitle: "Prose-recoverable spatial question slips through",
      badPrompt: '\u201CIn Steven Holl Architects\u2019 section drawing for the Kennedy Center REACH expansion, callout 14 designates a studio space. In the exploded axonometric diagram, <span class="hl-leak">which studio sits immediately to the right of that space</span>?\u201D',
      badTakeaway: "<strong>Shortcut:</strong> Architectural press articles describe the room adjacency in text—solving <strong>Studio J</strong> without ever viewing Drawing 2.",
      badChips: [["Premise check: Pass", "pass"], ["Web-text probe: Solved (Studio J)", "fail"]],
      goodBadge: "EvidenceWeave Certified Task",
      goodTitle: "Pixel-exclusive legend callout locked via implicit relation",
      goodPrompt: '\u201CIn Steven Holl Architects\u2019 exploded axonometric diagram and legend for the REACH expansion of the John F. Kennedy Center for the Performing Arts, <strong style="color:var(--emerald-ink)">what number designates</strong> <strong style="color:var(--indigo)">the studio space labeled with callout 14 in the project\u2019s architectural section drawing</strong>?\u201D',
      goodTakeaway: "<strong>Locked chain:</strong> 0 supplied images; agent must search &amp; crop Drawing 1 (<code>14 = Studio F</code>), then search &amp; crop Drawing 2 (<code>#17</code>).",
      goodChips: [["Closed-book: 0/4", "pass"], ["Web-text probe: Blocked", "pass"], ["Teacher: Verified (17)", "pass"]]
    },
    {
      badBadge: "Public Release · REDSearcher-MM",
      badTitle: "Verbal clues identify the town without viewing the photo",
      badPrompt: '\u201CSituated within the <span class="hl-leak">province of Caceres</span>... <span class="hl-leak">direct successor to an ancient Roman settlement</span>... recognize the <span class="hl-leak">defensive fortifications</span> depicted in the provided image.\u201D',
      badTakeaway: "<strong>Shortcut:</strong> Searching \u201CCaceres Roman settlement fortifications\u201D surfaces <strong>Coria</strong> directly on tourism pages—supplied image unused.",
      badChips: [["Supplied photo: Bypassed", "fail"], ["Web-text search: Solved (Coria)", "fail"]],
      goodBadge: "Source-Withheld Web Probe",
      goodTitle: "Prose-recoverable image facts are downgraded before composition",
      goodPrompt: "EvidenceWeave retains all candidate premises, <strong>hides the image</strong>, and attacks with live web text search. Because text search recovers <strong>Coria</strong> with supporting prose, the link is downgraded from visual to textual.",
      goodTakeaway: "<strong>Impact:</strong> Across ~10K tasks, <strong>39.3%</strong> of same-image, same-premise QA groups mix prose-recoverable and visual-only facts.",
      goodChips: [["Prose hit \u2192 Downgraded", "pass"], ["Retained set: \u221239.1 pp w/o online visuals", "pass"]]
    },
    {
      badBadge: "Public Release · VisSearch-Bench",
      badTitle: "One terminal qualifier skips an entire 5-hop chain",
      badPrompt: '\u201CThe entity depicted in the image starts a research chain... across multiple steps... You are looking for <span class="hl-leak">the one that Czechoslovakia has a founding connection to</span>.\u201D',
      badTakeaway: "<strong>Shortcut:</strong> The final clause alone identifies the <strong>United Nations</strong>, bypassing the aircraft image and all 5 upstream Wikidata hops.",
      badChips: [["5 upstream hops: Unused", "fail"], ["Premise removal: Still solvable", "fail"]],
      goodBadge: "Counterfactual Premise Gate",
      goodTitle: "Every upstream premise must break answerability when masked",
      goodPrompt: "Before entering the composition pool, EvidenceWeave masks each interpretive premise while keeping the target source visible. Over-determined drafts whose side clues still narrow the answer are rejected.",
      goodTakeaway: "<strong>Impact:</strong> Dropping premise qualification inflates closed-book bypass <strong>4.7% \u2192 17.9%</strong> and drops 4-suite SFT accuracy <strong>44.5% \u2192 41.2%</strong>.",
      goodChips: [["Counterfactual mask: Enforced", "pass"], ["SFT gain over ablation: +3.3 pp", "pass"]]
    },
    {
      badBadge: "Public Release · InterLV-Search",
      badTitle: "Prompt wording directly names a mid-chain entity",
      badPrompt: '\u201CStart from the embroidered sky-sign... move to the chapel <span class="hl-leak">in Padua</span>. Once you reach the city\u2019s official heraldic material, what color is the central cross?\u201D',
      badTakeaway: "<strong>Shortcut:</strong> Writing <strong>\u201Cin Padua\u201D</strong> collapses 4 upstream art-history hops into a 1-step lookup of Padua\u2019s coat of arms (<strong>Red</strong>).",
      badChips: [["4 upstream hops: Skipped", "fail"], ["Bypass w/ entity exposure: 26.3%", "fail"]],
      goodBadge: "Defining-Relation Substitution",
      goodTitle: "Intermediate values are replaced strictly by verified upstream clauses",
      goodPrompt: "Instead of free-form LLM entity obfuscation (which leaks dates or titles), EvidenceWeave recursively substitutes each non-public node strictly with the defining clause of its unique verified producer QA.",
      goodTakeaway: "<strong>Impact:</strong> Holds closed-book bypass to <strong>4.7%</strong> (vs. <strong>26.3%</strong> when bridges are exposed) while preserving <strong>77.7%</strong> teacher solvability.",
      goodChips: [["Zero unverified side hints", "pass"], ["Closed-book: 4.7%", "pass"], ["Teacher solve: 77.7%", "pass"]]
    }
  ];

  const stTabs = Array.from(document.querySelectorAll("[data-studio-idx]"));
  const stPanes = document.getElementById("studio-panes");

  function renderStudio(idx) {
    stTabs.forEach((b, i) => {
      b.classList.toggle("is-active", i === idx);
      b.setAttribute("aria-selected", String(i === idx));
    });
    if (!stPanes) return;
    const c = STUDIO_CASES[idx];
    const chips = (arr) => arr.map(([t, s]) => `<span class="tchip tchip--${s}">${t}</span>`).join("");
    stPanes.innerHTML = `
      <div class="spane spane--leak">
        <div>
          <span class="gcard__tag" style="margin-bottom:0">${c.badBadge}</span>
          <h4>${c.badTitle}</h4>
          <div class="spane__prompt">${c.badPrompt}</div>
          <div class="spane__takeaway">${c.badTakeaway}</div>
        </div>
        <div class="spane__chips">${chips(c.badChips)}</div>
      </div>
      <div class="spane spane--cert">
        <div>
          <span class="kpi-badge--em">${c.goodBadge}</span>
          <h4>${c.goodTitle}</h4>
          <div class="spane__prompt">${c.goodPrompt}</div>
          <div class="spane__takeaway">${c.goodTakeaway}</div>
        </div>
        <div class="spane__chips">${chips(c.goodChips)}</div>
      </div>`;
  }
  if (stTabs.length) {
    stTabs.forEach((b, i) => b.addEventListener("click", () => renderStudio(i)));
    renderStudio(0);
  }

  /* 7. Frosted Light Tooltip */
  const tipEl = document.getElementById("chart-tooltip");
  function showTip(e, html) {
    if (!tipEl) return;
    tipEl.innerHTML = html;
    tipEl.classList.add("is-visible");
    moveTip(e);
  }
  function moveTip(e) {
    if (!tipEl || !tipEl.classList.contains("is-visible")) return;
    const pad = 16;
    const w = tipEl.offsetWidth || 240;
    const h = tipEl.offsetHeight || 110;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    if (x + w + 12 > window.innerWidth) x = e.clientX - w - pad;
    if (y + h + 12 > window.innerHeight) y = e.clientY - h - pad;
    tipEl.style.left = x + "px";
    tipEl.style.top = y + "px";
  }
  function hideTip() { if (tipEl) tipEl.classList.remove("is-visible"); }

  /* 8. Interactive 9-Benchmark Accuracy Chart (#chart-main) */
  const BENCH_DATA = [
    { name: "MM-BrowseComp",   cat: "deep", base: 31.3, ours: 38.4, m397: 46.0, tchr: 37.1 },
    { name: "MMSearch-Plus",   cat: "deep", base: 37.6, ours: 42.8, m397: 42.1, tchr: 46.3 },
    { name: "BrowseComp-V3",   cat: "deep", base: 31.7, ours: 41.0, m397: 31.0, tchr: 42.3 },
    { name: "VisBrowse-Bench", cat: "deep", base: 48.5, ours: 55.6, m397: 52.7, tchr: 59.8 },
    { name: "BrowseComp-VL",   cat: "deep", base: 47.9, ours: 54.4, m397: 49.4, tchr: 55.6 },
    { name: "MMSearch",        cat: "fact", base: 79.3, ours: 78.0, m397: 78.3, tchr: 80.7 },
    { name: "SimpleVQA",       cat: "fact", base: 74.5, ours: 75.6, m397: 76.4, tchr: 77.7 },
    { name: "LiveVQA",         cat: "fact", base: 84.5, ours: 85.7, m397: 85.2, tchr: 84.6 },
    { name: "FVQA",            cat: "fact", base: 75.7, ours: 77.2, m397: 77.1, tchr: 79.7 }
  ];

  const mainChartEl = document.getElementById("chart-main");
  const mainBtns = Array.from(document.querySelectorAll("[data-main-mode]"));

  function renderMainChart(mode) {
    mainBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.mainMode === mode));
    if (!mainChartEl) return;

    const rows = BENCH_DATA.map((d) => Object.assign({}, d, { delta: +(d.ours - d.base).toFixed(1) }));
    if (mode === "gain") rows.sort((a, b) => b.delta - a.delta);
    const showRefs = mode === "refs";

    const W = 960, rowH = 39, H = rows.length * rowH + 106;
    const xL = 228, xR = 738;
    const minV = 25, maxV = 90;
    const xOf = (v) => xL + ((v - minV) / (maxV - minV)) * (xR - xL);

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Nine-benchmark accuracy comparison">
      <g font-family="Plus Jakarta Sans, Inter, -apple-system, sans-serif">
        <circle cx="${xL}" cy="18" r="5.5" fill="var(--surface-elev)" stroke="var(--muted)" stroke-width="2.2"/>
        <text x="${xL + 11}" y="22" font-size="12.3" fill="var(--ink-2)">Qwen3.5-27B</text>
        <circle cx="${xL + 118}" cy="18" r="6" fill="var(--indigo-mid)"/>
        <text x="${xL + 130}" y="22" font-size="12.3" font-weight="700" fill="var(--ink)">EvidenceWeave-27B (Ours)</text>`;

    if (showRefs) {
      svg += `
        <rect x="${xL + 328}" y="13" width="9.5" height="9.5" rx="2" transform="rotate(45 ${xL + 332.75} 17.75)" fill="var(--amber)"/>
        <text x="${xL + 345}" y="22" font-size="12.3" font-weight="600" fill="var(--amber-ink)">Qwen3.5-397B-A17B</text>
        <circle cx="${xL + 498}" cy="18" r="5.2" fill="var(--surface-elev)" stroke="var(--emerald)" stroke-width="2.2"/>
        <text x="${xL + 510}" y="22" font-size="12.3" font-weight="600" fill="var(--emerald-ink)">Qwen3.7-Plus (Teacher)</text>`;
    }

    for (let tick = 30; tick <= 90; tick += 10) {
      const xt = xOf(tick);
      svg += `<line x1="${xt.toFixed(1)}" y1="38" x2="${xt.toFixed(1)}" y2="${H - 36}" stroke="var(--chart-grid)" stroke-width="1"/>
              <text x="${xt.toFixed(1)}" y="${H - 15}" font-size="11.8" fill="var(--muted)" text-anchor="middle">${tick}%</text>`;
    }

    rows.forEach((r, idx) => {
      const y = 60 + idx * rowH;
      const x1 = xOf(r.base), x2 = xOf(r.ours);
      const isDeep = r.cat === "deep";
      const bg = idx % 2 === 0 ? "var(--chart-stripe)" : "transparent";
      const col = r.delta >= 0 ? (isDeep ? "var(--indigo-mid)" : "var(--emerald)") : "var(--crimson)";
      const pillTxt = r.delta >= 0 ? (isDeep ? "var(--indigo)" : "var(--emerald-ink)") : "var(--crimson-ink)";
      const pillBg = r.delta >= 0 ? (isDeep ? "var(--indigo-soft)" : "var(--emerald-soft)") : "var(--crimson-soft)";
      const dSign = r.delta >= 0 ? "+" + r.delta.toFixed(1) : "\u2212" + Math.abs(r.delta).toFixed(1);
      const dispName = r.name === "BrowseComp-V3" ? 'BrowseComp-V<tspan dy="-4" font-size="9.5">3</tspan><tspan dy="4"> </tspan>' : r.name;

      svg += `<rect class="chart-row-hit" data-bidx="${idx}" x="10" y="${y - 19}" width="${W - 20}" height="${rowH - 2}" rx="8" fill="${bg}"/>
              <circle cx="24" cy="${y - 4}" r="4.2" fill="${isDeep ? "var(--indigo-mid)" : "var(--emerald)"}" pointer-events="none"/>
              <text x="37" y="${y}" font-size="13.6" font-weight="${isDeep ? 700 : 550}" fill="var(--ink)" pointer-events="none">${dispName}</text>
              <line x1="${x1.toFixed(1)}" y1="${y - 4}" x2="${x2.toFixed(1)}" y2="${y - 4}" stroke="${col}" stroke-width="3.6" stroke-linecap="round" pointer-events="none"/>`;

      if (showRefs) {
        const xm = xOf(r.m397), xt = xOf(r.tchr);
        svg += `<rect x="${(xm - 4.5).toFixed(1)}" y="${(y - 8.5).toFixed(1)}" width="9" height="9" rx="1.5" transform="rotate(45 ${xm.toFixed(1)} ${y - 4})" fill="var(--amber)" pointer-events="none"/>
                <circle cx="${xt.toFixed(1)}" cy="${y - 4}" r="5.2" fill="var(--surface-elev)" stroke="var(--emerald)" stroke-width="2.2" pointer-events="none"/>`;
      }

      svg += `<circle cx="${x1.toFixed(1)}" cy="${y - 4}" r="5.5" fill="var(--surface-elev)" stroke="var(--muted)" stroke-width="2.2" pointer-events="none"/>
              <circle cx="${x2.toFixed(1)}" cy="${y - 4}" r="6.5" fill="${col}" pointer-events="none"/>
              <text x="866" y="${y}" font-size="12.5" fill="var(--muted)" text-anchor="end" pointer-events="none">${r.base.toFixed(1)} \u2192 <tspan font-weight="750" fill="var(--ink)">${r.ours.toFixed(1)}</tspan></text>
              <rect x="878" y="${y - 14}" width="60" height="21" rx="10.5" fill="${pillBg}" pointer-events="none"/>
              <text x="908" y="${y}" font-size="12.3" font-weight="750" fill="${pillTxt}" text-anchor="middle" pointer-events="none">${dSign}</text>`;
    });

    svg += `</g></svg>`;
    mainChartEl.innerHTML = svg;

    mainChartEl.querySelectorAll("[data-bidx]").forEach((rect) => {
      const r = rows[parseInt(rect.dataset.bidx, 10)];
      const ds = r.delta >= 0 ? "+" + r.delta.toFixed(1) + " pp" : "\u2212" + Math.abs(r.delta).toFixed(1) + " pp";
      const html = `
        <div class="chart-tip__title">${r.name.replace("V3", "V\u00B3")}</div>
        <div class="chart-tip__row"><span>Qwen3.5-27B:</span><strong>${r.base.toFixed(1)}%</strong></div>
        <div class="chart-tip__row"><span>EvidenceWeave-27B:</span><strong style="color:var(--indigo)">${r.ours.toFixed(1)}% (${ds})</strong></div>
        <div class="chart-tip__row"><span>Qwen3.5-397B-A17B:</span><span>${r.m397.toFixed(1)}%</span></div>
        <div class="chart-tip__row"><span>Qwen3.7-Plus (Teacher):</span><span>${r.tchr.toFixed(1)}%</span></div>`;
      rect.addEventListener("mouseenter", (e) => showTip(e, html));
      rect.addEventListener("mousemove", moveTip);
      rect.addEventListener("mouseleave", hideTip);
    });
  }

  if (mainBtns.length) {
    mainBtns.forEach((b) => b.addEventListener("click", () => renderMainChart(b.dataset.mainMode)));
    renderMainChart("cat");
  }

  /* 9. Interactive Same-Backbone & Same-Teacher Query-Source Chart (#chart-sources) */
  const SOURCE_SUITES = {
    mean: { label: "4-Suite Deep-Search Mean (%)", base: 37.3, scores: [36.8, 39.4, 39.4, 40.2, 44.5] },
    mmbc: { label: "MM-BrowseComp Accuracy (%)",   base: 31.3, scores: [29.9, 33.5, 34.8, 34.4, 38.4] },
    mms:  { label: "MMSearch-Plus Accuracy (%)",   base: 37.6, scores: [39.6, 37.6, 38.9, 40.2, 42.8] },
    bcv3: { label: "BrowseComp-V\u00B3 Accuracy (%)", base: 31.7, scores: [32.7, 36.7, 36.0, 35.3, 41.0] },
    visb: { label: "VisBrowse-Bench Accuracy (%)", base: 48.5, scores: [45.0, 49.7, 47.9, 50.9, 55.6] }
  };
  const SOURCE_META = [
    { name: "OpenSearch-VL",          tokens: "388M", ours: false },
    { name: "REDSearcher-MM",         tokens: "517M", ours: false },
    { name: "REDSearcher + VDR",      tokens: "606M", ours: false },
    { name: "OpenSearch + RED + VDR", tokens: "994M", ours: false },
    { name: "EvidenceWeave (Ours)",   tokens: "335M", ours: true }
  ];

  const srcChartEl = document.getElementById("chart-sources");
  const srcBtns = Array.from(document.querySelectorAll("[data-src-suite]"));

  function renderSourceChart(key) {
    srcBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.srcSuite === key));
    if (!srcChartEl) return;
    const suite = SOURCE_SUITES[key];
    const W = 570, H = 274;
    const xZero = 362;
    const scale = 13.5;

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${suite.label}">
      <defs>
        <linearGradient id="srcGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#6366F1"/>
          <stop offset="100%" stop-color="#14B8A6"/>
        </linearGradient>
      </defs>
      <g font-family="Plus Jakarta Sans, Inter, -apple-system, sans-serif">
        <text x="14" y="20" font-size="12" font-weight="750" fill="var(--ink-2)">${suite.label}</text>
        <text x="556" y="20" font-size="11.4" font-weight="700" fill="var(--muted)" text-anchor="end">Base Qwen3.5-27B: ${suite.base.toFixed(1)}%</text>
        <line x1="${xZero}" y1="34" x2="${xZero}" y2="240" stroke="var(--chart-zero)" stroke-width="1.4"/>`;

    [-4, 0, 4, 8].forEach((t) => {
      const xt = xZero + t * scale;
      if (t !== 0) svg += `<line x1="${xt}" y1="34" x2="${xt}" y2="240" stroke="var(--chart-grid)" stroke-width="1"/>`;
      const lbl = t > 0 ? "+" + t : (t < 0 ? "\u2212" + Math.abs(t) : "0");
      svg += `<text x="${xt}" y="258" font-size="11.3" fill="var(--muted)" text-anchor="middle">${lbl} pp</text>`;
    });

    SOURCE_META.forEach((m, i) => {
      const y = 60 + i * 39;
      const sc = suite.scores[i];
      const delta = +(sc - suite.base).toFixed(1);
      const hiBg = m.ours ? "var(--indigo-soft)" : "transparent";
      const fw = m.ours ? "750" : "550";
      const fc = m.ours ? "var(--indigo-strong)" : "var(--ink)";
      const pBg = m.ours ? "var(--indigo-border)" : "var(--chart-pill-muted)";

      svg += `<rect class="chart-row-hit" data-sidx="${i}" x="6" y="${y - 19}" width="${W - 12}" height="31" rx="8" fill="${hiBg}"/>
              <text x="14" y="${y}" font-size="12.4" font-weight="${fw}" fill="${fc}" pointer-events="none">${m.name}</text>
              <rect x="178" y="${y - 12}" width="44" height="17" rx="5" fill="${pBg}" pointer-events="none"/>
              <text x="200" y="${y}" font-size="10.8" font-weight="700" fill="${m.ours ? "var(--ink)" : "var(--ink-2)"}" text-anchor="middle" pointer-events="none">${m.tokens}</text>
              <text x="268" y="${y}" font-size="12.3" font-weight="${fw}" fill="${fc}" text-anchor="end" pointer-events="none">${sc.toFixed(1)}%</text>`;

      const bw = Math.max(Math.abs(delta) * scale, 2.5);
      const fill = delta < 0 ? "var(--crimson)" : (m.ours ? "url(#srcGrad)" : "var(--chart-bar-muted)");
      const tCol = delta < 0 ? "var(--crimson-ink)" : (m.ours ? "var(--indigo)" : "var(--ink-2)");
      const bx = delta >= 0 ? xZero : xZero - bw;
      const tx = delta >= 0 ? xZero + bw + 6 : xZero - bw - 6;
      const anc = delta >= 0 ? "start" : "end";
      const dTxt = delta > 0 ? "+" + delta.toFixed(1) : (delta < 0 ? "\u2212" + Math.abs(delta).toFixed(1) : "0.0");

      svg += `<rect x="${bx.toFixed(1)}" y="${y - 10}" width="${bw.toFixed(1)}" height="14" rx="4" fill="${fill}" pointer-events="none"/>
              <text x="${tx.toFixed(1)}" y="${y}" font-size="12.2" font-weight="750" fill="${tCol}" text-anchor="${anc}" pointer-events="none">${dTxt}</text>`;
    });

    svg += `</g></svg>`;
    srcChartEl.innerHTML = svg;

    srcChartEl.querySelectorAll("[data-sidx]").forEach((rect) => {
      const i = parseInt(rect.dataset.sidx, 10);
      const m = SOURCE_META[i];
      const sc = suite.scores[i];
      const dl = +(sc - suite.base).toFixed(1);
      const ds = dl >= 0 ? "+" + dl.toFixed(1) + " pp" : "\u2212" + Math.abs(dl).toFixed(1) + " pp";
      const html = `
        <div class="chart-tip__title">${m.name}</div>
        <div class="chart-tip__row"><span>SFT Token Budget:</span><strong>${m.tokens}</strong></div>
        <div class="chart-tip__row"><span>${suite.label.replace(" (%)", "")}:</span><strong>${sc.toFixed(1)}%</strong></div>
        <div class="chart-tip__row"><span>Gain vs. Base (${suite.base.toFixed(1)}%):</span><strong style="color:var(--emerald-ink)">${ds}</strong></div>`;
      rect.addEventListener("mouseenter", (e) => showTip(e, html));
      rect.addEventListener("mousemove", moveTip);
      rect.addEventListener("mouseleave", hideTip);
    });
  }

  if (srcBtns.length) {
    srcBtns.forEach((b) => b.addEventListener("click", () => renderSourceChart(b.dataset.srcSuite)));
    renderSourceChart("mean");
  }

  /* 10. Fullscreen Lightbox */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCap = document.getElementById("lightbox-cap");
  const lbClose = document.getElementById("lightbox-close");

  document.querySelectorAll("[data-zoom-src]").forEach((el) => {
    el.addEventListener("click", () => {
      if (!lightbox || !lbImg) return;
      lbImg.src = el.dataset.zoomSrc;
      if (lbCap) lbCap.textContent = el.dataset.zoomCap || "";
      lightbox.classList.add("is-open");
    });
  });
  function closeLb() { if (lightbox) lightbox.classList.remove("is-open"); }
  if (lbClose) lbClose.addEventListener("click", closeLb);
  if (lightbox) lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLb(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

  /* 11. Progressive Non-Blocking KaTeX Enhancement */
  function enhanceMath() {
    const mathNodes = document.querySelectorAll("[data-tex]");
    if (!mathNodes.length || !window.katex) return;
    mathNodes.forEach((node) => {
      try {
        window.katex.render(node.dataset.tex, node, {
          displayMode: node.dataset.display === "true",
          throwOnError: true
        });
      } catch (_) {}
    });
  }
  if (window.katex) enhanceMath();
  else {
    const kScript = document.getElementById("katex-js");
    if (kScript) kScript.addEventListener("load", enhanceMath);
  }

  /* 12. One-Click Copy BibTeX */
  const copyBtn = document.getElementById("copy-bib-btn");
  const bibCode = document.getElementById("bibtex-code");
  if (copyBtn && bibCode) {
    copyBtn.addEventListener("click", async () => {
      const txt = bibCode.textContent.trim();
      try {
        await navigator.clipboard.writeText(txt);
      } catch (_) {
        const ta = document.createElement("textarea");
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      const span = copyBtn.querySelector("span");
      if (span) {
        const orig = span.textContent;
        span.textContent = "Copied!";
        setTimeout(() => { span.textContent = orig; }, 1800);
      }
    });
  }
})();
