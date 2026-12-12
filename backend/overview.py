"""Financial windows for the read-only dashboard. No provider calls."""
from datetime import date, timedelta
from decimal import Decimal
from statistics import pstdev

from backend.finance_engine import _round_amount, load_records, summarize_finances


def _health(values, daily):
    margin = values["profit_margin"]
    if margin is None or any(row["profit"] is None for row in daily):
        return None
    revenues = [row["revenue"] for row in daily]
    if min(revenues) < 0 or sum(revenues) <= 0:
        return None
    # Maximum points, not predictions. Avoid rewarding stable losses.
    parts = {
        "margin": round(50 * min(1, max(0, margin / 20)), 1),
        "profitable_days": round(30 * sum(row["profit"] > 0 for row in daily) / len(daily), 1),
        "stability": round(20 / (1 + pstdev(revenues) / (sum(revenues) / len(daily))), 1),
    }
    return {"value": round(sum(parts.values()), 1), "parts": parts}


def _change(now, before, key):
    if now is None or before is None:
        return None
    delta = Decimal(str(now)) - Decimal(str(before))
    if key == "profit_margin" or key == "profit":
        return float(_round_amount(delta))
    if before <= 0:
        return None
    return float(_round_amount(100 * delta / Decimal(str(before))))


def _eur(value):
    return f"{value:,.2f}".translate(str.maketrans(",.", ".,")) + " €"


def _signals(current, previous, changes, closed):
    signals = []

    def add(rule, kind, priority, title, body, review, evidence):
        signals.append({
            "id": rule, "kind": kind, "priority": priority, "title": title,
            "body": body, "review": review, "evidence": evidence,
            "action": "HUMAN_REVIEW_ONLY",
            "level": "HIGH" if priority >= 80 else "MEDIUM" if priority >= 50 else "LOW",
        })

    profit = current["profit"]
    if profit is None:
        add("coverage", "attention", 90, "Profit cannot be verified",
            "The period lacks comparable orders or confirmed costs.",
            "Review missing dates and currencies before changing budgets.", {})
    elif profit < 0:
        add("period_loss", "risk", 100, "Costs exceed recorded revenue",
            f"Recorded loss is {_eur(abs(profit))}.",
            "Reconcile expenses and returns before committing more capital.", {"profit_eur": profit})
    elif profit > 0 and (current["profit_margin"] or 0) >= 20:
        add("period_margin", "positive", 20, "Review profitable activity",
            "Recorded margin reached at least 20%.",
            "Check taxes and refunds before considering a small expansion test.",
            {"margin_pct": current["profit_margin"], "threshold_pct": 20})
    if closed:
        revenue = changes["revenue"]
        margin = changes["profit_margin"]
        if margin is not None and margin <= -5:
            add("margin_drop", "risk", 85, "Margin narrowed",
                f"Margin fell by {abs(margin):g} percentage points.",
                "Compare pricing, fulfillment and acquisition costs.",
                {"margin_pct": current["profit_margin"], "prior_margin_pct": previous["profit_margin"]})
        if revenue is not None and revenue <= -15:
            add("revenue_drop", "risk", 80, "Revenue fell",
                f"Revenue fell {abs(revenue):g}% versus the preceding period.",
                "Check order volume, stockouts and promotions before changing prices.",
                {"change_pct": revenue, "threshold_pct": -15})
        elif (revenue is not None and revenue >= 15 and profit is not None and profit > 0
              and margin is not None and margin >= 0):
            add("revenue_gain", "positive", 40, "Profitable revenue growth",
                f"Revenue increased {revenue:g}% with a stable or higher margin.",
                "Check repeat purchases and capacity before expanding.",
                {"change_pct": revenue, "threshold_pct": 15})
    return sorted(signals, key=lambda s: (-s["priority"], s["id"]))


def build_overview(db, *, today=None, detailed=False):
    """One bounded batch for all filters. No product-level records leave here."""
    today = today or date.today()
    dates = [today - timedelta(days=i) for i in range(180, -1, -1)]
    buckets = {day: ([], [], [], []) for day in dates}
    for index, records in enumerate(load_records(db, dates[0], today)):
        for row in records:
            day = row[0].date() if index < 2 else row[0]
            buckets[day][index].append(row)

    def totals(days):
        groups = [[row for day in days for row in buckets[day][i]] for i in range(4)]
        finance = summarize_finances(days[0], days[-1], *groups)
        missing = {key for day in days for key in issues[day]}
        values = {key: finance[key]["value"] for key in (
            "revenue", "orders", "profit", "profit_margin", "total_costs"
        )}
        if "orders" in missing:
            values.update(orders=None, revenue=None, profit=None, profit_margin=None)
        if "duplicates" in missing:
            values.update(total_costs=None, profit=None, profit_margin=None)
        return values

    issues = {}
    daily = {}
    for day, groups in buckets.items():
        report = summarize_finances(day, day, *groups)
        gaps = set(report["data_quality"]["missing"])
        if not groups[0]:
            gaps.add("orders")
        if len({s.product_id for s in groups[1]}) != len(groups[1]):
            gaps.add("duplicates")
        issues[day] = gaps
        if not detailed:
            gaps = (gaps & {"orders", "currency"}) | ({"costs"} if gaps - {"orders", "currency"} else set())
        daily[day] = {
            "date": day.isoformat(),
            "revenue": report["revenue"]["value"] if groups[0] else None,
            "profit": report["profit"]["value"] if not gaps else None,
            "missing": sorted(gaps),
        }

    windows = {}
    for closed in (False, True):
        available = dates[:-1] if closed else dates
        for size in (7, 30, 90):
            days = available[-size:]
            prior = available[-2 * size:-size]
            current = totals(days)
            previous = totals(prior)
            changes = {key: _change(value, previous[key], key) for key, value in current.items()}
            rows = [daily[day] for day in days]
            covered = sum(not row["missing"] for row in rows)
            signals = _signals(current, previous, changes, closed)
            if current["profit"] is None:
                summary = f"Profit is unverified. {covered} of {size} days pass the record checks."
            else:
                summary = (f"{current['orders']} orders · {_eur(current['revenue'])} revenue "
                           f"· {_eur(current['profit'])} profit.")
                delta = changes["profit"]
                if closed and delta is not None:
                    if delta:
                        direction = "up" if delta > 0 else "down"
                        summary += f" Profit is {direction} {_eur(abs(delta))} from the prior period."
                    else:
                        summary += " Profit is unchanged from the prior period."
            windows[f"{size}-{'closed' if closed else 'live'}"] = {
                "start": days[0].isoformat(), "end": days[-1].isoformat(),
                "prior_start": prior[0].isoformat(), "prior_end": prior[-1].isoformat(),
                "covered": covered, "previous_covered": sum(not issues[day] for day in prior),
                "current": current, "previous": previous, "changes": changes,
                "health": _health(current, rows), "summary": summary, "signals": signals,
            }
    return {"version": "2.0", "daily": [daily[d] for d in dates[-91:]], "windows": windows}
