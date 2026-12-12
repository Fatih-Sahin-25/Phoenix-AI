import unittest
from copy import deepcopy

from backend.intelligence import Thresholds, analyze


class IntelligenceTests(unittest.TestCase):
    def setUp(self):
        self.finance = {
            "period": {"start": "2026-01-01", "end": "2026-01-01"},
            "profit": {"value": 20, "state": "KNOWN"},
            "profit_margin": {"value": 20, "state": "KNOWN"},
        }
        self.product = {
            "product_id": 1, "product": "Sample", "inventory": 11,
            "margin_percent": 20, "growth_percent": 30,
            "previous_units": 10, "recent_units": 13, "samples_per_window": 3,
        }

    def test_priority_and_deduplication(self):
        self.finance["profit"]["value"] = -10
        self.product.update(inventory=0, margin_percent=10)
        before = deepcopy(self.product)
        result = analyze(self.finance, [self.product] * 2, "DEMO MODE")
        self.assertEqual(self.product, before)
        self.assertEqual(result["source"], "DEMO")
        self.assertEqual([s["rule"] for s in result["signals"]], ["loss", "inventory", "unit_margin"])
        self.assertTrue(all(s["action"] == "HUMAN_REVIEW_ONLY" for s in result["signals"]))

    def test_unknown_profit_is_not_a_gain(self):
        self.finance["profit"]["state"] = "UNKNOWN"
        result = analyze(self.finance, [], "READ_ONLY")
        self.assertEqual([s["rule"] for s in result["signals"]], ["cost_coverage"])

    def test_thresholds_and_evidence(self):
        result = analyze(self.finance, [self.product], "READ_ONLY")
        self.assertEqual(result["signals"][0]["evidence"]["previous_units"], 10)
        self.assertEqual(result["signals"][0]["rule"], "growth")
        strict = Thresholds(growth=30, business_margin=21)
        self.assertFalse(analyze(self.finance, [self.product], "READ_ONLY", thresholds=strict)["signals"])

    def test_same_title_distinct_products_stable_order(self):
        other = dict(self.product, product_id=2)
        first = analyze(self.finance, [self.product, other], "READ_ONLY")
        second = analyze(self.finance, [other, self.product], "READ_ONLY")
        self.assertEqual(first, second)
        self.assertEqual(len(first["signals"]), 3)

    def test_missing_margin_blocks_growth_advice(self):
        self.product["margin_percent"] = None
        result = analyze(self.finance, [self.product], "READ_ONLY")
        self.assertEqual(result["signals"][0]["rule"], "product_coverage")
        self.assertNotIn("growth", [s["rule"] for s in result["signals"]])
