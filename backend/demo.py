from datetime import date, datetime, timedelta

from sqlalchemy.orm import Session

from backend.config import settings
from backend.database import Base
from backend.models import (
    User,
    Cost,
    MarketingMetric,
    Order,
    Product,
    ProductSnapshot,
)


def data_mode(db: Session) -> str:
    """Keep the demo warning after seeding has been switched off."""
    if (settings.demo_enabled
            or db.query(Product.id).filter(Product.external_id.like("DEMO-%")).first()
            or db.query(Order.id).filter(Order.external_id.like("DEMO-%")).first()):
        return "DEMO MODE"
    return "READ_ONLY"


def has_business_data(db: Session) -> bool:
    return any(
        db.query(table).first() is not None
        for table in Base.metadata.sorted_tables
        if table is not User.__table__
    )


def seed_demo_data(db: Session) -> None:
    """Insert synthetic data once, exclusively into an empty development store."""
    if not settings.demo_enabled:
        raise PermissionError("Demo mode is disabled.")
    if has_business_data(db):
        raise ValueError("Demo requires an empty development database.")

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
    # CREATE DEMO PRODUCTS
    # --------------------------------------------------

    today = date.today()
    order_totals = [[0.0] * 3 for _ in range(7)]
    for index, product_data in enumerate(demo_products):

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
        # HISTORICAL SNAPSHOTS
        # --------------------------------------------------

        for days_ago in range(6, -1, -1):

            current_day = (
                datetime.combine(today, datetime.min.time())
                - timedelta(days=days_ago)
            )

            if days_ago == 0:

                units = 1

            else:

                base_sales = index + 1

                daily_growth = (
                    1.0
                    + (6 - days_ago) * 0.12
                )

                units = max(
                    1,
                    int(base_sales * daily_growth),
                )

            revenue = (
                units * product.price
            )

            product_cost = (
                units * product.unit_cost
            )

            order_totals[days_ago][index % 3] += revenue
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
            today
            - timedelta(days=days_ago)
        )

        for order_number in range(3):

            order_total = round(order_totals[days_ago][order_number], 2)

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
                total=order_total,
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
            today
            - timedelta(days=days_ago)
        )

        amount = (
            27.00
            if days_ago == 0
            else 18 + ((6 - days_ago) * 1.5)
        )

        db.add(
            Cost(
                day=current_day,
                category="shipping",
                amount=amount,
                known=True,
            )
        )

    # --------------------------------------------------
    # DEMO ADVERTISING
    # --------------------------------------------------

    for days_ago in range(6, -1, -1):

        current_day = (
            today
            - timedelta(days=days_ago)
        )

        if days_ago == 0:
            spend = 37.00
            marketing_revenue = 90.00
        else:
            spend = 25 + ((6 - days_ago) * 2)
            marketing_revenue = (
                90 + ((6 - days_ago) * 12)
            )

        db.add(
            MarketingMetric(
                day=current_day,
                source="DEMO ADS",
                spend=spend,
                revenue=marketing_revenue,
                known=True,
            )
        )

    # --------------------------------------------------
    # SAVE
    # --------------------------------------------------

    db.commit()
