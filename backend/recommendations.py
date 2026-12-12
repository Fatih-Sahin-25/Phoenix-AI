from typing import Any


def build_recommendations(
    products: list[dict[str, Any]],
    market_signals: list[dict[str, Any]] | None = None,
) -> list[dict[str, Any]]:
    """
    Creates recommendations for human review.

    Phoenix never executes purchases or sales.
    """

    recommendations = []

    ranked = sorted(
        (item for item in products if item.get("investment_score") is not None),
        key=lambda item: item["investment_score"],
        reverse=True,
    )

    for product in ranked[:10]:

        score = float(
            product.get("investment_score", 0)
        )

        status = product.get(
            "status",
            "WATCH",
        )

        name = product.get(
            "product",
            "Unknown",
        )

        if status == "SCALE":

            level = "HIGH"

            title = (
                f"Investigate {name}"
            )

            body = (
                f"{name} currently has an "
                f"investment score of {score:.1f}. "
                "Phoenix recommends human review "
                "before any capital is committed."
            )

        elif status == "WATCH":

            level = "MEDIUM"

            title = (
                f"Watch {name}"
            )

            body = (
                f"{name} currently has an "
                f"investment score of {score:.1f}. "
                "More evidence may be useful "
                "before increasing exposure."
            )

        else:

            level = "LOW"

            title = (
                f"Review {name}"
            )

            body = (
                f"{name} currently scores "
                f"{score:.1f}. Investigate the "
                "reasons before allocating "
                "additional capital."
            )

        recommendations.append(
            {
                "title": title,
                "body": body,
                "score": score,
                "level": level,
                "action": "HUMAN_REVIEW_ONLY",
            }
        )

    return recommendations
