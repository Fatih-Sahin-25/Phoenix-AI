from datetime import date, datetime, timedelta

from sqlalchemy.orm import Session

from backend.models import (
    Cost,
    MarketingMetric,
    Order,
    Product,
    ProductSnapshot,
)


def seed_demo_data(db: Session) -> None:
    """
    Creates clearly marked synthetic demo data.

    Phoenix must never present this data as real business data.
    """

    # --------------------------------------------------
    # DEMO PRODUCT CONFIGURATION
    # --------------------------------------------------

    demo_products = [
        {
            "external_id": "DEMO-001",
            "title": "Smart Desk Lamp",
            "country": "Germany",
            "price": 49.90,
            "unit_cost": 18.00,
            "inventory": 82,
        },
        {
            "external_id": "DEMO-002",
            "title": "Portable Blender",
            "country": "USA",
            "price": 59.90,
            "unit_cost": 22.00,
            "inventory": 41,
        },
        {
            "external_id": "DEMO-003",
            "title": "Travel Organizer",
            "country": "France",
            "price": 34.90,
            "unit_cost": 12.00,
            "inventory": 130,
        },
        {
            "external_id": "DEMO-004",
            "title": "Fitness LED Band",
            "country": "United Kingdom",
            "price": 39.90,
            "unit_cost": 15.00,
            "inventory": 27,
        },
        {
            "external_id": "DEMO-005",
            "title": "Minimal Wallet",
            "country": "Germany",
            "price": 29.90,
            "unit_cost": 9.00,
            "inventory": 210,
        },
    ]

    # --------------------------------------------------
    # EXISTING DEMO DATA
    # --------------------------------------------------

    existing = (
        db.query(Product)
        .filter(Product.external_id.like("DEMO-%"))
        .first()
    )

    # If demo data already exists, repair/update the
    # current demo configuration instead of creating
    # duplicate products and orders.
    if existing:

        for product_data in demo_products:

            product = (
                db.query(Product)
                .filter(
                    Product.external_id
                    == product_data["external_id"]
                )
                .first()
            )

            if product is None:
                continue

            product.unit_cost = product_data["unit_cost"]
            product.price = product_data["price"]
            product.inventory = product_data["inventory"]

            # Repair historical product snapshot costs.
            snapshots = (
                db.query(ProductSnapshot)
                .filter(
                    ProductSnapshot.product_id
                    == product.id
                )
                .all()
            )

            for snapshot in snapshots:

                if product.unit_cost is not None:
                    snapshot.cost = (
                        snapshot.units_sold
                        * product.unit_cost
                    )

        db.commit()
        return

    # --------------------------------------------------
    # CREATE DEMO PRODUCTS
    # --------------------------------------------------

    for product_data in demo_products:

        product = Product(
            external_id=product_data["external_id"],
            title=product_data["title"],
            country=product_data["country"],
            price=product_data["price"],
            unit_cost=product_data["unit_cost"],
            inventory=product_data["inventory"],
            phoenix_score=0,
            investment_score=0,
            status="WATCH",
        )

        db.add(product)
        db.flush()

        # --------------------------------------------------
        # SEVEN HISTORICAL DATA POINTS
        # --------------------------------------------------

        for days_ago in range(6, -1, -1):

            current_day = (
                datetime.utcnow()
                - timedelta(days=days_ago)
            )

            # Synthetic sales trend.
            base_sales = (
                demo_products.index(product_data) + 2
            )

            daily_growth = (
                1.0
                + (6 - days_ago) * 0.15
            )

            units = max(
                1,
                int(base_sales * daily_growth),
            )

            revenue = (
                units * product.price
            )

            product_cost = None

            if product.unit_cost is not None:
                product_cost = (
                    units * product.unit_cost
                )

            snapshot = ProductSnapshot(
                product_id=product.id,
                captured_at=current_day,
                units_sold=units,
                revenue=revenue,
                cost=product_cost,
            )

            db.add(snapshot)

    # --------------------------------------------------
    # SEVEN DAYS OF DEMO ORDERS
    # --------------------------------------------------

    for days_ago in range(6, -1, -1):

        order_day = (
            date.today()
            - timedelta(days=days_ago)
        )

        for order_number in range(3):

            order = Order(
                external_id=(
                    f"DEMO-ORDER-"
                    f"{days_ago}-"
                    f"{order_number}"
                ),
                created_at=datetime.combine(
                    order_day,
                    datetime.min.time(),
                ),
                total=(
                    45
                    + ((6 - days_ago) * 7)
                    + (order_number * 3)
                ),
                currency="EUR",
                country=[
                    "Germany",
                    "USA",
                    "France",
                ][order_number],
            )

            db.add(order)

    # --------------------------------------------------
    # DEMO OPERATING COSTS
    # --------------------------------------------------

    for days_ago in range(6, -1, -1):

        current_day = (
            date.today()
            - timedelta(days=days_ago)
        )

        db.add(
            Cost(
                day=current_day,
                category="shipping",
                amount=18 + ((6 - days_ago) * 1.5),
                known=True,
            )
        )

    # --------------------------------------------------
    # DEMO ADVERTISING DATA
    # --------------------------------------------------

    for days_ago in range(6, -1, -1):

        current_day = (
            date.today()
            - timedelta(days=days_ago)
        )

        db.add(
            MarketingMetric(
                day=current_day,
                source="DEMO ADS",
                spend=25 + ((6 - days_ago) * 2),
                revenue=90 + ((6 - days_ago) * 12),
                known=True,
            )
        )

    # --------------------------------------------------
    # SAVE
    # --------------------------------------------------

    db.commit()
