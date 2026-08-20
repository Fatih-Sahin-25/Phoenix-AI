from abc import ABC, abstractmethod
from typing import Any


class MarketProvider(ABC):
    """
    Interface for external market-data providers.
    """

    @abstractmethod
    async def search(
        self,
        query: str,
        country: str | None = None,
    ) -> dict[str, Any]:

        raise NotImplementedError


class DemoMarketProvider(
    MarketProvider
):
    """
    Development provider.

    No fake market data is generated.
    """

    async def search(
        self,
        query: str,
        country: str | None = None,
    ) -> dict[str, Any]:

        return {
            "query": query,
            "country": country,
            "available": False,
            "state": "UNKNOWN",
            "message": (
                "No live market provider "
                "is configured."
            ),
        }


def get_market_provider() -> MarketProvider:

    return DemoMarketProvider()
