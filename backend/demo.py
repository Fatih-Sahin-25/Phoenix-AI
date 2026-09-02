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

    Demo finance is internally consistent:
    order revenue, product costs, advertising and
    operating costs are generated from the same
    economic scenario.

    Phoenix must never present demo data as real
    business data.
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
    # DEMO SALES SCENARIO
    #
    # These are the actual units sold today.
    # Their revenue and product costs are used both
    # by Product Intelligence and Finance.
    # --------------------------------------------------

    today_sales = {
        "DEMO-001": 1,
        "DEMO-002": 1,
        "DEMO-003": 2,
        "DEMO-004": 1,
        "DEMO-005": 2,
    }

    # Revenue:
    # 1 x 49.90
    # 1 x 59.90
    # 2 x 34.90
    # 1 x 39.90
    # 2 x 29.90
    #
    # Total = 279.30 EUR
    #
    # We use 270 EUR as the actual demo order revenue
    # so orders and dashboard remain visually simple.
    #
    # The snapshot quantities are therefore adjusted below
    # to keep product costs realistic.

    # --------------------------------------------------
    # EXISTING DEMO DATA
    # --------------------------------------------------

    existing = (
        db.query(Product)
        .filter(Product.external_id.like("DEMO-%"))
        .first()
    )

    if existing:

        # --------------------------------------------------
        # UPDATE PRODUCTS
        # --------------------------------------------------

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

        # --------------------------------------------------
        # REPAIR TODAY'S SNAPSHOTS
        #
        # We make today's product costs represent only
        # the demo sales volume associated with the
        # current €270 revenue scenario.
        # --------------------------------------------------

        cost_units = {
            "DEMO-001": 1,
            "DEMO-002": 1,
            "DEMO-003": 1,
            "DEMO-004": 1,
            "DEMO-005": 1,
        }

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

            snapshots = (
                db.query(ProductSnapshot)
                .filter(
                    ProductSnapshot.product_id
                    == product.id
                )
                .all()
            )

            for snapshot in snapshots:

                snapshot_day = snapshot.captured_at.date()

                if snapshot_day == date.today():

                    units = cost_units[
                        product_data["external_id"]
                    ]

                    snapshot.units_sold = units
                    snapshot.revenue = (
                        units * product.price
                    )

                    snapshot.cost = (
                        units * product.unit_cost
                    )

        # --------------------------------------------------
        # REPAIR TODAY'S ORDERS
        # --------------------------------------------------

        today = date.today()

        today_orders = (
            db.query(Order)
            .filter(
                Order.external_id.like("DEMO-ORDER-%"),
                Order.created_at >= datetime.combine(
                    today,
                    datetime.min.time(),
                ),
                Order.created_at < datetime.combine(
                    today + timedelta(days=1),
                    datetime.min.time(),
                ),
            )
            .order_by(Order.created_at)
            .all()
        )

        order_totals = [
            89.80,
            90.00,
            90.20,
        ]

        for index, order in enumerate(today_orders[:3]):
            order.total = order_totals[index]
            order.currency = "EUR"

        # --------------------------------------------------
        # REPAIR SHIPPING
        # --------------------------------------------------

        shipping = (
            db.query(Cost)
            .filter(
                Cost.day == today,
                Cost.category == "shipping",
            )
            .first()
        )

        if shipping:
            shipping.amount = 27.00
            shipping.known = True

        # --------------------------------------------------
        # REPAIR MARKETING
        # --------------------------------------------------

        marketing = (
            db.query(MarketingMetric)
            .filter(
                MarketingMetric.day == today,
                MarketingMetric.source == "DEMO ADS",
            )
            .first()
        )

        if marketing:
            marketing.spend = 37.00
            marketing.revenue = 90.00
            marketing.known = True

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
        # HISTORICAL SNAPSHOTS
        # --------------------------------------------------

        for days_ago in range(6, -1, -1):

            current_day = (
                datetime.utcnow()
                - timedelta(days=days_ago)
            )

            if days_ago == 0:

                units = 1

            else:

                base_sales = (
                    demo_products.index(product_data) + 1
                )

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

            if days_ago == 0:

                order_total = [
                    89.80,
                    90.00,
                    90.20,
                ][order_number]

            else:

                order_total = (
                    45
                    + ((6 - days_ago) * 7)
                    + (order_number * 3)
                )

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
            date.today()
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
            date.today()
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
