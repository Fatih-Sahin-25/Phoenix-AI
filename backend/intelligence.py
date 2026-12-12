"""Deterministic, side-effect-free decision support for Phoenix V1."""
from dataclasses import dataclass
from math import isfinite


@dataclass(frozen=True)
class Thresholds:
    inventory: int = 10
    product_margin: float = 15
    growth: float = 10
    business_margin: float = 20
    decline: float = 20
    stock_days: float = 3


def number(value):
    return value if type(value) in (float, int) and isfinite(value) else None


def analyze(finance, products, mode, *, thresholds=Thresholds()):
    """Consume only entitled data. Product comparisons use snapshot windows."""
    products = list(products)
    findings = {}

    def add(rule, priority, kind, title, reason, review, evidence, product_id=None):
        key = f"{rule}:{product_id}" if product_id is not None else rule
        findings[key] = {
            "id": key, "rule": rule, "priority": priority, "kind": kind,
            "level": "HIGH" if priority >= 80 else "MEDIUM" if priority >= 50 else "LOW",
            "title": title, "body": reason, "review": review, "evidence": evidence,
            "action": "HUMAN_REVIEW_ONLY",
        }

    def metric(name):
        item = finance.get(name, {})
        return number(item.get("value")) if item.get("state") == "KNOWN" else None

    profit = metric("profit")
    margin = metric("profit_margin")
    quality = finance.get("data_quality", {})
    if finance.get("currency_supported") is False:
        add("currency", 100, "risk", "Currency review required",
            "Order amounts are not consistently in EUR. Costs have no currency metadata.",
            "Reconcile currencies before assessing profit.", {"currencies": finance["currencies"]})
    elif profit is None or quality.get("state") == "UNKNOWN":
        missing = quality.get("missing", [])
        detail = ", ".join(item.replace("_", " ") for item in missing)
        add("cost_coverage", 90, "attention", "Profit cannot be verified",
            f"Missing or unconfirmed: {detail}." if detail else "Cost coverage is incomplete.",
            "Confirm cost records for the reporting period before judging profitability.",
            {"missing": missing})
    elif profit < 0:
        add("loss", 100, "risk", "Costs exceed revenue",
            f"The period shows a loss of EUR {abs(profit):,.2f}.",
            "Reconcile revenue and review the largest cost categories.", {"profit_eur": profit})
    elif margin is not None and margin >= thresholds.business_margin and profit > 0:
        add("profitability", 20, "positive", "Positive operating result",
            f"Recorded costs imply a {margin:.2f}% margin.",
            "Verify refunds, taxes and unrecorded costs before allocating capital.",
            {"margin_pct": margin, "threshold_pct": thresholds.business_margin})

    for item in products:
        name, pid = item["product"], item["product_id"]
        inventory = number(item.get("inventory"))
        unit_margin = number(item.get("margin_percent"))
        growth = number(item.get("growth_percent"))
        low_stock = inventory is not None and inventory <= thresholds.inventory
        weak_margin = unit_margin is not None and unit_margin < thresholds.product_margin
        details = item.get("score_details") or {}
        reasons = details.get("unavailable_reasons", [])
        blocked = details.get("scale_blockers", [])
        coverage = number(details.get("stock_days"))
        short_cover = (
            not reasons and coverage is not None and 0 <= coverage < thresholds.stock_days
        )
        if low_stock:
            add("inventory", 95 if inventory <= 0 else 70,
                "risk" if inventory <= 0 else "attention", f"Check stock · {name}",
                f"Recorded inventory is {inventory} units.",
                "Verify available units, recent demand and supplier lead time.",
                {"units": inventory, "threshold": thresholds.inventory}, pid)
        elif short_cover and inventory is not None:
            add("stock_cover", 80, "attention", f"Short stock coverage · {name}",
                f"At the recent rate, recorded stock covers about {coverage:.2f} days.",
                "Check incoming stock, sales spikes and lead times before deciding.",
                {"units": inventory, "coverage_days": coverage,
                 "threshold_days": thresholds.stock_days, "recent_units": item.get("recent_units")}, pid)
        if weak_margin:
            add("unit_margin", 85, "risk", f"Review unit economics · {name}",
                f"Unit margin is {unit_margin:.1f}% before marketing and shipping.",
                "Check unit cost, discounts and fulfillment charges.",
                {"margin_pct": unit_margin, "threshold_pct": thresholds.product_margin}, pid)
        if reasons or growth is None or unit_margin is None or inventory is None:
            add("product_coverage", 55, "attention", f"Check product data · {name}",
                "The product assessment is incomplete.",
                "Check six completed days of sales, stock, price and unit cost.",
                {"growth_pct": growth, "margin_pct": unit_margin,
                 "reasons": reasons or ["INCOMPLETE_INPUTS"]}, pid)
        if reasons or growth is None:
            continue
        if growth <= -thresholds.decline:
            add("decline", 75, "attention", f"Unit sales fell · {name}",
                f"Unit sales fell {abs(growth):.1f}% between equal windows.",
                "Check stockouts, promotions and order coverage before assuming weaker demand.",
                {"growth_pct": growth, "threshold_pct": -thresholds.decline,
                 "previous_units": item.get("previous_units"), "recent_units": item.get("recent_units"),
                 "samples_per_window": item.get("samples_per_window")}, pid)
        elif (growth > thresholds.growth and unit_margin is not None and not weak_margin
              and inventory is not None and not low_stock and not short_cover and not blocked):
            add("growth", 35, "positive", f"Demand increased · {name}",
                f"Units sold rose {growth:.1f}% across equal snapshot windows.",
                "Check sampling intervals and promotions before assuming sustained demand.",
                {"growth_pct": growth, "threshold_pct": thresholds.growth,
                 "previous_units": item["previous_units"], "recent_units": item["recent_units"],
                 "samples_per_window": item["samples_per_window"]}, pid)

    for item in products:
        details = item.get("score_details") or {}
        if details.get("start") and details.get("end"):
            for rule in ("growth", "decline", "stock_cover"):
                signal = findings.get(f"{rule}:{item['product_id']}")
                if signal:
                    signal["window"] = {"start": details["start"], "end": details["end"]}
    ordered = sorted(findings.values(), key=lambda row: (-row["priority"], row["id"]))
    return {
        "version": "1.0", "mode": mode, "period": finance["period"],
        "source": "DEMO" if mode == "DEMO MODE" else "INTERNAL",
        "read_only": True, "signals": ordered,
    }
