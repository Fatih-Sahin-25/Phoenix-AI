"""Read-only, deterministic planning. No account notes or raw source text go to a model."""
from datetime import date
from decimal import Decimal
from typing import Literal, Protocol

from pydantic import BaseModel, ConfigDict, Field

from backend.demo import data_mode
from backend.periods import amount, period_data
from backend.portfolio import portfolio


class Context(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    period: Literal["day", "week", "month", "year", "7d", "30d", "90d"] = "7d"
    closed: bool = False
    goal: Literal["profit", "growth", "stock", "retention"] = "profit"
    risk: Literal["low", "balanced", "high"] = "balanced"
    capital: float | None = Field(default=None, ge=0, le=1e10)
    target_margin: float = Field(default=20, ge=0, le=100)
    worked: list[Literal["margin", "stock", "growth", "retention", "quality"]] = Field(
        default_factory=list, max_length=5)
    avoid: list[Literal["margin", "stock", "growth", "retention", "quality"]] = Field(
        default_factory=list, max_length=5)


class Scenario(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    gross: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    discounts: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    refunds: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    tax: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    goods: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    shipping: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    fees: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    marketing: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    fixed: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    opening: Decimal = Field(ge=-1e10, le=1e10, decimal_places=2)
    receipts: Decimal = Field(ge=0, le=1e10, decimal_places=2)
    payments: Decimal = Field(ge=0, le=1e10, decimal_places=2)


def scenario(s: Scenario):
    net = s.gross - s.discounts - s.refunds - s.tax
    contribution = net - s.goods - s.shipping - s.fees - s.marketing
    profit = contribution - s.fixed
    flow = s.receipts - s.payments
    return dict(net=amount(net), contribution=amount(contribution), profit=amount(profit),
                margin=amount(100 * profit / net) if net > 0 else None,
                break_even=amount(s.fixed * net / contribution) if net > 0 and contribution > 0 else None,
                flow=amount(flow), closing=amount(s.opening + flow))


class Narrator(Protocol):
    def describe(self, facts: dict, goal: str) -> str: ...


class LocalNarrator:
    def describe(self, facts, goal):
        result = facts["profit"]
        if result is None:
            return f"Verify record coverage before making a {goal} decision."
        return (f"Recorded result for {facts['start']} to {facts['end']} is EUR {result:,.2f}. "
                f"Review the {goal} plan against the constraints below.")


def strategies(data, products, profile):
    current = data["current"]
    cards = []

    def add(key, priority, title, why, action, benefit, risk, alternative):
        revisit = key in profile.avoid
        rank = priority + (5 if key == profile.goal or key == "margin" and profile.goal == "profit" else 0)
        cards.append(dict(id=key, priority=min(100, rank), title=title, reason=why,
                          action=action, benefit=benefit, risk=risk, alternative=alternative,
                          revisit=revisit))
    if current["profit"] is None:
        add("quality", 100, "Reconcile source records", ", ".join(current["missing"]),
            "Verify missing dates against order and cost exports.", "More reliable comparisons",
            "Late postings can change the result.", "Use a shorter, verified window.")
    if current["profit_margin"] is not None and current["profit_margin"] < profile.target_margin:
        add("margin", 90, "Review margin leakage",
            f"Margin {current['profit_margin']}% is below your {profile.target_margin}% target.",
            "Compare input costs and discounts by product.", "Identify avoidable cost",
            "Cuts can reduce conversion.", "Review supplier terms first.")
    watch = [p for p in products if p["risk"] in ("Out of stock", "Short coverage", "Review overstock")]
    if watch:
        add("stock", 85, "Review inventory exposure", f"{len(watch)} products need a stock review today.",
            "Compare recorded stock with incoming supply and delivery times.", "Limit stockouts and tied capital",
            "Six recent days may be atypical.", "Check the next stock count before acting.")
    if profile.goal == "retention" or (data["changes"]["orders"] or 0) < 0:
        add("retention", 65, "Check repeat purchases", "Retention requires customer cohorts.",
            "Compare repeat rates in an authorized aggregate export.", "Separate demand changes from churn",
            "Order counts alone cannot establish retention.", "Review order frequency by period.")
    if current["profit"] is not None and current["profit"] > 0:
        add("growth", 45, "Validate a growth hypothesis", f"Period profit is EUR {current['profit']:,.2f}.",
            "Check recurring demand and model incremental costs before any test.", "Identify sustainable growth",
            "Profit does not establish cash availability.", "Run a no-spend comparison first.")
    if not cards:
        add("margin", 60, "Review break-even", "No positive result is established.",
            "Use the finance scenario with verified costs.", "Identify the contribution needed",
            "Fixed costs can change.", "Review costs with an accountant.")
    for card in cards:
        if card["id"] in profile.worked and not card["revisit"]:
            card["action"] = "Compare conditions with your earlier successful review. " + card["action"]
        if card["revisit"]:
            card["action"] = "Review the prior unsuccessful decision first. " + card["alternative"]
        if card["id"] == "growth" and (profile.risk == "low" or not profile.capital):
            card["action"] = "Use existing records only. " + card["action"]
    return sorted(cards, key=lambda card: (-card["priority"], card["id"]))


def analyze_workspace(db, profile: Context, *, today=None, narrator=None):
    today = today or date.today()
    data = period_data(db, profile.period, profile.closed, today)
    facts = data["current"]
    products = portfolio(db, date.fromisoformat(facts["start"]), date.fromisoformat(facts["end"]),
                         today, "currency" not in facts["missing"])
    plans = strategies(data, products, profile)
    mode = data_mode(db)
    safe = {key: facts[key] for key in ("start", "end", "profit")}
    provider: Narrator = narrator or LocalNarrator()
    try:
        summary = provider.describe(safe.copy(), profile.goal)
    except Exception:
        summary = LocalNarrator().describe(safe, profile.goal)
    return dict(**data, products=products, plans=plans, mode=mode, summary=summary,
                generated=str(today), read_only=True, external_market="UNAVAILABLE")
