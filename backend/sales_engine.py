"""Read-only sales totals over seven stored calendar dates."""
from collections import defaultdict
from datetime import date, datetime, timedelta
from decimal import Decimal

from sqlalchemy.orm import Session

from backend.demo import data_mode
from backend.finance_engine import _round_amount, _subtotal
from backend.models import Order, OrderItem, Product, ProductSnapshot


def _products(db, start, stop, orders, demo):
    """Only rank products when line amounts reconcile with the order totals."""
    totals = defaultdict(Decimal)
    labels = {}
    units = defaultdict(int)
    amounts = defaultdict(Decimal)
    if demo:
        lines = db.query(
            Product.id, Product.title, ProductSnapshot.captured_at,
            ProductSnapshot.units_sold, ProductSnapshot.revenue,
        ).join(ProductSnapshot, ProductSnapshot.product_id == Product.id).filter(
            ProductSnapshot.captured_at >= start, ProductSnapshot.captured_at < stop,
            Product.external_id.like("DEMO-%"),
        )
    else:
        lines = db.query(
            Product.id, Product.title, OrderItem.order_id,
            OrderItem.quantity, OrderItem.unit_price,
        ).join(OrderItem, OrderItem.product_id == Product.id).join(
            Order, Order.id == OrderItem.order_id
        ).filter(Order.created_at >= start, Order.created_at < stop)

    expected = defaultdict(Decimal)
    for order in orders:
        key = order.created_at.date() if demo else order.id
        expected[key] += Decimal(str(order.total))
    for pid, title, source, quantity, price in lines:
        if quantity < 0 or price < 0:
            return []
        amount = Decimal(str(price)) * (1 if demo else quantity)
        totals[source.date() if demo else source] += amount
        labels[pid] = title
        units[pid] += quantity
        amounts[pid] += amount
    if totals.keys() != expected.keys() or any(
        _round_amount(totals[key]) != _round_amount(value)
        for key, value in expected.items()
    ):
        return []
    return [
        {"product_id": pid, "product": labels[pid], "units_sold": units[pid],
         "revenue": float(_round_amount(amounts[pid]))}
        for pid in sorted(labels, key=lambda key: (-amounts[key], key))
        if units[pid] > 0
    ]


def calculate_sales(db: Session, today: date):
    days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    start = datetime.combine(days[0], datetime.min.time())
    stop = start + timedelta(days=7)
    orders = db.query(Order).filter(
        Order.created_at >= start, Order.created_at < stop
    ).order_by(Order.created_at, Order.id).all()
    mode = data_mode(db)
    demo = bool(orders) and all(o.external_id.startswith("DEMO-") for o in orders)
    result = {
        "period": {"start": days[0].isoformat(), "end": today.isoformat()},
        "mode": mode, "data_source": "Synthetic orders" if demo else "Recorded orders",
        "summary": None, "daily_sales": [], "product_sales": [],
    }
    if not orders:
        return {**result, "status": "NO_ORDERS"}
    if any(o.currency != "EUR" for o in orders):
        return {**result, "status": "UNSUPPORTED_CURRENCY"}
    if mode == "DEMO MODE" and not demo:
        return {**result, "status": "AMBIGUOUS_SOURCE"}

    by_day = defaultdict(list)
    for order in orders:
        by_day[order.created_at.date()].append(order.total)
    for day in days:
        values = by_day.get(day, [])
        result["daily_sales"].append({
            "date": day.isoformat(), "orders": len(values),
            "revenue": float(_subtotal(values)) if values else None,
        })
    total = _subtotal(o.total for o in orders)
    current = _subtotal(by_day[today]) if today in by_day else None
    growth = None
    if len(by_day) == 7:
        previous = _subtotal(o.total for o in orders if o.created_at.date() < today)
        if previous > 0:
            growth = float(_round_amount((current * 6 - previous) * 100 / previous))
    result["summary"] = {
        "total_revenue": float(total), "total_orders": len(orders),
        "average_order_value": float(_round_amount(total / len(orders))),
        "today_revenue": float(current) if current is not None else None,
        "today_orders": len(by_day.get(today, [])), "growth_percent": growth,
    }
    result["product_sales"] = _products(db, start, stop, orders, demo)
    return {**result, "status": "OK"}
