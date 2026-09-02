import {
  useEffect,
  useMemo,
  useState,
} from "react";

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
  Zap,
  Target,
  MapPin,
  ArrowUpRight,
  Search,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from "react-simple-maps";

import {
  getDashboard,
  getMarketIntelligence,
  getSales,
  seedDemo,
} from "./api";

import type {
  Dashboard,
  Product,
  MarketCountry,
  MarketIntelligence,
  SalesData,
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

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

function money(
  value: number | null | undefined
) {
  if (value == null) return "—";

  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function percent(
  value: number | null | undefined
) {
  if (value == null) return "—";

  return `${value.toFixed(1)}%`;
}

function score(
  value: number | null | undefined
) {
  if (value == null) return "—";

  return value.toFixed(1);
}

export default function App() {
  const [data, setData] =
    useState<Dashboard | null>(null);

  const [marketData, setMarketData] =
    useState<MarketIntelligence | null>(
      null
    );

  const [salesData, setSalesData] =
    useState<SalesData | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [page, setPage] =
    useState<Page>(
      "Market Intelligence"
    );

  async function refresh() {
    setLoading(true);
    setError("");

    try {
      const dashboard =
        await getDashboard();

      setData(dashboard);

      try {
        const market =
          await getMarketIntelligence();

        setMarketData(market);
      } catch {
        setMarketData(null);
      }

      try {
        const sales =
          await getSales();

        setSalesData(sales);
      } catch {
        setSalesData(null);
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

  const products =
    data?.products ?? [];

  const finance =
    data?.finance;

  return (
    <div className="app">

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
              AI v
              {data?.system?.version ??
                "0.1"}
            </small>
          </div>

        </div>

        <nav>
          {navigation.map(
            (item) => (
              <button
                key={item}
                type="button"
                className={`nav-item ${
                  page === item
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  setPage(item)
                }
              >
                {item}
              </button>
            )
          )}
        </nav>

        <div className="side-note">

          <ShieldCheck size={18} />

          <div>

            <strong>
              Human controlled
            </strong>

            <small>
              Phoenix recommends.
              <br />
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

            <h1>
              {page}
            </h1>

            <p className="muted">

              {page ===
              "Market Intelligence"
                ? "Discover where the next profitable market opportunity is hiding."
                : page === "Sales"
                ? "Understand revenue, orders and product sales performance."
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

        {page ===
          "Market Intelligence" && (
          <MarketIntelligencePage
            marketData={marketData}
            loading={loading}
            refresh={refresh}
          />
        )}

        {page === "Products" && (
          <ProductsPage
            products={products}
          />
        )}

        {page === "Sales" && (
          <SalesPage
            salesData={salesData}
            loading={loading}
            refresh={refresh}
            startDemo={startDemo}
          />
        )}

        {page === "Finance" && (
          <FinancePage
            data={data}
            finance={finance}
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
            icon={<Receipt size={40} />}
          />
        )}

        <footer>

          <span>
            Phoenix AI v
            {data?.system?.version ??
              "0.1"}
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
/* MARKET INTELLIGENCE */
/* ================================================= */

function MarketIntelligencePage({
  marketData,
  loading,
  refresh,
}: {
  marketData:
    | MarketIntelligence
    | null;

  loading: boolean;

  refresh: () => void;
}) {
  const countries =
    marketData?.countries ?? [];

  const strongest = useMemo(() => {
    if (!countries.length)
      return [];

    const sorted = [
      ...countries,
    ].sort(
      (a, b) =>
        b.opportunity_score -
        a.opportunity_score
    );

    return sorted.slice(0, 5);
  }, [countries]);

  const averageSuccess =
    useMemo(() => {
      if (!countries.length)
        return 0;

      return (
        countries.reduce(
          (
            sum: number,
            country: MarketCountry
          ) =>
            sum +
            country.success_probability,
          0
        ) / countries.length
      );
    }, [countries]);

  const averageGrowth =
    useMemo(() => {
      if (!countries.length)
        return 0;

      return (
        countries.reduce(
          (
            sum: number,
            country: MarketCountry
          ) =>
            sum +
            country.growth_percent,
          0
        ) / countries.length
      );
    }, [countries]);

  return (
    <div className="market-page">

      <section className="market-intelligence-hero">

        <div className="market-hero-content">

          <div className="hero-icon">
            <Globe2 size={30} />
          </div>

          <div>

            <p className="eyebrow">
              PHOENIX MARKET INTELLIGENCE
            </p>

            <h2>
              Find the next market
              worth entering.
            </h2>

            <p>
              Phoenix scans market signals,
              product demand, growth,
              competition and expected
              profitability to identify
              promising opportunities.
            </p>

          </div>

        </div>

        <div className="market-live-status">

          <span className="online-dot" />

          <div>

            <strong>
              MARKET ENGINE ONLINE
            </strong>

            <small>
              Monitoring{" "}
              {marketData?.count ??
                0}{" "}
              markets
            </small>

          </div>

        </div>

      </section>

      <section className="market-kpis">

        <MarketKPI
          icon={<Globe2 />}
          label="Markets analyzed"
          value={String(
            marketData?.count ?? 0
          )}
        />

        <MarketKPI
          icon={<Target />}
          label="Avg. AI success"
          value={`${averageSuccess.toFixed(
            1
          )}%`}
        />

        <MarketKPI
          icon={<TrendingUp />}
          label="Avg. growth"
          value={`${averageGrowth.toFixed(
            1
          )}%`}
        />

        <MarketKPI
          icon={<Zap />}
          label="Top opportunity"
          value={
            strongest[0]
              ? strongest[0].opportunity_score.toFixed(
                  1
                )
              : "—"
          }
        />

      </section>

      <section className="market-grid">

        <div className="panel map-panel">

          <div className="panel-head">

            <div>

              <p className="eyebrow">
                GLOBAL MARKET SCAN
              </p>

              <h2>
                Opportunity World Map
              </h2>

            </div>

            <span className="tag">
              LIVE ENGINE
            </span>

          </div>

          <div className="real-world-map">

            <ComposableMap
              projectionConfig={{
                scale: 145,
              }}
              style={{
                width: "100%",
                height: "100%",
              }}
            >

              <Geographies
                geography={GEO_URL}
              >
                {({
                  geographies,
                }) =>
                  geographies.map(
                    (geo) => (
                      <Geography
                        key={
                          geo.rsmKey
                        }
                        geography={
                          geo
                        }
                        style={{
                          default: {
                            fill: "#101826",
                            stroke:
                              "rgba(255,255,255,0.08)",
                            strokeWidth: 0.5,
                            outline:
                              "none",
                          },
                          hover: {
                            fill: "#18263a",
                            outline:
                              "none",
                          },
                          pressed: {
                            fill: "#18263a",
                            outline:
                              "none",
                          },
                        }}
                      />
                    )
                  )
                }
              </Geographies>

              {countries.map(
                (
                  country: MarketCountry,
                  index: number
                ) => {

                  const coordinates =
                    getCountryCoordinates(
                      country.country_code,
                      index
                    );

                  return (
                    <Marker
                      key={
                        country.country_code
                      }
                      coordinates={
                        coordinates
                      }
                    >

                      <g
                        className="map-marker"
                        style={{
                          cursor:
                            "pointer",
                        }}
                      >

                        <circle
                          r={7}
                          className="map-pulse"
                        />

                        <circle
                          r={3.5}
                          className="map-core"
                        />

                        <text
                          textAnchor="middle"
                          y={-12}
                          className="map-label"
                        >
                          {
                            country.country_code
                          }
                        </text>

                      </g>

                    </Marker>
                  );
                }
              )}

            </ComposableMap>

            <div className="map-overlay">

              <div>

                <span>
                  <span className="legend-dot" />
                  Phoenix opportunity
                </span>

                <span>
                  <span className="legend-dot weak" />
                  Market signal
                </span>

              </div>

            </div>

          </div>

          <div className="map-footer">

            <MapPin size={16} />

            <span>
              Each signal represents a
              market opportunity detected
              by Phoenix.
            </span>

          </div>

          <p className="map-disclaimer">
            Current visualization uses demo
            market intelligence data. Real
            external market providers can be
            connected in the next development
            phase.
          </p>

        </div>

        <div className="panel opportunity-panel">

          <div className="panel-head">

            <div>

              <p className="eyebrow">
                PHOENIX RANKING
              </p>

              <h2>
                Strongest opportunities
              </h2>

            </div>

            <Target size={22} />

          </div>

          {strongest.length === 0 ? (
            <div className="empty">

              <AlertTriangle size={22} />

              <p>
                No market data available.
              </p>

              <button
                type="button"
                onClick={refresh}
                disabled={loading}
              >
                Refresh Market Data
              </button>

            </div>
          ) : (
            <div className="strongest-list">

              {strongest.map(
                (
                  country: MarketCountry,
                  index: number
                ) => (
                  <OpportunityCard
                    key={
                      country.country_code
                    }
                    country={country}
                    rank={
                      index + 1
                    }
                  />
                )
              )}

            </div>
          )}

        </div>

      </section>

      <section className="panel live-intelligence">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              LIVE MARKET INTELLIGENCE
            </p>

            <h2>
              What Phoenix is monitoring
            </h2>

            <p className="panel-description">
              Phoenix continuously evaluates
              the signals that determine
              whether a market is attractive.
            </p>

          </div>

          <div className="live-badge">

            <span className="online-dot" />

            MONITORING

          </div>

        </div>

        <div className="intelligence-grid">

          <IntelligenceItem
            icon={<Search />}
            title="Demand"
            text="Phoenix evaluates customer demand and identifies products with strong market pull."
          />

          <IntelligenceItem
            icon={<TrendingUp />}
            title="Growth"
            text="Phoenix looks for markets where demand is accelerating rather than simply already being large."
          />

          <IntelligenceItem
            icon={<CircleDollarSign />}
            title="Margin"
            text="Expected margin is considered so that high demand does not automatically become a bad investment."
          />

          <IntelligenceItem
            icon={<ShieldCheck />}
            title="Competition"
            text="Phoenix evaluates competitive pressure and avoids treating crowded markets as automatically attractive."
          />

          <IntelligenceItem
            icon={<BarChart3 />}
            title="Success probability"
            text="Signals are combined into an estimated probability that the product can perform successfully."
          />

          <IntelligenceItem
            icon={<Target />}
            title="Opportunity score"
            text="Phoenix combines multiple market signals into one decision-support score."
          />

        </div>

      </section>

      <section className="panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              MARKET INTELLIGENCE DATABASE
            </p>

            <h2>
              Country opportunities
            </h2>

          </div>

          <span className="tag">
            {countries.length} MARKETS
          </span>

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

          {countries.map(
            (
              country: MarketCountry
            ) => (
              <div
                className="market-row"
                key={
                  country.country_code
                }
              >

                <div className="country-name">

                  <strong>
                    {country.country}
                  </strong>

                  <small>
                    {
                      country.country_code
                    }
                  </small>

                </div>

                <span>
                  {
                    country.best_product
                  }
                </span>

                <span className="score">
                  {
                    country.success_probability
                  }%
                </span>

                <span className="score opportunity-score">
                  {
                    country.opportunity_score
                  }
                </span>

                <span>
                  {
                    country.growth_percent
                  }%
                </span>

                <span>
                  {
                    country.competition
                  }
                </span>

              </div>
            )
          )}

        </div>

      </section>

    </div>
  );
}

/* ================================================= */
/* MARKET KPI */
/* ================================================= */

function MarketKPI({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="market-kpi">

      <div className="market-kpi-icon">
        {icon}
      </div>

      <div>

        <span>
          {label}
        </span>

        <strong>
          {value}
        </strong>

      </div>

    </div>
  );
}

/* ================================================= */
/* OPPORTUNITY CARD */
/* ================================================= */

function OpportunityCard({
  country,
  rank,
}: {
  country: MarketCountry;
  rank: number;
}) {
  return (
    <div className="opportunity-card">

      <div className="rank">
        #{rank}
      </div>

      <div className="opportunity-icon">
        <Package size={20} />
      </div>

      <div className="opportunity-info">

        <span>
          {country.country}
        </span>

        <strong>
          {country.best_product}
        </strong>

        <small>
          {country.recommendation}
        </small>

      </div>

      <div className="opportunity-score-box">

        <strong>
          {country.opportunity_score}
        </strong>

        <span>
          SCORE
        </span>

      </div>

      <ArrowUpRight
        size={17}
        className="arrow"
      />

    </div>
  );
}

/* ================================================= */
/* COUNTRY COORDINATES */
/* ================================================= */

function getCountryCoordinates(
  code: string,
  index: number
): [number, number] {

  const coordinates: Record<
    string,
    [number, number]
  > = {

    US: [-100, 39],
    CA: [-106, 56],
    MX: [-102, 23],
    BR: [-51, -10],
    AR: [-64, -34],
    GB: [-3, 55],
    DE: [10, 51],
    FR: [2, 46],
    ES: [-4, 40],
    IT: [12, 42],
    NL: [5, 52],
    TR: [35, 39],
    SA: [45, 24],
    AE: [54, 24],
    IN: [78, 21],
    CN: [104, 35],
    JP: [138, 36],
    KR: [127, 36],
    AU: [134, -25],
    ID: [118, -2],
    SG: [103, 1],
    ZA: [24, -29],

  };

  if (coordinates[code]) {
    return coordinates[code];
  }

  const fallback: [
    number,
    number
  ][] = [

    [10, 50],
    [20, 30],
    [30, 40],
    [50, 20],
    [70, 30],
    [90, 10],
    [110, 30],
    [130, 20],

  ];

  return fallback[
    index % fallback.length
  ];
}

/* ================================================= */
/* INTELLIGENCE ITEM */
/* ================================================= */

function IntelligenceItem({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="intelligence-item">

      <div className="intelligence-icon">
        {icon}
      </div>

      <div>

        <strong>
          {title}
        </strong>

        <p>
          {text}
        </p>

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
          icon={<Globe2 />}
        />

        <Metric
          title="Orders today"
          value={String(
            finance?.orders?.value ??
              "—"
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

            products
              .slice(0, 10)
              .map(
                (
                  product: Product
                ) => (
                  <div
                    className="row"
                    key={
                      product.product
                    }
                  >

                    <strong>
                      {
                        product.product
                      }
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
                      {
                        product.inventory ??
                        "—"
                      }
                    </span>

                    <span className="status">
                      {
                        product.status ??
                        "WATCH"
                      }
                    </span>

                  </div>
                )
              )

          )}

        </div>

      </section>

    </>
  );
}

/* ================================================= */
/* SALES */
/* ================================================= */

function SalesPage({
  salesData,
  loading,
  refresh,
  startDemo,
}: {
  salesData: SalesData | null;
  loading: boolean;
  refresh: () => void;
  startDemo: () => void;
}) {
  const summary =
    salesData?.summary;

  const dailySales =
    salesData?.daily_sales ?? [];

  const productSales =
    salesData?.product_sales ?? [];

  const maxRevenue =
    Math.max(
      ...dailySales.map(
        (day) => day.revenue
      ),
      1
    );

  const bestProduct =
    productSales.length > 0
      ? [...productSales].sort(
          (a, b) =>
            b.revenue -
            a.revenue
        )[0]
      : null;

  if (!salesData) {
    return (
      <div className="sales-page">

        <section className="panel sales-empty">

          <div className="sales-empty-icon">
            <ShoppingCart size={38} />
          </div>

          <p className="eyebrow">
            PHOENIX SALES
          </p>

          <h2>
            Sales Intelligence
          </h2>

          <p>
            No sales data is available
            yet. Start the demo to load
            Phoenix sales intelligence.
          </p>

          <button
            type="button"
            onClick={startDemo}
            disabled={loading}
          >
            {loading
              ? "Loading..."
              : "Start Demo Data"}
          </button>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
          >
            Refresh
          </button>

        </section>

      </div>
    );
  }

  return (
    <div className="sales-page">

      {/* SALES HERO */}

      <section className="sales-hero">

        <div>

          <p className="eyebrow">
            PHOENIX SALES INTELLIGENCE
          </p>

          <h2>
            Understand your sales.
          </h2>

          <p>
            Phoenix tracks revenue,
            orders, daily performance
            and product sales to show
            what is actually happening
            inside your business.
          </p>

        </div>

        <div className="sales-mode">

          <ShoppingCart size={22} />

          READ ONLY

        </div>

      </section>

      {/* KPI CARDS */}

      <section className="sales-cards">

        <SalesCard
          title="7 Day Revenue"
          value={money(
            summary?.total_revenue
          )}
          icon={<CircleDollarSign />}
        />

        <SalesCard
          title="7 Day Orders"
          value={String(
            summary?.total_orders ??
              "—"
          )}
          icon={<ShoppingCart />}
        />

        <SalesCard
          title="Today Revenue"
          value={money(
            summary?.today_revenue
          )}
          icon={<TrendingUp />}
        />

        <SalesCard
          title="Sales Growth"
          value={
            summary?.growth_percent != null
              ? `${summary.growth_percent.toFixed(
                  1
                )}%`
              : "—"
          }
          icon={<Activity />}
        />

      </section>

      {/* PERIOD */}

      <section className="panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              SALES PERIOD
            </p>

            <h2>
              {salesData.period.start}
              {" → "}
              {salesData.period.end}
            </h2>

          </div>

          <span className="tag">
            {salesData.mode}
          </span>

        </div>

        <div className="sales-period-info">

          <div>

            <span>
              Data Source
            </span>

            <strong>
              {
                salesData.data_source
              }
            </strong>

          </div>

          <div>

            <span>
              Best Product
            </span>

            <strong>
              {bestProduct
                ? bestProduct.product
                : "—"}
            </strong>

          </div>

          <div>

            <span>
              Best Product Revenue
            </span>

            <strong>
              {bestProduct
                ? money(
                    bestProduct.revenue
                  )
                : "—"}
            </strong>

          </div>

        </div>

      </section>

      {/* DAILY SALES */}

      <section className="panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              REVENUE PERFORMANCE
            </p>

            <h2>
              Daily Sales
            </h2>

            <p className="panel-description">
              Phoenix compares daily revenue
              and order volume across the
              current reporting period.
            </p>

          </div>

          <BarChart3 size={22} />

        </div>

        <div className="sales-chart">

          {dailySales.map(
            (day) => {

              const height =
                Math.max(
                  8,
                  (day.revenue /
                    maxRevenue) *
                    100
                );

              return (
                <div
                  className="sales-chart-column"
                  key={day.date}
                >

                  <div className="sales-chart-value">
                    {money(
                      day.revenue
                    )}
                  </div>

                  <div className="sales-chart-bar-wrap">

                    <div
                      className="sales-chart-bar"
                      style={{
                        height: `${height}%`,
                      }}
                    />

                  </div>

                  <strong>
                    {day.date.slice(
                      5
                    )}
                  </strong>

                  <small>
                    {day.orders}{" "}
                    orders
                  </small>

                </div>
              );
            }
          )}

        </div>

      </section>

      {/* PRODUCT SALES */}

      <section className="panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              PRODUCT SALES
            </p>

            <h2>
              Product Performance
            </h2>

          </div>

          <span className="tag">
            {productSales.length} PRODUCTS
          </span>

        </div>

        <div className="table sales-table">

          <div className="row head">

            <span>
              Product
            </span>

            <span>
              Units Sold
            </span>

            <span>
              Revenue
            </span>

            <span>
              Share
            </span>

            <span>
              Performance
            </span>

          </div>

          {productSales.map(
            (
              product,
              index
            ) => {

              const share =
                summary?.total_revenue
                  ? (product.revenue /
                      summary.total_revenue) *
                    100
                  : 0;

              const maxProductRevenue =
                productSales.length
                  ? Math.max(
                      ...productSales.map(
                        (item) =>
                          item.revenue
                      ),
                      1
                    )
                  : 1;

              const productWidth =
                (product.revenue /
                  maxProductRevenue) *
                100;

              return (
                <div
                  className="row"
                  key={
                    product.product
                  }
                >

                  <strong>
                    {index === 0
                      ? "🏆 "
                      : ""}
                    {
                      product.product
                    }
                  </strong>

                  <span>
                    {
                      product.units_sold
                    }
                  </span>

                  <span className="score">
                    {money(
                      product.revenue
                    )}
                  </span>

                  <span>
                    {share.toFixed(
                      1
                    )}%
                  </span>

                  <div className="product-performance">

                    <div className="product-performance-track">

                      <div
                        className="product-performance-fill"
                        style={{
                          width: `${productWidth}%`,
                        }}
                      />

                    </div>

                  </div>

                </div>
              );
            }
          )}

        </div>

      </section>

      {/* SALES ANALYSIS */}

      <section className="sales-analysis-grid">

        <div className="panel">

          <div className="panel-head">

            <div>

              <p className="eyebrow">
                PHOENIX ANALYSIS
              </p>

              <h2>
                Sales signal
              </h2>

            </div>

            <Target size={22} />

          </div>

          <div className="sales-signal">

            <div className="sales-signal-icon">
              <TrendingUp size={24} />
            </div>

            <div>

              <strong>
                {summary?.growth_percent != null &&
                summary.growth_percent > 0
                  ? "Positive sales momentum"
                  : "Sales require attention"}
              </strong>

              <p>

                {summary?.growth_percent != null &&
                summary.growth_percent > 0
                  ? `Today's revenue is ${summary.growth_percent.toFixed(
                      1
                    )}% above the previous-period average.`
                  : "Phoenix is not detecting strong positive sales momentum in the current period."}

              </p>

            </div>

          </div>

        </div>

        <div className="panel">

          <div className="panel-head">

            <div>

              <p className="eyebrow">
                TOP SELLER
              </p>

              <h2>
                Product leader
              </h2>

            </div>

            <Package size={22} />

          </div>

          {bestProduct ? (

            <div className="top-seller">

              <div className="top-seller-rank">
                #1
              </div>

              <div>

                <strong>
                  {
                    bestProduct.product
                  }
                </strong>

                <p>
                  {
                    bestProduct.units_sold
                  } units sold
                </p>

                <span>
                  {money(
                    bestProduct.revenue
                  )} revenue
                </span>

              </div>

            </div>

          ) : (

            <div className="empty">
              No product sales available.
            </div>

          )}

        </div>

      </section>

      <div className="sales-disclaimer">

        <ShieldCheck size={17} />

        <span>
          Phoenix is currently operating
          in READ ONLY mode. Sales data is
          analyzed for decision support.
          Phoenix does not place orders or
          make sales automatically.
        </span>

      </div>

    </div>
  );
}

/* ================================================= */
/* SALES CARD */
/* ================================================= */

function SalesCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="sales-card">

      <div className="sales-card-icon">
        {icon}
      </div>

      <span>
        {title}
      </span>

      <h2>
        {value}
      </h2>

    </div>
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
  const quality =
    finance?.data_quality;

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
          state={
            finance?.revenue?.state
          }
        />

        <FinanceCard
          title="Product Costs"
          value={money(
            finance?.product_cost?.value
          )}
          icon={<Package />}
          state={
            finance?.product_cost?.state
          }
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
          icon={<Receipt />}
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
          state={
            finance?.profit?.state
          }
        />

        <FinanceCard
          title="Profit Margin"
          value={
            finance?.profit_margin
              ?.value != null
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
            finance?.orders?.value ??
              "—"
          )}
          icon={<ShoppingCart />}
          state={
            finance?.orders?.state
          }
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
                quality?.state ===
                "KNOWN"
                  ? "quality good"
                  : "quality warning"
              }
            >
              {quality?.state ??
                "UNKNOWN"}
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
                  (item: string) => (
                    <li key={item}>
                      {item}
                    </li>
                  )
                )}

              </ul>

            </div>

          ) : (

            <div className="complete-data">

              <CheckCircle2 size={20} />

              <div>

                <strong>
                  Finance data complete
                </strong>

                <p>
                  Phoenix has all required
                  financial information.
                </p>

              </div>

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
                Current financial
                situation
              </h2>

            </div>

          </div>

          <div className="finance-analysis">

            <div>

              <span>
                Revenue
              </span>

              <strong>
                {money(
                  finance?.revenue?.value
                )}
              </strong>

            </div>

            <div>

              <span>
                Marketing
              </span>

              <strong>
                {money(
                  finance?.marketing_spend
                    ?.value
                )}
              </strong>

            </div>

            <div>

              <span>
                Other costs
              </span>

              <strong>
                {money(
                  finance?.other_costs
                    ?.value
                )}
              </strong>

            </div>

            <div>

              <span>
                Profit
              </span>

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

            <span>
              Start
            </span>

            <strong>
              {finance?.period?.start ??
                "—"}
            </strong>

          </div>

          <div>

            <span>
              End
            </span>

            <strong>
              {finance?.period?.end ??
                "—"}
            </strong>

          </div>

          <div>

            <span>
              System
            </span>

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

          <span>
            Product
          </span>

          <span>
            Phoenix Score
          </span>

          <span>
            Investment
          </span>

          <span>
            Growth
          </span>

          <span>
            Margin
          </span>

          <span>
            Status
          </span>

        </div>

        {products.length === 0 ? (

          <div className="empty">
            No product data available.
          </div>

        ) : (

          products.map(
            (
              product: Product
            ) => (
              <div
                className="row"
                key={
                  product.product
                }
              >

                <strong>
                  {
                    product.product
                  }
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
                  {
                    product.status ??
                    "WATCH"
                  }
                </span>

              </div>
            )
          )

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
  state?:
    | "KNOWN"
    | "UNKNOWN";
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
        {state ??
          "UNKNOWN"}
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
