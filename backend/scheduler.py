import asyncio

from backend.database import SessionLocal
from backend.demo import seed_demo_data
from backend.product_engine import calculate_product_scores
from backend.reports import generate_daily_report


class PhoenixScheduler:
    """
    Runs Phoenix background analysis.

    IMPORTANT:
    Phoenix only analyzes data.
    It does not buy, sell, or spend money.
    """

    def __init__(
        self,
        interval_seconds: int = 300,
    ):
        self.interval_seconds = interval_seconds
        self.running = False

    async def run_once(self):

        db = SessionLocal()

        try:

            seed_demo_data(db)

            products = calculate_product_scores(
                db
            )

            report = generate_daily_report(
                db
            )

            return {
                "products_analyzed": len(
                    products
                ),
                "report": report,
            }

        finally:

            db.close()

    async def run_forever(self):

        self.running = True

        while self.running:

            await self.run_once()

            await asyncio.sleep(
                self.interval_seconds
            )

    def stop(self):

        self.running = False


scheduler = PhoenixScheduler()
