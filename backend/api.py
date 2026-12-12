from datetime import date, datetime, timedelta
import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy.orm import Session

from backend.config import settings
from backend.database import get_db
from backend.demo import data_mode, has_business_data, seed_demo_data
from backend.intelligence import analyze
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
    verify_password,
)


router = APIRouter()


# =========================================================
# REQUEST MODELS
# =========================================================


class CreateCustomerRequest(BaseModel):
    username: str
    password: str
    plan: str = "Starter"


class BootstrapSuperAdminRequest(BaseModel):
    bootstrap_secret: str
    username: str
    password: str


# =========================================================
# ACCESS CONTROL
# =========================================================


def has_pro_access(user: User) -> bool:
    return user.role in {"admin", "super_admin"} or user.plan == "Pro"


def require_pro_or_admin(
    current_user: User = Depends(
        get_current_user
    ),
) -> User:
    """
    Pro customers can access Phoenix modules.
    Admins and Super Admins can access them regardless
    of their assigned customer plan.
    """

    if not has_pro_access(current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Pro license required.",
        )

    return current_user


# =========================================================
# HEALTH
# =========================================================


@router.get("/health")
def health():
    return {
        "status": "ok",
        "service": "Phoenix AI",
    }


# =========================================================
# AUTHENTICATION
# =========================================================


@router.post("/auth/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = (
        db.query(User)
        .filter(
            User.username == form_data.username
        )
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
            detail="User account is inactive.",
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
# ONE-TIME SUPER ADMIN BOOTSTRAP
# =========================================================


@router.post("/auth/bootstrap")
def bootstrap_super_admin(
    request: BootstrapSuperAdminRequest,
    db: Session = Depends(get_db),
):
    """
    Create the first Phoenix Super Admin.

    This endpoint works ONLY while no Super Admin exists.
    Once a Super Admin has been created, this endpoint
    permanently refuses further bootstrap attempts.
    """

    existing_super_admin = (
        db.query(User)
        .filter(
            User.role == "super_admin"
        )
        .first()
    )

    if existing_super_admin is not None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "Super Admin bootstrap is already completed."
            ),
        )

    if not settings.phoenix_bootstrap_secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Super Admin bootstrap is not configured."
            ),
        )

    if not secrets.compare_digest(
        request.bootstrap_secret,
        settings.phoenix_bootstrap_secret,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid bootstrap secret.",
        )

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

    existing_user = (
        db.query(User)
        .filter(
            User.username == username
        )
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

    super_admin = User(
        username=username,
        password_hash=hash_password(
            request.password
        ),
        role="super_admin",
        plan="Pro",
        is_active=True,
        autonomy_level=0,
    )

    db.add(super_admin)
    db.commit()
    db.refresh(super_admin)

    return {
        "success": True,
        "message": (
            "Super Admin created successfully. "
            "Bootstrap is now permanently locked."
        ),
        "user": {
            "id": super_admin.id,
            "username": super_admin.username,
            "role": super_admin.role,
            "plan": super_admin.plan,
            "is_active": super_admin.is_active,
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


@router.get("/admin/test")
def admin_test(
    current_user: User = Depends(
        require_admin
    ),
):
    return {
        "success": True,
        "message": "Admin access confirmed.",
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "role": current_user.role,
        },
    }


# =========================================================
# SUPER ADMIN TEST
# =========================================================


@router.get("/super-admin/test")
def super_admin_test(
    current_user: User = Depends(
        require_super_admin
    ),
):
    return {
        "success": True,
        "message": (
            "Super Admin access confirmed."
        ),
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "role": current_user.role,
        },
    }


# =========================================================
# CREATE CUSTOMER
# =========================================================


@router.post("/admin/customers")
def create_customer(
    request: CreateCustomerRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_super_admin
    ),
):
    if request.plan not in {
        "Starter",
        "Pro",
    }:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Plan must be either "
                "Starter or Pro."
            ),
        )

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

    existing_user = (
        db.query(User)
        .filter(
            User.username == username
        )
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
        "message": "Customer created successfully.",
        "user": {
            "id": customer.id,
            "username": customer.username,
            "role": customer.role,
            "plan": customer.plan,
            "is_active": customer.is_active,
        },
    }


# =========================================================
# LIST CUSTOMERS
# =========================================================


@router.get("/admin/customers")
def list_customers(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_super_admin
    ),
):
    users = (
        db.query(User)
        .filter(
            User.role == "user"
        )
        .order_by(
            User.id.asc()
        )
        .all()
    )

    return {
        "customers": [
            {
                "id": user.id,
                "username": user.username,
                "role": user.role,
                "plan": user.plan,
                "is_active": user.is_active,
                "autonomy_level": user.autonomy_level,
            }
            for user in users
        ]
    }


# =========================================================
# ADMIN MONITOR
# =========================================================


@router.get("/admin/monitor")
def admin_monitor(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_admin
    ),
):
    users = (
        db.query(User)
        .order_by(
            User.id.asc()
        )
        .all()
    )

    return {
        "customers": [
            {
                "id": user.id,
                "username": user.username,
                "role": user.role,
                "plan": user.plan,
                "is_active": user.is_active,
                "autonomy_level": user.autonomy_level,
            }
            for user in users
        ]
    }


# =========================================================
# DEMO DATA
# =========================================================


@router.post("/demo/seed")
def seed_demo(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    try:
        seed_demo_data(db)
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc

    return {
        "success": True,
        "message": "Demo data seeded successfully.",
    }


# =========================================================
# PRODUCTS
# =========================================================


@router.get("/products")
def products(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_pro_or_admin
    ),
):
    return calculate_product_scores(db)


# =========================================================
# FINANCE
# =========================================================


@router.get("/finance")
def finance(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_pro_or_admin
    ),
):
    return calculate_finances(db)


# =========================================================
# DAILY REPORT
# =========================================================


@router.get("/report/daily")
def daily_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_pro_or_admin
    ),
):
    return generate_daily_report(db)


# =========================================================
# SALES
# =========================================================


@router.get("/sales")
def sales(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_pro_or_admin
    ),
):
    today = date.today()

    start_date = (
        today - timedelta(days=6)
    )

    snapshots = []

    for i in range(7):
        current_date = (
            start_date
            + timedelta(days=i)
        )

        snapshots.append(
            {
                "date": current_date.isoformat(),
                "revenue": 0,
                "orders": 0,
            }
        )

    return {
        "period": {
            "start": start_date.isoformat(),
            "end": today.isoformat(),
        },
        "data": snapshots,
    }


# =========================================================
# STRATEGIES
# =========================================================


@router.get("/strategies")
def strategies(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_pro_or_admin
    ),
):
    if not strategy_store:
        strategy_store.extend(
            [
                {
                    "id": 1,
                    "name": "High Margin",
                    "description": (
                        "Prioritize products with "
                        "high profit margins."
                    ),
                    "status": "active",
                },
                {
                    "id": 2,
                    "name": "Growth Hunter",
                    "description": (
                        "Identify products with "
                        "strong sales momentum."
                    ),
                    "status": "active",
                },
                {
                    "id": 3,
                    "name": "Inventory Protection",
                    "description": (
                        "Protect revenue by "
                        "monitoring inventory risk."
                    ),
                    "status": "active",
                },
            ]
        )

    return {
        "strategies": strategy_store
    }

# =========================================================
# MARKET INTELLIGENCE
# =========================================================

@router.get("/market-intelligence")
def market_intelligence(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_pro_or_admin
    ),
):
    if not settings.demo_enabled:
        return {"mode": "UNKNOWN", "data_source": "Unavailable", "countries": [], "count": 0}

    countries = [
        {
            "country": "Germany",
            "country_code": "DE",
            "best_product": "All Products",
            "opportunity_score": 82.0,
            "growth_percent": 8.4,
            "demand": "High",
            "status": "Strong",
            "demand_index": 85.0,
            "competition_index": 48.0,
            "growth_index": 82.0,
        },
        {
            "country": "United States",
            "country_code": "US",
            "best_product": "All Products",
            "opportunity_score": 91.0,
            "growth_percent": 12.7,
            "demand": "Very High",
            "status": "Excellent",
            "demand_index": 94.0,
            "competition_index": 72.0,
            "growth_index": 96.0,
        },
        {
            "country": "United Kingdom",
            "country_code": "GB",
            "best_product": "All Products",
            "opportunity_score": 79.0,
            "growth_percent": 7.8,
            "demand": "High",
            "status": "Strong",
            "demand_index": 82.0,
            "competition_index": 61.0,
            "growth_index": 76.0,
        },
        {
            "country": "France",
            "country_code": "FR",
            "best_product": "All Products",
            "opportunity_score": 74.0,
            "growth_percent": 6.5,
            "demand": "High",
            "status": "Positive",
            "demand_index": 78.0,
            "competition_index": 59.0,
            "growth_index": 69.0,
        },
        {
            "country": "Spain",
            "country_code": "ES",
            "best_product": "All Products",
            "opportunity_score": 71.0,
            "growth_percent": 5.9,
            "demand": "Medium",
            "status": "Positive",
            "demand_index": 73.0,
            "competition_index": 52.0,
            "growth_index": 68.0,
        },
        {
            "country": "Italy",
            "country_code": "IT",
            "best_product": "All Products",
            "opportunity_score": 69.0,
            "growth_percent": 5.4,
            "demand": "Medium",
            "status": "Positive",
            "demand_index": 70.0,
            "competition_index": 55.0,
            "growth_index": 63.0,
        },
        {
            "country": "Netherlands",
            "country_code": "NL",
            "best_product": "All Products",
            "opportunity_score": 77.0,
            "growth_percent": 7.1,
            "demand": "High",
            "status": "Strong",
            "demand_index": 79.0,
            "competition_index": 57.0,
            "growth_index": 75.0,
        },
        {
            "country": "Canada",
            "country_code": "CA",
            "best_product": "All Products",
            "opportunity_score": 81.0,
            "growth_percent": 8.8,
            "demand": "High",
            "status": "Strong",
            "demand_index": 84.0,
            "competition_index": 63.0,
            "growth_index": 82.0,
        },
        {
            "country": "Australia",
            "country_code": "AU",
            "best_product": "All Products",
            "opportunity_score": 84.0,
            "growth_percent": 9.6,
            "demand": "High",
            "status": "Excellent",
            "demand_index": 87.0,
            "competition_index": 58.0,
            "growth_index": 86.0,
        },
        {
            "country": "Turkey",
            "country_code": "TR",
            "best_product": "All Products",
            "opportunity_score": 73.0,
            "growth_percent": 9.1,
            "demand": "Medium",
            "status": "Positive",
            "demand_index": 76.0,
            "competition_index": 49.0,
            "growth_index": 79.0,
        },
        {
            "country": "Japan",
            "country_code": "JP",
            "best_product": "All Products",
            "opportunity_score": 76.0,
            "growth_percent": 6.8,
            "demand": "High",
            "status": "Strong",
            "demand_index": 81.0,
            "competition_index": 74.0,
            "growth_index": 72.0,
        },
        {
            "country": "United Arab Emirates",
            "country_code": "AE",
            "best_product": "All Products",
            "opportunity_score": 88.0,
            "growth_percent": 11.4,
            "demand": "Very High",
            "status": "Excellent",
            "demand_index": 91.0,
            "competition_index": 45.0,
            "growth_index": 93.0,
        },
        {
            "country": "Saudi Arabia",
            "country_code": "SA",
            "best_product": "All Products",
            "opportunity_score": 86.0,
            "growth_percent": 10.9,
            "demand": "Very High",
            "status": "Excellent",
            "demand_index": 89.0,
            "competition_index": 47.0,
            "growth_index": 91.0,
        },
        {
            "country": "Brazil",
            "country_code": "BR",
            "best_product": "All Products",
            "opportunity_score": 67.0,
            "growth_percent": 6.2,
            "demand": "Medium",
            "status": "Positive",
            "demand_index": 71.0,
            "competition_index": 54.0,
            "growth_index": 64.0,
        },

    return {
        "mode": "DEMO",
        "data_source": "Synthetic examples",
        "countries": countries,
        "count": len(countries),
    }


    ]


# =========================================================
# DASHBOARD / OVERVIEW
# =========================================================


@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    finance = calculate_finances(db)
    system = {
        "name": settings.app_name,
        "version": "0.1.0",
        "mode": data_mode(db),
        "can_seed_demo": (
            settings.demo_enabled and current_user.role == "super_admin"
            and not has_business_data(db)
        ),
    }
    if not has_pro_access(current_user):
        overview = ("period", "revenue", "orders", "profit", "profit_margin", "total_costs")
        summary = {k: finance[k] for k in overview}
        return {
            "system": system,
            "finance": summary,
            "intelligence": analyze(
                {**summary, "currency_supported": finance["currency_supported"], "currencies": []},
                [], system["mode"],
            ),
        }

    report = generate_daily_report(db, finance=finance)
    return {
        "system": system,
        "products": report["products"],
        "finance": finance,
        "daily_report": report,
        "intelligence": report["intelligence"],
        "market_intelligence": market_intelligence(db=db, current_user=current_user),
    }
