import { useEffect, useState } from "react";
import {
  Activity,
  Brain,
  Globe2,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { getDashboard, seedDemo } from "./api";
import type { Dashboard } from "./types";


function money(
  value: number | null | undefined
) {
  if (value == null) {
    return "—";
  }

  return new Intl.NumberFormat(
    "de-DE",
    {
      style: "currency",
      currency: "EUR",
    }
  ).format(value);
}


export default function App() {

  const [
    data,
    setData
  ] = useState<Dashboard | null>(null);

  const [
    loading,
    setLoading
  ] = useState(false);

  const [
    error,
    setError
  ] = useState("");


  async function refresh() {

    setLoading(true);
    setError("");

    try {

      const result =
        await getDashboard();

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

  const recommendations =
    data?.recommendations ?? [];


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
              AI v0.1
            </small>

          </div>

        </div>


        <nav>

          <a className="active">
            Overview
          </a>

          <a>
            Market Intelligence
          </a>

          <a>
            Products
          </a>

          <a>
            Sales
          </a>

          <a>
            Finance
          </a>

          <a>
            Strategies
          </a>

          <a>
            Reports
          </a>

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
              Phoenix AI
            </h1>

            <p className="muted">
              Your business intelligence
              command center.
            </p>

          </div>


          <div className="actions">

            <button
              onClick={startDemo}
              disabled={loading}
            >
              Start Demo
            </button>

            <button
              className="icon-btn"
              onClick={refresh}
              disabled={loading}
              title="Refresh"
            >

              <RefreshCw
                size={18}
              />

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
              onClick={startDemo}
            >
              Start Demo Mode
            </button>

          </div>

        )}


        {/* HERO */}

        <section className="hero-grid">

          <div className="hero-card">

            <div className="hero-icon">

              <Brain
                size={28}
              />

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
              Mode: READ ONLY
            </small>

          </div>

        </section>


        {/* METRICS */}

        <section className="cards">

          <Metric
            title="Revenue today"
            value={money(
              data?.finance
                ?.revenue
                ?.value
            )}
            icon={<TrendingUp />}
          />


          <Metric
            title="Profit today"
            value={money(
              data?.finance
                ?.profit
                ?.value
            )}
            icon={<Activity />}
          />


          <Metric
            title="Costs today"
            value={money(
              data?.finance
                ?.total_costs
                ?.value
            )}
            icon={<Globe2 />}
          />


          <Metric
            title="Orders today"
            value={String(
              data?.finance
                ?.orders
                ?.value ?? "—"
            )}
            icon={<Brain />}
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
                Status
              </span>

            </div>


            {products.length === 0 ? (

              <div className="empty">

                No product data yet.

                <button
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
                      key={
                        product.product
                      }
                    >

                      <strong>
                        {product.product}
                      </strong>

                      <span className="score">
                        {product
                          .investment_score
                          ?.toFixed(1)
                          ?? "—"}
                      </span>

                      <span>
                        {product
                          .growth_percent != null
                          ? `${product.growth_percent.toFixed(1)}%`
                          : "—"}
                      </span>

                      <span>
                        {product
                          .margin_percent != null
                          ? `${product.margin_percent.toFixed(1)}%`
                          : "Unknown"}
                      </span>

                      <span className="status">
                        {product.status
                          ?? "WATCH"}
                      </span>

                    </div>

                  )
                )

            )}

          </div>

        </section>


        {/* LOWER GRID */}

        <section className="lower">


          {/* MARKET */}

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

              <Globe2
                size={40}
              />

              <strong>
                Global Market Intelligence
              </strong>

              <span>
                Live market data will be
                connected here.
              </span>

              <div className="countries">

                <span>🇩🇪 Germany</span>
                <span>🇺🇸 USA</span>
                <span>🇬🇧 UK</span>
                <span>🇫🇷 France</span>
                <span>🇪🇸 Spain</span>

              </div>

            </div>

          </div>


          {/* RECOMMENDATIONS */}

          <div className="panel">

            <div className="panel-head">

              <div>

                <p className="eyebrow">
                  PHOENIX RECOMMENDATIONS
                </p>

                <h2>
                  Next actions
                </h2>

              </div>

            </div>


            <div className="recommendations">

              {recommendations.length === 0 ? (

                <div className="empty">
                  No recommendations yet.
                </div>

              ) : (

                recommendations
                  .slice(0, 5)
                  .map(
                    (recommendation) => (

                      <div
                        className="rec"
                        key={
                          recommendation.title
                        }
                      >

                        <span
                          className={`rec-dot ${
                            recommendation
                              .level
                              .toLowerCase()
                          }`}
                        />

                        <div>

                          <strong>
                            {
                              recommendation.title
                            }
                          </strong>

                          <p>
                            {
                              recommendation.body
                            }
                          </p>

                        </div>

                      </div>

                    )
                  )

              )}

            </div>

          </div>

        </section>


        {/* FOOTER */}

        <footer>

          <span>
            Phoenix AI v0.1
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
