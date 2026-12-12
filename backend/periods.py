"""Calendar reporting, sales series and cautious financial estimates."""
from collections import defaultdict
from datetime import date, timedelta
from decimal import Decimal
from statistics import median

from backend.finance_engine import _round_amount, load_records, summarize_finances
from backend.models import Order, OrderItem, Product
from backend.overview import _change, _signals

DAY = timedelta(days=1)


def amount(value):
    return float(_round_amount(Decimal(str(value)))) if value is not None else None


def bounds(period, today, closed):
    """Current calendar period to date or a complete preceding period."""
    def start(day):
        if period == "day":
            return day
        if period == "week":
            return day - DAY * day.weekday()
        if period == "month":
            return day.replace(day=1)
        if period == "year":
            return day.replace(month=1, day=1)
        raise ValueError("Invalid calendar period")

    if period in ("7d", "30d", "90d"):
        span = int(period[:-1]) * DAY
        end = today - DAY if closed else today
        return end - 2 * span + DAY, end - span, end - span + DAY, end
    end = start(today) - DAY if closed else today
    first = start(end)
    before = start(first - DAY)
    previous_end = first - DAY if closed else min(first - DAY, before + (end - first))
    return before, previous_end, first, end


def summarize(first, last, buckets):
    days = [first + DAY * i for i in range((last - first).days + 1)]
    groups = [[row for day in days for row in buckets[day][i]] for i in range(4)]
    result = summarize_finances(first, last, *groups)
    keys = ("orders", "revenue", "profit", "profit_margin", "total_costs",
            "marketing_spend", "product_cost", "other_costs")
    values = {k: result[k]["value"] for k in keys}
    missing = list(result["data_quality"]["missing"])
    if any(not buckets[d][0] for d in days):
        missing.append("order records")
        values.update(orders=None, revenue=None, profit=None, profit_margin=None)
    if any(len({s.product_id for s in buckets[d][1]}) != len(buckets[d][1]) for d in days):
        missing.append("duplicate snapshots")
        values.update(product_cost=None, total_costs=None, profit=None, profit_margin=None)
    values["aov"] = (amount(Decimal(str(values["revenue"])) / values["orders"])
                     if values["orders"] and values["revenue"] is not None else None)
    return dict(start=str(first), end=str(last), missing=missing, **values)


def geography(db, first, end, prior, prior_end):
    # Never infer product destinations from a product's country of origin.
    orders = db.query(Order.id, Order.created_at, Order.country, Order.total, Order.currency).filter(
        Order.created_at >= prior, Order.created_at < end + DAY).all()
    destinations, old, mapping = defaultdict(list), defaultdict(list), {}
    for row in orders:
        country = (row.country or "").strip() or "Unknown"
        if row.created_at.date() >= first:
            destinations[country].append(row)
            mapping[row.id] = (country, row.total)
        elif row.created_at.date() <= prior_end:
            old[country].append(row)
    lines = db.query(OrderItem.order_id, Product.id, Product.title, OrderItem.quantity,
                     OrderItem.unit_price).join(Order, Order.id == OrderItem.order_id).join(
        Product, Product.id == OrderItem.product_id).filter(
        Order.created_at >= first, Order.created_at < end + DAY)
    products, totals = defaultdict(dict), defaultdict(Decimal)
    for oid, pid, title, count, price in lines:
        if oid not in mapping:
            continue
        country = mapping[oid][0]
        value = Decimal(str(price)) * count
        totals[oid] += value
        item = products[country].setdefault(pid, dict(id=pid, title=title, units=0, revenue=Decimal(0)))
        item["units"] += count
        item["revenue"] += value

    def revenue(rows):
        if rows and all(r.currency == "EUR" for r in rows):
            return amount(sum(Decimal(str(r.total)) for r in rows))

    result = []
    for country, rows in destinations.items():
        current = revenue(rows)
        previous = revenue(old[country])
        matched = current is not None and all(
            r.id in totals and amount(totals[r.id]) == amount(r.total) for r in rows)
        items = [dict(p, revenue=amount(p["revenue"])) for p in products[country].values()] if matched else []
        result.append(dict(country=country, orders=len(rows), revenue=current, prior=previous,
                           growth=_change(current, previous, "revenue"),
                           products=sorted(items, key=lambda p: (-p["units"], p["id"]))))
    return sorted(result, key=lambda r: (-r["orders"], r["country"]))


def period_data(db, period, closed, today):
    before, previous_end, start, end = bounds(period, today, closed)
    buckets = defaultdict(lambda: ([], [], [], []))
    for i, group in enumerate(load_records(db, before, end)):
        for row in group:
            buckets[row[0].date() if i < 2 else row[0]][i].append(row)
    current = summarize(start, end, buckets)
    previous = summarize(before, previous_end, buckets)
    changes = {key: _change(current[key], previous[key], key) for key in
               ("orders", "revenue", "profit", "profit_margin", "total_costs", "aov", "marketing_spend")}
    comparable = closed and (end - start == previous_end - before)
    signals = _signals(current, previous, changes, comparable)
    if comparable and (changes["marketing_spend"] or 0) >= 20 and changes["revenue"] is not None:
        if changes["marketing_spend"] > changes["revenue"]:
            signals.append(dict(id="ad_cost", priority=78, kind="attention", level="MEDIUM",
                                title="Ad spend outpaced sales",
                                body=f"Marketing spend rose {changes['marketing_spend']}%.",
                                review="Check attribution and contribution by campaign.",
                                action="HUMAN_REVIEW_ONLY", evidence=changes))
    daily = []
    for offset in range((end - start).days + 1):
        day = start + DAY * offset
        row = summarize(day, day, buckets)
        daily.append(dict(date=str(day), orders=row["orders"], revenue=row["revenue"],
                          profit=row["profit"], missing=row["missing"]))
    finished = [r for r in daily if r["date"] < str(today)]
    recent = [r["revenue"] for r in finished[-14:]]
    forecast = anomaly = None
    if len(recent) == 14 and all(v is not None and v >= 0 for v in recent):
        forecast = amount(sum(Decimal(str(v)) for v in recent) / 2)
        base = median(recent[:-1])
        if base > 0 and abs(Decimal(str(recent[-1])) - Decimal(str(base))) >= Decimal("0.30") * Decimal(str(base)):
            anomaly = dict(date=finished[-1]["date"], revenue=recent[-1], baseline=base)
    weekdays = []
    for index in range(7):
        sample = [r["revenue"] for r in finished if date.fromisoformat(r["date"]).weekday() == index]
        weekdays.append(amount(sum(sample) / len(sample)) if len(sample) >= 2 and None not in sample else None)
    categories = defaultdict(Decimal)
    if current["other_costs"] is not None:
        for i in range(len(daily)):
            for cost in buckets[start + i * DAY][2]:
                categories[cost.category] += Decimal(str(cost.amount))
    return dict(current=current, previous=previous, changes=changes, daily=daily,
                categories={k: amount(v) for k, v in categories.items()},
                forecast=forecast, weekdays=weekdays, anomaly=anomaly, comparable=comparable,
                signals=sorted(signals, key=lambda s: -s["priority"]),
                markets=geography(db, start, end, before, previous_end))
