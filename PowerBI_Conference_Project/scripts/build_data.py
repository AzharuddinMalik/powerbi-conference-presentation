"""
Deterministic data extraction and aggregation script for PowerBI_Conference_Project.
Reads Finance dataset.xlsx and sample_-_superstore.xlsx from the workspace root,
computes verified aggregations for Q2-Q9, and outputs Presentation/data/project_data.json.
"""

import json
from pathlib import Path
import pandas as pd


ROOT_DIR = Path(__file__).resolve().parents[2]
FINANCE_PATH = ROOT_DIR / "Finance dataset.xlsx"
SUPERSTORE_PATH = ROOT_DIR / "sample_-_superstore.xlsx"
OUTPUT_PATH = ROOT_DIR / "PowerBI_Conference_Project" / "Presentation" / "data" / "project_data.json"


def round_dict(d: dict, decimals: int = 2) -> dict:
    return {k: round(float(v), decimals) if isinstance(v, (int, float)) else v for k, v in d.items()}


def build_finance_data() -> dict:
    # Preserve literal "None" in Discount Band instead of parsing as NaN
    df = pd.read_excel(FINANCE_PATH, sheet_name="Sheet1", keep_default_na=False)
    df.columns = [c.strip() for c in df.columns]
    df["Date"] = pd.to_datetime(df["Date"])
    df["Quarter"] = "Qtr " + df["Date"].dt.quarter.astype(str)

    total_sales = round(float(df["Sales"].sum()), 2)
    total_cogs = round(float(df["COGS"].sum()), 2)
    total_profit = round(float(df["Profit"].sum()), 2)
    total_units = round(float(df["Units Sold"].sum()), 2)
    total_gross_sales = round(float(df["Gross Sales"].sum()), 2)
    total_discounts = round(float(df["Discounts"].sum()), 2)
    profit_margin_pct = round((total_profit / total_sales) * 100, 2)

    # Q6: Year, Quarter, Month aggregations
    by_year = (
        df.groupby("Year", as_index=False)[["Sales", "COGS", "Profit", "Units Sold"]]
        .sum()
        .sort_values("Year")
    )
    by_quarter = (
        df.groupby("Quarter", as_index=False)[["Sales", "COGS", "Profit", "Units Sold"]]
        .sum()
        .sort_values("Quarter")
    )
    by_month = (
        df.groupby(["Month Number", "Month Name"], as_index=False)[["Sales", "COGS", "Profit", "Units Sold"]]
        .sum()
        .sort_values("Month Number")
    )

    # Q9: Segment, Country, Product, Discount Band breakdowns
    by_segment = (
        df.groupby("Segment", as_index=False)[["Sales", "COGS", "Profit", "Units Sold"]]
        .sum()
        .sort_values("Sales", ascending=False)
    )
    by_country = (
        df.groupby("Country", as_index=False)[["Sales", "COGS", "Profit", "Units Sold"]]
        .sum()
        .sort_values("Sales", ascending=False)
    )
    by_product = (
        df.groupby("Product", as_index=False)[["Sales", "COGS", "Profit", "Units Sold"]]
        .sum()
        .sort_values("Sales", ascending=False)
    )
    by_discount_band = (
        df.groupby("Discount Band", as_index=False)[["Sales", "COGS", "Profit", "Units Sold"]]
        .sum()
        .sort_values("Sales", ascending=False)
    )

    def records(frame: pd.DataFrame) -> list[dict]:
        out = []
        for row in frame.to_dict(orient="records"):
            out.append(round_dict(row))
        return out

    return {
        "meta": {
            "source_file": "Finance dataset.xlsx",
            "sheet": "Sheet1",
            "row_count": int(len(df)),
            "column_count": int(len(df.columns)),
            "date_min": df["Date"].min().strftime("%Y-%m-%d"),
            "date_max": df["Date"].max().strftime("%Y-%m-%d"),
        },
        "kpis": {
            "total_sales": total_sales,
            "total_cogs": total_cogs,
            "total_profit": total_profit,
            "total_units_sold": total_units,
            "total_gross_sales": total_gross_sales,
            "total_discounts": total_discounts,
            "profit_margin_pct": profit_margin_pct,
        },
        "by_year": records(by_year),
        "by_quarter": records(by_quarter),
        "by_month": records(by_month),
        "by_segment": records(by_segment),
        "by_country": records(by_country),
        "by_product": records(by_product),
        "by_discount_band": records(by_discount_band),
    }


def build_superstore_data() -> dict:
    orders = pd.read_excel(SUPERSTORE_PATH, sheet_name="Orders")
    returns = pd.read_excel(SUPERSTORE_PATH, sheet_name="Returns")
    people = pd.read_excel(SUPERSTORE_PATH, sheet_name="People")

    orders["Order Date"] = pd.to_datetime(orders["Order Date"])
    orders["Order Year"] = orders["Order Date"].dt.year

    total_sales = round(float(orders["Sales"].sum()), 2)
    total_profit = round(float(orders["Profit"].sum()), 2)
    total_quantity = int(orders["Quantity"].sum())
    total_orders = int(orders["Order ID"].nunique())
    total_customers = int(orders["Customer ID"].nunique())
    profit_margin_pct = round((total_profit / total_sales) * 100, 2)

    # Q2: Yearly Sales & YoY Growth %
    yearly = (
        orders.groupby("Order Year", as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values("Order Year")
    )
    yearly["Prev Year Sales"] = yearly["Sales"].shift(1)
    yearly["YoY Growth %"] = ((yearly["Sales"] - yearly["Prev Year Sales"]) / yearly["Prev Year Sales"]) * 100
    yearly_records = []
    for row in yearly.to_dict(orient="records"):
        yearly_records.append({
            "year": int(row["Order Year"]),
            "sales": round(float(row["Sales"]), 2),
            "profit": round(float(row["Profit"]), 2),
            "quantity": int(row["Quantity"]),
            "prev_year_sales": round(float(row["Prev Year Sales"]), 2) if pd.notna(row["Prev Year Sales"]) else None,
            "yoy_growth_pct": round(float(row["YoY Growth %"]), 2) if pd.notna(row["YoY Growth %"]) else None,
        })

    # Q4: Category-wise Yearly Analysis (for Waterfall & Category comparison)
    cat_year = (
        orders.groupby(["Order Year", "Category"], as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values(["Order Year", "Category"])
    )
    cat_totals = (
        orders.groupby("Category", as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values("Sales", ascending=False)
    )

    # Q5: Location Hierarchy (Country -> Region -> State -> City -> Postal Code)
    by_region = (
        orders.groupby("Region", as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values("Profit", ascending=False)
    )
    by_state_top10 = (
        orders.groupby(["Region", "State"], as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values("Sales", ascending=False)
        .head(10)
    )
    by_city_top10 = (
        orders.groupby(["Region", "State", "City"], as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values("Sales", ascending=False)
        .head(10)
    )
    hierarchy_counts = {
        "countries": int(orders["Country"].nunique()),
        "regions": int(orders["Region"].nunique()),
        "states": int(orders["State"].nunique()),
        "cities": int(orders["City"].nunique()),
        "postal_codes": int(orders["Postal Code"].nunique()),
    }

    # Q7: West Region Drill-Through details
    west_df = orders[orders["Region"] == "West"]
    west_by_state = (
        west_df.groupby("State", as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values("Profit", ascending=False)
    )
    west_by_category = (
        west_df.groupby("Category", as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values("Profit", ascending=False)
    )
    west_by_subcat = (
        west_df.groupby("Sub-Category", as_index=False)[["Sales", "Profit", "Quantity"]]
        .sum()
        .sort_values("Profit", ascending=False)
    )

    # Q8: Sub-Category table (Sales, Profit, Quantity, Avg Discount)
    subcat = (
        orders.groupby("Sub-Category", as_index=False)
        .agg(
            Sales=("Sales", "sum"),
            Profit=("Profit", "sum"),
            Quantity=("Quantity", "sum"),
            Avg_Discount=("Discount", "mean"),
        )
        .sort_values("Sales", ascending=False)
    )
    subcat_records = []
    for row in subcat.to_dict(orient="records"):
        subcat_records.append({
            "sub_category": row["Sub-Category"],
            "sales": round(float(row["Sales"]), 2),
            "profit": round(float(row["Profit"]), 2),
            "quantity": int(row["Quantity"]),
            "avg_discount_pct": round(float(row["Avg_Discount"]) * 100, 2),
        })

    def records(frame: pd.DataFrame) -> list[dict]:
        return [round_dict(r) for r in frame.to_dict(orient="records")]

    return {
        "meta": {
            "source_file": "sample_-_superstore.xlsx",
            "orders_rows": int(len(orders)),
            "returns_rows": int(len(returns)),
            "people_rows": int(len(people)),
            "date_min": orders["Order Date"].min().strftime("%Y-%m-%d"),
            "date_max": orders["Order Date"].max().strftime("%Y-%m-%d"),
        },
        "kpis": {
            "total_sales": total_sales,
            "total_profit": total_profit,
            "total_quantity": total_quantity,
            "total_orders": total_orders,
            "total_customers": total_customers,
            "profit_margin_pct": profit_margin_pct,
        },
        "yearly": yearly_records,
        "category_yearly": records(cat_year),
        "category_totals": records(cat_totals),
        "hierarchy_counts": hierarchy_counts,
        "by_region": records(by_region),
        "top10_states": records(by_state_top10),
        "top10_cities": records(by_city_top10),
        "west_drillthrough": {
            "total_sales": round(float(west_df["Sales"].sum()), 2),
            "total_profit": round(float(west_df["Profit"].sum()), 2),
            "total_quantity": int(west_df["Quantity"].sum()),
            "by_state": records(west_by_state),
            "by_category": records(west_by_category),
            "by_sub_category": records(west_by_subcat),
        },
        "sub_category_table": subcat_records,
        "people": people.to_dict(orient="records"),
    }


def main() -> None:
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "finance": build_finance_data(),
        "superstore": build_superstore_data(),
    }
    OUTPUT_PATH.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Wrote {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
