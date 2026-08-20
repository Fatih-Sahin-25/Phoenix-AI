import { useEffect, useState } from "react";
alert("PHOENIX TEST");
import {
  Activity,
  Brain,
  Globe2,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Package,
  Wallet,
  ShoppingCart,
  Receipt,
  CircleDollarSign,
} from "lucide-react";

import {
  getDashboard,
  seedDemo,
  getMarketIntelligence,
} from "./api";

import type {
  MarketIntelligence,
} from "./api";
import type { Dashboard, Product } from "./types";

type Page =
  | "Overview"
  | "Market Intelligence"
  | "Products"
  | "Sales"
  | "Finance"
  | "Strategies"
  | "Reports";

const navigation: Page[] = [
  "Overview",
  "Market Intelligence",
  "Products",
  "Sales",
  "Finance",
  "Strategies",
  "Reports",
];

function money(value: number | null | undefined) {
  if (value == null) {
    return "—";
  }

  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function percent(value: number | null | undefined) {
  if (value == null) {
    return "—";
  }

  return `${value.toFixed(1)}%`;
}

function score(value: number | null | undefined) {
  if (value == null) {
    return "—";
  }

  return value.toFixed(1);
}

export default function App() {
  const [data, setData] = useState<Dashboard | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [page, setPage] = useState<Page>("Overview");

  console.log("Phoenix current page:", page);

  async function refresh() {
    setLoading(true);
    setError("");

    try {
      const result = await getDashboard();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Phoenix Backend nicht erreichbar."
      );
    } finally {
      setLoading(false);
    }
  }

  async function startDemo() {
    setLoading(true);
    setError("");

    try {
      await seedDemo();

      const result = await getDashboard();

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Demo konnte nicht gestartet werden."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const products = data?.products ?? [];
  const finance = data?.finance;

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-mark">
            P
          </div>

          <div>
            <strong>
              Phoenix
            </strong>

            <small>
              AI v{data?.system?.version ?? "0.1"}
            </small>
          </div>

        </div>


        {/* NAVIGATION */}

        <nav>

          {navigation.map((item) => (

            <button
              key={item}
              type="button"
              className={`nav-item ${
                page === item ? "active" : ""
              }`}
              onClick={() => {
                console.log("Clicked:", item);
                setPage(item);
              }}
            >
              {item}
            </button>

          ))}

        </nav>


        <div className="side-note">

          <ShieldCheck size={18} />

          <div>

            <strong>
              Human controlled
            </strong>

            <small>
              Phoenix recommends.
              You decide.
            </small>

          </div>

        </div>

      </aside>


      {/* MAIN */}

      <main>

        <header className="topbar">

          <div>

            <p className="eyebrow">
              E-COMMERCE INTELLIGENCE
            </p>

            <h1>
              {page}
            </h1>

            <p className="muted">
              {page === "Overview"
                ? "Your business intelligence command center."
                : `${page} — Phoenix AI intelligence module.`}
            </p>

          </div>


          <div className="actions">

            <button
              type="button"
              onClick={startDemo}
              disabled={loading}
            >
              {loading
                ? "Loading..."
                : "Start Demo"}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={refresh}
              disabled={loading}
              title="Refresh"
            >
              <RefreshCw size={18} />
            </button>

          </div>

        </header>


        {/* ERROR */}

        {error && (

          <div className="error">

            <strong>
              Phoenix connection error
            </strong>

            <p>
              {error}
            </p>

            <button
              type="button"
              onClick={startDemo}
            >
              Start Demo Mode
            </button>

          </div>

        )}


        {/* OVERVIEW */}

        {page === "Overview" && (

          <Overview
            data={data}
            products={products}
            finance={finance}
            startDemo={startDemo}
          />

        )}


        {/* FINANCE */}

        {page === "Finance" && (

          <FinancePage
            data={data}
            finance={finance}
          />

        )}


        {/* PRODUCTS */}

        {page === "Products" && (

          <ProductsPage
            products={products}
          />

        )}


        {/* SALES */}

        {page === "Sales" && (

          <ComingSoon
            page="Sales"
            icon={<ShoppingCart size={40} />}
          />

        )}


        {/* MARKET */}

        {page === "Market Intelligence" && (

          <ComingSoon
            page="Market Intelligence"
            icon={<Globe2 size={40} />}
          />

        )}


        {/* STRATEGIES */}

        {page === "Strategies" && (

          <ComingSoon
            page="Strategies"
            icon={<Brain size={40} />}
          />

        )}


        {/* REPORTS */}

        {page === "Reports" && (

          <ComingSoon
            page="Reports"
            icon={<Receipt size={40} />}
          />

        )}


        {/* FOOTER */}

        <footer>

          <span>
            Phoenix AI v
            {data?.system?.version ?? "0.1"}
          </span>

          <span>
            READ ONLY
          </span>

          <span>
            Human decision required
          </span>

        </footer>

      </main>

    </div>
  );
}


/* ================================================= */
/* OVERVIEW */
/* ================================================= */

function Overview({
  data,
  products,
  finance,
  startDemo,
}: {
  data: Dashboard | null;
  products: Product[];
  finance: Dashboard["finance"];
  startDemo: () => void;
}) {

  return (
    <>

      {/* HERO */}

      <section className="hero-grid">

        <div className="hero-card">

          <div className="hero-icon">
            <Brain size={28} />
          </div>

          <div>

            <p className="eyebrow">
              PHOENIX SIGNAL
            </p>

            <h2>
              Decision intelligence,
              not autopilot.
            </h2>

            <p>
              Phoenix analyzes products,
              sales, finance and market
              signals while keeping every
              purchase and sale under your
              control.
            </p>

          </div>

        </div>


        <div className="status-card">

          <span className="online-dot" />

          SYSTEM ONLINE

          <small>
            Mode:{" "}
            {data?.system?.mode ??
              "READ ONLY"}
          </small>

        </div>

      </section>


      {/* METRICS */}

      <section className="cards">

        <Metric
          title="Revenue today"
          value={money(
            finance?.revenue?.value
          )}
          icon={<TrendingUp />}
        />

        <Metric
          title="Profit today"
          value={money(
            finance?.profit?.value
          )}
          icon={<Activity />}
        />

        <Metric
          title="Costs today"
          value={money(
            finance?.total_costs?.value
          )}
          icon={<Globe2 />}
        />

        <Metric
          title="Orders today"
          value={String(
            finance?.orders?.value ?? "—"
          )}
          icon={<ShoppingCart />}
        />

      </section>


      {/* PRODUCTS */}

      <section className="panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              PRODUCT INTELLIGENCE
            </p>

            <h2>
              What deserves your attention?
            </h2>

          </div>

          <span className="tag">
            Human review only
          </span>

        </div>


        <div className="table">

          <div className="row head">

            <span>
              Product
            </span>

            <span>
              Score
            </span>

            <span>
              Trend
            </span>

            <span>
              Margin
            </span>

            <span>
              Inventory
            </span>

            <span>
              Status
            </span>

          </div>


          {products.length === 0 ? (

            <div className="empty">

              <Package size={20} />

              No product data yet.

              <button
                type="button"
                onClick={startDemo}
              >
                Load Demo Data
              </button>

            </div>

          ) : (

            products
              .slice(0, 10)
              .map((product) => (

                <div
                  className="row"
                  key={product.product}
                >

                  <strong>
                    {product.product}
                  </strong>

                  <span className="score">
                    {score(
                      product.investment_score
                    )}
                  </span>

                  <span>
                    {percent(
                      product.growth_percent
                    )}
                  </span>

                  <span>
                    {percent(
                      product.margin_percent
                    )}
                  </span>

                  <span>
                    {product.inventory ?? "—"}
                  </span>

                  <span className="status">
                    {product.status ?? "WATCH"}
                  </span>

                </div>

              ))

          )}

        </div>

      </section>


      {/* LOWER */}

      <section className="lower">

        <div className="panel">

          <div className="panel-head">

            <div>

              <p className="eyebrow">
                GLOBAL MARKET
              </p>

              <h2>
                Product × Country
              </h2>

            </div>

          </div>


          <div className="map-placeholder">

            <Globe2 size={40} />

            <strong>
              Global Market Intelligence
            </strong>

            <span>
              Live market data will be
              connected here.
            </span>

            <div className="countries">

              <span>
                🇩🇪 Germany
              </span>

              <span>
                🇺🇸 USA
              </span>

              <span>
                🇬🇧 UK
              </span>

              <span>
                🇫🇷 France
              </span>

              <span>
                🇪🇸 Spain
              </span>

            </div>

          </div>

        </div>


        <div className="panel">

          <div className="panel-head">

            <div>

              <p className="eyebrow">
                PHOENIX DAILY REPORT
              </p>

              <h2>
                Current intelligence
              </h2>

            </div>

          </div>


          <div className="recommendation">

            <span className="rec-dot" />

            <div>

              <strong>
                Phoenix recommendation
              </strong>

              <p>
                {data?.daily_report?.report ??
                  "No daily report available."}
              </p>

            </div>

          </div>

        </div>

      </section>

    </>
  );
}


/* ================================================= */
/* FINANCE */
/* ================================================= */

function FinancePage({
  data,
  finance,
}: {
  data: Dashboard | null;
  finance: Dashboard["finance"];
}) {

  const quality = finance?.data_quality;

  return (
    <div className="finance-page">

      <section className="finance-hero">

        <div>

          <p className="eyebrow">
            PHOENIX FINANCE
          </p>

          <h2>
            Financial Intelligence
          </h2>

          <p>
            Phoenix monitors your business
            finances and clearly separates
            known data from missing data.
          </p>

        </div>


        <div className="finance-mode">

          <Wallet size={22} />

          READ ONLY

        </div>

      </section>


      <section className="finance-cards">

        <FinanceCard
          title="Revenue"
          value={money(
            finance?.revenue?.value
          )}
          icon={<TrendingUp />}
          state={finance?.revenue?.state}
        />

        <FinanceCard
          title="Product Costs"
          value={money(
            finance?.product_cost?.value
          )}
          icon={<Package />}
          state={finance?.product_cost?.state}
        />

        <FinanceCard
          title="Marketing Spend"
          value={money(
            finance?.marketing_spend?.value
          )}
          icon={<Activity />}
          state={finance?.marketing_spend?.state}
        />

        <FinanceCard
          title="Other Costs"
          value={money(
            finance?.other_costs?.value
          )}
          icon={<Receipt />}
          state={finance?.other_costs?.state}
        />

        <FinanceCard
          title="Total Costs"
          value={money(
            finance?.total_costs?.value
          )}
          icon={<CircleDollarSign />}
          state={finance?.total_costs?.state}
        />

        <FinanceCard
          title="Profit"
          value={money(
            finance?.profit?.value
          )}
          icon={<TrendingUp />}
          state={finance?.profit?.state}
        />

        <FinanceCard
          title="Profit Margin"
          value={
            finance?.profit_margin?.value != null
              ? `${finance.profit_margin.value.toFixed(1)}%`
              : "—"
          }
          icon={<Activity />}
          state={finance?.profit_margin?.state}
        />

        <FinanceCard
          title="Orders"
          value={String(
            finance?.orders?.value ?? "—"
          )}
          icon={<ShoppingCart />}
          state={finance?.orders?.state}
        />

      </section>


      <section className="lower">

        <div className="panel">

          <div className="panel-head">

            <div>

              <p className="eyebrow">
                DATA QUALITY
              </p>

              <h2>
                Finance data status
              </h2>

            </div>

            <span
              className={
                quality?.state === "KNOWN"
                  ? "quality good"
                  : "quality warning"
              }
            >
              {quality?.state ?? "UNKNOWN"}
            </span>

          </div>


          {quality?.missing?.length ? (

            <div className="missing-data">

              <strong>
                Phoenix needs more data
              </strong>

              <p>
                These values are currently
                unavailable:
              </p>

              <ul>

                {quality.missing.map(
                  (item) => (
                    <li key={item}>
                      {item}
                    </li>
                  )
                )}

              </ul>

            </div>

          ) : (

            <div className="complete-data">

              <strong>
                Finance data complete
              </strong>

              <p>
                Phoenix has all required
                financial information.
              </p>

            </div>

          )}

        </div>


        <div className="panel">

          <div className="panel-head">

            <div>

              <p className="eyebrow">
                PHOENIX ANALYSIS
              </p>

              <h2>
                Current financial situation
              </h2>

            </div>

          </div>


          <div className="finance-analysis">

            <div>
              <span>Revenue</span>
              <strong>
                {money(
                  finance?.revenue?.value
                )}
              </strong>
            </div>

            <div>
              <span>Marketing</span>
              <strong>
                {money(
                  finance?.marketing_spend?.value
                )}
              </strong>
            </div>

            <div>
              <span>Other costs</span>
              <strong>
                {money(
                  finance?.other_costs?.value
                )}
              </strong>
            </div>

            <div>
              <span>Profit</span>
              <strong>
                {money(
                  finance?.profit?.value
                )}
              </strong>
            </div>

          </div>


          <div className="finance-notice">

            <ShieldCheck size={18} />

            <span>
              Phoenix never invents missing
              financial data. Unknown values
              stay unknown until real data is
              connected.
            </span>

          </div>

        </div>

      </section>


      <section className="panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              REPORTING PERIOD
            </p>

            <h2>
              Current period
            </h2>

          </div>

        </div>


        <div className="period">

          <div>
            <span>Start</span>

            <strong>
              {finance?.period?.start ?? "—"}
            </strong>
          </div>

          <div>
            <span>End</span>

            <strong>
              {finance?.period?.end ?? "—"}
            </strong>
          </div>

          <div>
            <span>System</span>

            <strong>
              {data?.system?.name ?? "Phoenix AI"}
            </strong>
          </div>

        </div>

      </section>

    </div>
  );
}


/* ================================================= */
/* PRODUCTS */
/* ================================================= */

function ProductsPage({
  products,
}: {
  products: Product[];
}) {

  return (
    <section className="panel">

      <div className="panel-head">

        <div>

          <p className="eyebrow">
            PRODUCT INTELLIGENCE
          </p>

          <h2>
            All Products
          </h2>

        </div>

        <span className="tag">
          READ ONLY
        </span>

      </div>


      <div className="table">

        <div className="row head">

          <span>Product</span>

          <span>Phoenix Score</span>

          <span>Investment</span>

          <span>Growth</span>

          <span>Margin</span>

          <span>Status</span>

        </div>


        {products.length === 0 ? (

          <div className="empty">
            No product data available.
          </div>

        ) : (

          products.map((product) => (

            <div
              className="row"
              key={product.product}
            >

              <strong>
                {product.product}
              </strong>

              <span>
                {score(
                  product.phoenix_score
                )}
              </span>

              <span>
                {score(
                  product.investment_score
                )}
              </span>

              <span>
                {percent(
                  product.growth_percent
                )}
              </span>

              <span>
                {percent(
                  product.margin_percent
                )}
              </span>

              <span className="status">
                {product.status ?? "WATCH"}
              </span>

            </div>

          ))

        )}

      </div>

    </section>
  );
}


/* ================================================= */
/* FINANCE CARD */
/* ================================================= */

function FinanceCard({
  title,
  value,
  icon,
  state,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  state?: "KNOWN" | "UNKNOWN";
}) {

  return (
    <div className="finance-card">

      <div className="finance-card-icon">
        {icon}
      </div>

      <span>
        {title}
      </span>

      <h2>
        {value}
      </h2>

      <small
        className={
          state === "KNOWN"
            ? "known"
            : "unknown"
        }
      >
        {state ?? "UNKNOWN"}
      </small>

    </div>
  );
}


/* ================================================= */
/* METRIC */
/* ================================================= */

function Metric({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {

  return (
    <div className="metric">

      <div className="metric-icon">
        {icon}
      </div>

      <p>
        {title}
      </p>

      <h2>
        {value}
      </h2>

    </div>
  );
}


/* ================================================= */
/* COMING SOON */
/* ================================================= */

function ComingSoon({
  page,
  icon,
}: {
  page: Page;
  icon: React.ReactNode;
}) {

  return (
    <section className="coming-soon">

      <div className="coming-icon">
        {icon}
      </div>

      <p className="eyebrow">
        PHOENIX MODULE
      </p>

      <h2>
        {page}
      </h2>

      <p>
        This Phoenix intelligence module
        is prepared for the next development
        phase.
      </p>

      <span>
        Coming in the next version.
      </span>

    </section>
  );
}
