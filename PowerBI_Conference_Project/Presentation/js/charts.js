(function () {
  let appData = null;
  let growthChart = null;
  let regionChart = null;
  let financeChart = null;
  let currentGrowthMode = "yoy";
  let currentBookmark = "quarter";
  let currentFinDim = "segment";
  let currentSort = "sales";

  const fmtUSD = (v, compact = false) => {
    if (compact) {
      if (Math.abs(v) >= 1e6) return "$" + (v / 1e6).toFixed(2) + "M";
      if (Math.abs(v) >= 1e3) return "$" + (v / 1e3).toFixed(1) + "K";
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(v);
  };

  function getChartAnimation() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    return { duration: 650, easing: "easeOutQuart" };
  }

  function getThemeColors() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      text: dark ? "#eef0f4" : "#16181d",
      dim: dark ? "#9aa3b2" : "#5c6370",
      grid: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)",
      accent: dark ? "#2dd4bf" : "#0f766e",
      secondary: dark ? "#64748b" : "#94a3b8",
      cogs: dark ? "#3b82f6" : "#1e3a8a",
      profit: dark ? "#fb923c" : "#ea580c",
      ok: dark ? "#4ade80" : "#15803d",
      risk: dark ? "#f87171" : "#b91c1c",
    };
  }

  /* 1. Fig 3: YoY Growth (Q2) / Category Yearly (Q4) */
  function renderGrowthChart(mode) {
    if (!appData || !window.Chart) return;
    currentGrowthMode = mode;
    const ctx = document.getElementById("chartYoY");
    if (!ctx) return;
    if (growthChart) growthChart.destroy();

    const c = getThemeColors();
    const caption = document.getElementById("captionGrowth");

    if (mode === "yoy") {
      const rows = appData.superstore.yearly;
      if (caption) {
        caption.textContent =
          "Superstore grew from $484.2K (2014) to $733.2K (2017), recovering strongly after a -2.83% dip in 2015.";
      }
      growthChart = new window.Chart(ctx, {
        type: "bar",
        data: {
          labels: rows.map((r) => String(r.year)),
          datasets: [
            {
              label: "Total Sales",
              data: rows.map((r) => r.sales),
              backgroundColor: c.accent,
              borderRadius: 4,
              yAxisID: "y",
            },
            {
              label: "Last Year Sales",
              data: rows.map((r) => r.prev_year_sales),
              backgroundColor: c.secondary,
              borderRadius: 4,
              yAxisID: "y",
            },
            {
              type: "line",
              label: "YoY Growth %",
              data: rows.map((r) => r.yoy_growth_pct),
              borderColor: c.profit,
              backgroundColor: c.profit,
              borderWidth: 2.5,
              tension: 0.25,
              pointRadius: 5,
              yAxisID: "y1",
            },
          ],
        },
        options: {
          animation: getChartAnimation(),
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { labels: { color: c.text } },
            tooltip: {
              callbacks: {
                label: (item) =>
                  item.dataset.yAxisID === "y1"
                    ? `${item.dataset.label}: ${item.parsed.y !== null ? item.parsed.y + "%" : "N/A"}`
                    : `${item.dataset.label}: ${fmtUSD(item.parsed.y)}`,
              },
            },
          },
          scales: {
            x: { ticks: { color: c.dim }, grid: { display: false } },
            y: {
              position: "left",
              ticks: { color: c.dim, callback: (v) => fmtUSD(v, true) },
              grid: { color: c.grid },
            },
            y1: {
              position: "right",
              ticks: { color: c.profit, callback: (v) => v + "%" },
              grid: { drawOnChartArea: false },
            },
          },
        },
      });
    } else {
      const years = [2014, 2015, 2016, 2017];
      const cats = ["Technology", "Furniture", "Office Supplies"];
      const palette = [c.accent, c.profit, c.cogs];
      if (caption) {
        caption.textContent =
          "Category-wise yearly breakdown (Q4): Technology leads every year ($836.2K total), while Furniture lags on margin.";
      }
      const datasets = cats.map((cat, idx) => ({
        label: cat,
        data: years.map((yr) => {
          const found = appData.superstore.category_yearly.find(
            (r) => Math.round(r["Order Year"]) === yr && r.Category === cat
          );
          return found ? found.Sales : 0;
        }),
        backgroundColor: palette[idx],
        borderRadius: 4,
      }));

      growthChart = new window.Chart(ctx, {
        type: "bar",
        data: { labels: years.map(String), datasets },
        options: {
          animation: getChartAnimation(),
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { labels: { color: c.text } },
            tooltip: {
              callbacks: {
                label: (item) => `${item.dataset.label}: ${fmtUSD(item.parsed.y)}`,
              },
            },
          },
          scales: {
            x: { ticks: { color: c.dim }, grid: { display: false } },
            y: {
              ticks: { color: c.dim, callback: (v) => fmtUSD(v, true) },
              grid: { color: c.grid },
            },
          },
        },
      });
    }
  }

  /* 2. Fig 4: Sub-Category Conditional Formatting Table (Q8) */
  function lerpColor(t, lowRgb, midRgb, highRgb) {
    const mix = (a, b, f) => Math.round(a + (b - a) * f);
    const [r1, g1, b1] = t < 0.5 ? lowRgb : midRgb;
    const [r2, g2, b2] = t < 0.5 ? midRgb : highRgb;
    const f = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    return `rgb(${mix(r1, r2, f)}, ${mix(g1, g2, f)}, ${mix(b1, b2, f)})`;
  }

  function renderSubcatTable(sortKey) {
    if (!appData) return;
    currentSort = sortKey;
    const wrap = document.getElementById("subcatTableWrap");
    if (!wrap) return;

    const rows = [...appData.superstore.sub_category_table];
    const keyMap = {
      sales: "sales",
      profit: "profit",
      quantity: "quantity",
      discount: "avg_discount_pct",
    };
    const field = keyMap[sortKey] || "sales";
    rows.sort((a, b) => b[field] - a[field]);

    const salesVals = rows.map((r) => r.sales);
    const minSales = Math.min(...salesVals);
    const maxSales = Math.max(...salesVals);
    const maxQty = Math.max(...rows.map((r) => r.quantity));
    const discVals = rows.map((r) => r.avg_discount_pct);
    const minDisc = Math.min(...discVals);
    const maxDisc = Math.max(...discVals);

    const bodyHtml = rows
      .map((r) => {
        const sNorm = (r.sales - minSales) / (maxSales - minSales || 1);
        const salesBg = lerpColor(sNorm, [254, 202, 202], [254, 240, 138], [167, 243, 208]);

        const isNeg = r.profit < 0;
        const profitHtml = isNeg
          ? `<span class="arrow-down">▼</span> ${fmtUSD(r.profit)}`
          : `<span class="arrow-up">▲</span> ${fmtUSD(r.profit)}`;

        const qtyPct = Math.round((r.quantity / maxQty) * 100);

        const dNorm = (r.avg_discount_pct - minDisc) / (maxDisc - minDisc || 1);
        const discColor = lerpColor(dNorm, [185, 28, 28], [161, 98, 7], [21, 128, 61]);

        return `
          <tr>
            <td><strong>${r.sub_category}</strong></td>
            <td class="num" data-label="Sales"><span class="sales-cell" style="background:${salesBg}; padding:0.2rem 0.45rem; display:inline-block;">${fmtUSD(r.sales)}</span></td>
            <td class="num" data-label="Profit">${profitHtml}</td>
            <td class="num" data-label="Quantity">
              <div class="qty-bar-wrap">
                <span>${r.quantity.toLocaleString()}</span>
                <div class="qty-bar-track"><div class="qty-bar-fill" style="width:${qtyPct}%"></div></div>
              </div>
            </td>
            <td class="num" data-label="Avg Discount" style="color:${discColor}; font-weight:600;">${r.avg_discount_pct.toFixed(2)}%</td>
          </tr>`;
      })
      .join("");

    wrap.innerHTML = `
      <table class="cf-table">
        <thead>
          <tr>
            <th>Sub-Category</th>
            <th class="num">Sales (Bg: Red→Green)</th>
            <th class="num">Profit (Arrow)</th>
            <th class="num">Quantity (Data Bar)</th>
            <th class="num">Avg Discount (Font)</th>
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>`;
  }

  /* 3. Fig 5: Region Profit Donut + West Drill-Through (Q7) */
  function renderWestDrill(regionName = "West") {
    const panel = document.getElementById("westDrillContent");
    if (!panel || !appData) return;

    if (regionName !== "West") {
      const reg = appData.superstore.by_region.find((r) => r.Region === regionName);
      panel.innerHTML = `
        <div class="stat-row"><span class="stat-name">Selected Region</span><span class="stat-num">${regionName}</span></div>
        <div class="stat-row"><span class="stat-name">Total Sales</span><span class="stat-num">${fmtUSD(reg.Sales)}</span></div>
        <div class="stat-row"><span class="stat-name">Total Profit</span><span class="stat-num">${fmtUSD(reg.Profit)}</span></div>
        <p style="margin:0.85rem 0 0; font-size:0.85rem; color:var(--text-dim);">
          Q7 specifies drilling through on the <strong>West</strong> slice. Click the West slice or
          <button type="button" class="ctrl-btn" id="resetWestBtn">Inspect West Region</button>
        </p>`;
      document.getElementById("resetWestBtn")?.addEventListener("click", () => renderWestDrill("West"));
      return;
    }

    const w = appData.superstore.west_drillthrough;
    const topStates = w.by_state
      .slice(0, 3)
      .map(
        (s) =>
          `<div class="stat-row"><span class="stat-name">${s.State}</span><span class="stat-num">${fmtUSD(s.Profit)}</span></div>`
      )
      .join("");
    const topSub = w.by_sub_category[0];
    const botSub = w.by_sub_category[w.by_sub_category.length - 1];

    panel.innerHTML = `
      <div class="stat-row"><span class="stat-name">West Total Profit</span><span class="stat-num badge badge-ok">${fmtUSD(w.total_profit)}</span></div>
      <div class="stat-row"><span class="stat-name">West Total Sales</span><span class="stat-num">${fmtUSD(w.total_sales)}</span></div>
      ${topStates}
      <div class="stat-row"><span class="stat-name">Top Sub-Category</span><span class="stat-num">${topSub["Sub-Category"]} (${fmtUSD(topSub.Profit)})</span></div>
      <div class="stat-row"><span class="stat-name">Lowest Sub-Category</span><span class="stat-num badge badge-risk">${botSub["Sub-Category"]} (${fmtUSD(botSub.Profit)})</span></div>
    `;
  }

  function renderRegionDonut() {
    if (!appData || !window.Chart) return;
    const ctx = document.getElementById("chartRegion");
    if (!ctx) return;
    if (regionChart) regionChart.destroy();

    const c = getThemeColors();
    const rows = appData.superstore.by_region;
    const colors = [c.accent, c.cogs, c.profit, c.secondary];

    regionChart = new window.Chart(ctx, {
      type: "doughnut",
      data: {
        labels: rows.map((r) => r.Region),
        datasets: [
          {
            data: rows.map((r) => r.Profit),
            backgroundColor: colors,
            borderWidth: 2,
            borderColor: document.documentElement.getAttribute("data-theme") === "dark" ? "#171b22" : "#ffffff",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "60%",
        onClick: (_, elements) => {
          if (elements.length > 0) {
            const idx = elements[0].index;
            renderWestDrill(rows[idx].Region);
          }
        },
        plugins: {
          legend: { position: "bottom", labels: { color: c.text } },
          tooltip: {
            callbacks: {
              label: (item) => `${item.label}: ${fmtUSD(item.parsed)}`,
            },
          },
        },
      },
    });
    renderWestDrill("West");
  }

  /* 4. Fig 6: Finance Bookmarks (Q6) + Dashboard Breakdown (Q9) */
  function renderFinanceChart(granularity) {
    if (!appData || !window.Chart) return;
    currentBookmark = granularity;
    const ctx = document.getElementById("chartFinance");
    if (!ctx) return;
    if (financeChart) financeChart.destroy();

    const c = getThemeColors();
    const f = appData.finance;
    let rows = [];
    let labels = [];

    if (granularity === "year") {
      rows = f.by_year;
      labels = rows.map((r) => String(Math.round(r.Year)));
    } else if (granularity === "quarter") {
      rows = f.by_quarter;
      labels = rows.map((r) => r.Quarter);
    } else {
      rows = f.by_month;
      labels = rows.map((r) => r["Month Name"].slice(0, 3));
    }

    financeChart = new window.Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Sales", data: rows.map((r) => r.Sales), backgroundColor: c.accent, borderRadius: 3 },
          { label: "COGS", data: rows.map((r) => r.COGS), backgroundColor: c.cogs, borderRadius: 3 },
          { label: "Profit", data: rows.map((r) => r.Profit), backgroundColor: c.profit, borderRadius: 3 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { labels: { color: c.text } },
          tooltip: {
            callbacks: {
              label: (item) => `${item.dataset.label}: ${fmtUSD(item.parsed.y)}`,
            },
          },
        },
        scales: {
          x: { ticks: { color: c.dim }, grid: { display: false } },
          y: {
            ticks: { color: c.dim, callback: (v) => fmtUSD(v, true) },
            grid: { color: c.grid },
          },
        },
      },
    });
  }

  function renderFinanceBreakdown(dim) {
    if (!appData) return;
    currentFinDim = dim;
    const grid = document.getElementById("financeBreakdownGrid");
    if (!grid) return;

    const map = {
      segment: { rows: appData.finance.by_segment, key: "Segment" },
      country: { rows: appData.finance.by_country, key: "Country" },
      product: { rows: appData.finance.by_product, key: "Product" },
    };
    const cfg = map[dim] || map.segment;

    grid.innerHTML = cfg.rows
      .map((r) => {
        const negClass = r.Profit < 0 ? "badge badge-risk" : "";
        return `
          <div class="hierarchy-card is-entering">
            <div class="hierarchy-card-title">${r[cfg.key]}</div>
            <div class="hierarchy-card-meta">
              Sales: ${fmtUSD(r.Sales, true)} · Profit: <span class="${negClass}">${fmtUSD(r.Profit, true)}</span>
            </div>
          </div>`;
      })
      .join("");
  }

  function bindControls() {
    document.querySelectorAll("[data-growth-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-growth-mode]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderGrowthChart(btn.getAttribute("data-growth-mode"));
      });
    });

    document.querySelectorAll("[data-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-sort]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderSubcatTable(btn.getAttribute("data-sort"));
      });
    });

    document.querySelectorAll("[data-bm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-bm]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderFinanceChart(btn.getAttribute("data-bm"));
      });
    });

    document.querySelectorAll("[data-fin-dim]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-fin-dim]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderFinanceBreakdown(btn.getAttribute("data-fin-dim"));
      });
    });
  }

  function renderAll(data) {
    appData = data;
    renderGrowthChart(currentGrowthMode);
    renderSubcatTable(currentSort);
    renderRegionDonut();
    renderFinanceChart(currentBookmark);
    renderFinanceBreakdown(currentFinDim);
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindControls();
    if (window.__PROJECT_DATA__) {
      renderAll(window.__PROJECT_DATA__);
    }
  });

  document.addEventListener("projectDataReady", (e) => {
    renderAll(e.detail);
  });

  document.addEventListener("themeChanged", () => {
    if (appData) {
      renderGrowthChart(currentGrowthMode);
      renderRegionDonut();
      renderFinanceChart(currentBookmark);
    }
  });
})();
