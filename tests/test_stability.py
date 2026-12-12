"""Regression tests using only synthetic data and disposable SQLite databases."""
import asyncio
import importlib.util
import os
import secrets
import unittest
from datetime import date, datetime, timedelta
from unittest.mock import patch

from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# main creates tables at import time. Never let the test runner open a configured DB.
with patch.dict(os.environ, DATABASE_URL="sqlite://", ENVIRONMENT="test",
                JWT_SECRET_KEY=secrets.token_urlsafe(48), DEMO_MODE="false"):
    from backend.ai import DemoAIProvider
    from backend.recommendations import build_recommendations
    from backend.auth import create_access_token
    from backend.config import Settings, settings
    from backend.database import Base, get_db
    from backend.finance_engine import calculate_finances
    from backend.overview import build_overview
    from backend.periods import bounds
    from backend.advisor import Context, analyze_workspace
    from backend.models import InventorySnapshot
    from backend.main import app
    from backend.models import Cost, MarketingMetric, Order, OrderItem, Product, ProductSnapshot, User
    from backend.product_engine import calculate_product_scores


class StabilityTests(unittest.TestCase):
    def setUp(self):
        engine = create_engine("sqlite://", poolclass=StaticPool,
                               connect_args={"check_same_thread": False})
        self.addCleanup(engine.dispose)
        Base.metadata.create_all(engine)
        self.sessions = sessionmaker(bind=engine, autoflush=False)
        self.db = self.sessions()
        self.addCleanup(self.db.close)

        def session():
            with self.sessions() as db:
                yield db

        app.dependency_overrides[get_db] = session
        self.addCleanup(app.dependency_overrides.pop, get_db)
        options = {"use_uvloop": True} if importlib.util.find_spec("uvloop") else {}
        self.client = TestClient(app, backend_options=options)
        self.addCleanup(self.client.close)
        for i, plan in enumerate(["Starter", "Pro", "Pro"], 1):
            self.db.add(User(id=i, username=f"test{i}", password_hash="unused",
                             role="super_admin" if i == 3 else "user", plan=plan))
        self.db.commit()
        self.today = date.today()

    def request(self, path, user=2, method="GET"):
        return self.client.request(method, "/api/" + path, headers={
            "Authorization": "Bearer " + create_access_token(user)
        })

    def product(self, units=(), price=10, cost=2):
        product = Product(title="Sample", external_id="sample", price=price, unit_cost=cost)
        self.db.add(product)
        self.db.flush()
        for i, quantity in enumerate(units):
            day = self.today - timedelta(days=len(units) - 1 - i)
            self.db.add(ProductSnapshot(product_id=product.id, units_sold=quantity,
                                       cost=cost, captured_at=datetime.combine(day, datetime.min.time())))
        self.db.commit()
        return product

    def test_jwt_production(self):
        with patch.dict(os.environ, {}, clear=True):
            for key in (None, "short", " " * 40):
                with self.subTest(key_present=key is not None), self.assertRaises(ValidationError):
                    Settings(_env_file=None, environment="production",
                             **({"jwt_secret_key": key} if key else {}))
            Settings(_env_file=None, environment="production", jwt_secret_key=secrets.token_hex(32))

    def test_seed_disabled_and_roles(self):
        def seed(user):
            return self.request("demo/seed", user, "POST").status_code

        with patch.object(settings, "environment", "development"):
            self.assertEqual(seed(3), 403)
            with patch.object(settings, "demo_mode", True):
                self.assertEqual(seed(1), 403)
                self.assertEqual(seed(2), 403)
                self.assertEqual(seed(3), 200)
                self.assertEqual(seed(3), 409)
                self.assertEqual(self.db.query(Order).count(), 21)
                self.assertEqual(self.request("dashboard", 3).status_code, 200)

    def test_seed_preserves_business_data(self):
        shipping = Cost(day=self.today, category="shipping", amount=111, known=False)
        self.db.add(shipping)
        self.db.commit()
        with patch.object(settings, "environment", "development"), patch.object(settings, "demo_mode", True):
            response = self.request("demo/seed", 3, "POST")
        self.assertEqual(response.status_code, 409)
        self.db.refresh(shipping)
        self.assertEqual((shipping.amount, shipping.known), (111, False))
        self.assertEqual(self.db.query(Product).count(), 0)

    def test_starter_overview(self):
        self.assertEqual(self.client.get("/api/dashboard").status_code, 401)
        self.assertEqual(self.request("finance", 1).status_code, 403)
        data = self.request("dashboard", 1).json()
        self.assertIn("revenue", data["finance"])
        self.assertNotIn("product_cost", data["finance"])
        for module in ("products", "daily_report", "market_intelligence"):
            self.assertNotIn(module, data)
        self.assertIn("daily_report", self.request("dashboard").json())

    def test_missing_history(self):
        self.product()
        data = self.request("dashboard").json()
        self.assertIsNone(data["products"][0]["phoenix_score"])
        self.assertNotIn("Investigate Sample", data["daily_report"]["report"])

    def test_constant_sales_and_no_writes(self):
        p = self.product([1] * 7)
        self.assertEqual(calculate_product_scores(self.db)[0]["growth_percent"], 0)
        self.db.refresh(p)
        self.assertEqual(p.phoenix_score, 0)
        self.assertFalse(self.db.dirty)

    def test_zero_price(self):
        self.product([1, 2], price=0)
        item = calculate_product_scores(self.db)[0]
        self.assertIsNone(item["margin_percent"])
        self.assertFalse(item["data_available"]["margin"])
        self.assertEqual(item["growth_percent"], 100)

    def test_no_growth_baseline(self):
        self.product([0, 3])
        self.assertIsNone(calculate_product_scores(self.db)[0]["growth_percent"])

    def test_cost_coverage(self):
        self.db.add(Order(external_id="one", total=100))
        self.db.commit()
        missing = calculate_finances(self.db)
        self.assertEqual(missing["profit"], {"value": None, "state": "UNKNOWN"})
        self.assertIsNone(missing["marketing_spend"]["value"])
        self.assertEqual(len(missing["data_quality"]["missing"]), 3)
        self.product([1], cost=12)
        self.db.add(Cost(day=self.today, category="shipping", amount=8, known=True))
        self.db.add(MarketingMetric(day=self.today, source="sample", spend=0, known=True))
        self.db.commit()
        complete = calculate_finances(self.db)
        self.assertEqual(complete["profit"]["value"], 80)
        self.assertEqual(complete["profit_margin"]["value"], 80)
        self.db.add(Cost(day=self.today, category="fees", amount=5, known=False))
        self.db.commit()
        partial = calculate_finances(self.db)
        self.assertIsNone(partial["other_costs"]["value"])
        self.assertIsNone(partial["profit"]["value"])

    def test_zero_revenue_report(self):
        self.product([1])
        self.db.add(Cost(day=self.today, category="shipping", amount=0, known=True))
        self.db.add(MarketingMetric(day=self.today, source="sample", spend=0, known=True))
        self.db.commit()
        report = self.request("report/daily").json()
        self.assertIsNone(report["finance"]["profit_margin"]["value"])
        self.assertIn("Profit Margin: DATA REQUIRED", report["report"])

    def test_partial_period(self):
        self.product([1])
        self.db.add(MarketingMetric(day=self.today, source="sample", spend=0, known=True))
        self.db.add(Cost(day=self.today, category="shipping", amount=0, known=True))
        self.db.commit()
        data = calculate_finances(self.db, self.today - timedelta(days=1), self.today)
        self.assertEqual(len(data["data_quality"]["missing"]), 3)
        self.assertIsNone(data["profit"]["value"])

    def test_unscored_products_skipped(self):
        products = [{"product": "New", "investment_score": None},
                    {"product": "Existing", "investment_score": 0}]
        self.assertEqual(len(build_recommendations(products)), 1)
        result = asyncio.run(DemoAIProvider().analyze("", {"products": products}))
        self.assertIn("Existing", result)

    def test_development_only(self):
        with patch.object(settings, "environment", "production"), patch.object(settings, "demo_mode", True):
            self.assertEqual(self.request("demo/seed", 3, "POST").status_code, 403)
            data = self.request("dashboard", 3).json()
            self.assertFalse(data["system"]["can_seed_demo"])
            self.assertEqual(data["market_intelligence"]["countries"], [])

    def test_demo_totals_and_origin(self):
        with patch.object(settings, "environment", "development"), patch.object(settings, "demo_mode", True):
            self.assertTrue(self.request("dashboard", 3).json()["system"]["can_seed_demo"])
            self.assertEqual(self.request("demo/seed", 3, "POST").status_code, 200)
            data = self.request("dashboard", 3).json()
            self.assertFalse(data["system"]["can_seed_demo"])
            self.assertEqual(data["market_intelligence"]["mode"], "DEMO")
            self.assertEqual(data["finance"]["profit"]["value"], 74.5)
            for offset in range(7):
                day = self.today - timedelta(days=offset)
                expected = sum(row.revenue for row in self.db.query(ProductSnapshot)
                               if row.captured_at.date() == day)
                self.assertAlmostEqual(calculate_finances(self.db, day, day)["revenue"]["value"], expected)

    def test_null_snapshot_cost(self):
        self.product([1], cost=None)
        self.db.add(Cost(day=self.today, category="shipping", amount=0, known=True))
        self.db.add(MarketingMetric(day=self.today, source="sample", spend=0, known=True))
        self.db.commit()
        data = calculate_finances(self.db)
        self.assertEqual(data["data_quality"]["missing"], ["product_cost"])
        self.assertIsNone(data["profit"]["value"])

    def test_seeded_data_stays_labeled(self):
        self.db.add(Order(external_id="DEMO-ORDER-0", total=1))
        self.db.commit()
        data = self.request("dashboard").json()
        self.assertEqual(data["system"]["mode"], "DEMO MODE")
        self.assertEqual(data["daily_report"]["mode"], "DEMO MODE")

    def test_engine_entitlements_and_report_parity(self):
        self.product([1, 2])
        starter = self.request("dashboard", 1).json()["intelligence"]
        self.assertNotIn("Sample", str(starter))
        self.assertEqual(starter["signals"][0]["evidence"]["missing"], [])
        pro = self.request("dashboard").json()
        self.assertIn("Sample", str(pro["intelligence"]))
        self.assertEqual(pro["intelligence"], self.request("report/daily").json()["intelligence"])
        self.assertTrue(pro["intelligence"]["read_only"])

    def test_currency_guard(self):
        for code in ("EUR", "USD"):
            self.db.add(Order(external_id=code, total=100, currency=code))
        self.db.commit()
        data = self.request("dashboard").json()
        self.assertIsNone(data["finance"]["revenue"]["value"])
        self.assertIsNone(data["finance"]["profit"]["value"])
        self.assertEqual(data["intelligence"]["signals"][0]["rule"], "currency")
        self.assertNotIn("USD", str(self.request("dashboard", 1).json()))

    def test_category_rounding_and_profit_reconciliation(self):
        self.product([1], cost=2.675)
        self.db.add(Order(external_id="round", total=10.005, created_at=datetime.combine(self.today, datetime.min.time())))
        self.db.add(Cost(day=self.today, category="shipping", amount=0.005, known=True))
        self.db.add(MarketingMetric(day=self.today, source="sample", spend=0.005, known=True))
        self.db.commit()
        data = calculate_finances(self.db, self.today, self.today)
        for key, expected in {
            "revenue": 10.01, "product_cost": 2.68, "other_costs": 0.01,
            "marketing_spend": 0.01, "total_costs": 2.70, "profit": 7.31,
            "profit_margin": 73.03,
        }.items():
            self.assertEqual(data[key]["value"], expected, key)

    def test_subcent_values_accumulate_before_rounding(self):
        for i in range(3):
            self.db.add(Order(external_id=str(i), total=0.004,
                              created_at=datetime.combine(self.today, datetime.min.time())))
        self.db.commit()
        data = calculate_finances(self.db, self.today, self.today)
        self.assertEqual(data["revenue"]["value"], 0.01)
        self.assertIsNone(data["profit"]["value"])

    def test_negative_half_cent(self):
        self.db.add(Order(external_id="negative", total=-1.005,
                          created_at=datetime.combine(self.today, datetime.min.time())))
        self.db.commit()
        data = calculate_finances(self.db, self.today, self.today)
        self.assertEqual(data["revenue"]["value"], -1.01)

    def sales_order(self, key, days_ago, total, currency="EUR"):
        order = Order(external_id=key, total=total, currency=currency,
                      created_at=datetime.combine(self.today - timedelta(days=days_ago),
                                                  datetime.min.time()))
        self.db.add(order)
        self.db.flush()
        return order

    def test_sales_access_and_empty_window(self):
        self.assertEqual(self.request("sales", 1).status_code, 403)
        self.assertIn(self.client.get("/api/sales").status_code, (401, 403))
        self.sales_order("old", 7, 100)
        self.sales_order("future", -1, 200)
        self.db.commit()
        data = self.request("sales").json()
        self.assertEqual(data["status"], "NO_ORDERS")
        self.assertIsNone(data["summary"])

    def test_sales_window_and_average(self):
        for day in range(1, 7):
            self.sales_order(str(day), day, 10)
        self.sales_order("a", 0, 5)
        self.sales_order("b", 0, 10)
        self.db.commit()
        data = self.request("sales").json()
        self.assertEqual(len(data["daily_sales"]), 7)
        self.assertEqual(data["daily_sales"][0]["date"], data["period"]["start"])
        self.assertEqual(data["summary"], {
            "today_orders": 2, "today_revenue": 15, "total_orders": 8,
            "total_revenue": 75, "average_order_value": 9.38, "growth_percent": 50,
        })
        self.assertEqual(data["product_sales"], [])

    def test_sales_gaps_and_currency(self):
        self.sales_order("yesterday", 1, 0)
        self.db.commit()
        data = self.request("sales").json()
        self.assertIsNone(data["summary"]["growth_percent"])
        self.assertIsNone(data["summary"]["today_revenue"])
        self.assertEqual(data["daily_sales"][-2]["revenue"], 0)
        self.sales_order("foreign", 0, 10, "USD")
        self.db.commit()
        data = self.request("sales").json()
        self.assertEqual(data["status"], "UNSUPPORTED_CURRENCY")
        self.assertIsNone(data["summary"])

    def test_sales_product_reconciliation(self):
        product = self.product()
        order = self.sales_order("item", 0, 10)
        self.db.add(OrderItem(product_id=product.id, order_id=order.id,
                              quantity=2, unit_price=5))
        self.db.commit()
        sales = self.request("sales").json()["product_sales"]
        self.assertEqual(sales[0]["units_sold"], 2)
        self.assertEqual(sales[0]["revenue"], 10)
        order.total = 9
        self.db.commit()
        self.assertEqual(self.request("sales").json()["product_sales"], [])

    def test_sales_demo(self):
        with patch.object(settings, "environment", "development"), patch.object(settings, "demo_mode", True):
            self.assertEqual(self.request("demo/seed", 3, "POST").status_code, 200)
            data = self.request("sales").json()
            self.assertEqual(data["mode"], "DEMO MODE")
            self.assertEqual(data["summary"]["total_orders"], 21)
            self.assertEqual(len(data["product_sales"]), 5)
            self.assertAlmostEqual(sum(p["revenue"] for p in data["product_sales"]),
                                   data["summary"]["total_revenue"])

    def test_phase2_protected_routes(self):
        for path in ("products", "finance", "report/daily", "sales", "strategies", "market-intelligence"):
            with self.subTest(path=path):
                self.assertEqual(self.client.get("/api/" + path).status_code, 401)
                self.assertEqual(self.request(path, 1).status_code, 403)
                self.assertEqual(self.request(path, 2).status_code, 200)

    def test_strategy_templates_are_read_only(self):
        data = self.request("strategies").json()
        self.assertEqual(len(data["strategies"]), 3)
        self.assertTrue(all(row["status"] == "template" for row in data["strategies"]))
        self.assertEqual(self.request("strategies", 3).json(), data)

    def test_sales_decline_threshold_and_period(self):
        p = self.product([10, 10, 10, 8, 8, 8, 500])
        p.inventory = 80
        self.db.commit()
        data = self.request("dashboard").json()
        signals = data["intelligence"]["signals"]
        decline = [row for row in signals if row["rule"] == "decline"]
        self.assertEqual(len(decline), 1)
        self.assertEqual(decline[0]["evidence"]["growth_pct"], -20)
        self.assertEqual(decline[0]["window"]["end"], (self.today - timedelta(days=1)).isoformat())
        self.assertEqual(signals, self.request("report/daily").json()["intelligence"]["signals"])
        self.assertNotIn("growth", [s["rule"] for s in signals])

    def test_short_coverage_prevents_scale_and_growth(self):
        p = self.product([5, 5, 5, 10, 10, 10, 0])
        p.inventory = 20
        self.db.commit()
        data = self.request("dashboard").json()
        row = data["products"][0]
        self.assertEqual(row["status"], "WATCH")
        self.assertEqual(row["score_details"]["stock_days"], 2)
        self.assertIn("SHORT_COVERAGE", row["score_details"]["scale_blockers"])
        rules = [s["rule"] for s in data["intelligence"]["signals"]]
        self.assertIn("stock_cover", rules)
        self.assertNotIn("growth", rules)
        self.assertNotIn("inventory", rules)
        self.assertEqual(row["score_details"]["daily_units"], [5, 5, 5, 10, 10, 10])

    def test_low_stock_has_one_stock_signal(self):
        p = self.product([5, 5, 5, 10, 10, 10, 0])
        p.inventory = 5
        self.db.commit()
        rules = [s["rule"] for s in self.request("dashboard").json()["intelligence"]["signals"]]
        self.assertEqual(rules.count("inventory"), 1)
        self.assertNotIn("stock_cover", rules)

    def test_three_days_of_stock_meets_threshold(self):
        p = self.product([5, 5, 5, 10, 10, 10, 0])
        p.inventory = 30
        self.db.commit()
        data = self.request("dashboard").json()
        self.assertEqual(data["products"][0]["status"], "SCALE")
        self.assertIn("growth", [s["rule"] for s in data["intelligence"]["signals"]])

    def test_partial_history_cannot_trigger_growth_or_decline(self):
        p = self.product([1, 100])
        p.inventory = 400
        self.db.commit()
        data = self.request("dashboard").json()
        rules = [s["rule"] for s in data["intelligence"]["signals"]]
        self.assertIn("product_coverage", rules)
        self.assertNotIn("growth", rules)
        self.assertNotIn("decline", rules)
        self.assertIsNone(data["products"][0]["phoenix_score"])

    def test_starter_cannot_request_product_details_by_query(self):
        self.product([1] * 7)
        data = self.request("dashboard?shop_id=2&plan=Pro", 1).json()
        self.assertNotIn("products", data)
        self.assertNotIn("score_details", str(data))
        self.assertNotIn("Sample", str(data))

    def test_disabled_user_loses_access(self):
        self.db.get(User, 2).is_active = False
        self.db.commit()
        self.assertIn(self.request("dashboard").status_code, (401, 403))

    def history(self, days, *, amount=100, expense=80):
        product = self.product()
        for offset in range(1, days + 1):
            day = self.today - timedelta(days=offset)
            self.sales_order(f"order-{offset}", offset, amount)
            self.db.add(ProductSnapshot(product_id=product.id, cost=expense,
                                        captured_at=datetime.combine(day, datetime.min.time())))
            self.db.add(Cost(day=day, category="other", amount=0, known=True))
            self.db.add(MarketingMetric(day=day, source="sample", spend=0, known=True))
        self.db.commit()
        return product

    def windows(self):
        return build_overview(self.db, today=self.today, detailed=True)["windows"]

    def test_overview_empty(self):
        result = self.request("dashboard").json()["overview"]
        self.assertEqual(len(result["windows"]), 6)
        for window in result["windows"].values():
            self.assertIsNone(window["health"])
            self.assertIsNone(window["current"]["revenue"])
            self.assertEqual(window["signals"][0]["id"], "coverage")
            self.assertEqual(window["covered"], 0)

    def test_overview_boundaries_and_constant_health(self):
        self.history(180)
        self.sales_order("today", 0, 400)
        self.sales_order("too-old", 181, 400)
        self.sales_order("tomorrow", -1, 400)
        self.db.commit()
        windows = self.windows()
        for size in (7, 30, 90):
            w = windows[f"{size}-closed"]
            self.assertEqual(w["health"]["value"], 100)
            self.assertEqual(w["current"]["revenue"], 100 * size)
            self.assertEqual(w["previous"]["revenue"], 100 * size)
            self.assertEqual(w["changes"]["profit"], 0)
            self.assertEqual(w["end"], (self.today - timedelta(days=1)).isoformat())
            self.assertEqual(windows[f"{size}-live"]["current"]["revenue"], 100 * size + 300)

    def test_overview_demo_coverage_and_roles(self):
        with patch.object(settings, "environment", "development"), patch.object(settings, "demo_mode", True):
            self.assertEqual(self.request("demo/seed", 3, "POST").status_code, 200)
            result = self.request("dashboard", 1).json()
            self.assertEqual(result["intelligence"]["source"], "DEMO")
            starter = result["overview"]
            self.assertNotIn("marketing_spend", str(starter))
            self.assertNotIn("product_cost", str(starter))
            self.assertEqual(starter["windows"]["7-live"]["current"]["orders"], 21)
            self.assertEqual(starter["windows"]["7-live"]["covered"], 7)
            self.assertIsNone(starter["windows"]["7-live"]["changes"]["revenue"])
            self.assertIsNone(starter["windows"]["30-live"]["health"])
            self.assertEqual(starter["windows"]["7-closed"]["covered"], 6)

    def test_overview_margin_loss_and_priority(self):
        self.history(14)
        for order in self.db.query(Order):
            if (self.today - order.created_at.date()).days <= 7:
                order.total = 75
        self.db.commit()
        w = self.windows()["7-closed"]
        self.assertEqual(w["current"]["profit"], -35)
        self.assertEqual(w["changes"]["profit"], -175)
        self.assertIn("down 175,00 €", w["summary"])
        self.assertEqual(w["changes"]["profit_margin"], -26.67)
        self.assertEqual(w["changes"]["revenue"], -25)
        self.assertEqual([s["id"] for s in w["signals"]], ["period_loss", "margin_drop", "revenue_drop"])
        self.assertEqual(w["health"]["value"], 20)

    def test_overview_no_growth_from_zero(self):
        self.history(14, amount=0, expense=0)
        w = self.windows()["7-closed"]
        self.assertEqual(w["current"]["profit"], 0)
        self.assertIsNone(w["changes"]["revenue"])
        self.assertIsNone(w["health"])

    def test_overview_unknown_costs_preserve_orders(self):
        self.history(7)
        self.db.query(MarketingMetric).first().known = False
        self.db.commit()
        w = self.windows()["7-closed"]
        self.assertEqual(w["current"]["orders"], 7)
        self.assertEqual(w["covered"], 6)
        self.assertIsNone(w["current"]["profit"])
        self.assertIsNone(w["health"])

    def test_overview_duplicate_snapshot(self):
        product = self.history(7)
        self.db.add(ProductSnapshot(product_id=product.id, cost=0, captured_at=datetime.combine(
            self.today - timedelta(days=1), datetime.min.time())))
        self.db.commit()
        w = self.windows()["7-closed"]
        self.assertIsNone(w["health"])
        self.assertIsNone(w["current"]["total_costs"])

    def test_overview_unsupported_currency(self):
        self.history(7)
        self.db.query(Order).first().currency = "USD"
        self.db.commit()
        w = self.windows()["7-closed"]
        self.assertIsNone(w["current"]["revenue"])
        self.assertIsNone(w["health"])
        self.assertEqual(w["current"]["orders"], 7)

    def test_overview_closed_growth_only(self):
        self.history(14)
        for order in self.db.query(Order):
            if (self.today - order.created_at.date()).days <= 7:
                order.total = 115
        self.db.commit()
        self.assertIn("revenue_gain", [s["id"] for s in self.windows()["7-closed"]["signals"]])
        self.assertNotIn("revenue_gain", [s["id"] for s in self.windows()["7-live"]["signals"]])

    def test_overview_bounded_queries(self):
        from sqlalchemy import event
        self.history(14)
        calls = []
        engine = self.db.get_bind()
        def record(conn, cursor, statement, params, context, many):
            calls.append(statement)
        event.listen(engine, "before_cursor_execute", record)
        self.addCleanup(event.remove, engine, "before_cursor_execute", record)
        self.windows()
        self.assertEqual(len(calls), 4)
        self.assertTrue(all(c.lstrip().startswith("SELECT") for c in calls))

    def review(self, user=2, **profile):
        return self.client.post("/api/analysis", json=profile,
                                headers={"Authorization": "Bearer " + create_access_token(user)})

    def test_analysis_contract(self):
        for endpoint in ("analysis", "scenario"):
            self.assertEqual(self.client.post("/api/" + endpoint, json={}).status_code, 401)
            self.assertEqual(self.client.post("/api/" + endpoint, json={}, headers={
                "Authorization": "Bearer " + create_access_token(1)}).status_code, 403)
        self.assertEqual(self.review(3).status_code, 200)
        for profile in ({"goal": "unknown"}, {"period": "all"}, {"risk": "x"},
                        {"capital": -1}, {"target_margin": 101}, {"owner": 42}):
            self.assertEqual(self.review(**profile).status_code, 422)

    def test_month_leap_year_and_week_boundary(self):
        self.assertEqual(bounds("month", date(2024, 3, 1), True),
                         (date(2024, 1, 1), date(2024, 1, 31), date(2024, 2, 1), date(2024, 2, 29)))
        self.assertEqual(bounds("week", date(2024, 1, 1), True)[2:], (date(2023, 12, 25), date(2023, 12, 31)))
        self.assertEqual(bounds("year", date(2025, 6, 1), True)[2:], (date(2024, 1, 1), date(2024, 12, 31)))

    def test_all_periods_empty(self):
        for period in ("day", "week", "month", "year", "7d", "30d", "90d"):
            for closed in (True, False):
                data = self.review(period=period, closed=closed).json()
                self.assertIsNone(data["current"]["profit"])
                self.assertIsNone(data["forecast"])
                self.assertEqual(data["plans"][0]["id"], "quality")
                self.assertEqual(data["daily"][-1]["date"], data["current"]["end"])

    def test_product_and_market_demo(self):
        with patch.object(settings, "environment", "development"), patch.object(settings, "demo_mode", True):
            self.request("demo/seed", 3, "POST")
            data = self.review().json()
        self.assertEqual(data["mode"], "DEMO MODE")
        self.assertTrue(data["read_only"])
        self.assertEqual(len(data["products"]), 5)
        self.assertEqual(len(data["markets"]), 3)
        self.assertEqual(sum(m["orders"] for m in data["markets"]), 21)
        self.assertTrue(all(not m["products"] for m in data["markets"]))
        self.assertTrue(all(p["score"] is not None for p in data["products"]))
        self.assertAlmostEqual(sum(p["revenue"] for p in data["products"]), data["current"]["revenue"])
        self.assertTrue(all(p["forecast"] is None for p in data["products"]))
        self.assertEqual(data["external_market"], "UNAVAILABLE")

    def test_reconciled_destinations(self):
        p = self.product()
        order = self.sales_order("a", 0, 10)
        order.country = "Germany"
        self.db.add(OrderItem(product_id=p.id, order_id=order.id, unit_price=5, quantity=2))
        self.db.commit()
        self.assertEqual(self.review().json()["markets"][0]["products"][0]["units"], 2)
        order.total = 11
        self.db.commit()
        self.assertEqual(self.review().json()["markets"][0]["products"], [])

    def test_score_history_requires_stock(self):
        p = self.history(14)
        p.inventory = 6
        for row in self.db.query(ProductSnapshot):
            row.revenue, row.units_sold = 100, 4
        self.db.commit()
        item = self.review(closed=True).json()["products"][0]
        self.assertEqual(item["risk"], "Short coverage")
        self.assertEqual(item["forecast"], 28)
        self.assertEqual(item["gross"], 140)
        self.assertTrue(all(day["score"] is None for day in item["series"]))
        self.db.add(InventorySnapshot(product_id=p.id, captured_at=datetime.combine(
            self.today - timedelta(days=1), datetime.min.time()), quantity=6))
        self.db.commit()
        item = self.review(closed=True).json()["products"][0]
        self.assertEqual(item["series"][-1]["score"], item["score"]["value"])
        self.assertTrue(0 <= item["score"]["value"] <= 100)

    def test_duplicate_snapshot_invalidates_contribution(self):
        p = self.history(7)
        self.db.add(ProductSnapshot(product_id=p.id, captured_at=datetime.combine(
            self.today - timedelta(days=2), datetime.min.time()), cost=0))
        self.db.commit()
        data = self.review(closed=True).json()
        self.assertIsNone(data["current"]["profit"])
        self.assertIsNone(data["products"][0]["gross"])
        self.assertIsNone(data["products"][0]["score"])

    def test_currency_blocks_aggregates(self):
        self.history(7)
        self.db.query(Order).first().currency = "USD"
        self.db.commit()
        data = self.review(closed=True).json()
        self.assertIsNone(data["current"]["revenue"])
        self.assertIsNone(data["products"][0]["revenue"])
        self.assertIsNone(data["markets"][0]["revenue"])

    def test_forecast_and_anomaly(self):
        self.history(30)
        data = self.review(period="30d", closed=True).json()
        self.assertEqual(data["forecast"], 700)
        self.assertEqual(data["weekdays"], [100] * 7)
        self.db.query(Order).order_by(Order.created_at.desc()).first().total = 200
        self.db.commit()
        self.assertEqual(self.review(period="30d", closed=True).json()["anomaly"]["baseline"], 100)

    def test_personalization_and_memory(self):
        self.history(7)
        data = self.review(closed=True, target_margin=30, goal="profit", avoid=["margin"]).json()
        self.assertEqual(data["plans"][0]["id"], "margin")
        self.assertTrue(data["plans"][0]["revisit"])
        self.assertFalse(self.review(closed=True, target_margin=30).json()["plans"][0]["revisit"])
        plans = self.review(closed=True, goal="retention").json()["plans"]
        self.assertEqual(plans[0]["id"], "stock")
        self.assertEqual(next(p["priority"] for p in plans if p["id"] == "retention"), 70)

    def test_provider_fallback_and_minimization(self):
        from unittest.mock import Mock
        provider = Mock()
        provider.describe.side_effect = RuntimeError("offline")
        data = analyze_workspace(self.db, Context(), narrator=provider)
        self.assertEqual(set(provider.describe.call_args.args[0]), {"start", "end", "profit"})
        self.assertIn("Verify", data["summary"])

    def test_scenario_reconciliation_and_required_inputs(self):
        auth = {"Authorization": "Bearer " + create_access_token(2)}
        body = dict(gross=150, discounts=10, refunds=20, tax=20, goods=30, shipping=5,
                    fees=5, marketing=10, fixed=20, opening=45, receipts=20, payments=30)
        result = self.client.post("/api/scenario", headers=auth, json=body).json()
        self.assertEqual(result, dict(net=100, contribution=50, profit=30, margin=30,
                                      break_even=40, flow=-10, closing=35))
        body["goods"] = 100
        self.assertIsNone(self.client.post("/api/scenario", headers=auth, json=body).json()["break_even"])
        del body["tax"]
        self.assertEqual(self.client.post("/api/scenario", headers=auth, json=body).status_code, 422)

    def test_memory_success_is_context_not_proof(self):
        self.history(7)
        data = self.review(closed=True, target_margin=30, worked=["margin"]).json()
        self.assertIn("earlier successful review", data["plans"][0]["action"])
        self.assertNotIn("earlier successful review",
                         self.review(closed=True, target_margin=30).json()["plans"][0]["action"])

    def test_exact_anomaly_threshold(self):
        self.history(30)
        self.db.query(Order).order_by(Order.created_at.desc()).first().total = 70
        self.db.commit()
        self.assertEqual(self.review(period="30d", closed=True).json()["anomaly"]["revenue"], 70)
