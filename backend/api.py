from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.demo import seed_demo_data
from backend.finance_engine import calculate_finances
from backend.product_engine import calculate_product_scores
from backend.reports import generate_daily_report
from backend.strategies import strategy_store
from backend.models import User
from backend.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    require_admin,
    require_super_admin,
    require_pro,
    verify_password,
)


router = APIRouter()


# =========================================================
# ACCESS CONTROL
# =========================================================


def require_pro_or_admin(
    current_user: User = Depends(
        get_current_user
    ),
) -> User:
    """
    Pro customers can access Pro modules.

    Admins and Super Admins can also access
    Phoenix modules for monitoring purposes.
    """

    if current_user.role in {
        "admin",
        "super_admin",
    }:
        return current_user

    if current_user.plan != "Pro":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Pro license required.",
        )

    return current_user


# =========================================================
# AUTH SCHEMAS
# =========================================================


class CreateCustomerRequest(BaseModel):
    username: str
    password: str
    plan: str = "Starter"


# =========================================================
# HEALTH
# =========================================================


@router.get("/health")
def health():
    return {
        "status": "online",
        "system": "Phoenix AI",
        "version": "0.1.0",
        "mode": "READ_ONLY",
    }


# =========================================================
# AUTHENTICATION
# =========================================================


@router.post("/auth/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    """
    Authenticate a Phoenix user with username
    and password.
    """

    username = form_data.username.strip()

    user = (
        db.query(User)
        .filter(User.username == username)
        .first()
    )

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password.",
            headers={
                "WWW-Authenticate": "Bearer"
            },
        )

    if not verify_password(
        form_data.password,
        user.password_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password.",
            headers={
                "WWW-Authenticate": "Bearer"
            },
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is inactive.",
        )

    access_token = create_access_token(
        user.id
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "role": user.role,
            "plan": user.plan,
            "is_active": user.is_active,
            "autonomy_level": user.autonomy_level,
        },
    }


# =========================================================
# CURRENT USER
# =========================================================


@router.get("/auth/me")
def get_me(
    current_user: User = Depends(
        get_current_user
    ),
):
    """
    Return the currently authenticated user.

    The response intentionally matches the
    frontend AuthUser structure.
    """

    return {
        "id": current_user.id,
        "username": current_user.username,
        "role": current_user.role,
        "plan": current_user.plan,
        "is_active": current_user.is_active,
        "autonomy_level": current_user.autonomy_level,
    }


# =========================================================
# ADMIN TEST
# =========================================================


@router.get("/auth/admin")
def admin_test(
    current_user: User = Depends(
        require_admin
    ),
):
    """
    Test endpoint for admin and super_admin users.
    """

    return {
        "success": True,
        "message": "Admin access granted.",
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "role": current_user.role,
        },
    }


# =========================================================
# SUPER ADMIN TEST
# =========================================================


@router.get("/auth/super-admin")
def super_admin_test(
    current_user: User = Depends(
        require_super_admin
    ),
):
    """
    Test endpoint for super_admin only.
    """

    return {
        "success": True,
        "message": "Super Admin access granted.",
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "role": current_user.role,
        },
    }


# =========================================================
# SUPER ADMIN — CREATE CUSTOMER ACCOUNT
# =========================================================


@router.post("/admin/customers")
def create_customer(
    request: CreateCustomerRequest,
    current_user: User = Depends(
        require_super_admin
    ),
    db: Session = Depends(get_db),
):
    """
    Create a customer account.

    ONLY the Super Admin can create customer accounts.
    """

    username = request.username.strip()

    if len(username) < 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Username must contain at least "
                "3 characters."
            ),
        )

    if len(request.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Password must contain at least "
                "8 characters."
            ),
        )

    if request.plan not in {
        "Starter",
        "Pro",
    }:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Plan must be Starter or Pro.",
        )

    existing_user = (
        db.query(User)
        .filter(User.username == username)
        .first()
    )

    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "An account with this username "
                "already exists."
            ),
        )

    customer = User(
        username=username,
        password_hash=hash_password(
            request.password
        ),
        role="user",
        plan=request.plan,
        is_active=True,
        autonomy_level=0,
    )

    db.add(customer)
    db.commit()
    db.refresh(customer)

    return {
        "success": True,
        "message": (
            "Customer account created successfully."
        ),
        "customer": {
            "id": customer.id,
            "username": customer.username,
            "role": customer.role,
            "plan": customer.plan,
            "is_active": customer.is_active,
        },
    }


# =========================================================
# SUPER ADMIN — LIST CUSTOMERS
# =========================================================


@router.get("/admin/customers")
def list_customers(
    current_user: User = Depends(
        require_super_admin
    ),
    db: Session = Depends(get_db),
):
    """
    List all customer accounts.

    ONLY the Super Admin can access this endpoint.
    """

    customers = (
        db.query(User)
        .filter(User.role == "user")
        .order_by(User.id)
        .all()
    )

    return {
        "count": len(customers),
        "customers": [
            {
                "id": customer.id,
                "username": customer.username,
                "plan": customer.plan,
                "is_active": customer.is_active,
            }
            for customer in customers
        ],
    }


# =========================================================
# ADMIN — MONITOR CUSTOMERS
# =========================================================


@router.get("/admin/monitor")
def monitor_customers(
    current_user: User = Depends(
        require_admin
    ),
    db: Session = Depends(get_db),
):
    """
    Admin monitoring endpoint.

    Admins can monitor customer accounts.
    They cannot create accounts or change licenses.
    """

    customers = (
        db.query(User)
        .filter(User.role == "user")
        .order_by(User.id)
        .all()
    )

    return {
        "count": len(customers),
        "customers": [
            {
                "id": customer.id,
                "username": customer.username,
                "plan": customer.plan,
                "is_active": customer.is_active,
            }
            for customer in customers
        ],
    }


# =========================================================
# DEMO
# =========================================================


@router.post("/demo/seed")
def seed_demo(
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):
    """
    Seed synthetic demo data.

    Authentication is required.
    """

    seed_demo_data(db)

    return {
        "success": True,
        "mode": "DEMO MODE",
        "message": (
            "Synthetic demo data created."
        ),
    }


# =========================================================
# PRODUCTS
# =========================================================


@router.get("/products")
def products(
    current_user: User = Depends(
        require_pro_or_admin
    ),
    db: Session = Depends(get_db),
):
    """
    Product intelligence.

    Requires Pro for customers.
    Admins and Super Admins are allowed.
    """

    results = calculate_product_scores(db)

    return {
        "mode": "DEMO MODE",
        "count": len(results),
        "products": results,
    }


# =========================================================
# FINANCE
# =========================================================


@router.get("/finance")
def finance(
    current_user: User = Depends(
        require_pro_or_admin
    ),
    db: Session = Depends(get_db),
):
    """
    Financial intelligence.

    Requires Pro for customers.
    Admins and Super Admins are allowed.
    """

    result = calculate_finances(
        db,
        start_date=date.today(),
        end_date=date.today(),
    )

    return {
        "mode": "DEMO MODE",
        **result,
    }


# =========================================================
# DAILY REPORT
# =========================================================


@router.get("/report/daily")
def daily_report(
    current_user: User = Depends(
        require_pro_or_admin
    ),
    db: Session = Depends(get_db),
):
    """
    Daily Phoenix report.

    Requires Pro for customers.
    """

    return generate_daily_report(db)


# =========================================================
# SALES
# =========================================================


@router.get("/sales")
def sales(
    current_user: User = Depends(
        require_pro_or_admin
    ),
    db: Session = Depends(get_db),
):
    """
    Sales intelligence based on demo orders
    and product snapshots.

    READ_ONLY:
    Phoenix only observes and analyzes sales.
    """

    from backend.models import (
        Order,
        ProductSnapshot,
        Product,
    )

    today = date.today()

    start_date = today - timedelta(days=6)

    orders = (
        db.query(Order)
        .filter(
            Order.created_at
            >= datetime.combine(
                start_date,
                datetime.min.time(),
            )
        )
        .order_by(Order.created_at)
        .all()
    )

    snapshots = (
        db.query(ProductSnapshot)
        .filter(
            ProductSnapshot.captured_at
            >= datetime.combine(
                start_date,
                datetime.min.time(),
            )
        )
        .all()
    )

    products = db.query(Product).all()

    daily = {}

    for order in orders:

        day = (
            order.created_at
            .date()
            .isoformat()
        )

        if day not in daily:
            daily[day] = {
                "date": day,
                "revenue": 0.0,
                "orders": 0,
            }

        daily[day]["revenue"] += float(
            order.total or 0
        )

        daily[day]["orders"] += 1

    daily_sales = list(
        daily.values()
    )

    for item in daily_sales:
        item["revenue"] = round(
            item["revenue"],
            2,
        )

    product_map = {
        product.id: product
        for product in products
    }

    product_sales = {}

    for snapshot in snapshots:

        product = product_map.get(
            snapshot.product_id
        )

        if product is None:
            continue

        name = product.title

        if name not in product_sales:
            product_sales[name] = {
                "product": name,
                "units_sold": 0,
                "revenue": 0.0,
            }

        product_sales[name][
            "units_sold"
        ] += snapshot.units_sold or 0

        product_sales[name][
            "revenue"
        ] += snapshot.revenue or 0

    product_sales_list = list(
        product_sales.values()
    )

    for item in product_sales_list:
        item["revenue"] = round(
            item["revenue"],
            2,
        )

    product_sales_list.sort(
        key=lambda item: item["revenue"],
        reverse=True,
    )

    total_revenue = sum(
        item["revenue"]
        for item in daily_sales
    )

    total_orders = sum(
        item["orders"]
        for item in daily_sales
    )

    today_revenue = sum(
        item["revenue"]
        for item in daily_sales
        if item["date"]
        == today.isoformat()
    )

    today_orders = sum(
        item["orders"]
        for item in daily_sales
        if item["date"]
        == today.isoformat()
    )

    previous_revenue = (
        total_revenue
        - today_revenue
    )

    if previous_revenue > 0:
        growth_percent = (
            (
                today_revenue
                - previous_revenue / 6
            )
            / (previous_revenue / 6)
        ) * 100
    else:
        growth_percent = 0

    return {
        "mode": "DEMO MODE",
        "data_source": (
            "SYNTHETIC DEMO DATA"
        ),
        "period": {
            "start": start_date.isoformat(),
            "end": today.isoformat(),
        },
        "summary": {
            "total_revenue": round(
                total_revenue,
                2,
            ),
            "total_orders": total_orders,
            "today_revenue": round(
                today_revenue,
                2,
            ),
            "today_orders": today_orders,
            "growth_percent": round(
                growth_percent,
                1,
            ),
        },
        "daily_sales": daily_sales,
        "product_sales": product_sales_list,
    }


# =========================================================
# STRATEGIES
# =========================================================


@router.get("/strategies")
def strategies(
    current_user: User = Depends(
        require_pro_or_admin
    ),
    db: Session = Depends(get_db),
):
    """
    Phoenix strategy intelligence.

    Strategies currently operate in READ_ONLY mode.
    They generate analysis and recommendations
    but never execute business actions.
    """

    products = calculate_product_scores(db)

    if not strategy_store.list():

        strategy_store.add(
            name="High Margin",
            description=(
                "Prioritize products with strong "
                "profit margins."
            ),
            rules={
                "min_margin_percent": 60,
                "margin_bonus": 10,
            },
        )

        strategy_store.add(
            name="Growth Hunter",
            description=(
                "Prioritize products with strong "
                "sales growth."
            ),
            rules={
                "min_growth_percent": 15,
                "trend_bonus": 10,
            },
        )

        strategy_store.add(
            name="Inventory Protection",
            description=(
                "Monitor products with low inventory "
                "before scaling."
            ),
            rules={
                "min_margin_percent": 50,
                "margin_bonus": 5,
            },
        )

    strategy_results = []

    for strategy in strategy_store.list():

        matched_products = []

        for product in products:

            bonus = strategy_store.score_bonus(
                product
            )

            if bonus > 0:
                matched_products.append({
                    "product": product.get(
                        "product",
                        "Unknown",
                    ),
                    "score_bonus": bonus,
                })

        strategy_results.append({
            "name": strategy.name,
            "description": strategy.description,
            "rules": strategy.rules,
            "enabled": strategy.enabled,
            "created_at": strategy.created_at,
            "matched_products": matched_products,
        })

    ranked_products = []

    for product in products:

        bonus = strategy_store.score_bonus(
            product
        )

        base_score = float(
            product.get(
                "investment_score",
                0,
            )
            or 0
        )

        final_score = min(
            100,
            base_score + bonus,
        )

        ranked_products.append({
            "product": product.get(
                "product",
                "Unknown",
            ),
            "base_score": base_score,
            "strategy_bonus": bonus,
            "final_score": round(
                final_score,
                1,
            ),
            "status": product.get(
                "status",
                "WATCH",
            ),
        })

    ranked_products.sort(
        key=lambda item: item["final_score"],
        reverse=True,
    )

    return {
        "mode": "DEMO MODE",
        "data_source": (
            "SYNTHETIC DEMO DATA"
        ),
        "strategies": strategy_results,
        "product_ranking": ranked_products,
        "read_only": True,
    }


# =========================================================
# MARKET INTELLIGENCE
# =========================================================


@router.get("/market-intelligence")
def market_intelligence(
    current_user: User = Depends(
        require_pro_or_admin
    ),
    db: Session = Depends(get_db),
):
    """
    Market intelligence.

    Requires Pro for customers.
    """

    countries = [
        {
            "country": "Germany",
            "country_code": "DE",
            "best_product": "Minimal Wallet",
            "success_probability": 91,
            "opportunity_score": 94,
            "demand": "HIGH",
            "growth_percent": 18,
            "margin_percent": 69.9,
            "competition": "MEDIUM",
            "status": "SCALE",
            "recommendation": "Minimal Wallet currently shows strong market potential in Germany.",
        },
        {
            "country": "United States",
            "country_code": "US",
            "best_product": "Smart Desk Lamp",
            "success_probability": 89,
            "opportunity_score": 92,
            "demand": "HIGH",
            "growth_percent": 24,
            "margin_percent": 63.9,
            "competition": "HIGH",
            "status": "SCALE",
            "recommendation": "Smart Desk Lamp shows strong demand potential in the United States.",
        },
        {
            "country": "United Kingdom",
            "country_code": "GB",
            "best_product": "Travel Organizer",
            "success_probability": 88,
            "opportunity_score": 89,
            "demand": "HIGH",
            "growth_percent": 21,
            "margin_percent": 65.6,
            "competition": "MEDIUM",
            "status": "SCALE",
            "recommendation": "Travel Organizer shows strong market potential in the United Kingdom.",
        },
        {
            "country": "France",
            "country_code": "FR",
            "best_product": "Portable Blender",
            "success_probability": 86,
            "opportunity_score": 87,
            "demand": "HIGH",
            "growth_percent": 19,
            "margin_percent": 63.3,
            "competition": "MEDIUM",
            "status": "SCALE",
            "recommendation": "Portable Blender shows attractive demand signals in France.",
        },
        {
            "country": "Spain",
            "country_code": "ES",
            "best_product": "Minimal Wallet",
            "success_probability": 90,
            "opportunity_score": 91,
            "demand": "HIGH",
            "growth_percent": 22,
            "margin_percent": 69.9,
            "competition": "MEDIUM",
            "status": "SCALE",
            "recommendation": "Minimal Wallet shows strong potential in Spain.",
        },
        {
            "country": "Italy",
            "country_code": "IT",
            "best_product": "Travel Organizer",
            "success_probability": 84,
            "opportunity_score": 85,
            "demand": "MEDIUM",
            "growth_percent": 16,
            "margin_percent": 65.6,
            "competition": "MEDIUM",
            "status": "WATCH",
            "recommendation": "Travel Organizer shows a positive opportunity in Italy.",
        },
        {
            "country": "Netherlands",
            "country_code": "NL",
            "best_product": "Minimal Wallet",
            "success_probability": 93,
            "opportunity_score": 95,
            "demand": "HIGH",
            "growth_percent": 25,
            "margin_percent": 69.9,
            "competition": "LOW",
            "status": "SCALE",
            "recommendation": "The Netherlands currently shows one of the strongest opportunities for Minimal Wallet.",
        },
        {
            "country": "Canada",
            "country_code": "CA",
            "best_product": "Smart Desk Lamp",
            "success_probability": 87,
            "opportunity_score": 88,
            "demand": "HIGH",
            "growth_percent": 20,
            "margin_percent": 63.9,
            "competition": "MEDIUM",
            "status": "SCALE",
            "recommendation": "Smart Desk Lamp has strong potential in Canada.",
        },
        {
            "country": "Australia",
            "country_code": "AU",
            "best_product": "Fitness LED Band",
            "success_probability": 79,
            "opportunity_score": 78,
            "demand": "MEDIUM",
            "growth_percent": 17,
            "margin_percent": None,
            "competition": "MEDIUM",
            "status": "WATCH",
            "recommendation": "Fitness LED Band shows potential, but margin data is currently incomplete.",
        },
        {
            "country": "Turkey",
            "country_code": "TR",
            "best_product": "Travel Organizer",
            "success_probability": 83,
            "opportunity_score": 84,
            "demand": "HIGH",
            "growth_percent": 23,
            "margin_percent": 65.6,
            "competition": "MEDIUM",
            "status": "SCALE",
            "recommendation": "Travel Organizer shows strong demand potential in Turkey.",
        },
        {
            "country": "Japan",
            "country_code": "JP",
            "best_product": "Smart Desk Lamp",
            "success_probability": 85,
            "opportunity_score": 86,
            "demand": "HIGH",
            "growth_percent": 18,
            "margin_percent": 63.9,
            "competition": "HIGH",
            "status": "WATCH",
            "recommendation": "Smart Desk Lamp has strong demand potential but competition should be monitored.",
        },
        {
            "country": "United Arab Emirates",
            "country_code": "AE",
            "best_product": "Minimal Wallet",
            "success_probability": 92,
            "opportunity_score": 93,
            "demand": "HIGH",
            "growth_percent": 27,
            "margin_percent": 69.9,
            "competition": "LOW",
            "status": "SCALE",
            "recommendation": "Minimal Wallet shows a very attractive opportunity in the UAE.",
        },
        {
            "country": "Saudi Arabia",
            "country_code": "SA",
            "best_product": "Smart Desk Lamp",
            "success_probability": 88,
            "opportunity_score": 90,
            "demand": "HIGH",
            "growth_percent": 26,
            "margin_percent": 63.9,
            "competition": "MEDIUM",
            "status": "SCALE",
            "recommendation": "Smart Desk Lamp shows strong growth potential in Saudi Arabia.",
        },
        {
            "country": "Brazil",
            "country_code": "BR",
            "best_product": "Portable Blender",
            "success_probability": 81,
            "opportunity_score": 83,
            "demand": "HIGH",
            "growth_percent": 22,
            "margin_percent": 63.3,
            "competition": "MEDIUM",
            "status": "WATCH",
            "recommendation": "Portable Blender shows promising demand in Brazil.",
        },
    ]

    return {
        "mode": "DEMO MODE",
        "data_source": (
            "SYNTHETIC DEMO DATA"
        ),
        "count": len(countries),
        "countries": countries,
    }


# =========================================================
# DASHBOARD
# =========================================================


@router.get("/dashboard")
def dashboard(
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):
    """
    Main Phoenix Overview.

    Starter users are allowed to access the
    Overview dashboard.

    Pro users, Admins and Super Admins are
    also allowed.
    """

    product_data = calculate_product_scores(
        db
    )

    finance_data = calculate_finances(
        db,
        start_date=date.today(),
        end_date=date.today(),
    )

    report_data = generate_daily_report(
        db
    )

    market_data = market_intelligence(
        current_user=current_user,
        db=db,
    )

    return {
        "system": {
            "name": "Phoenix AI",
            "version": "0.1.0",
            "mode": "READ_ONLY",
        },
        "products": product_data,
        "finance": finance_data,
        "daily_report": report_data,
        "market_intelligence": market_data,
    }
