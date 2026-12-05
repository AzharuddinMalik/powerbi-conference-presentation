# Power BI Conference Project — Eram Khan

A complete, data-verified Power BI assignment package and interactive **Visual Storytelling / Data Story** web presentation built for conference stage talks, mobile viewing, and GitHub Pages hosting.

---

## Folder Structure

```text
PowerBI_Conference_Project/
├── README.md                                  # Quick start & project guide
├── Assignment/
│   └── answers_9_questions.md                 # Plain-English answers for Q1–Q9
├── Presentation_Concepts/
│   └── top_3_presentation_ideas.md            # Evaluation of 3 conference formats
├── Research/
│   └── visual_explainer_evaluation.md         # Evaluation of nicobailon/visual-explainer (MIT)
├── Quality_Check/
│   └── validation_report.md                   # Data reconciliation & QA checks
├── scripts/
│   └── build_data.py                          # Reproducible Excel -> JSON aggregator
└── Presentation/
    ├── index.html                             # Single-page scroll-driven Data Story
    ├── css/styles.css                         # Editorial & Instrument responsive styles
    ├── js/story.js                            # KPIs, Mermaid TD/LR, AOS, Keyboard nav
    ├── js/charts.js                           # Chart.js visuals, Q7 drill-through, Q8 table
    └── data/project_data.json                 # Verified metrics from both Excel files
```

---

## How to Run Locally (No Build Step Required)

1. Open a terminal in the `PowerBI_Conference_Project/Presentation` folder:
   ```powershell
   python -m http.server 8765
   ```
2. Open **http://localhost:8765/** in any desktop or mobile browser.
3. **Presenter Tips:**
   - Use **`←` / `→`** or **`J` / `K`** keys to jump between chapters.
   - Toggle **Dark mode / Light mode** in the top-right corner.
   - Click **Switch Layout (LR / TD)** on any flowchart if presenting on a narrow screen.

---

## External Libraries & Attribution
- **Chart.js v4.4.7** (MIT) via jsDelivr CDN
- **Mermaid.js v11** (MIT) via jsDelivr CDN
- **AOS v2.3.4** (MIT) via unpkg CDN
- **Design System:** Inspired by [nicobailon/visual-explainer](https://github.com/nicobailon/visual-explainer) (MIT License, `.agents/skills/visual-explainer/LICENSE`)
