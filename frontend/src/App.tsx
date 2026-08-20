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

            <h1>{page}</h1>

            <p className="muted">
              {page === "Market Intelligence"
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
            <strong>Phoenix connection error</strong>

            <p>{error}</p>

            <button
              type="button"
              onClick={startDemo}
            >
              Start Demo Mode
            </button>
          </div>
        )}

        {page === "Market Intelligence" && (
          <MarketIntelligencePage
            marketData={marketData}
            loading={loading}
            refresh={refresh}
          />
        )}

        {page !== "Market Intelligence" && (
          <ComingSoon page={page} />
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

    const sorted = [...countries].sort(
      (a, b) =>
        b.opportunity_score -
        a.opportunity_score
    );

    return sorted.slice(0, 3);
  }, [countries]);

  const averageSuccess =
    countries.length > 0
      ? countries.reduce(
          (sum, c) =>
            sum + c.success_probability,
          0
        ) / countries.length
      : 0;

  const averageGrowth =
    countries.length > 0
      ? countries.reduce(
          (sum, c) =>
            sum + c.growth_percent,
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
            Phoenix scans markets and compares
            demand, growth, margins, competition
            and AI success probability to identify
            where a product has the strongest
            opportunity.
          </p>
        </div>
      </section>

      {/* LIVE SIGNALS */}

      <section className="market-stats">

        <MarketStat
          icon={<Globe2 />}
          label="Markets monitored"
          value={String(countries.length)}
          description="Countries currently analyzed"
        />

        <MarketStat
          icon={<Target />}
          label="Average AI success"
          value={`${averageSuccess.toFixed(1)}%`}
          description="Estimated product success"
        />

        <MarketStat
          icon={<TrendingUp />}
          label="Average growth"
          value={`${averageGrowth.toFixed(1)}%`}
          description="Across monitored markets"
        />

        <MarketStat
          icon={<Zap />}
          label="Market engine"
          value="ACTIVE"
          description="Phoenix intelligence running"
        />

      </section>

      {/* WORLD MAP */}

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
              Phoenix continuously compares
              product opportunities across
              different markets.
            </p>
          </div>

          <span className="live-tag">
            <span className="live-dot" />
            LIVE ANALYSIS
          </span>

        </div>

        <div className="world-map">

          <div className="map-grid-lines" />

          <div className="map-globe">
            <Globe2 size={170} />

            <div className="map-center-text">
              <strong>PHOENIX</strong>
              <span>GLOBAL INTELLIGENCE</span>
            </div>
          </div>

          {countries.map(
            (country, index) => (
              <CountryMapPoint
                key={country.country_code}
                country={country}
                index={index}
              />
            )
          )}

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
          Demo visualization. Current market
          signals use synthetic data. Real
          external market providers will be
          connected in the next development phase.
        </p>

      </section>

      {/* TOP OPPORTUNITIES */}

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
              Phoenix combines multiple signals
              before recommending a market.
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

            <span>Country</span>
            <span>Best Product</span>
            <span>AI Success</span>
            <span>Opportunity</span>
            <span>Growth</span>
            <span>Competition</span>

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
        <span>{label}</span>

        <strong>{value}</strong>

        <small>
          {description}
        </small>
      </div>

    </div>
  );
}

/* ================================================= */
/* COUNTRY MAP POINT */
/* ================================================= */

function CountryMapPoint({
  country,
  index,
}: {
  country: MarketCountry;
  index: number;
}) {
  const positions = [
    [25, 38],
    [42, 31],
    [50, 42],
    [58, 32],
    [67, 42],
    [76, 31],
    [84, 46],
    [72, 58],
    [59, 62],
    [47, 57],
    [35, 65],
    [25, 57],
    [81, 68],
    [42, 75],
  ];

  const position =
    positions[index % positions.length];

  const isStrong =
    country.opportunity_score >= 80;

  const isMedium =
    country.opportunity_score >= 65 &&
    country.opportunity_score < 80;

  return (
    <div
      className={`country-point ${
        isStrong
          ? "strong"
          : isMedium
          ? "medium"
          : "low"
      }`}
      style={{
        left: `${position[0]}%`,
        top: `${position[1]}%`,
      }}
    >

      <span className="point-pulse" />

      <span className="point-dot" />

      <div className="point-label">

        <strong>
          {country.country}
        </strong>

        <small>
          {country.best_product}
        </small>

        <b>
          {country.success_probability}%
        </b>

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
/* COMING SOON */
/* ================================================= */

function ComingSoon({
  page,
}: {
  page: Page;
}) {
  return (
    <section className="coming-soon">

      <Brain size={42} />

      <p className="eyebrow">
        PHOENIX MODULE
      </p>

      <h2>
        {page}
      </h2>

      <p>
        This Phoenix intelligence module
        will be developed in the next phase.
      </p>

    </section>
  );
}
