from datetime import date

from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.models import (
    Cost,
    MarketingMetric,
    Order,
    ProductSnapshot,
)


def calculate_finances(
    db: Session,
    start_date: date | None = None,
    end_date: date | None = None,
):
    """Compute period totals only when every day has explicit cost coverage."""
    if start_date is None:
        start_date = date.today()

    if end_date is None:
        end_date = date.today()

    # --------------------------------------------------
    # REVENUE
    # --------------------------------------------------

    orders = (
        db.query(Order)
        .filter(
            func.date(Order.created_at)
            >= start_date,
            func.date(Order.created_at)
            <= end_date,
        )
        .all()
    )

    revenue = sum(
        order.total
        for order in orders
    )

    order_count = len(orders)
    currencies = sorted({order.currency for order in orders})
    currency_supported = all(code == "EUR" for code in currencies)

    # --------------------------------------------------
    # PRODUCT COST
    # --------------------------------------------------

    snapshots = (
        db.query(ProductSnapshot)
        .filter(
            func.date(
                ProductSnapshot.captured_at
            ) >= start_date,
            func.date(
                ProductSnapshot.captured_at
            ) <= end_date,
        )
        .all()
    )

    period_days = (end_date - start_date).days + 1
    if period_days < 1:
        raise ValueError("Invalid finance period.")
    known_product_cost = len({row.captured_at.date() for row in snapshots}) == period_days

    product_cost = 0.0

    for snapshot in snapshots:

        if snapshot.cost is None:
            known_product_cost = False
            continue

        product_cost += snapshot.cost

    # --------------------------------------------------
    # OTHER COSTS
    # --------------------------------------------------

    costs = (
        db.query(Cost)
        .filter(
            Cost.day >= start_date,
            Cost.day <= end_date,
        )
        .all()
    )

    known_other_costs = len({row.day for row in costs}) == period_days and all(
        cost.known
        for cost in costs
    )

    other_costs = sum(
        cost.amount
        for cost in costs
        if cost.known
    )

    # --------------------------------------------------
    # MARKETING
    # --------------------------------------------------

    marketing = (
        db.query(MarketingMetric)
        .filter(
            MarketingMetric.day >= start_date,
            MarketingMetric.day <= end_date,
        )
        .all()
    )

    known_marketing = len({row.day for row in marketing}) == period_days and all(
        metric.known
        and metric.spend is not None
        for metric in marketing
    )

    marketing_spend = sum(
        metric.spend
        for metric in marketing
        if metric.known
        and metric.spend is not None
    )

    # --------------------------------------------------
    # FINANCIAL STATE
    # --------------------------------------------------

    known_costs = (
        known_product_cost
        and known_other_costs
        and known_marketing
    )

    if known_costs and currency_supported:

        total_costs = (
            product_cost
            + other_costs
            + marketing_spend
        )

        profit = (
            revenue
            - total_costs
        )

        profit_margin = (
            (profit / revenue) * 100
            if revenue > 0
            else None
        )

        financial_state = "KNOWN"

    else:

        total_costs = None
        profit = None
        profit_margin = None

        financial_state = "UNKNOWN"

    return {
        "currencies": currencies,
        "currency_supported": currency_supported,
        "period": {
            "start": start_date.isoformat(),
            "end": end_date.isoformat(),
        },

        "revenue": {
            "value": round(revenue, 2) if currency_supported else None,
            "state": "KNOWN" if currency_supported else "UNKNOWN",
        },

        "orders": {
            "value": order_count,
            "state": "KNOWN",
        },

        "product_cost": {
            "value": (
                round(product_cost, 2)
                if known_product_cost
                else None
            ),
            "state": (
                "KNOWN"
                if known_product_cost
                else "UNKNOWN"
            ),
        },

        "marketing_spend": {
            "value": round(marketing_spend, 2) if known_marketing else None,
            "state": (
                "KNOWN"
                if known_marketing
                else "UNKNOWN"
            ),
        },

        "other_costs": {
            "value": round(other_costs, 2) if known_other_costs else None,
            "state": (
                "KNOWN"
                if known_other_costs
                else "UNKNOWN"
            ),
        },

        "total_costs": {
            "value": (
                round(total_costs, 2)
                if total_costs is not None
                else None
            ),
            "state": financial_state,
        },

        "profit": {
            "value": (
                round(profit, 2)
                if profit is not None
                else None
            ),
            "state": financial_state,
        },

        "profit_margin": {
            "value": (
                round(profit_margin, 2)
                if profit_margin is not None
                else None
            ),
            "state": "KNOWN" if profit_margin is not None else "UNKNOWN",
        },

        "data_quality": {
            "state": financial_state,
            "missing": [
                item
                for item, available in [
                    ("currency", currency_supported),
                    (
                        "product_cost",
                        known_product_cost,
                    ),
                    (
                        "other_costs",
                        known_other_costs,
                    ),
                    (
                        "marketing_spend",
                        known_marketing,
                    ),
                ]
                if not available
            ],
        },
    }
