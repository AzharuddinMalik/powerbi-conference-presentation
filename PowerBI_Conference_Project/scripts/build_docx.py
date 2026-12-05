"""
Generates a clean, reader-friendly Microsoft Word (.docx) document containing
all 9 Power BI Assignment Questions & Answers, backed by verified JSON data.
"""

import json
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn


ROOT_DIR = Path(__file__).resolve().parents[2]
DATA_PATH = ROOT_DIR / "PowerBI_Conference_Project" / "Presentation" / "data" / "project_data.json"
OUT_DOCX = ROOT_DIR / "PowerBI_Conference_Project" / "Assignment" / "Power_BI_Assignment_Q1_to_Q9_Reading_Guide.docx"

ACCENT_HEX = "0F766E"
HEADER_BG = "0F766E"
ALT_ROW_BG = "F1EFE8"
CODE_BG = "F4F4F5"


def fmt_usd(val: float) -> str:
    return f"-${abs(val):,.2f}" if val < 0 else f"${val:,.2f}"


def set_cell_shading(cell, hex_color: str) -> None:
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    cell._tc.get_or_add_tcPr().append(shading)


def add_styled_table(doc: Document, headers: list[str], rows: list[list[str]], right_align_cols: set[int] | None = None) -> None:
    right_align_cols = right_align_cols or set()
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER

    hdr_cells = table.rows[0].cells
    for idx, text in enumerate(headers):
        hdr_cells[idx].text = ""
        p = hdr_cells[idx].paragraphs[0]
        if idx in right_align_cols:
            p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        run = p.add_run(text)
        run.bold = True
        run.font.size = Pt(9.5)
        run.font.color.rgb = RGBColor(255, 255, 255)
        set_cell_shading(hdr_cells[idx], HEADER_BG)

    for r_idx, row_vals in enumerate(rows):
        row_cells = table.rows[r_idx + 1].cells
        for c_idx, val in enumerate(row_vals):
            row_cells[c_idx].text = ""
            p = row_cells[c_idx].paragraphs[0]
            if c_idx in right_align_cols:
                p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            run = p.add_run(str(val))
            run.font.size = Pt(9.5)
            if r_idx % 2 == 1:
                set_cell_shading(row_cells[c_idx], ALT_ROW_BG)

    doc.add_paragraph()


def add_code_block(doc: Document, code_text: str) -> None:
    tbl = doc.add_table(rows=1, cols=1)
    tbl.style = "Table Grid"
    cell = tbl.rows[0].cells[0]
    set_cell_shading(cell, CODE_BG)
    p = cell.paragraphs[0]
    run = p.add_run(code_text.strip())
    run.font.name = "Consolas"
    run.font.size = Pt(9)
    doc.add_paragraph()


def add_q_heading(doc: Document, title: str, question: str) -> None:
    h = doc.add_heading(title, level=1)
    for run in h.runs:
        run.font.color.rgb = RGBColor.from_string(ACCENT_HEX)
    qp = doc.add_paragraph()
    qrun = qp.add_run(f"Question: {question}")
    qrun.italic = True
    qrun.font.color.rgb = RGBColor(75, 85, 99)


def main() -> None:
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    sup = data["superstore"]
    fin = data["finance"]

    doc = Document()
    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Calibri"
    normal_style.font.size = Pt(11)

    # Title
    title_p = doc.add_heading("Power BI Assignment — Questions & Answers (Q1–Q9)", level=0)
    title_p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    meta = doc.add_paragraph(
        "Author: Eram Khan  |  Reading Edition  |  "
        "Live Interactive Story: https://azharuddinmalik.github.io/powerbi-conference-presentation/"
    )
    meta.runs[0].font.size = Pt(10)
    meta.runs[0].font.color.rgb = RGBColor(92, 99, 112)

    note = doc.add_paragraph(
        "Note: This reading guide presents all 9 questions from Power BI Assignment-Question.docx in plain, "
        "everyday English. All numbers are verified directly from Finance dataset.xlsx (700 rows) and "
        "sample_-_superstore.xlsx (9,994 order rows). No .pbix file or live Box Office Mojo dataset was "
        "supplied in the workspace."
    )
    note.runs[0].font.size = Pt(10)

    # Executive Summary KPI Table
    doc.add_heading("Executive Data Summary", level=2)
    add_styled_table(
        doc,
        ["Dataset", "Records", "Total Sales", "Total Profit", "Profit Margin"],
        [
            [
                "Sample Superstore (2014–2017)",
                f"{sup['meta']['orders_rows']:,} orders",
                fmt_usd(sup["kpis"]["total_sales"]),
                fmt_usd(sup["kpis"]["total_profit"]),
                f"{sup['kpis']['profit_margin_pct']}%",
            ],
            [
                "Finance Dataset (2013–2014)",
                f"{fin['meta']['row_count']:,} rows",
                fmt_usd(fin["kpis"]["total_sales"]),
                fmt_usd(fin["kpis"]["total_profit"]),
                f"{fin['kpis']['profit_margin_pct']}%",
            ],
        ],
        right_align_cols={1, 2, 3, 4},
    )

    # Q1
    add_q_heading(doc, "Q1. Power BI Platform", "What is Power BI and what are the various platforms of Power BI?")
    doc.add_paragraph(
        "Power BI is Microsoft's business analytics tool that turns raw spreadsheets and databases into "
        "interactive visual reports and dashboards. Instead of reading thousands of rows in Excel, "
        "decision-makers can spot trends, find profit leaks, and click filters in seconds."
    )
    add_styled_table(
        doc,
        ["Platform", "Who Uses It", "What It Does"],
        [
            ["Power BI Desktop", "Analysts & Builders", "Free Windows app to import data, clean it (Power Query), write DAX, and design reports."],
            ["Power BI Service (Cloud)", "Teams & Managers", "Web portal (app.powerbi.com) to publish, share, schedule refresh, and build dashboards."],
            ["Power BI Mobile", "Executives on the Go", "iOS, Android, and Windows apps to view live dashboards and receive data alerts."],
            ["Power BI Report Server", "Regulated Orgs", "Self-hosted on-premises server for organizations that cannot store data in the public cloud."],
            ["Power BI Embedded", "Software Developers", "Embeds interactive Power BI charts directly inside custom web portals and apps."],
        ],
    )

    # Q2
    add_q_heading(
        doc,
        "Q2. DAX — Year-over-Year Sales & Growth %",
        "Create a line and clustered column chart and compare this year vs last year's sales along with growth % using DAX (Superstore Dataset).",
    )
    doc.add_paragraph(
        "Using a Date table linked to Orders[Order Date], we create three DAX measures—Total Sales, "
        "Last Year Sales (using SAMEPERIODLASTYEAR), and YoY Sales Growth % (using DIVIDE)—and plot them on "
        "a Line and Clustered Column Chart."
    )
    add_code_block(
        doc,
        "Total Sales = SUM(Orders[Sales])\n"
        "Last Year Sales = CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Date'[Date]))\n"
        "YoY Sales Growth % = DIVIDE([Total Sales] - [Last Year Sales], [Last Year Sales], BLANK())",
    )
    yoy_rows = [
        [
            str(r["year"]),
            fmt_usd(r["sales"]),
            fmt_usd(r["prev_year_sales"]) if r["prev_year_sales"] is not None else "—",
            f"{r['yoy_growth_pct']:+.2f}%" if r["yoy_growth_pct"] is not None else "—",
        ]
        for r in sup["yearly"]
    ]
    add_styled_table(doc, ["Year", "Total Sales", "Last Year Sales", "YoY Growth %"], yoy_rows, {1, 2, 3})

    # Q3
    add_q_heading(
        doc,
        "Q3. Data Modeling — Box Office Mojo Master Table",
        "Import data from 2023 Worldwide Box Office - Box Office Mojo and add the past 3 years of data in Power Query, create a master table, and load only the master table.",
    )
    doc.add_paragraph(
        "Missing Data Note: The external Box Office Mojo web pages (2021–2023) are not bundled in the workspace. "
        "In Power BI Desktop, the exact workflow is:\n"
        "1. Import each year via Get Data -> Web and add a Year column.\n"
        "2. Standardize column names and currency types across all three queries.\n"
        "3. Use Home -> Append Queries -> Append Queries as New to combine them into BoxOffice_Master.\n"
        "4. Right-click each individual year query and uncheck 'Enable load' so only BoxOffice_Master loads into the model."
    )

    # Q4
    add_q_heading(
        doc,
        "Q4. Waterfall Chart — Category-Wise Yearly Analysis",
        "Create the Waterfall Chart to show Category-wise, Yearly Analysis using Superstore Dataset.",
    )
    doc.add_paragraph(
        "A Waterfall Chart shows how each category contributes to yearly totals. Technology leads both sales "
        "and profit, whereas Furniture generates 32.3% of sales but only 6.4% of total profit."
    )
    cat_rows = [
        [c["Category"], fmt_usd(c["Sales"]), fmt_usd(c["Profit"]), f"{int(c['Quantity']):,}"]
        for c in sup["category_totals"]
    ]
    add_styled_table(doc, ["Category", "4-Year Sales", "4-Year Profit", "Units Sold"], cat_rows, {1, 2, 3})

    # Q5
    add_q_heading(
        doc,
        "Q5. Hierarchy — Location-Wise Sales",
        "Create the Hierarchy and rename with Location for Country-State-Region-City-Postal Code and show Location-wise Sales (Superstore Dataset).",
    )
    hc = sup["hierarchy_counts"]
    doc.add_paragraph(
        f"In Power BI, right-click Country -> Create hierarchy, rename it 'Location', and add Region, State, City, "
        f"and Postal Code. This lets users drill down from {hc['countries']} Country -> {hc['regions']} Regions -> "
        f"{hc['states']} States -> {hc['cities']} Cities -> {hc['postal_codes']} Postal Codes on a single visual."
    )
    reg_rows = [[r["Region"], fmt_usd(r["Sales"]), fmt_usd(r["Profit"])] for r in sup["by_region"]]
    add_styled_table(doc, ["Region", "Sales", "Profit"], reg_rows, {1, 2})

    # Q6
    add_q_heading(
        doc,
        "Q6. Bookmarks — Year, Quarter, and Month Views",
        "Create a clustered column chart referring to order date, sales, cogs and profit, then apply bookmarks based on Year, Quarter, and Month (Finance Dataset).",
    )
    doc.add_paragraph(
        "After trimming the leading space in ' Sales', create three clustered column charts (Year, Quarter, Month) "
        "and toggle their visibility using Selection Pane + Bookmarks linked to Year, Quarter, and Month buttons."
    )
    qtr_rows = [
        [q["Quarter"], fmt_usd(q["Sales"]), fmt_usd(q["COGS"]), fmt_usd(q["Profit"])]
        for q in fin["by_quarter"]
    ]
    add_styled_table(doc, ["Quarter (2013–2014)", "Sales", "COGS", "Profit"], qtr_rows, {1, 2, 3})

    # Q7
    add_q_heading(
        doc,
        "Q7. Drill-Through — Region Profit Donut & West Region",
        "Create Donut Chart to show region-wise Profit and drill through to another page with West Region (Superstore Dataset).",
    )
    w = sup["west_drillthrough"]
    doc.add_paragraph(
        f"West leads all regions with {fmt_usd(w['total_profit'])} in profit (37.86% of total Superstore profit) "
        f"on {fmt_usd(w['total_sales'])} in sales. Placing Region in the Drill-through well on a detail page lets "
        f"users right-click the West Donut slice to inspect California ({fmt_usd(w['by_state'][0]['Profit'])}) "
        f"and Washington ({fmt_usd(w['by_state'][1]['Profit'])})."
    )

    # Q8
    add_q_heading(
        doc,
        "Q8. Conditional Formatting — Sub-Category Table",
        "Create a table visual showing Sub-Category-wise Sales, Profit, Quantity, and Discount with conditional formatting rules.",
    )
    doc.add_paragraph(
        "Applying Sales background gradient (red to green), Profit arrows (<0 red, >0 green), Quantity data bars, "
        "and Discount font color scaling reveals three loss-making sub-categories: Tables (-$17,725.48), "
        "Bookcases (-$3,472.56), and Supplies (-$1,189.10)."
    )
    sub_rows = [
        [
            r["sub_category"],
            fmt_usd(r["sales"]),
            f"{'▼' if r['profit'] < 0 else '▲'} {fmt_usd(r['profit'])}",
            f"{r['quantity']:,}",
            f"{r['avg_discount_pct']:.2f}%",
        ]
        for r in sup["sub_category_table"]
    ]
    add_styled_table(doc, ["Sub-Category", "Sales", "Profit", "Quantity", "Avg Discount"], sub_rows, {1, 2, 3, 4})

    # Q9
    add_q_heading(
        doc,
        "Q9. Finance Dashboard",
        "Create the Finance Dashboard and add Navigation, Cards, Charts, Link to the Website and Slicer (Finance Dataset).",
    )
    doc.add_paragraph(
        "The Finance Dashboard combines 4 top KPI cards (Sales $118.73M, COGS $101.83M, Profit $16.89M, "
        "Units Sold 1,125,806), interactive slicers (Year, Country, Segment, Product), page navigation buttons, "
        "a Web URL button, and Segment/Country/Product charts—exposing that Government earns $11.39M in profit "
        "while Enterprise loses -$614,545.62."
    )

    OUT_DOCX.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUT_DOCX)
    print(f"Wrote {OUT_DOCX} ({OUT_DOCX.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
