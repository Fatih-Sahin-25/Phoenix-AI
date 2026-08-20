from sqlalchemy.orm import Session

from backend.models import Product, Order


def sync_shopify_products(
    db: Session,
    payload: dict,
) -> int:

    count = 0

    for item in payload.get(
        "products",
        [],
    ):

        external_id = str(
            item.get("id", "")
        )

        if not external_id:
            continue

        product = (
            db.query(Product)
            .filter(
                Product.external_id
                == external_id
            )
            .first()
        )

        variants = (
            item.get("variants")
            or []
        )

        variant = (
            variants[0]
            if variants
            else {}
        )

        price = float(
            variant.get("price")
            or 0
        )

        inventory = int(
            variant.get(
                "inventory_quantity"
            )
            or 0
        )

        if product is None:

            product = Product(
                external_id=external_id,
                title=(
                    item.get("title")
                    or "Unknown"
                ),
                price=price,
                inventory=inventory,
                status="WATCH",
            )

            db.add(product)

        else:

            product.title = (
                item.get("title")
                or product.title
            )

            product.price = price
            product.inventory = inventory

        count += 1

    db.commit()

    return count


def sync_shopify_orders(
    db: Session,
    payload: dict,
) -> int:

    count = 0

    for item in payload.get(
        "orders",
        [],
    ):

        external_id = str(
            item.get("id", "")
        )

        if not external_id:
            continue

        existing = (
            db.query(Order)
            .filter(
                Order.external_id
                == external_id
            )
            .first()
        )

        if existing:
            continue

        total = float(
            item.get(
                "current_total_price"
            )
            or item.get(
                "total_price"
            )
            or 0
        )

        currency = (
            item.get("currency")
            or item.get(
                "presentment_currency"
            )
            or "EUR"
        )

        address = (
            item.get(
                "shipping_address"
            )
            or {}
        )

        country = (
            address.get("country")
            or "Unknown"
        )

        order = Order(
            external_id=external_id,
            total=total,
            currency=currency,
            country=country,
        )

        db.add(order)

        count += 1

    db.commit()

    return count
