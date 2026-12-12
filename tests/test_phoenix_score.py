"""Synthetic score tests with a fixed calendar and an in-memory database."""
from datetime import date, datetime, timedelta
import os
import secrets
import unittest
from unittest.mock import patch

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

with patch.dict(os.environ, DATABASE_URL="sqlite://", ENVIRONMENT="test",
                JWT_SECRET_KEY=secrets.token_urlsafe(48), DEMO_MODE="false"):
    from backend.models import Product, ProductSnapshot
    from backend.product_engine import ScoreWeights, calculate_product_scores


class PhoenixScoreTests(unittest.TestCase):
    today = date(2026, 6, 12)

    def setUp(self):
        engine = create_engine("sqlite://")
        self.addCleanup(engine.dispose)
        Product.metadata.create_all(engine)
        self.db = Session(engine)
        self.addCleanup(self.db.close)
        self.product = Product(title="Sample", external_id="sample", price=10,
                               unit_cost=6, inventory=70)
        self.db.add(self.product)
        self.db.flush()

    def record(self, values, offsets=(6, 5, 4, 3, 2, 1)):
        for count, offset in zip(values, offsets, strict=True):
            day = self.today - timedelta(days=offset)
            self.db.add(ProductSnapshot(product_id=self.product.id, units_sold=count,
                                        captured_at=datetime.combine(day, datetime.min.time())))
        self.db.commit()

    def score(self, **kwargs):
        return calculate_product_scores(self.db, as_of=self.today, **kwargs)[0]

    def test_components_and_status(self):
        self.record([5, 5, 5, 10, 10, 10])
        data = self.score()
        self.assertEqual(data["score_details"]["components"], {
            "margin": 80, "growth": 100, "demand": 100, "stability": 100, "stock": 100,
        })
        self.assertEqual(data["phoenix_score"], 93)
        self.assertEqual(data["status"], "SCALE")
        self.assertFalse(self.db.dirty)

    def test_partial_day_ignored(self):
        self.record([5, 5, 5, 10, 10, 10])
        before = self.score()
        self.record([500], [0])
        self.assertEqual(self.score(), before)

    def test_unknown_cost_blocks_both_scores(self):
        self.product.unit_cost = None
        self.record([1, 1, 1, 10, 10, 10])
        data = self.score()
        self.assertIsNone(data["phoenix_score"])
        self.assertIsNone(data["investment_score"])
        self.assertEqual(data["status"], "WATCH")

    def test_zero_cost_is_known_and_stock_is_capped(self):
        self.product.unit_cost = 0
        self.record([1, 1, 1, 2, 2, 2])
        self.assertEqual(self.score()["phoenix_score"], 100)
        self.product.inventory = 10000
        self.assertEqual(self.score()["phoenix_score"], 100)

    def test_low_stock_blocks_scale(self):
        self.product.inventory = 10
        self.record([1, 1, 1, 2, 2, 2])
        data = self.score()
        self.assertGreater(data["phoenix_score"], 70)
        self.assertEqual(data["status"], "WATCH")
        self.assertIn("LOW_STOCK", data["score_details"]["scale_blockers"])

    def test_duplicate_and_gap(self):
        self.record([1] * 6, [6, 5, 4, 2, 2, 1])
        self.assertIsNone(self.score()["phoenix_score"])
        self.assertIsNone(self.score()["growth_percent"])

    def test_no_recent_sales(self):
        self.record([2, 2, 2, 0, 0, 0])
        self.assertEqual(self.score()["phoenix_score"], 28)
        self.assertEqual(self.score()["status"], "STOP / REPLACE")

    def test_configurable_weights(self):
        self.record([2] * 6)
        weights = ScoreWeights(100, 0, 0, 0, 0)
        self.assertEqual(self.score(weights=weights)["phoenix_score"], 80)
        with self.assertRaises(ValueError):
            ScoreWeights(margin=34)
        with self.assertRaises(ValueError):
            ScoreWeights(101, -1, 0, 0, 0)

    def test_missing_baseline(self):
        self.record([0, 0, 0, 2, 3, 4])
        self.assertEqual(self.score()["reason"], "NO_POSITIVE_BASELINE")
