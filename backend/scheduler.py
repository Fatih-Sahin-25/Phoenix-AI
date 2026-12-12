import asyncio

from backend.database import SessionLocal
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

            report = generate_daily_report(db)
            return {
                "products_analyzed": len(report["products"]),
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
