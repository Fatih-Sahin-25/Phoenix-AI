from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.demo import seed_demo_data
from backend.finance_engine import calculate_finances
from backend.product_engine import calculate_product_scores
from backend.reports import generate_daily_report


router = APIRouter()


@router.get("/health")
def health():
    return {
        "status": "online",
        "system": "Phoenix AI",
        "version": "0.1.0",
        "mode": "READ_ONLY",
    }


@router.post("/demo/seed")
def seed_demo(
    db: Session = Depends(get_db),
):
    seed_demo_data(db)

    return {
        "success": True,
        "mode": "DEMO MODE",
        "message": (
            "Synthetic demo data created."
        ),
    }


@router.get("/products")
def products(
    db: Session = Depends(get_db),
):
    results = calculate_product_scores(db)

    return {
        "mode": "DEMO MODE",
        "count": len(results),
        "products": results,
    }


@router.get("/finance")
def finance(
    db: Session = Depends(get_db),
):
    result = calculate_finances(
        db,
        start_date=date.today(),
        end_date=date.today(),
    )

    return {
        "mode": "DEMO MODE",
        **result,
    }


@router.get("/report/daily")
def daily_report(
    db: Session = Depends(get_db),
):
    return generate_daily_report(db)


@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
):
    product_data = calculate_product_scores(db)

    finance_data = calculate_finances(
        db,
        start_date=date.today(),
        end_date=date.today(),
    )

    report_data = generate_daily_report(db)

    return {
        "system": {
            "name": "Phoenix AI",
            "version": "0.1.0",
            "mode": "READ_ONLY",
        },
        "products": product_data,
        "finance": finance_data,
        "daily_report": report_data,
    }
