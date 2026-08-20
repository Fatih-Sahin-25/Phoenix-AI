from sqlalchemy.orm import Session

from backend.models import Product, ProductSnapshot


def calculate_product_scores(db: Session):
    products = (
        db.query(Product)
        .filter(
            ~Product.external_id.like("DEMO-IGNORE-%")
        )
        .all()
    )

    results = []

    for product in products:

        snapshots = (
            db.query(ProductSnapshot)
            .filter(
                ProductSnapshot.product_id == product.id
            )
            .order_by(
                ProductSnapshot.captured_at.asc()
            )
            .all()
        )

        if len(snapshots) < 2:
            product.phoenix_score = 0
            product.investment_score = 0
            product.status = "WATCH"

            results.append(
                {
                    "product": product.title,
                    "status": "WATCH",
                    "reason": "NOT ENOUGH DATA",
                }
            )

            continue

        # --------------------------------------------------
        # TREND
        # --------------------------------------------------

        midpoint = len(snapshots) // 2

        old_period = snapshots[:midpoint]
        recent_period = snapshots[midpoint:]

        old_units = sum(
            snapshot.units_sold
            for snapshot in old_period
        )

        recent_units = sum(
            snapshot.units_sold
            for snapshot in recent_period
        )

        if old_units > 0:
            growth_percent = (
                (recent_units - old_units)
                / old_units
            ) * 100
        else:
            growth_percent = 0

        # --------------------------------------------------
        # MARGIN
        # --------------------------------------------------

        if product.unit_cost is not None:

            margin_percent = (
                (
                    product.price
                    - product.unit_cost
                )
                / product.price
            ) * 100

            margin_score = max(
                0,
                min(
                    100,
                    margin_percent * 2,
                ),
            )

        else:

            margin_percent = None
            margin_score = None

        # --------------------------------------------------
        # TREND SCORE
        # --------------------------------------------------

        trend_score = max(
            0,
            min(
                100,
                50 + growth_percent,
            ),
        )

        # --------------------------------------------------
        # INVENTORY SCORE
        # --------------------------------------------------

        inventory_score = max(
            0,
            min(
                100,
                product.inventory / 2,
            ),
        )

        # --------------------------------------------------
        # PHOENIX SCORE
        # --------------------------------------------------

        if margin_score is None:

            phoenix_score = (
                trend_score * 0.70
                + inventory_score * 0.30
            )

            investment_score = (
                trend_score * 0.70
            )

        else:

            phoenix_score = (
                trend_score * 0.45
                + margin_score * 0.35
                + inventory_score * 0.20
            )

            investment_score = (
                trend_score * 0.60
                + margin_score * 0.40
            )

        phoenix_score = round(
            max(0, min(100, phoenix_score)),
            1,
        )

        investment_score = round(
            max(0, min(100, investment_score)),
            1,
        )

        # --------------------------------------------------
        # STATUS
        # --------------------------------------------------

        if phoenix_score >= 70:
            status = "SCALE"

        elif phoenix_score >= 45:
            status = "WATCH"

        else:
            status = "STOP / REPLACE"

        product.phoenix_score = phoenix_score
        product.investment_score = investment_score
        product.status = status

        results.append(
            {
                "product": product.title,
                "phoenix_score": phoenix_score,
                "investment_score": investment_score,
                "growth_percent": round(
                    growth_percent,
                    1,
                ),
                "margin_percent": (
                    None
                    if margin_percent is None
                    else round(
                        margin_percent,
                        1,
                    )
                ),
                "inventory": product.inventory,
                "status": status,
                "data_available": {
                    "trend": True,
                    "margin": (
                        product.unit_cost
                        is not None
                    ),
                    "inventory": True,
                },
            }
        )

    db.commit()

    return results
