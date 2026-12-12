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
                ProductSnapshot.captured_at.asc(), ProductSnapshot.id.asc()
            )
            .all()
        )

        # Compare equally sized windows, keeping the newest observations.
        window = len(snapshots) // 2
        old_units = sum(row.units_sold for row in snapshots[-2 * window:-window])
        if not window or old_units <= 0:
            results.append({
                "product_id": product.id,
                "product": product.title,
                "status": "WATCH",
                "reason": "NOT ENOUGH DATA" if not window else "NO POSITIVE BASELINE",
                "inventory": product.inventory,
                "phoenix_score": None,
                "investment_score": None,
                "growth_percent": None,
                "margin_percent": None,
                "data_available": {"trend": False, "margin": False, "inventory": True},
            })
            continue

        recent_units = sum(row.units_sold for row in snapshots[-window:])
        growth_percent = (recent_units - old_units) / old_units * 100

        # --------------------------------------------------
        # MARGIN
        # --------------------------------------------------

        if product.unit_cost is not None and product.price > 0:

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

        results.append(
            {
                "product_id": product.id,
                "product": product.title,
                "phoenix_score": phoenix_score,
                "investment_score": investment_score,
                "previous_units": old_units,
                "recent_units": recent_units,
                "samples_per_window": window,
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
                    "margin": margin_percent is not None,
                    "inventory": True,
                },
            }
        )

    return results
