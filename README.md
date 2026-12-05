# Power BI Conference Presentation

**Author:** Eram Khan  
**Live Format:** Scroll-triggered **Visual Storytelling / Data Story** (`Problem → Data → Insight → Action`) powered by verified metrics from `Finance dataset.xlsx` and `sample_-_superstore.xlsx`.

---

## Quick Links
- **Live Presentation (GitHub Pages):** https://azharuddinmalik.github.io/powerbi-conference-presentation/
- **Interactive Presentation Source:** [PowerBI_Conference_Project/Presentation/index.html](PowerBI_Conference_Project/Presentation/index.html)
- **9 Assignment Answers (Markdown):** [PowerBI_Conference_Project/Assignment/answers_9_questions.md](PowerBI_Conference_Project/Assignment/answers_9_questions.md)
- **9 Assignment Answers (Word Reading Guide):** [PowerBI_Conference_Project/Assignment/Power_BI_Assignment_Q1_to_Q9_Reading_Guide.docx](PowerBI_Conference_Project/Assignment/Power_BI_Assignment_Q1_to_Q9_Reading_Guide.docx)
- **`.pbix` Build Guide:** [PowerBI_Conference_Project/Assignment/pbix_build_guide.md](PowerBI_Conference_Project/Assignment/pbix_build_guide.md)
- **3 Presentation Ideas:** [PowerBI_Conference_Project/Presentation_Concepts/top_3_presentation_ideas.md](PowerBI_Conference_Project/Presentation_Concepts/top_3_presentation_ideas.md)
- **Visual Explainer Evaluation:** [PowerBI_Conference_Project/Research/visual_explainer_evaluation.md](PowerBI_Conference_Project/Research/visual_explainer_evaluation.md)
- **Validation Report:** [PowerBI_Conference_Project/Quality_Check/validation_report.md](PowerBI_Conference_Project/Quality_Check/validation_report.md)

---

## How to Host on GitHub Pages (Step-by-Step)

This repository includes **both** a GitHub Actions workflow (`.github/workflows/pages.yml`) and a root `index.html` fallback, so either hosting method works out of the box:

### Option A — Recommended (Clean Root URL via GitHub Actions)
1. Open your repository on GitHub: `https://github.com/AzharuddinMalik/powerbi-conference-presentation`
2. Click **Settings** (top tab) → **Pages** (left sidebar).
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Go to the **Actions** tab, open **Deploy Presentation to GitHub Pages** (or push any commit to `main`).
5. Once the green checkmark appears, your presentation is live at:  
   **`https://azharuddinmalik.github.io/powerbi-conference-presentation/`**

### Option B — Quick Branch Deploy
1. In **Settings → Pages → Source**, select **Deploy from a branch**.
2. Choose Branch **`main`** and folder **`/ (root)`**, then click **Save**.
3. The root `index.html` will automatically forward visitors to `./PowerBI_Conference_Project/Presentation/index.html`.

---

## Run Locally
```powershell
python -m http.server 8765 --directory "PowerBI_Conference_Project/Presentation"
```
Then open **http://localhost:8765/**.
