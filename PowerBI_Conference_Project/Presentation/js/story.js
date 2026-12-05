(function () {
  const fmtCurrency = (val, compact = false) => {
    if (compact) {
      if (Math.abs(val) >= 1e6) return "$" + (val / 1e6).toFixed(2) + "M";
      if (Math.abs(val) >= 1e3) return "$" + (val / 1e3).toFixed(1) + "K";
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(val);
  };

  const diagramOverrides = {};
  let lastIsMobile = window.innerWidth <= 768;

  const STEPPER_COPY = {
    q1: [
      "<strong>Power BI Desktop:</strong> Free Windows authoring tool to import Excel/Web data, clean it in Power Query, write DAX formulas, and build visuals.",
      "<strong>Power BI Service (Cloud):</strong> Web portal (app.powerbi.com) to publish .pbix reports, schedule auto-refresh, and share team dashboards.",
      "<strong>Power BI Mobile:</strong> iOS &amp; Android apps for executives to monitor live KPIs, receive threshold alerts, and annotate charts on the move.",
      "<strong>Power BI Report Server:</strong> On-premises server for regulated organizations that must keep reports inside their own private network.",
      "<strong>Power BI Embedded:</strong> Developer API to embed interactive Power BI visuals directly inside customer-facing web apps and portals.",
    ],
    q3: [
      "<strong>Web Import:</strong> Connect to Box Office Mojo (2021, 2022, 2023) via Get Data → Web and add a Year column to each query.",
      "<strong>Append Queries:</strong> Use Append Queries as New to stack all three yearly tables into a single BoxOffice_Master table.",
      "<strong>Disable Staging Load:</strong> Right-click the 2021, 2022, and 2023 queries and uncheck Enable load so duplicates never enter the model.",
      "<strong>Load Master Only:</strong> Keep Enable load active only on BoxOffice_Master and click Close &amp; Apply for a lean, fast data model.",
    ],
  };

  function getDiagramDefs(isMobile) {
    const defaultDir = isMobile ? "TD" : "LR";
    return [
      {
        id: "mermaid-q1",
        code: `flowchart ${diagramOverrides["mermaid-q1"] || defaultDir}
    S["Excel & Web Sources"] -->|Import & Clean| D["Power BI Desktop"]
    D -->|Publish .pbix| C["Power BI Service (Cloud)"]
    C -->|Live Dashboards| M["Power BI Mobile"]
    D -->|On-Premises| R["Report Server"]
    C -->|Custom Apps| E["Power BI Embedded"]`,
      },
      {
        id: "mermaid-q3",
        code: `flowchart ${diagramOverrides["mermaid-q3"] || defaultDir}
    Y21["2021 Web Query (Load Off)"] --> APP["Append Queries as New"]
    Y22["2022 Web Query (Load Off)"] --> APP
    Y23["2023 Web Query (Load Off)"] --> APP
    APP --> MT["BoxOffice_Master (Load On)"]
    MT --> MOD["Power BI Data Model"]`,
      },
    ];
  }

  async function renderMermaidDiagrams(theme, onlyId = null) {
    if (!window.mermaid) return;
    const isMobile = window.innerWidth <= 768;
    window.mermaid.initialize({
      startOnLoad: false,
      theme: theme === "dark" ? "dark" : "neutral",
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        curve: "basis",
        nodeSpacing: isMobile ? 28 : 40,
        rankSpacing: isMobile ? 36 : 50,
      },
      themeVariables: {
        fontSize: isMobile ? "14px" : "15px",
      },
      securityLevel: "loose",
    });

    const defs = getDiagramDefs(isMobile).filter((d) => !onlyId || d.id === onlyId);
    for (let i = 0; i < defs.length; i++) {
      const el = document.getElementById(defs[i].id);
      if (!el) continue;
      try {
        const { svg } = await window.mermaid.render(`${defs[i].id}-svg-${Date.now()}-${i}`, defs[i].code);
        el.innerHTML = svg;
      } catch (e) {
        console.error("Mermaid render error:", e);
      }
    }
  }

  function initMermaidControls() {
    document.querySelectorAll("[data-mermaid-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-mermaid-toggle");
        const currentDefault = window.innerWidth <= 768 ? "TD" : "LR";
        const current = diagramOverrides[targetId] || currentDefault;
        diagramOverrides[targetId] = current === "LR" ? "TD" : "LR";
        btn.classList.toggle("is-active", diagramOverrides[targetId] !== currentDefault);
        const theme = document.documentElement.getAttribute("data-theme") || "light";
        renderMermaidDiagrams(theme, targetId);
      });
    });
  }

  function replayEnter(el) {
    if (!el) return;
    el.classList.remove("is-entering");
    void el.offsetWidth;
    el.classList.add("is-entering");
  }

  function animateCounter(el, target, compact = false, duration = 750) {
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = fmtCurrency(target, compact);
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fmtCurrency(target * eased, compact);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = fmtCurrency(target, compact);
    };
    requestAnimationFrame(step);
  }

  function initSteppers() {
    document.querySelectorAll("[data-stepper]").forEach((strip) => {
      const key = strip.getAttribute("data-stepper");
      const detailEl = document.getElementById(`stepper-detail-${key}`);
      const pills = Array.from(strip.querySelectorAll(".step-pill"));
      pills.forEach((pill) => {
        pill.addEventListener("click", () => {
          const idx = Number(pill.getAttribute("data-step"));
          pills.forEach((p) => p.classList.remove("is-active"));
          pill.classList.add("is-active");
          if (detailEl && STEPPER_COPY[key]?.[idx]) {
            detailEl.innerHTML = STEPPER_COPY[key][idx];
            replayEnter(detailEl);
          }
        });
      });
    });
  }

  function renderHierarchyLevel(data, level) {
    const grid = document.getElementById("hierarchyGrid");
    if (!grid || !data) return;
    const s = data.superstore;
    let items = [];

    if (level === "country") {
      items = [{
        title: "United States",
        meta: `Sales: ${fmtCurrency(s.kpis.total_sales)} · Profit: ${fmtCurrency(s.kpis.total_profit)}`,
      }];
    } else if (level === "region") {
      items = s.by_region.map((r) => ({
        title: `${r.Region} Region`,
        meta: `Sales: ${fmtCurrency(r.Sales, true)} · Profit: ${fmtCurrency(r.Profit, true)}`,
      }));
    } else if (level === "state") {
      items = s.top10_states.slice(0, 6).map((r) => ({
        title: `${r.State} (${r.Region})`,
        meta: `Sales: ${fmtCurrency(r.Sales, true)} · Profit: ${fmtCurrency(r.Profit, true)}`,
      }));
    } else if (level === "city") {
      items = s.top10_cities.slice(0, 6).map((r) => ({
        title: `${r.City}, ${r.State}`,
        meta: `Sales: ${fmtCurrency(r.Sales, true)} · Profit: ${fmtCurrency(r.Profit, true)}`,
      }));
    }

    grid.innerHTML = items
      .map(
        (item) => `
      <div class="hierarchy-card is-entering">
        <div class="hierarchy-card-title">${item.title}</div>
        <div class="hierarchy-card-meta">${item.meta}</div>
      </div>`
      )
      .join("");
  }

  function initHierarchyExplorer(data) {
    const buttons = Array.from(document.querySelectorAll(".hierarchy-crumbs .crumb-btn"));
    if (!buttons.length) return;
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderHierarchyLevel(data, btn.getAttribute("data-level"));
      });
    });
    renderHierarchyLevel(data, "country");
  }

  async function hydrateKPIs() {
    try {
      const res = await fetch("data/project_data.json");
      if (!res.ok) throw new Error("Failed to load project_data.json");
      const data = await res.json();
      window.__PROJECT_DATA__ = data;

      const s = data.superstore.kpis;
      const f = data.finance.kpis;

      animateCounter(document.getElementById("kpiSuperstoreSales"), s.total_sales, true);
      document.getElementById("kpiSuperstoreOrders").textContent =
        `${data.superstore.meta.orders_rows.toLocaleString()} order lines · ${s.total_orders.toLocaleString()} orders`;
      animateCounter(document.getElementById("kpiSuperstoreProfit"), s.total_profit, true);
      document.getElementById("kpiSuperstoreMargin").textContent = `Margin: ${s.profit_margin_pct}%`;

      animateCounter(document.getElementById("kpiFinanceSales"), f.total_sales, true);
      animateCounter(document.getElementById("kpiFinanceProfit"), f.total_profit, true);
      document.getElementById("kpiFinanceMargin").textContent = `Margin: ${f.profit_margin_pct}%`;

      const cats = {};
      for (const c of data.superstore.category_totals) {
        cats[c.Category] = c.Profit;
      }
      if (cats["Technology"] !== undefined) {
        document.getElementById("statTechProfit").textContent = fmtCurrency(cats["Technology"]);
      }
      if (cats["Office Supplies"] !== undefined) {
        document.getElementById("statOfficeProfit").textContent = fmtCurrency(cats["Office Supplies"]);
      }
      if (cats["Furniture"] !== undefined) {
        document.getElementById("statFurnProfit").textContent = fmtCurrency(cats["Furniture"]);
      }

      initHierarchyExplorer(data);
      document.dispatchEvent(new CustomEvent("projectDataReady", { detail: data }));
    } catch (err) {
      console.error("Error hydrating KPIs:", err);
    }
  }

  function initProgressAndNavigation() {
    const fill = document.getElementById("progressFill");
    const counter = document.getElementById("chapterCounter");
    const links = Array.from(document.querySelectorAll(".chapter-nav a"));
    const sections = links
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    let currentIdx = 0;

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      fill.style.width = `${pct.toFixed(1)}%`;

      const offset = 150;
      sections.forEach((sec, idx) => {
        if (sec.getBoundingClientRect().top <= offset) {
          currentIdx = idx;
        }
      });

      const currentId = sections[currentIdx]?.id;
      for (const link of links) {
        const active = link.getAttribute("href") === `#${currentId}`;
        link.classList.toggle("is-active", active);
        if (active && window.innerWidth <= 768) {
          link.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      }

      if (counter) {
        counter.textContent = `${String(currentIdx + 1).padStart(2, "0")} / ${String(sections.length).padStart(2, "0")}`;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Conference keyboard navigation: ArrowRight/j = next chapter, ArrowLeft/k = prev chapter
    document.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "j") {
        const next = Math.min(sections.length - 1, currentIdx + 1);
        sections[next]?.scrollIntoView({ behavior: "smooth" });
      } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "k") {
        const prev = Math.max(0, currentIdx - 1);
        sections[prev]?.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  function initThemeToggle() {
    const btn = document.getElementById("themeToggle");
    const root = document.documentElement;
    const saved = localStorage.getItem("pbi-story-theme");
    const initial = saved === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", initial);
    btn.textContent = initial === "dark" ? "Light mode" : "Dark mode";

    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("pbi-story-theme", next);
      btn.textContent = next === "dark" ? "Light mode" : "Dark mode";
      renderMermaidDiagrams(next);
      document.dispatchEvent(new CustomEvent("themeChanged", { detail: next }));
    });
    return initial;
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (window.AOS) {
      window.AOS.init({
        once: true,
        duration: 500,
        offset: 60,
        disable: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    }
    const theme = initThemeToggle();
    renderMermaidDiagrams(theme);
    initMermaidControls();
    initSteppers();
    initProgressAndNavigation();
    hydrateKPIs();

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const nowMobile = window.innerWidth <= 768;
        if (nowMobile !== lastIsMobile) {
          lastIsMobile = nowMobile;
          const activeTheme = document.documentElement.getAttribute("data-theme") || "light";
          renderMermaidDiagrams(activeTheme);
        }
      }, 200);
    });
  });
})();
