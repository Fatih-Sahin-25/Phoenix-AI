from dataclasses import dataclass
from typing import Any


@dataclass
class MarketSignal:
    product: str
    country: str
    demand_score: float | None
    trend_score: float | None
    competition_score: float | None
    data_available: bool
    state: str


class MarketEngine:
    """
    Market Intelligence abstraction.

    v0.1 does not invent market data.
    External market providers can be connected later.
    """

    def analyze_product(
        self,
        product: str,
        country: str,
    ) -> dict[str, Any]:

        return {
            "product": product,
            "country": country,

            "demand": {
                "value": None,
                "state": "UNKNOWN",
            },

            "trend": {
                "value": None,
                "state": "UNKNOWN",
            },

            "competition": {
                "value": None,
                "state": "UNKNOWN",
            },

            "data_available": False,

            "reason": (
                "No external market data "
                "provider is connected."
            ),
        }

    def analyze_market(
        self,
        products: list[dict[str, Any]],
    ) -> list[dict[str, Any]]:

        results = []

        for product in products:

            results.append(
                self.analyze_product(
                    product=product.get(
                        "product",
                        "Unknown",
                    ),
                    country=product.get(
                        "country",
                        "Unknown",
                    ),
                )
            )

        return results
