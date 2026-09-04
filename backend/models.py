from datetime import date, datetime

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)

from sqlalchemy.orm import Mapped, mapped_column

from backend.database import Base


# =========================================================
# USER
# =========================================================

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    name: Mapped[str] = mapped_column(
        String(120)
    )

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
    )

    password_hash: Mapped[str] = mapped_column(
        String(255)
    )

    # user
    # admin
    # super_admin
    role: Mapped[str] = mapped_column(
        String(30),
        default="user",
    )

    # Starter
    # Pro
    plan: Mapped[str] = mapped_column(
        String(30),
        default="Starter",
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
    )

    # 0 = READ ONLY
    # 1 = RECOMMEND
    # 2 = EXECUTE WITH APPROVAL
    # 3 = LIMITED AUTONOMY
    autonomy_level: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )


# =========================================================
# SHOP
# =========================================================

class Shop(Base):
    __tablename__ = "shops"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    name: Mapped[str] = mapped_column(
        String(200)
    )

    domain: Mapped[str] = mapped_column(
        String(255),
        default="",
    )

    currency: Mapped[str] = mapped_column(
        String(8),
        default="EUR",
    )


# =========================================================
# PRODUCT
# =========================================================

class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    external_id: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        index=True,
    )

    title: Mapped[str] = mapped_column(
        String(255)
    )

    country: Mapped[str] = mapped_column(
        String(80),
        default="Unknown",
    )

    price: Mapped[float] = mapped_column(
        Float,
        default=0,
    )

    unit_cost: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    inventory: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    phoenix_score: Mapped[float] = mapped_column(
        Float,
        default=0,
    )

    investment_score: Mapped[float] = mapped_column(
        Float,
        default=0,
    )

    status: Mapped[str] = mapped_column(
        String(40),
        default="WATCH",
    )


# =========================================================
# PRODUCT SNAPSHOT
# =========================================================

class ProductSnapshot(Base):
    __tablename__ = "product_snapshots"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        index=True,
    )

    captured_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    units_sold: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    revenue: Mapped[float] = mapped_column(
        Float,
        default=0,
    )

    cost: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )


# =========================================================
# ORDER
# =========================================================

class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    external_id: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        index=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    total: Mapped[float] = mapped_column(
        Float,
        default=0,
    )

    currency: Mapped[str] = mapped_column(
        String(8),
        default="EUR",
    )

    country: Mapped[str] = mapped_column(
        String(80),
        default="Unknown",
    )


# =========================================================
# ORDER ITEM
# =========================================================

class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    order_id: Mapped[int] = mapped_column(
        ForeignKey("orders.id"),
        index=True,
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        index=True,
    )

    quantity: Mapped[int] = mapped_column(
        Integer,
        default=1,
    )

    unit_price: Mapped[float] = mapped_column(
        Float,
        default=0,
    )


# =========================================================
# INVENTORY SNAPSHOT
# =========================================================

class InventorySnapshot(Base):
    __tablename__ = "inventory_snapshots"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        index=True,
    )

    captured_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    quantity: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    inventory_value: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )


# =========================================================
# MARKETING METRIC
# =========================================================

class MarketingMetric(Base):
    __tablename__ = "marketing_metrics"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    day: Mapped[date] = mapped_column(
        Date,
        index=True,
    )

    source: Mapped[str] = mapped_column(
        String(80)
    )

    spend: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    revenue: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    known: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
    )


# =========================================================
# COST
# =========================================================

class Cost(Base):
    __tablename__ = "costs"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    day: Mapped[date] = mapped_column(
        Date,
        index=True,
    )

    category: Mapped[str] = mapped_column(
        String(80)
    )

    amount: Mapped[float] = mapped_column(
        Float
    )

    known: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
    )


# =========================================================
# PRODUCT SCORE
# =========================================================

class ProductScore(Base):
    __tablename__ = "product_scores"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        index=True,
    )

    calculated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    phoenix_score: Mapped[float] = mapped_column(
        Float,
        default=0,
    )

    investment_score: Mapped[float] = mapped_column(
        Float,
        default=0,
    )

    trend_score: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    margin_score: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    data_quality: Mapped[float] = mapped_column(
        Float,
        default=0,
    )


# =========================================================
# RECOMMENDATION
# =========================================================

class Recommendation(Base):
    __tablename__ = "recommendations"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    title: Mapped[str] = mapped_column(
        String(255)
    )

    body: Mapped[str] = mapped_column(
        Text
    )

    score: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    level: Mapped[str] = mapped_column(
        String(30),
        default="RECOMMEND",
    )


# =========================================================
# DAILY REPORT
# =========================================================

class DailyReport(Base):
    __tablename__ = "daily_reports"

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    day: Mapped[date] = mapped_column(
        Date,
        unique=True,
        index=True,
    )

    revenue: Mapped[float] = mapped_column(
        Float,
        default=0,
    )

    costs: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    profit: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    available_cash: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    text: Mapped[str] = mapped_column(
        Text,
        default="",
    )
