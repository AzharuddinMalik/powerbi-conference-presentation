# Quality Check & Validation Report

**Project:** Power BI Conference Presentation (Eram Khan)  
**Validation Scope:** Source data accuracy, assignment completeness (Q1–Q9), JavaScript syntax, and local HTTP serving.

---

## 1. Automated Verification Summary

| Check | Command / Method | Outcome | Status |
| :--- | :--- | :--- | :--- |
| **Data Extraction (`build_data.py`)** | `python PowerBI_Conference_Project/scripts/build_data.py` | Generated `project_data.json` (`23,980` bytes) | **VERIFIED** |
| **Finance Totals Reconciliation** | Python assertion vs `Finance dataset.xlsx` | `700` rows · Sales `$118,726,350.26` · COGS `$101,832,648.00` · Profit `$16,893,702.26` | **VERIFIED** |
| **Superstore Totals Reconciliation** | Python assertion vs `sample_-_superstore.xlsx` | `9,994` rows · Sales `$2,297,200.86` · Profit `$286,397.02` · Qty `37,873` | **VERIFIED** |
| **JavaScript Syntax Check** | `node --check story.js` & `node --check charts.js` | Exit code `0` on both files | **VERIFIED** |
| **Local HTTP Serving** | `http://localhost:8765/` asset fetch | `200 OK` on `index.html`, `styles.css`, `story.js`, `charts.js`, `project_data.json` | **VERIFIED** |
| **Live GitHub Pages Site** | `https://azharuddinmalik.github.io/powerbi-conference-presentation/` | `200 OK` on all 7 live endpoints (`index.html`, CSS, JS, JSON, QR SVG/PNG) | **VERIFIED** |
| **Word Reading Guide (`.docx`)** | `python PowerBI_Conference_Project/scripts/build_docx.py` | Generated `Power_BI_Assignment_Q1_to_Q9_Reading_Guide.docx` (`41,567` bytes) | **VERIFIED** |
| **Conference QR Code** | `conference_qr.png` & `conference_qr.svg` | Generated & visually inspected | **VERIFIED** |
| **Automated Chrome DevTools Check** | `browser` subagent | Blocked (`DevToolsActivePort` not found; Chrome remote debugging disabled) | **UNVERIFIED (Automated)** |

---

## 2. Assignment Coverage Checklist (Q1–Q9)
- **Q1 (Power BI Platform):** Answered in `Assignment/answers_9_questions.md` + Fig 1 Mermaid diagram & stepper.
- **Q2 (DAX YoY Sales & Growth %):** Exact DAX (`SAMEPERIODLASTYEAR`, `DIVIDE`) + Fig 3 Chart.js combo chart.
- **Q3 (Data Modeling — Box Office Mojo):** Power Query `Web.Contents` + `Append Queries` + `Enable load` disabled on staging queries + Fig 2 diagram.
- **Q4 (Waterfall — Category Yearly):** 2014–2017 Category breakdown + Fig 3 Category toggle + Margin panel.
- **Q5 (Location Hierarchy):** `Country → Region → State → City → Postal Code` + Chapter 5 interactive breadcrumb explorer.
- **Q6 (Bookmarks — Year/Quarter/Month):** Matching assignment screenshot + Fig 6 Bookmark switcher.
- **Q7 (Drill-Through — Region Profit):** Donut chart + interactive West Region Drill-Through panel in Fig 5.
- **Q8 (Conditional Formatting):** All 17 Sub-Categories in Fig 4 sortable table with Sales heatmap, Profit arrows, Quantity data bars, and Discount color scale.
- **Q9 (Finance Dashboard):** KPI strip + Fig 6 Segment/Country/Product slicers + Repo link.

---

## 3. Missing / Unavailable Items (Explicitly Disclosed)
1. **No `.pbix` File:** No Power BI Desktop workbook was supplied in the workspace; all DAX formulas and Power Query steps are documented accurately without claiming to have opened a `.pbix` file.
2. **No Local Box Office Mojo Dataset (Q3):** The external 2021–2023 Box Office Mojo web pages are not bundled in the workspace; Q3 documents the exact Power Query workflow.
3. **Assignment Question Count:** `Power BI Assignment-Question.docx` contains **9 questions (Q1–Q9)**, not 10 (confirmed with user).
