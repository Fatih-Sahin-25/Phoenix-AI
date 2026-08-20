import { useEffect, useMemo, useState } from "react";

import {
  Activity,
  Brain,
  Globe2,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Package,
  Zap,
  Target,
  CircleDollarSign,
  ShoppingCart,
  Receipt,
  Wallet,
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
  seedDemo,
} from "./api";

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
  const [data, setData] =
    useState<Dashboard | null>(null);

  const [marketData, setMarketData] =
    useState<MarketIntelligence | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [page, setPage] =
    useState<Page>("Market Intelligence");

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
              AI v
              {data?.system?.version ?? "0.1"}
            </small>
          </div>

        </div>

        <nav>

          {navigation.map((item) => (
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
              <br />
              You decide.
            </small>
          </div>

        </div>

      </aside>

      {/* MAIN */}

      <main>

        {/* TOPBAR */}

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
                : page ===
                  "Market Intelligence"
                ? "Discover where the next profitable product opportunity is hiding."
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

        {/* MARKET INTELLIGENCE */}

        {page === "Market Intelligence" && (

          <MarketIntelligencePage
            marketData={marketData}
            loading={loading}
            refresh={refresh}
          />

        )}

        {/* PRODUCTS */}

        {page === "Products" && (

          <ProductsPage
            products={products}
          />

        )}

        {/* FINANCE */}

        {page === "Finance" && (

          <FinancePage
            data={data}
            finance={finance}
          />

        )}

        {/* SALES */}

        {page === "Sales" && (

          <ComingSoon
            page="Sales"
            icon={
              <ShoppingCart size={40} />
            }
          />

        )}

        {/* STRATEGIES */}

        {page === "Strategies" && (

          <ComingSoon
            page="Strategies"
            icon={
              <Brain size={40} />
            }
          />

        )}

        {/* REPORTS */}

        {page === "Reports" && (

          <ComingSoon
            page="Reports"
            icon={
              <Receipt size={40} />
            }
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

  const countries =
    marketData?.countries ?? [];

  const strongest =
    useMemo(() => {

      if (!countries.length) {
        return [];
      }

      const sorted =
        [...countries].sort(
          (a, b) =>
            b.opportunity_score -
            a.opportunity_score
        );

      return sorted.slice(0, 3);

    }, [countries]);

  const averageSuccess =
    countries.length > 0
      ? countries.reduce(
          (sum, country) =>
            sum +
            country.success_probability,
          0
        ) / countries.length
      : 0;

  const averageGrowth =
    countries.length > 0
      ? countries.reduce(
          (sum, country) =>
            sum +
            country.growth_percent,
          0
        ) / countries.length
      : 0;

  return (

    <div className="market-page">

      {/* HERO */}

      <section className="hero-card market-hero">

        <div className="hero-icon">
          <Globe2 size={30} />
        </div>

        <div>

          <p className="eyebrow">
            PHOENIX MARKET INTELLIGENCE
          </p>

          <h2>
            Find the strongest product
            opportunities worldwide.
          </h2>

          <p>
            Phoenix scans markets and
            compares demand, growth,
            margins, competition and
            AI success probability to
            identify where a product has
            the strongest opportunity.
          </p>

        </div>

      </section>


      {/* MARKET STATS */}

      <section className="market-stats">

        <MarketStat
          icon={<Globe2 />}
          label="Markets monitored"
          value={String(
            countries.length
          )}
          description="Countries currently analyzed"
        />

        <MarketStat
          icon={<Target />}
          label="Average AI success"
          value={`${averageSuccess.toFixed(
            1
          )}%`}
          description="Estimated product success"
        />

        <MarketStat
          icon={<TrendingUp />}
          label="Average growth"
          value={`${averageGrowth.toFixed(
            1
          )}%`}
          description="Across monitored markets"
        />

        <MarketStat
          icon={<Zap />}
          label="Market engine"
          value="ACTIVE"
          description="Phoenix intelligence running"
        />

      </section>


      {/* REAL WORLD MAP */}

      <section className="panel map-panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              GLOBAL MARKET INTELLIGENCE
            </p>

            <h2>
              Worldwide Opportunity Map
            </h2>

            <p className="panel-description">
              Phoenix compares product
              opportunities across
              different markets.
            </p>

          </div>

          <span className="live-tag">

            <span className="live-dot" />

            LIVE ANALYSIS

          </span>

        </div>


        <div className="real-world-map">

          <ComposableMap
            projection="geoMercator"
            projectionConfig={{
              scale: 145,
              center: [10, 20],
            }}
          >

            <Geographies
              geography="https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"
            >

              {({ geographies }) =>
                geographies.map(
                  (geo) => {

                    const countryData =
                      countries.find(
                        (country) =>
                          country.country_code ===
                          geo.properties.ISO_A2
                      );

                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        className={
                          countryData
                            ? "country-highlight"
                            : "country-shape"
                        }
                      />
                    );
                  }
                )
              }

            </Geographies>


            {countries.map(
              (country) => {

                const coordinates =
                  getCountryCoordinates(
                    country.country_code
                  );

                if (!coordinates) {
                  return null;
                }

                return (

                  <Marker
                    key={
                      country.country_code
                    }
                    coordinates={coordinates}
                  >

                    <circle
                      r={6}
                      className="market-marker"
                    />

                    <circle
                      r={12}
                      className="market-marker-pulse"
                    />

                    <text
                      textAnchor="middle"
                      y={-15}
                      className="market-marker-label"
                    >
                      {country.country}
                    </text>

                    <text
                      textAnchor="middle"
                      y={28}
                      className="market-marker-score"
                    >
                      {country.opportunity_score}
                    </text>

                  </Marker>

                );
              }
            )}

          </ComposableMap>


          <div className="map-overlay">

            <span className="live-dot" />

            <strong>
              PHOENIX LIVE MARKET
            </strong>

            <small>
              {countries.length}
              {" "}
              markets analyzed
            </small>

          </div>

        </div>


        <div className="map-legend">

          <span>
            <i className="legend-dot strong" />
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
          Demo visualization. Current
          market signals use synthetic
          data. Real external market
          providers will be connected
          in the next development phase.
        </p>

      </section>


      {/* STRONGEST OPPORTUNITIES */}

      <section className="panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              PHOENIX RANKING
            </p>

            <h2>
              Strongest Opportunities
            </h2>

            <p className="panel-description">
              The markets with the highest
              opportunity score right now.
            </p>

          </div>

          <Target size={22} />

        </div>


        {strongest.length === 0 ? (

          <div className="empty">

            <Globe2 size={22} />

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

          <div className="opportunity-grid">

            {strongest.map(
              (country, index) => (

                <OpportunityCard
                  key={
                    country.country_code
                  }
                  country={country}
                  rank={index + 1}
                />

              )
            )}

          </div>

        )}

      </section>


      {/* LIVE MARKET INTELLIGENCE */}

      <section className="panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              LIVE MARKET INTELLIGENCE
            </p>

            <h2>
              What Phoenix is monitoring
            </h2>

            <p className="panel-description">
              Phoenix combines multiple
              signals before recommending
              a market.
            </p>

          </div>

          <span className="live-tag">

            <span className="live-dot" />

            MONITORING

          </span>

        </div>


        <div className="intelligence-grid">

          <IntelligenceItem
            icon={<TrendingUp />}
            title="Demand"
            text="Measures how strongly customers are searching for and buying a product."
          />

          <IntelligenceItem
            icon={<Zap />}
            title="Growth"
            text="Detects markets where product demand is accelerating fastest."
          />

          <IntelligenceItem
            icon={<CircleDollarSign />}
            title="Margin"
            text="Estimates whether the opportunity can generate attractive profit."
          />

          <IntelligenceItem
            icon={<ShieldCheck />}
            title="Competition"
            text="Measures competitive pressure before Phoenix recommends entering a market."
          />

          <IntelligenceItem
            icon={<Brain />}
            title="AI Success Probability"
            text="Combines the available signals into an estimated probability of success."
          />

          <IntelligenceItem
            icon={<Target />}
            title="Opportunity Score"
            text="Phoenix ranks markets using a combined opportunity score."
          />

        </div>

      </section>


      {/* MARKET TABLE */}

      <section className="panel">

        <div className="panel-head">

          <div>

            <p className="eyebrow">
              MARKET DATA
            </p>

            <h2>
              Country Opportunities
            </h2>

          </div>

          <span className="tag">
            {countries.length} MARKETS
          </span>

        </div>


        <div className="market-table">

          <div className="market-row market-head">

            <span>
              Country
            </span>

            <span>
              Best Product
            </span>

            <span>
              AI Success
            </span>

            <span>
              Opportunity
            </span>

            <span>
              Growth
            </span>

            <span>
              Competition
            </span>

          </div>


          {countries.map(
            (country) => (

              <div
                className="market-row"
                key={
                  country.country_code
                }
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

            )
          )}

        </div>

      </section>

    </div>
  );
}


/* ================================================= */
/* COUNTRY COORDINATES */
/* ================================================= */

function getCountryCoordinates(
  countryCode: string
): [number, number] | null {

  const coordinates: Record<
    string,
    [number, number]
  > = {

    DE: [10.45, 51.16],

    US: [-100, 38],

    GB: [-3, 55],

    FR: [2, 46],

    ES: [-3.7, 40.4],

    IT: [12.5, 42.8],

    PT: [-8, 39.5],

    NL: [5.3, 52.1],

    BE: [4.6, 50.8],

    AT: [14.5, 47.5],

    CH: [8.2, 46.8],

    PL: [19, 52],

    TR: [35, 39],

    AE: [54, 24],

    SA: [45, 24],

    JP: [138, 36],

    CN: [104, 35],

    IN: [78, 22],

    AU: [134, -25],

    BR: [-51, -10],

    CA: [-106, 56],

    MX: [-102, 23],

  };

  return (
    coordinates[countryCode] ??
    null
  );
}


/* ================================================= */
/* MARKET STAT */
/* ================================================= */

function MarketStat({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
}) {

  return (

    <div className="market-stat">

      <div className="market-stat-icon">
        {icon}
      </div>

      <div>

        <span>
          {label}
        </span>

        <strong>
          {value}
        </strong>

        <small>
          {description}
        </small>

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
        <Package size={24} />
      </div>

      <div className="opportunity-info">

        <span>
          {country.country}
        </span>

        <h3>
          {country.best_product}
        </h3>

        <p>
          {country.recommendation}
        </p>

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
              .map(
                (product) => (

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
                      {product.inventory ??
                        "—"}
                    </span>

                    <span className="status">
                      {product.status ??
                        "WATCH"}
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
          state={finance?.revenue?.state}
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
            finance?.orders?.value ??
              "—"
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
                  finance?.marketing_spend?.value
                )}
              </strong>
            </div>

            <div>
              <span>
                Other costs
              </span>

              <strong>
                {money(
                  finance?.other_costs?.value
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
            (product) => (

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
