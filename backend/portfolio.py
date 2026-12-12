"""Product history and risk-adjusted product screening using recorded snapshots."""
from collections import defaultdict
from decimal import Decimal
from statistics import pstdev

from backend.models import InventorySnapshot, Product, ProductSnapshot
from backend.periods import DAY, amount


def _score(rows, stock):
    """Use only the six observed days and stock at their cutoff."""
    if len(rows) != 6 or any(r is None or r.units_sold < 0 or r.cost is None
                             or r.cost < 0 or r.revenue < 0 for r in rows):
        return None
    prior = sum(r.units_sold for r in rows[:3])
    recent = [r.units_sold for r in rows[3:]]
    sales = sum(r.revenue for r in rows)
    if prior <= 0 or sales <= 0 or stock is None or stock < 0:
        return None
    rate = sum(recent) / 3
    growth = sum(recent) / prior - 1
    margin = 1 - sum(r.cost for r in rows) / sales
    parts = {
        "margin": 35 * min(1, max(0, margin / .5)),
        "growth": 20 * min(1, max(0, .5 + growth)),
        "frequency": 15 * sum(u > 0 for u in recent) / 3,
        "stability": 15 / (1 + pstdev(recent) / rate) if rate else 0,
        "coverage": 15 * min(1, stock / (rate * 7), rate * 60 / stock) if rate and stock else 0,
    }
    parts = {k: round(v, 1) for k, v in parts.items()}
    return {"value": round(sum(parts.values()), 1), "parts": parts}


def portfolio(db, start, end, today, supported):
    # Load a lookback for the first historical score and the current stock estimate.
    earliest = min(start - 5 * DAY, today - 14 * DAY)
    by_product = defaultdict(dict)
    for row in db.query(ProductSnapshot).filter(ProductSnapshot.captured_at >= earliest,
                                                ProductSnapshot.captured_at < today + DAY):
        history = by_product[row.product_id]
        day = row.captured_at.date()
        history[day] = row if day not in history and row.units_sold >= 0 else None
    stocks = defaultdict(dict)
    for row in db.query(InventorySnapshot).filter(
            InventorySnapshot.captured_at >= earliest, InventorySnapshot.captured_at < today + DAY
    ).order_by(InventorySnapshot.captured_at, InventorySnapshot.id):
        stocks[row.product_id][row.captured_at.date()] = row.quantity
    days = [start + i * DAY for i in range((end - start).days + 1)]
    results = []
    for product in db.query(Product).filter(~Product.external_id.like("DEMO-IGNORE-%")).order_by(Product.id):
        pid = product.id
        history, stock = by_product[pid], stocks[pid]
        available = [history[d] for d in days if history.get(d) is not None]
        complete = len(available) == len(days)
        revenue = cost = gross = margin = None
        if complete and supported:
            revenue = amount(sum(Decimal(str(r.revenue)) for r in available))
            if all(r.cost is not None and r.cost >= 0 for r in available):
                cost = amount(sum(Decimal(str(r.cost)) for r in available))
                gross = amount(Decimal(str(revenue)) - Decimal(str(cost)))
                margin = amount(100 * gross / revenue) if revenue > 0 else None
        def six(day):
            return [history.get(day - i * DAY) for i in range(5, -1, -1)]
        series = []
        for d in days:
            row = history.get(d)
            saved = _score(six(d), stock.get(d)) if supported and d < today else None
            series.append(dict(date=str(d), units=row.units_sold if row else None,
                               revenue=amount(row.revenue) if supported and row else None,
                               inventory=stock.get(d), score=saved["value"] if saved else None))
        latest = six(today - DAY)
        score = _score(latest, product.inventory) if supported else None
        rate = sum(r.units_sold for r in latest) / 6 if all(latest) else None
        coverage = product.inventory / rate if rate and product.inventory >= 0 else None
        forecast_rows = [history.get(today - i * DAY) for i in range(1, 15)]
        forecast = amount(sum(r.units_sold for r in forecast_rows) / 2) if all(forecast_rows) else None
        tied = (amount(Decimal(str(product.unit_cost)) * product.inventory)
                if supported and product.unit_cost is not None and product.unit_cost >= 0
                and product.inventory >= 0 else None)
        risk = ("Check stock data" if product.inventory < 0 else
                "Out of stock" if product.inventory == 0 else
                "No recent demand" if rate == 0 else
                "Insufficient history" if coverage is None else
                "Short coverage" if coverage < 3 else
                "Review overstock" if coverage > 60 else "Monitor")
        results.append(dict(id=pid, title=product.title, units=sum(r.units_sold for r in available) if complete else None,
                            revenue=revenue, cost=cost, gross=gross, margin=margin,
                            covered=len(available), inventory=product.inventory, capital=tied,
                            days=amount(coverage), forecast=forecast, risk=risk, score=score,
                            series=series))
    return results
