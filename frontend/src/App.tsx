import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Brain,
  Globe2,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Package,
  ShoppingCart,
  CircleDollarSign,
  Target,
  Zap,
  MapPin,
  Search,
  BarChart3,
} from "lucide-react";

import { getDashboard, getMarketIntelligence, seedDemo } from "./api";

import type {
  Dashboard,
  Product,
  MarketCountry,
  MarketIntelligence,
} from "./types";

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
  if (value == null) return "—";

  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function percent(value: number | null | undefined) {
  if (value == null) return "—";
  return `${value.toFixed(1)}%`;
}

function score(value: number | null | undefined) {
  if (value == null) return "—";
  return value.toFixed(1);
}

export default function App() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [marketData, setMarketData] =
    useState<MarketIntelligence | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState<Page>("Market Intelligence");

  async function refresh() {
    setLoading(true);
    setError("");

    try {
      const dashboard = await getDashboard();
      setData(dashboard);

      try {
        const market = await getMarketIntelligence();
        setMarketData(market);
      } catch {
        setMarketData(null);
      }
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
      await refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Demo konnte nicht gestartet werden."
      );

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
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">P</div>

          <div>
            <strong>Phoenix</strong>

            <small>
              AI v{data?.system?.version ?? "0.1"}
            </small>
          </div>
        </div>

        <nav>
          {navigation.map((item) => (
            <button
              key={item}
              type="button"
              className={`nav-item ${
                page === item ? "active" : ""
              }`}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="side-note">
          <ShieldCheck size={18} />

          <div>
            <strong>Human controlled</strong>

            <small>
              Phoenix recommends.
              You decide.
            </small>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <p className="eyebrow">
              E-COMMERCE INTELLIGENCE
            </p>

            <h1>{page}</h1>

            <p className="muted">
              {page === "Market Intelligence"
                ? "Discover where your next product opportunity is."
                : `${page} — Phoenix AI intelligence module.`}
            </p>
          </div>

          <div className="actions">
            <button
              type="button"
              onClick={startDemo}
              disabled={loading}
            >
              {loading ? "Loading..." : "Start Demo"}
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

        {error && (
          <div className="error">
            <strong>
              Phoenix connection error
            </strong>

            <p>{error}</p>

            <button
              type="button"
              onClick={startDemo}
            >
              Start Demo Mode
            </button>
          </div>
        )}

        {page === "Overview" && (
          <Overview
            data={data}
            products={products}
            finance={finance}
            startDemo={startDemo}
          />
        )}

        {page === "Market Intelligence" && (
          <MarketIntelligencePage
            marketData={marketData}
            loading={loading}
            refresh={refresh}
          />
        )}

        {page === "Products" && (
          <ProductsPage products={products} />
        )}

        {page === "Finance" && (
          <FinancePage
            data={data}
            finance={finance}
          />
        )}

        {page === "Sales" && (
          <ComingSoon
            page="Sales"
            icon={<ShoppingCart size={40} />}
          />
        )}

        {page === "Strategies" && (
          <ComingSoon
            page="Strategies"
            icon={<Brain size={40} />}
          />
        )}

        {page === "Reports" && (
          <ComingSoon
            page="Reports"
            icon={<BarChart3 size={40} />}
          />
        )}

        <footer>
          <span>
            Phoenix AI v
            {data?.system?.version ?? "0.1"}
          </span>

          <span>READ ONLY</span>

          <span>Human decision required</span>
        </footer>
      </main>
    </div>
  );
}

/* ================================================= */
/* MARKET INTELLIGENCE */
/* ================================================= */

function MarketIntelligencePage({
  marketData,
  loading,
  refresh,
}: {
  marketData: MarketIntelligence | null;
  loading: boolean;
  refresh: () => void;
}) {
  const countries = marketData?.countries ?? [];

  const strongest = useMemo(() => {
    if (!countries.length) return [];

    return [...countries]
      .sort(
        (a, b) =>
          b.opportunity_score -
          a.opportunity_score
      )
      .slice(0, 5);
  }, [countries]);

  const totalMarkets = countries.length;

  const averageOpportunity =
    countries.length > 0
      ? countries.reduce(
          (sum, country) =>
            sum + country.opportunity_score,
          0
        ) / countries.length
      : 0;

  const averageSuccess =
    countries.length > 0
      ? countries.reduce(
          (sum, country) =>
            sum + country.success_probability,
          0
        ) / countries.length
      : 0;

  return (
    <div className="market-page">
      {/* HERO */}

      <section className="market-hero-new">
        <div className="market-hero-content">
          <div className="hero-icon">
            <Globe2 size={30} />
          </div>

          <div>
            <p className="eyebrow">
              PHOENIX MARKET INTELLIGENCE
            </p>

            <h2>
              Find the next winning market.
            </h2>

            <p>
              Phoenix scans market signals
              across countries and identifies
              where your products have the
              strongest potential.
            </p>
          </div>
        </div>

        <div className="market-live-status">
          <span className="live-dot" />
          MARKET ENGINE ONLINE

          <small>
            Continuous intelligence
          </small>
        </div>
      </section>

      {/* MARKET STATS */}

      <section className="market-stat-grid">
        <MarketStat
          icon={<Globe2 />}
          label="Markets analyzed"
          value={String(totalMarkets)}
        />

        <MarketStat
          icon={<Target />}
          label="Average opportunity"
          value={averageOpportunity
            ? averageOpportunity.toFixed(1)
            : "—"}
        />

        <MarketStat
          icon={<TrendingUp />}
          label="Average AI success"
          value={
            averageSuccess
              ? `${averageSuccess.toFixed(1)}%`
              : "—"
          }
        />

        <MarketStat
          icon={<Zap />}
          label="Intelligence status"
          value="ACTIVE"
        />
      </section>

      {/* WORLD MAP */}

      <section className="panel world-map-panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              GLOBAL MARKET MONITOR
            </p>

            <h2>
              Worldwide Opportunity Map
            </h2>

            <p className="muted">
              Phoenix is comparing product
              opportunities across global
              markets.
            </p>
          </div>

          <div className="map-controls">
            <span className="tag">
              {totalMarkets} MARKETS
            </span>

            <button
              type="button"
              className="icon-btn"
              onClick={refresh}
              disabled={loading}
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        <div className="real-world-map">
          <div className="map-grid-lines" />

          <div className="continent north-america">
            NORTH
            <br />
            AMERICA
          </div>

          <div className="continent south-america">
            SOUTH
            <br />
            AMERICA
          </div>

          <div className="continent europe">
            EUROPE
          </div>

          <div className="continent asia">
            ASIA
          </div>

          <div className="continent africa">
            AFRICA
          </div>

          <div className="continent australia">
            AUSTRALIA
          </div>

          {countries.map((country, index) => (
            <CountryMapPoint
              key={country.country_code}
              country={country}
              index={index}
            />
          ))}

          <div className="map-center">
            <Globe2 size={80} />

            <strong>PHOENIX</strong>

            <span>
              GLOBAL INTELLIGENCE
            </span>
          </div>
        </div>

        <div className="map-legend">
          <span>
            <i className="legend-dot high" />
            High opportunity
          </span>

          <span>
            <i className="legend-dot medium" />
            Medium opportunity
          </span>

          <span>
            <i className="legend-dot low" />
            Low opportunity
          </span>
        </div>

        <p className="map-disclaimer">
          Demo visualization. Market data is
          currently synthetic and will later be
          connected to real external market
          providers.
        </p>
      </section>

      {/* LIVE MARKET */}

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              LIVE MARKET INTELLIGENCE
            </p>

            <h2>
              What Phoenix is detecting
            </h2>
          </div>

          <div className="live-badge">
            <span className="live-dot" />
            LIVE ENGINE
          </div>
        </div>

        <div className="live-intelligence-grid">
          <LiveSignal
            icon={<TrendingUp />}
            title="Demand"
            value="High"
            text="Phoenix detects strong customer demand signals."
          />

          <LiveSignal
            icon={<Zap />}
            title="Growth"
            value="Accelerating"
            text="Markets with increasing demand receive higher priority."
          />

          <LiveSignal
            icon={<CircleDollarSign />}
            title="Margin"
            value="Optimized"
            text="Potential profitability is included in the opportunity score."
          />

          <LiveSignal
            icon={<ShieldCheck />}
            title="Competition"
            value="Monitored"
            text="Competitive pressure is evaluated before recommending a market."
          />
        </div>
      </section>

      {/* TOP OPPORTUNITIES */}

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              PHOENIX OPPORTUNITY ENGINE
            </p>

            <h2>
              Strongest opportunities right now
            </h2>
          </div>

          <Target size={22} />
        </div>

        {strongest.length === 0 ? (
          <div className="empty">
            <Globe2 size={22} />

            No market data available.

            <button
              type="button"
              onClick={refresh}
              disabled={loading}
            >
              Refresh Market Data
            </button>
          </div>
        ) : (
          <div className="opportunity-list">
            {strongest.map((country, index) => (
              <OpportunityRow
                key={country.country_code}
                country={country}
                rank={index + 1}
              />
            ))}
          </div>
        )}
      </section>

      {/* MARKET TABLE */}

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              MARKET DATABASE
            </p>

            <h2>
              Country opportunities
            </h2>
          </div>

          <div className="search-placeholder">
            <Search size={16} />
            Search markets
          </div>
        </div>

        <div className="market-table">
          <div className="market-row market-head">
            <span>Country</span>
            <span>Best Product</span>
            <span>AI Success</span>
            <span>Opportunity</span>
            <span>Growth</span>
            <span>Competition</span>
          </div>

          {countries.map((country) => (
            <div
              className="market-row"
              key={country.country_code}
            >
              <strong>
                {country.country}
              </strong>

              <span>
                {country.best_product}
              </span>

              <span className="score">
                {country.success_probability}%
              </span>

              <span className="score">
                {country.opportunity_score}
              </span>

              <span>
                {country.growth_percent}%
              </span>

              <span>
                {country.competition}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ================================================= */
/* MARKET STAT */
/* ================================================= */

function MarketStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="market-stat">
      <div className="market-stat-icon">
        {icon}
      </div>

      <span>{label}</span>

      <strong>{value}</strong>
    </div>
  );
}

/* ================================================= */
/* LIVE SIGNAL */
/* ================================================= */

function LiveSignal({
  icon,
  title,
  value,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  text: string;
}) {
  return (
    <div className="live-signal">
      <div className="live-signal-icon">
        {icon}
      </div>

      <div className="live-signal-content">
        <span>{title}</span>

        <strong>{value}</strong>

        <p>{text}</p>
      </div>

      <span className="signal-pulse" />
    </div>
  );
}

/* ================================================= */
/* MAP POINT */
/* ================================================= */

function CountryMapPoint({
  country,
  index,
}: {
  country: MarketCountry;
  index: number;
}) {
  const positions = [
    [20, 37],
    [26, 54],
    [42, 33],
    [48, 43],
    [52, 49],
    [56, 36],
    [61, 42],
    [67, 34],
    [73, 45],
    [78, 53],
    [83, 39],
    [70, 61],
    [58, 67],
    [46, 67],
  ];

  const position =
    positions[index % positions.length];

  const opportunity =
    country.opportunity_score;

  let level = "low";

  if (opportunity >= 75) {
    level = "high";
  } else if (opportunity >= 55) {
    level = "medium";
  }

  return (
    <div
      className={`country-map-point ${level}`}
      style={{
        left: `${position[0]}%`,
        top: `${position[1]}%`,
      }}
      title={`${country.country}: ${country.best_product} — ${country.opportunity_score}`}
    >
      <span className="map-pulse" />

      <span className="map-point-dot" />

      <span className="map-tooltip">
        <strong>
          {country.country}
        </strong>

        <small>
          {country.best_product}
        </small>

        <b>
          Opportunity {country.opportunity_score}
        </b>
      </span>
    </div>
  );
}

/* ================================================= */
/* OPPORTUNITY ROW */
/* ================================================= */

function OpportunityRow({
  country,
  rank,
}: {
  country: MarketCountry;
  rank: number;
}) {
  return (
    <div className="opportunity-row">
      <div className="rank">
        #{rank}
      </div>

      <div className="opportunity-country">
        <MapPin size={18} />

        <div>
          <strong>
            {country.country}
          </strong>

          <span>
            {country.best_product}
          </span>
        </div>
      </div>

      <div className="opportunity-recommendation">
        <span>
          Phoenix recommendation
        </span>

        <strong>
          {country.recommendation}
        </strong>
      </div>

      <div className="opportunity-score">
        <strong>
          {country.opportunity_score}
        </strong>

        <span>
          Opportunity
        </span>
      </div>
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
          icon={<CircleDollarSign />}
        />

        <Metric
          title="Orders today"
          value={String(
            finance?.orders?.value ?? "—"
          )}
          icon={<ShoppingCart />}
        />
      </section>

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
            <span>Product</span>
            <span>Score</span>
            <span>Trend</span>
            <span>Margin</span>
            <span>Inventory</span>
            <span>Status</span>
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
            products.slice(0, 10).map((product) => (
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
                  {product.status ??
                    "WATCH"}
                </span>
              </div>
            ))
          )}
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
          <CircleDollarSign size={22} />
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
          state={
            finance?.marketing_spend?.state
          }
        />

        <FinanceCard
          title="Other Costs"
          value={money(
            finance?.other_costs?.value
          )}
          icon={<CircleDollarSign />}
          state={
            finance?.other_costs?.state
          }
        />

        <FinanceCard
          title="Total Costs"
          value={money(
            finance?.total_costs?.value
          )}
          icon={<CircleDollarSign />}
          state={
            finance?.total_costs?.state
          }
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
            finance?.profit_margin?.value !=
            null
              ? `${finance.profit_margin.value.toFixed(
                  1
                )}%`
              : "—"
          }
          icon={<Activity />}
          state={
            finance?.profit_margin?.state
          }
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
              {data?.system?.name ??
                "Phoenix AI"}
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
                {product.status ??
                  "WATCH"}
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

      <span>{title}</span>

      <h2>{value}</h2>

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

      <p>{title}</p>

      <h2>{value}</h2>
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

      <h2>{page}</h2>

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
