from datetime import date

from sqlalchemy.orm import Session

from backend.demo import data_mode
from backend.intelligence import analyze
from backend.finance_engine import calculate_finances
from backend.product_engine import calculate_product_scores


def generate_daily_report(
    db: Session,
    report_date: date | None = None,
    *,
    finance: dict | None = None,
):
    if report_date is None:
        report_date = date.today()

    finance = finance or calculate_finances(
        db,
        start_date=report_date,
        end_date=report_date,
    )

    products = calculate_product_scores(db)

    ranked_products = sorted(
        products,
        key=lambda product: (
            product["investment_score"] is not None,
            product["investment_score"] or 0,
        ),
        reverse=True,
    )

    top_products = [
        product
        for product in ranked_products
        if product.get("status") == "SCALE"
    ]

    watch_products = [
        product
        for product in ranked_products
        if product.get("status") == "WATCH"
    ]

    risk_products = [
        product
        for product in ranked_products
        if product.get("status")
        == "STOP / REPLACE"
    ]

    lines = []

    lines.append(
        "PHOENIX DAILY REPORT"
    )

    lines.append(
        f"Date: {report_date.isoformat()}"
    )

    lines.append("")
    lines.append("BUSINESS")
    revenue = finance["revenue"]["value"]
    lines.append(f"Revenue: {revenue:.2f}" if revenue is not None else "Revenue: DATA REQUIRED")

    lines.append(
        f"Orders: "
        f"{finance['orders']['value']}"
    )

    for name, label, suffix in (("profit", "Profit", ""), ("profit_margin", "Profit Margin", "%")):
        value = finance[name]["value"]
        display = f"{value:.2f}{suffix}" if value is not None else "DATA REQUIRED"
        lines.append(f"{label}: {display}")

    lines.append("")
    lines.append("TOP PRODUCTS")

    if top_products:

        for product in top_products[:5]:

            lines.append(
                f"- {product['product']} "
                f"(Investment Score "
                f"{product['investment_score']})"
            )

    else:

        lines.append(
            "No product currently qualifies."
        )

    lines.append("")
    lines.append("PRODUCTS TO WATCH")

    if watch_products:

        for product in watch_products[:5]:

            score = product["phoenix_score"]
            detail = f"Phoenix Score {score}" if score is not None else "DATA REQUIRED"
            lines.append(f"- {product['product']} ({detail})")

    else:

        lines.append(
            "None."
        )

    lines.append("")
    lines.append("PRODUCTS AT RISK")

    if risk_products:

        for product in risk_products[:5]:

            lines.append(
                f"- {product['product']} "
                f"(Phoenix Score "
                f"{product['phoenix_score']})"
            )

    else:

        lines.append(
            "None."
        )

    lines.append("")
    lines.append("FINANCE")

    if finance["profit"]["state"] == "KNOWN":

        lines.append(
            f"Total Costs: "
            f"{finance['total_costs']['value']:.2f}"
        )

    else:

        lines.append(
            "Total Costs: DATA REQUIRED"
        )

    lines.append(
        "Cash: DATA REQUIRED"
    )

    lines.append(
        "Tax Reserve: DATA REQUIRED"
    )

    lines.append(
        "Liabilities: DATA REQUIRED"
    )

    lines.append(
        "Available Capital: DATA REQUIRED"
    )

    lines.append("")
    lines.append(
        "PHOENIX RECOMMENDATIONS"
    )

    mode = data_mode(db)
    intelligence = analyze(finance, ranked_products, mode)
    for signal in intelligence["signals"][:5]:
        lines.append(f"[{signal['level']}] {signal['title']}: {signal['body']} {signal['review']}")
    if not intelligence["signals"]:
        lines.append("No rules triggered.")

    lines.append("")
    lines.append("ALERTS")

    if risk_products:

        lines.append(
            "Critical: Products require "
            "further investigation."
        )

    elif not ranked_products or any(p["phoenix_score"] is None for p in ranked_products):
        lines.append("Product risk assessment incomplete.")
    else:
        lines.append("No critical product signals detected.")

    return {
        "date": report_date.isoformat(),
        "finance": finance,
        "products": ranked_products,
        "report": "\n".join(lines),
        "mode": mode,
        "intelligence": intelligence,
    }
