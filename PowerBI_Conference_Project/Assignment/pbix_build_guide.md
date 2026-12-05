# Step-by-Step `.pbix` Workbook Build Guide (Power BI Desktop)

> **Why a `.pbix` file must be saved in Power BI Desktop:**  
> A `.pbix` file contains Microsoft's proprietary binary VertiPaq `DataModel` and cannot be validly generated without **Power BI Desktop** (`PBIDesktop.exe` is not installed on this machine). Follow this exact 10-minute blueprint in Power BI Desktop to build and save your single submission `.pbix` workbook.

---

## Step 1 — Load & Clean Both Excel Datasets
1. Open **Power BI Desktop** → **Get Data → Excel Workbook**.
2. Load `sample_-_superstore.xlsx` → select **`Orders`**, **`Returns`**, and **`People`** → **Transform Data**.
3. Load `Finance dataset.xlsx` → select **`Sheet1`** → rename query to **`Finance`**.
4. In **`Finance`**, rename the column `' Sales'` (with leading space) to **`Sales`**, and add a Quarter column:
   - **Add Column → Date → Quarter → Quarter of Year** (or Custom Column `"Qtr " & Text.From(Date.QuarterOfYear([Date]))`).
5. Click **Close & Apply**.

---

## Step 2 — Create a Date Table & DAX Measures (For Q2)
1. **Modeling → New Table**:
   ```dax
   Date = CALENDAR(DATE(2014, 1, 1), DATE(2017, 12, 31))
   ```
2. In **Model view**, drag `Date[Date]` to `Orders[Order Date]` (1-to-many).
3. Create these measures on `Orders`:
   ```dax
   Total Sales = SUM(Orders[Sales])
   Last Year Sales = CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Date'[Date]))
   YoY Sales Growth % = DIVIDE([Total Sales] - [Last Year Sales], [Last Year Sales], BLANK())
   Total Profit = SUM(Orders[Profit])
   ```

---

## Step 3 — Build Each Assignment Page (Single `.pbix` Workbook)

| Page Name | Question | Visual & Exact Fields |
| :--- | :--- | :--- |
| **Q1_Platforms** | Q1 | Text card / SVG summary of Power BI Desktop, Service, Mobile, Report Server, Embedded. |
| **Q2_YoY_DAX** | Q2 | **Line and Clustered Column Chart:** X-axis = `Date[Date] (Year)`, Column Y-axis = `[Total Sales]`, `[Last Year Sales]`, Line Y-axis = `[YoY Sales Growth %]`. |
| **Q3_BoxOffice** | Q3 | **Get Data → Web** (Box Office Mojo 2021, 2022, 2023) → **Append Queries as New** (`BoxOffice_Master`) → right-click 2021/2022/2023 queries and uncheck **Enable load**. |
| **Q4_Waterfall** | Q4 | **Waterfall Chart:** Category = `Orders[Order Date] (Year)`, Breakdown = `Orders[Category]`, Y-axis = `[Total Sales]`. |
| **Q5_Location** | Q5 | Right-click `Orders[Country]` → **Create hierarchy** → rename **`Location`** → add `Region`, `State`, `City`, `Postal Code`. Plot `Location` vs `[Total Sales]` in a Bar Chart. |
| **Q6_Bookmarks** | Q6 | Stack 3 Clustered Column Charts (`Sales`, `COGS`, `Profit` by `Year`, `Quarter`, `Month Name`). Use **Selection** + **Bookmarks** (`BM_Year`, `BM_Quarter`, `BM_Month`) + 3 Action buttons. |
| **Q7_Region_Donut** | Q7 | **Donut Chart:** Legend = `Orders[Region]`, Values = `[Total Profit]`. |
| **Q7_West_Detail** | Q7 (Drill) | Add `Orders[Region]` to **Drill through** well. Show `State` & `Sub-Category` profit breakdown. Right-click **West** on `Q7_Region_Donut` → **Drill through**. |
| **Q8_Cond_Format** | Q8 | **Table:** `Sub-Category`, `Sales` (Background color: Red low → Green high), `Profit` (Icons: ▼ Red `< 0`, ▲ Green `> 0`), `Quantity` (Data bars), `Discount` (Font color: Red low → Green high). |
| **Q9_Finance_Dash** | Q9 | 4 KPI Cards (`Sales`, `COGS`, `Profit`, `Units Sold`), Segment/Country/Product charts, Slicers (`Year`, `Country`, `Segment`, `Product`), Page Navigator, and Web URL button. |

---

## Step 4 — Save & Submit
Save as **`Eram_Khan_PowerBI_Assignment.pbix`** via **File → Save As**.
