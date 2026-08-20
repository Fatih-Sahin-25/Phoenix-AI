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
        "message": "Synthetic demo data created.",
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


# ---------------------------------------------------------
# MARKET INTELLIGENCE
# ---------------------------------------------------------

@router.get("/market-intelligence")
def market_intelligence(
    db: Session = Depends(get_db),
):
    """
    Demo market intelligence.

    Each country contains the product with the strongest
    current opportunity and Phoenix's estimated success
    probability.

    This is clearly marked as synthetic demo data.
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
        "data_source": "SYNTHETIC DEMO DATA",
        "count": len(countries),
        "countries": countries,
    }


# ---------------------------------------------------------
# DASHBOARD
# ---------------------------------------------------------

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

    market_data = market_intelligence(db)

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
