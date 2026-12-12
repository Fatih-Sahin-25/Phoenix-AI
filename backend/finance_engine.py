from datetime import date, timedelta
from decimal import Decimal, ROUND_HALF_UP
from typing import Iterable

from sqlalchemy.orm import Session

from backend.models import (
    Cost,
    MarketingMetric,
    Order,
    ProductSnapshot,
)


def _round_amount(value: Decimal) -> Decimal:
    return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def _subtotal(values: Iterable[float]) -> Decimal:
    """Round once per period and category before deriving profit."""
    return _round_amount(sum((Decimal(str(value)) for value in values), Decimal(0)))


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

    return summarize_finances(start_date, end_date, *load_records(db, start_date, end_date))


def load_records(db, start, end):
    """Fetch only fields needed by finance, with a half-open date interval."""
    if start > end:
        raise ValueError("Invalid finance period.")
    stop = end + timedelta(days=1)
    return (
        db.query(Order.created_at, Order.total, Order.currency).filter(
            Order.created_at >= start, Order.created_at < stop).all(),
        db.query(ProductSnapshot.captured_at, ProductSnapshot.product_id, ProductSnapshot.cost).filter(
            ProductSnapshot.captured_at >= start, ProductSnapshot.captured_at < stop).all(),
        db.query(Cost.day, Cost.amount, Cost.known, Cost.category).filter(Cost.day >= start, Cost.day < stop).all(),
        db.query(MarketingMetric.day, MarketingMetric.spend, MarketingMetric.known).filter(
            MarketingMetric.day >= start, MarketingMetric.day < stop).all(),
    )


def summarize_finances(start_date, end_date, orders, snapshots, costs, marketing):
    """Use the same rounding and coverage rules for reports and Overview."""
    revenue = _subtotal(
        order.total
        for order in orders
    )

    order_count = len(orders)
    currencies = sorted({order.currency for order in orders})
    currency_supported = all(code == "EUR" for code in currencies)

    # --------------------------------------------------
    # PRODUCT COST
    # --------------------------------------------------

    period_days = (end_date - start_date).days + 1
    if period_days < 1:
        raise ValueError("Invalid finance period.")
    known_product_cost = len({row.captured_at.date() for row in snapshots}) == period_days

    known_product_cost = known_product_cost and all(
        row.cost is not None for row in snapshots
    )
    product_cost = _subtotal(row.cost for row in snapshots if row.cost is not None)

    # --------------------------------------------------
    # OTHER COSTS
    # --------------------------------------------------

    known_other_costs = len({row.day for row in costs}) == period_days and all(
        cost.known
        for cost in costs
    )

    other_costs = _subtotal(
        cost.amount
        for cost in costs
        if cost.known
    )

    # --------------------------------------------------
    # MARKETING
    # --------------------------------------------------

    known_marketing = len({row.day for row in marketing}) == period_days and all(
        metric.known
        and metric.spend is not None
        for metric in marketing
    )

    marketing_spend = _subtotal(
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
            "value": float(revenue) if currency_supported else None,
            "state": "KNOWN" if currency_supported else "UNKNOWN",
        },

        "orders": {
            "value": order_count,
            "state": "KNOWN",
        },

        "product_cost": {
            "value": (
                float(product_cost)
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
            "value": float(marketing_spend) if known_marketing else None,
            "state": (
                "KNOWN"
                if known_marketing
                else "UNKNOWN"
            ),
        },

        "other_costs": {
            "value": float(other_costs) if known_other_costs else None,
            "state": (
                "KNOWN"
                if known_other_costs
                else "UNKNOWN"
            ),
        },

        "total_costs": {
            "value": (
                float(total_costs)
                if total_costs is not None
                else None
            ),
            "state": financial_state,
        },

        "profit": {
            "value": (
                float(profit)
                if profit is not None
                else None
            ),
            "state": financial_state,
        },

        "profit_margin": {
            "value": (
                float(_round_amount(profit_margin))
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
