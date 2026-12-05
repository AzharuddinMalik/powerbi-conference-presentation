# Power BI Assignment — Complete Answers (Questions 1–9)

**Prepared for:** Eram Khan  
**Source Assignment:** `Power BI Assignment-Question.docx` *(contains 9 questions: Q1–Q9)*  
**Source Datasets:** `Finance dataset.xlsx` (700 rows, Sep 2013 – Dec 2014) & `sample_-_superstore.xlsx` (9,994 order rows, 2014 – 2017)

> **Transparency Note:** No `.pbix` Power BI workbook is present in the workspace, and the external Box Office Mojo web pages referenced in Q3 are not bundled locally. Every number reported below is directly computed from the supplied Excel datasets via `PowerBI_Conference_Project/scripts/build_data.py` (`PowerBI_Conference_Project/Presentation/data/project_data.json`).

---

## Q1. Power BI Platform
**Question:** *What is Power BI and what are the various platforms of Power BI?*

### Plain-English Answer
**Power BI** is Microsoft's business analytics tool that turns raw spreadsheets and databases into interactive visual reports and dashboards. Instead of reading thousands of rows in Excel, decision-makers can see trends, spot problems, and click filters to explore the data in seconds.

### The Main Power BI Platforms
| Platform | Who Uses It | What It Does |
| :--- | :--- | :--- |
| **Power BI Desktop** | Analysts & Report Builders | Free Windows app used to connect to data, clean it (Power Query), build calculations (DAX), and design report pages. |
| **Power BI Service (Cloud)** | Teams & Managers | Web-based portal (`app.powerbi.com`) where reports are published, shared, scheduled for auto-refresh, and combined into dashboards. |
| **Power BI Mobile** | Executives on the Go | iOS, Android, and Windows apps for viewing live dashboards, receiving data alerts, and annotating charts from a phone or tablet. |
| **Power BI Report Server** | Regulated / On-Premises Orgs | Self-hosted server inside a company's own network for organizations that cannot store data in the public cloud. |
| **Power BI Embedded** | Software Developers | Lets companies place interactive Power BI charts directly inside their own customer portals or web apps. |

---

## Q2. DAX — Year-over-Year Sales & Growth %
**Question:** *Create a line and clustered column chart and compare this year vs last year's sales along with growth % using DAX? Refer superstore dataset.*

### Plain-English Answer
To compare each year's sales against the previous year—and see the percentage growth—we create three simple **DAX** (Data Analysis Expressions) formulas on a **Date** table linked to `Orders[Order Date]`:

```dax
Total Sales = SUM(Orders[Sales])

Last Year Sales =
CALCULATE(
    [Total Sales],
    SAMEPERIODLASTYEAR('Date'[Date])
)

YoY Sales Growth % =
DIVIDE(
    [Total Sales] - [Last Year Sales],
    [Last Year Sales],
    BLANK()
)
```

### How the Visual Works
- **Visual Type:** Line and Clustered Column Chart
- **X-Axis:** `Year` (2014–2017)
- **Column Y-Axis:** `Total Sales` and `Last Year Sales` (side-by-side bars)
- **Line Y-Axis:** `YoY Sales Growth %` (trend line showing the % jump or dip)

### Verified Results (`sample_-_superstore.xlsx`)
| Year | Total Sales | Last Year Sales | YoY Growth % | Plain-English Takeaway |
| :---: | :---: | :---: | :---: | :--- |
| **2014** | $484,247.50 | — | — | Baseline year (no prior year in dataset). |
| **2015** | $470,532.51 | $484,247.50 | **-2.83%** | Slight dip of $13,714.99 compared to 2014. |
| **2016** | $609,205.60 | $470,532.51 | **+29.47%** | Strong rebound (+$138,673.09). |
| **2017** | $733,215.26 | $609,205.60 | **+20.36%** | Continued double-digit growth (+$124,009.66). |

---

## Q3. Data Modeling — Box Office Mojo (Master Table)
**Question:** *Import data from 2023 Worldwide Box Office - Box Office Mojo and add the past 3 years of data in the Power Query editor, create a master table of the past 3 years of data, and load only master data in the Power BI query editor or Power BI desktop?*

> **Missing Data Note:** The external Box Office Mojo web pages (2020–2023) are not included in the workspace files. Below is the exact Power Query workflow to build this in Power BI Desktop.

### Plain-English Answer
When you have separate yearly tables (e.g., 2021, 2022, 2023) with the same columns, you should **stack them into one Master Table** in Power Query and **turn off loading** for the individual yearly tables. That keeps your Power BI model clean, fast, and free of duplicate tables.

### Step-by-Step Power Query Workflow
1. **Import Each Year from Web:** Go to **Get Data → Web**, paste the Box Office Mojo Worldwide URL for each year (2023, 2022, 2021), and select the main rankings table.
2. **Standardize Columns:** In each query, add a custom `Year` column (e.g., `2023`, `2022`, `2021`), clean currency symbols (`$`, `,`), and ensure identical column names and data types across all three queries.
3. **Create the Master Table:** Use **Home → Append Queries → Append Queries as New**, select **Three or more tables**, and combine all yearly queries into one query named `BoxOffice_Master`.
4. **Load Only the Master Table:** In the **Queries** pane on the left, **right-click each individual year query** (`2021`, `2022`, `2023`) and **uncheck "Enable load"**. Keep **Enable load** checked *only* on `BoxOffice_Master`, then click **Close & Apply**.

---

## Q4. Waterfall Chart — Category-Wise Yearly Analysis
**Question:** *Create the Waterfall Chart to show Category-wise, Yearly Analysis using Superstore Dataset.*

### Plain-English Answer
A **Waterfall Chart** shows how a total builds up step by step—highlighting which categories add the most value and whether any category pulls performance down.

### Setup in Power BI
- **Visual Type:** Waterfall Chart
- **Category:** `Order Date (Year)` (2014–2017)
- **Breakdown:** `Category` (`Technology`, `Furniture`, `Office Supplies`)
- **Y-Axis:** `SUM(Orders[Sales])` (and a companion view for `Profit`)

### Verified Results (`sample_-_superstore.xlsx`)
| Category | 2014 Sales | 2015 Sales | 2016 Sales | 2017 Sales | 4-Year Total Sales | 4-Year Total Profit |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Technology** | $175,278.23 | $162,780.81 | $226,364.18 | $271,730.81 | **$836,154.03** | **$145,454.95** |
| **Furniture** | $157,192.85 | $170,518.24 | $198,901.44 | $215,387.27 | **$741,999.80** | **$18,451.27** |
| **Office Supplies** | $151,776.41 | $137,233.46 | $183,939.98 | $246,097.18 | **$719,047.03** | **$122,490.80** |
| **Total** | **$484,247.50** | **$470,532.51** | **$609,205.60** | **$733,215.26** | **$2,297,200.86** | **$286,397.02** |

**Key Insight:** While **Furniture** generates 32.3% of total sales ($742K), it produces only **6.4% of total profit** ($18.45K)—a critical margin warning that a profit-focused waterfall immediately exposes.

---

## Q5. Hierarchy — Location-Wise Sales
**Question:** *Create the Hierarchy and rename with Location for Country-State-Region-City-Postal Code and Show the Location wise Sales using Superstore Dataset.*

### Plain-English Answer
A **Hierarchy** groups geographic levels together into one folder so a viewer can click **Drill Down** on a single chart—starting at the Country level and zooming into Region, State, City, and Postal Code without switching pages.

### Setup in Power BI
1. In the **Data** pane, right-click `Country` → **Create hierarchy**, and rename it **`Location`**.
2. Drag `Region`, `State`, `City`, and `Postal Code` into the `Location` hierarchy in order:  
   `Country (1) → Region (4) → State (49) → City (531) → Postal Code (631)`.
3. Place `Location` on the Y-Axis (or Location field of a Map) and `SUM(Sales)` on the X-Axis of a Bar Chart.

### Verified Results (`sample_-_superstore.xlsx`)
- **Top Regions by Sales:**
  1. **West:** $725,457.82
  2. **East:** $678,781.24
  3. **Central:** $501,239.89
  4. **South:** $391,721.91
- **Top 5 States by Sales:** California ($457,687.63), New York ($310,876.27), Texas ($170,188.05), Washington ($138,641.27), Pennsylvania ($116,511.91).

---

## Q6. Bookmarks — Year, Quarter, and Month Views
**Question:** *Create a clustered column chart referring to the order date, sales, cogs and profit, then apply bookmarks based on date Year, Quarter, and Month using Finance Dataset.*

### Plain-English Answer
**Bookmarks** save the exact state of a report page. By creating three stacked clustered column charts (one by **Year**, one by **Quarter**, one by **Month**) and toggling their visibility with **Year / Quarter / Month** buttons, the audience can switch time views with one click—just like the reference screenshot in the assignment document.

### Setup in Power BI
1. **Clean Header Note:** In `Finance dataset.xlsx`, trim the leading space on `' Sales'` in Power Query so it is named `Sales`.
2. Create three Clustered Column Charts using `Sales`, `COGS`, and `Profit`:
   - Chart 1: X-Axis = `Year`
   - Chart 2: X-Axis = `Quarter` (derived from `Date`)
   - Chart 3: X-Axis = `Month Name` (sorted by `Month Number`)
3. Open **View → Selection** and **View → Bookmarks**, show only one chart per bookmark (`BM_Year`, `BM_Quarter`, `BM_Month`), and link three buttons (`Year`, `Quarter`, `Month`) via **Action → Bookmark**.

### Verified Results (`Finance dataset.xlsx`)
- **By Year:**
  - **2013 (Sep–Dec):** Sales `$26,415,255.51` | COGS `$22,536,791.00` | Profit `$3,878,464.51`
  - **2014 (Jan–Dec):** Sales `$92,311,094.75` | COGS `$79,295,857.00` | Profit `$13,015,237.75`
- **By Quarter (2013–2014 Combined):**
  - **Qtr 1:** Sales `$19,492,152.94` | COGS `$16,859,710.00` | Profit `$2,632,442.94`
  - **Qtr 2:** Sales `$22,693,879.95` | COGS `$19,461,501.50` | Profit `$3,232,378.45`
  - **Qtr 3:** Sales `$24,850,239.87` | COGS `$21,348,572.50` | Profit `$3,501,667.37`
  - **Qtr 4:** Sales `$51,690,077.50` | COGS `$44,162,864.00` | Profit `$7,527,213.50`

---

## Q7. Drill-Through — Region Profit Donut & West Region Page
**Question:** *Create Donut Chart to Show region wise Profit and Drill through the other page with West Region using Superstore Dataset.*

### Plain-English Answer
A **Donut Chart** shows each region's share of total profit. **Drill-through** lets a user right-click the **West** slice and jump straight to a dedicated detail page that is automatically filtered to show only West Region states and products.

### Verified Region Profit (`sample_-_superstore.xlsx`)
| Region | Profit | Share of Total Profit | Sales |
| :--- | :---: | :---: | :---: |
| **West** | **$108,418.45** | **37.86%** | $725,457.82 |
| **East** | $91,522.78 | 31.96% | $678,781.24 |
| **South** | $46,749.43 | 16.32% | $391,721.91 |
| **Central** | $39,706.36 | 13.86% | $501,239.89 |
| **Total** | **$286,397.02** | **100.00%** | **$2,297,200.86** |

### West Region Drill-Through Highlights
- **Top States in West:** California (`$76,381.39` profit), Washington (`$33,402.65` profit), Nevada (`$3,316.77` profit).
- **Top Profitable Sub-Categories in West:** Copiers (`$19,327.24`), Accessories (`$16,484.60`), Binders (`$16,096.80`).
- **Loss-Making Sub-Categories in West:** Bookcases (`-$1,646.51`), Machines (`-$618.93`).

---

## Q8. Conditional Formatting — Sub-Category Table
**Question:** *Using Superstore Dataset, create a table visual to show the Subcategory Wise Sales Profit Quantity Discount and Apply Conditional Formatting based on the below condition:*
- *Sales: Apply background color with lowest in red and highest in green.*
- *Profit: Use arrow icons, red for profit < 0 and green for profit > 0.*
- *Quantity: Apply data bars.*
- *Discount: Set font color to red for lowest and green for highest.*

### Plain-English Answer
**Conditional formatting** turns a plain numbers table into a visual heatmap—so anyone can spot top sellers, losing products, high-volume items, and discount patterns in one glance.

### Verified Sub-Category Table (All 17 Sub-Categories, `sample_-_superstore.xlsx`)
| Sub-Category | Sales *(Bg: Red→Green)* | Profit *(Arrow: <0 Red, >0 Green)* | Quantity *(Data Bar)* | Avg Discount *(Font: Low Red→High Green)* |
| :--- | :---: | :---: | :---: | :---: |
| **Phones** | $330,007.05 | $44,515.73 (▲ Green) | 3,289 | 15.46% |
| **Chairs** | $328,449.10 | $26,590.17 (▲ Green) | 2,356 | 17.02% |
| **Storage** | $223,843.61 | $21,278.83 (▲ Green) | 3,158 | 7.47% |
| **Tables** | $206,965.53 | **-$17,725.48 (▼ Red)** | 1,241 | 26.13% |
| **Binders** | $203,412.73 | $30,221.76 (▲ Green) | 5,974 | 37.23% |
| **Machines** | $189,238.63 | $3,384.76 (▲ Green) | 440 | 30.61% |
| **Accessories** | $167,380.32 | $41,936.64 (▲ Green) | 2,976 | 7.85% |
| **Copiers** | $149,528.03 | $55,617.82 (▲ Green) | 234 | 16.18% |
| **Bookcases** | $114,880.00 | **-$3,472.56 (▼ Red)** | 868 | 21.11% |
| **Appliances** | $107,532.16 | $18,138.01 (▲ Green) | 1,729 | 16.65% |
| **Furnishings** | $91,705.16 | $13,059.14 (▲ Green) | 3,563 | 13.83% |
| **Paper** | $78,479.21 | $34,053.57 (▲ Green) | 5,178 | 7.49% |
| **Supplies** | $46,673.54 | **-$1,189.10 (▼ Red)** | 647 | 7.68% |
| **Art** | $27,118.79 | $6,527.79 (▲ Green) | 3,000 | 7.49% |
| **Envelopes** | $16,476.40 | $6,964.18 (▲ Green) | 906 | 8.03% |
| **Labels** | $12,486.31 | $5,546.25 (▲ Green) | 1,400 | 6.87% |
| **Fasteners** | $3,024.28 | $949.52 (▲ Green) | 914 | 8.20% |

**Key Insight:** Three sub-categories—**Tables** (-$17,725.48), **Bookcases** (-$3,472.56), and **Supplies** (-$1,189.10)—are losing money despite strong sales volume.

---

## Q9. Finance Dashboard
**Question:** *Create the Finance Dashboard and add Navigation, Cards, Charts, Link to the Website and Slicer (Using Finance Dataset).*

### Plain-English Answer
The **Finance Dashboard** brings together high-level KPI cards, interactive slicers, breakdown charts, page navigation buttons, and an external web link button on one executive screen.

### Verified Finance KPIs (`Finance dataset.xlsx`)
- **Total Sales:** `$118,726,350.26`
- **Total COGS:** `$101,832,648.00`
- **Total Profit:** `$16,893,702.26` (**14.23%** Profit Margin)
- **Total Units Sold:** `1,125,806`

### Key Breakdowns for Dashboard Charts
- **By Segment:** `Government` leads profit (`$11.39M`), followed by `Small Business` (`$4.14M`), `Channel Partners` (`$1.32M`), and `Midmarket` (`$0.66M`). **`Enterprise` is unprofitable (`-$614,545.62`)** because COGS (`$20.23M`) exceeded Sales (`$19.61M`).
- **By Country:** Top Sales = `United States of America` (`$25.03M`); Top Profit = `France` (`$3.78M`), followed by `Germany` (`$3.68M`) and `Canada` (`$3.53M`).
- **By Product:** `Paseo` is #1 in both Sales (`$33.01M`) and Profit (`$4.80M`), followed by `VTT` (`$20.51M` sales / `$3.03M` profit).

### Required Interactive Elements
1. **Navigation:** Page Navigator or Bookmark buttons to move between Overview, Time Analysis (Q6), and Details.
2. **KPI Cards:** 4 top cards (`Sales`, `COGS`, `Profit`, `Units Sold`).
3. **Slicers:** `Year` (2013, 2014), `Country`, `Segment`, and `Product`.
4. **Link to Website:** A button/shape with **Action → Web URL** pointing to the company/data portal.
