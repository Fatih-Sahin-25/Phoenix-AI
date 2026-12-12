"""Read-only product signals and explainable Phoenix Score V1."""
from dataclasses import asdict, dataclass
from datetime import date, timedelta
from math import isfinite
from statistics import pstdev

from sqlalchemy.orm import Session

from backend.intelligence import Thresholds
from backend.models import Product, ProductSnapshot


@dataclass(frozen=True)
class ScoreWeights:
    margin: int = 35
    growth: int = 25
    demand: int = 15
    stability: int = 15
    stock: int = 10

    def __post_init__(self):
        values = list(asdict(self).values())
        if any(type(w) is not int or w < 0 for w in values) or sum(values) != 100:
            raise ValueError("Weights must be nonnegative integers totaling 100.")


def _clamp(value):
    return min(100.0, max(0.0, value))


def _evaluate(product, rows, today, weights):
    # Use completed calendar days for scoring. Short histories can show a
    # descriptive trend, but never receive a score.
    yesterday = today - timedelta(days=1)
    completed = [row for row in rows if row.captured_at.date() < today]
    full = len(completed) >= 6
    observations = completed if full else rows
    window = min(3, len(observations) // 2)
    selected = observations[-2 * window:] if window else []
    days = [row.captured_at.date() for row in selected]
    units = [row.units_sold for row in selected]
    previous, recent = sum(units[:window]), sum(units[window:])
    reasons = []
    trend = None
    if not full:
        reasons.append("INSUFFICIENT_COMPLETED_DAYS")
    if window:
        expected = [days[-1] - timedelta(days=i) for i in reversed(range(len(days)))]
        if days != expected or (full and len(completed) != 6) or (
            not full and len({r.captured_at.date() for r in rows}) != len(rows)
        ):
            reasons.append("IRREGULAR_HISTORY")
        elif days[-1] < yesterday or days[-1] > today:
            reasons.append("STALE_OR_FUTURE_HISTORY")
        elif min(units) < 0:
            reasons.append("INVALID_UNITS")
        elif previous <= 0:
            reasons.append("NO_POSITIVE_BASELINE")
        else:
            trend = 100 * (recent - previous) / previous

    price, cost = product.price, product.unit_cost
    margin = None
    if (price is not None and isfinite(price) and price > 0
            and cost is not None and isfinite(cost) and cost >= 0):
        margin = 100 * ((price - cost) / price)
        if not isfinite(margin):
            margin = None
    if margin is None:
        reasons.append("MISSING_OR_INVALID_MARGIN")
    stock = product.inventory
    if stock is None or stock < 0:
        reasons.append("MISSING_OR_INVALID_INVENTORY")

    evidence = {
        "version": "1.0", "weights": asdict(weights), "components": {},
        "start": days[0].isoformat() if days else None,
        "end": days[-1].isoformat() if days else None,
        "unavailable_reasons": reasons, "scale_blockers": [],
    }
    result = {
        "product_id": product.id, "product": product.title, "inventory": stock,
        "previous_units": previous if window else None,
        "recent_units": recent if window else None, "samples_per_window": window,
        "growth_percent": round(trend, 1) if trend is not None else None,
        "margin_percent": round(margin, 1) if margin is not None else None,
        "status": "WATCH", "phoenix_score": None, "investment_score": None,
        "score_details": evidence,
        "data_available": {"trend": trend is not None, "margin": margin is not None,
                           "inventory": stock is not None and stock >= 0},
    }
    if reasons:
        result["reason"] = reasons[0]
        return result

    daily = units[window:]
    mean = recent / window
    components = {
        "margin": _clamp(2 * margin),
        "growth": _clamp(50 + trend),
        "demand": 100 * sum(q > 0 for q in daily) / window,
        "stability": 100 / (1 + pstdev(daily) / mean) if mean else 0,
        "stock": _clamp(100 * stock / (7 * mean)) if mean else 0,
    }
    evidence["stock_days"] = stock / mean if mean else None
    evidence["daily_units"] = units
    evidence["components"] = {key: round(v, 4) for key, v in components.items()}
    score = round(sum(value * evidence["weights"][key] for key, value in components.items()) / 100, 1)
    result["phoenix_score"] = score
    # Preserve the separate legacy investment formula for eligible products.
    result["investment_score"] = round(0.6 * components["growth"] + 0.4 * components["margin"], 1)
    limits = Thresholds()
    blockers = evidence["scale_blockers"]
    if margin < limits.product_margin:
        blockers.append("LOW_MARGIN")
    if stock <= limits.inventory:
        blockers.append("LOW_STOCK")
    if trend <= limits.growth:
        blockers.append("WEAK_GROWTH")
    if mean and stock / mean < limits.stock_days:
        blockers.append("SHORT_COVERAGE")
    if score >= 70 and not blockers:
        result["status"] = "SCALE"
    elif score < 45:
        result["status"] = "STOP / REPLACE"
    return result


def calculate_product_scores(db: Session, *, weights=ScoreWeights(), as_of=None):
    today = as_of or date.today()
    products = db.query(Product).filter(
        ~Product.external_id.like("DEMO-IGNORE-%")
    ).order_by(Product.id).all()
    history = {p.id: [] for p in products}
    if products:
        rows = db.query(ProductSnapshot).filter(
            ProductSnapshot.captured_at >= today - timedelta(days=6),
            ProductSnapshot.captured_at < today + timedelta(days=1),
        ).order_by(ProductSnapshot.product_id, ProductSnapshot.captured_at, ProductSnapshot.id)
        for row in rows:
            if row.product_id in history:
                history[row.product_id].append(row)
    return [_evaluate(p, history[p.id], today, weights) for p in products]
