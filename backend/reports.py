from datetime import date

from sqlalchemy.orm import Session

from backend.finance_engine import calculate_finances
from backend.product_engine import calculate_product_scores


def generate_daily_report(
    db: Session,
    report_date: date | None = None,
):
    if report_date is None:
        report_date = date.today()

    finance = calculate_finances(
        db,
        start_date=report_date,
        end_date=report_date,
    )

    products = calculate_product_scores(db)

    ranked_products = sorted(
        products,
        key=lambda product: product.get(
            "investment_score",
            0,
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
    lines.append(
        f"Revenue: "
        f"{finance['revenue']['value']:.2f}"
    )

    lines.append(
        f"Orders: "
        f"{finance['orders']['value']}"
    )

    if finance["profit"]["state"] == "KNOWN":

        lines.append(
            f"Profit: "
            f"{finance['profit']['value']:.2f}"
        )

        lines.append(
            f"Profit Margin: "
            f"{finance['profit_margin']['value']:.2f}%"
        )

    else:

        lines.append(
            "Profit: DATA REQUIRED"
        )

        lines.append(
            "Profit Margin: DATA REQUIRED"
        )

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

    if ranked_products:

        best = ranked_products[0]

        lines.append(
            f"Investigate "
            f"{best['product']} next. "
            f"Investment Score: "
            f"{best.get('investment_score', 0)}"
        )

    else:

        lines.append(
            "Not enough data."
        )

    lines.append("")
    lines.append("ALERTS")

    if risk_products:

        lines.append(
            "Critical: Products require "
            "further investigation."
        )

    else:

        lines.append(
            "No critical problems detected."
        )

    return {
        "date": report_date.isoformat(),
        "finance": finance,
        "products": ranked_products,
        "report": "\n".join(lines),
        "mode": "DEMO MODE",
    }
