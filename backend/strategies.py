from dataclasses import dataclass
from datetime import datetime
from typing import Any


@dataclass
class Strategy:
    name: str
    description: str
    rules: dict[str, Any]
    enabled: bool = True
    created_at: str = ""


class StrategyStore:

    def __init__(self):

        self._strategies: dict[
            str,
            Strategy
        ] = {}

    def add(
        self,
        name: str,
        description: str,
        rules: dict[str, Any],
    ) -> Strategy:

        strategy = Strategy(
            name=name,
            description=description,
            rules=rules,
            enabled=True,
            created_at=datetime.utcnow().isoformat(),
        )

        self._strategies[name] = strategy

        return strategy

    def list(self) -> list[Strategy]:

        return list(
            self._strategies.values()
        )

    def score_bonus(
        self,
        product: dict[str, Any],
    ) -> float:

        bonus = 0.0

        for strategy in self._strategies.values():

            if not strategy.enabled:
                continue

            minimum_margin = strategy.rules.get(
                "min_margin_percent"
            )

            minimum_growth = strategy.rules.get(
                "min_growth_percent"
            )

            margin = product.get(
                "margin_percent"
            )

            growth = product.get(
                "growth_percent"
            )

            if (
                minimum_margin is not None
                and margin is not None
                and margin >= float(
                    minimum_margin
                )
            ):

                bonus += float(
                    strategy.rules.get(
                        "margin_bonus",
                        0,
                    )
                )

            if (
                minimum_growth is not None
                and growth is not None
                and growth >= float(
                    minimum_growth
                )
            ):

                bonus += float(
                    strategy.rules.get(
                        "trend_bonus",
                        0,
                    )
                )

        return min(
            25.0,
            bonus,
        )


strategy_store = StrategyStore()
