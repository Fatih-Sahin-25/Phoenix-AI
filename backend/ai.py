from abc import ABC, abstractmethod
from typing import Any


class AIProvider(ABC):
    """
    Abstract AI provider.

    This allows Phoenix to use different LLM providers
    without changing the business logic.
    """

    @abstractmethod
    async def analyze(
        self,
        question: str,
        data: dict[str, Any],
    ) -> str:
        raise NotImplementedError


class DemoAIProvider(AIProvider):
    """
    Deterministic AI provider for local development.

    It does not invent external facts.
    """

    async def analyze(
        self,
        question: str,
        data: dict[str, Any],
    ) -> str:

        products = [
            item for item in data.get("products", [])
            if item.get("investment_score") is not None
        ]

        if not products:
            return (
                "UNKNOWN: Phoenix has no product "
                "data available yet."
            )

        best_product = max(
            products,
            key=lambda item: item.get(
                "investment_score",
                0,
            ),
        )

        name = best_product.get(
            "product",
            "Unknown",
        )

        score = best_product.get(
            "investment_score",
            0,
        )

        return (
            f"Based on the currently available "
            f"data, {name} has the highest "
            f"Investment Score of {score}. "
            f"This is a recommendation only. "
            f"Phoenix does not execute purchases "
            f"or sales."
        )


def get_ai_provider() -> AIProvider:
    """
    Returns the configured provider.

    v0.1 uses DemoAIProvider so the project
    works without an AI API key.
    """

    return DemoAIProvider()
