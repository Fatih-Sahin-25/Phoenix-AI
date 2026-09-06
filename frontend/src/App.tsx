import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Brain,
  CheckCircle2,
  CircleDollarSign,
  Crown,
  Globe2,
  MapPin,
  Package,
  Receipt,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Target,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  Zap,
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
  login,
  getMe,
  logout,
  type AuthUser,
} from "./api";

import type {
  Dashboard,
  MarketIntelligence,
  Product,
  SalesData,
} from "./types";

type Page =
  | "Overview"
  | "Market Intelligence"
  | "Products"
  | "Sales"
  | "Finance"
  | "Strategies"
  | "Reports"
  | "Settings";

type PhoenixSignalLevel =
  | "positive"
  | "attention"
  | "risk";

type PhoenixSignal = {
  title: string;
  body: string;
  level: PhoenixSignalLevel;
  icon: ReactNode;
};

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

function money(value: number | null | undefined) {
  if (value == null) {
    return "—";
  }

  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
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


/* ========================================================= */
/* LOGIN */
/* ========================================================= */

function LoginPage({
  onLogin,
}: {
  onLogin: (
    username: string,
    password: string
  ) => Promise<void>;
}) {
  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const submit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      !username.trim() ||
      !password
    ) {
      setError(
        "Username und Passwort eingeben."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");

      await onLogin(
        username.trim(),
        password
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login fehlgeschlagen."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#080b12",
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "430px",
          background: "#0d121b",
          border: "1px solid #202a38",
          borderRadius: "18px",
          padding: "38px",
          boxShadow:
            "0 25px 80px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "13px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#ffffff",
              color: "#080b12",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            P
          </div>

          <div>
            <strong
              style={{
                display: "block",
                fontSize: "20px",
                color: "#ffffff",
              }}
            >
              Phoenix AI
            </strong>

            <span
              style={{
                display: "block",
                marginTop: "3px",
                color: "#8b96a8",
                fontSize: "13px",
              }}
            >
              Business Intelligence
            </span>
          </div>
        </div>

        <div
          style={{
            marginBottom: "26px",
          }}
        >
          <p
            style={{
              margin: "0 0 7px",
              fontSize: "11px",
              letterSpacing: "0.14em",
              color: "#7f8ba0",
              fontWeight: 700,
            }}
          >
            PHOENIX AI
          </p>

          <h1
            style={{
              margin: 0,
              color: "#ffffff",
              fontSize: "30px",
              lineHeight: 1.15,
            }}
          >
            Welcome back.
          </h1>

          <p
            style={{
              margin: "10px 0 0",
              color: "#8b96a8",
              fontSize: "14px",
              lineHeight: 1.6,
            }}
          >
            Sign in to access your
            Phoenix intelligence
            dashboard.
          </p>
        </div>

        <form onSubmit={submit}>
          <label
            style={{
              display: "block",
              marginBottom: "7px",
              color: "#cbd3df",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            Username
          </label>

          <input
            value={username}
            onChange={(event) =>
              setUsername(
                event.target.value
              )
            }
            autoComplete="username"
            placeholder="Username"
            disabled={loading}
            style={{
              width: "100%",
              boxSizing: "border-box",
              background: "#080d14",
              border:
                "1px solid #273243",
              borderRadius: "10px",
              padding: "12px 13px",
              color: "#ffffff",
              outline: "none",
              marginBottom: "17px",
            }}
          />

          <label
            style={{
              display: "block",
              marginBottom: "7px",
              color: "#cbd3df",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(event) =>
              setPassword(
                event.target.value
              )
            }
            autoComplete="current-password"
            placeholder="Password"
            disabled={loading}
            style={{
              width: "100%",
              boxSizing: "border-box",
              background: "#080d14",
              border:
                "1px solid #273243",
              borderRadius: "10px",
              padding: "12px 13px",
              color: "#ffffff",
              outline: "none",
              marginBottom: "18px",
            }}
          />

          {error && (
            <div
              style={{
                background: "#2a1418",
                border:
                  "1px solid #63313a",
                borderRadius: "10px",
                padding: "11px 12px",
                marginBottom: "17px",
                color: "#ffb4bd",
                fontSize: "13px",
                lineHeight: 1.5,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              border: "none",
              borderRadius: "10px",
              padding: "13px",
              background: "#ffffff",
              color: "#080b12",
              fontWeight: 800,
              fontSize: "14px",
              cursor: loading
                ? "wait"
                : "pointer",
            }}
          >
            {loading
              ? "Signing in..."
              : "Sign in"}
          </button>
        </form>

        <div
          style={{
            marginTop: "24px",
            paddingTop: "20px",
            borderTop:
              "1px solid #202a38",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            color: "#788497",
            fontSize: "12px",
          }}
        >
          <ShieldCheck size={15} />

          <span>
            Secure Phoenix AI access
          </span>
        </div>
      </div>
    </div>
  );
}


/* ========================================================= */
/* APP */
/* ========================================================= */

function App() {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [authChecking, setAuthChecking] =
    useState(true);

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
    useState<Page>("Overview");


  /* ========================================================= */
  /* AUTH CHECK */
  /* ========================================================= */

  useEffect(() => {
    const checkAuth = async () => {
      const token =
        localStorage.getItem(
          "phoenix_token"
        );

      if (!token) {
        setAuthChecking(false);
        return;
      }

      try {
        const currentUser =
          await getMe();

        setUser(currentUser);
      } catch {
        logout();
        setUser(null);
      } finally {
        setAuthChecking(false);
      }
    };

    checkAuth();
  }, []);


  /* ========================================================= */
  /* LOGIN */
  /* ========================================================= */

  const handleLogin = async (
    username: string,
    password: string
  ) => {
    const result = await login(
      username,
      password
    );

    localStorage.setItem(
      "phoenix_token",
      result.access_token
    );

    localStorage.setItem(
      "phoenix_user",
      JSON.stringify(result.user)
    );

    setUser(result.user);
    setPage("Overview");
  };


  /* ========================================================= */
  /* LOGOUT */
  /* ========================================================= */

  const handleLogout = () => {
    logout();

    setUser(null);
    setData(null);
    setMarketData(null);
    setSalesData(null);
    setError("");
    setPage("Overview");
  };


  /* ========================================================= */
  /* DATA */
  /* ========================================================= */

  const refresh = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        dashboard,
        market,
        sales,
      ] = await Promise.all([
        getDashboard(),
        getMarketIntelligence(),
        getSales(),
      ]);

      setData(dashboard);
      setMarketData(market);
      setSalesData(sales);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Phoenix data."
      );
    } finally {
      setLoading(false);
    }
  };


  /* ========================================================= */
  /* DEMO */
  /* ========================================================= */

  const startDemo = async () => {
    try {
      setLoading(true);
      setError("");

      await seedDemo();

      const [
        dashboard,
        market,
        sales,
      ] = await Promise.all([
        getDashboard(),
        getMarketIntelligence(),
        getSales(),
      ]);

      setData(dashboard);
      setMarketData(market);
      setSalesData(sales);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start demo data."
      );
    } finally {
      setLoading(false);
    }
  };


  /* ========================================================= */
  /* LOAD AFTER LOGIN */
  /* ========================================================= */

  useEffect(() => {
    if (user) {
      refresh();
    }
  }, [user]);


  /* ========================================================= */
  /* AUTH LOADING */
  /* ========================================================= */

  if (authChecking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#080b12",
          color: "#ffffff",
          fontSize: "14px",
        }}
      >
        Loading Phoenix AI...
      </div>
    );
  }


  /* ========================================================= */
  /* LOGIN SCREEN */
  /* ========================================================= */

  if (!user) {
    return (
      <LoginPage
        onLogin={handleLogin}
      />
    );
  }


  /* ========================================================= */
  /* PLAN / ROLE */
  /* ========================================================= */

  const isStarter =
    user.plan === "Starter";

  const isAdmin =
    user.role === "admin" ||
    user.role === "super_admin";

  const allowedPages: Page[] =
    isStarter && !isAdmin
      ? ["Overview", "Settings"]
      : [
          "Overview",
          "Market Intelligence",
          "Products",
          "Sales",
          "Finance",
          "Strategies",
          "Reports",
          "Settings",
        ];


  /* ========================================================= */
  /* SAFE ACTIVE PAGE */
  /* ========================================================= */

  const activePage: Page =
    allowedPages.includes(page)
      ? page
      : "Overview";


  /* ========================================================= */
  /* DATA */
  /* ========================================================= */

  const products =
    data?.products ?? [];

  const finance =
    data?.finance;

  const recommendations =
    data?.recommendations ?? [];


  /* ========================================================= */
  /* RENDER */
  /* ========================================================= */

  return (
    <div className="app">
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-mark">
            P
          </div>

          <div>
            <strong>
              Phoenix AI
            </strong>

            <small>
              Business Intelligence
            </small>
          </div>
        </div>


        <nav>
          {allowedPages.map(
            (item) => (
              <button
                key={item}
                type="button"
                className={`nav-item ${
                  activePage === item
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  setPage(item)
                }
              >
                {item === "Settings" ? (
                  <>
                    <Settings size={14} />
                    <span style={{ marginLeft: 8 }}>{item}</span>
                  </>
                ) : (
                  item
                )}
              </button>
            )
          )}
        </nav>


        <div className="side-note">
          <ShieldCheck size={17} />

          <div>
            <strong>
              {user.plan.toUpperCase()}
            </strong>

            <small>
              {user.role ===
              "super_admin"
                ? "Super Admin"
                : user.role === "admin"
                ? "Admin"
                : "Phoenix license"}
            </small>
          </div>
        </div>
      </aside>


      <main>

        <header className="topbar">

          <div>
            <p className="eyebrow">
              PHOENIX AI
            </p>

            <h1>
              {activePage}
            </h1>

            <p className="muted">
              Intelligent business
              analysis and decision
              support.
            </p>
          </div>


          <div className="actions">

            <span
              style={{
                display:
                  "inline-flex",
                alignItems:
                  "center",
                gap: "7px",
                padding:
                  "8px 10px",
                border:
                  "1px solid #273243",
                borderRadius:
                  "9px",
                color:
                  "#9da8b8",
                fontSize:
                  "12px",
              }}
            >
              {user.username}
              {" · "}
              {user.plan}
            </span>


            <button
              type="button"
              className="icon-btn"
              onClick={refresh}
              disabled={loading}
              title="Refresh"
            >
              <RefreshCw
                size={17}
                className={
                  loading
                    ? "reports-spin"
                    : ""
                }
              />
            </button>


            <button
              type="button"
              onClick={startDemo}
              disabled={loading}
            >
              {loading
                ? "Loading..."
                : "Demo Data"}
            </button>


            <button
              type="button"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>
        </header>


        {isStarter &&
          !isAdmin && (
            <div
              style={{
                marginBottom:
                  "20px",
                padding:
                  "12px 15px",
                border:
                  "1px solid #273243",
                borderRadius:
                  "10px",
                background:
                  "#0d121b",
                color:
                  "#9da8b8",
                fontSize:
                  "13px",
              }}
            >
              Starter Plan ·
              Upgrade to Pro to
              unlock all Phoenix
              modules.
            </div>
          )}


        {error && (
          <div className="error">

            <strong>
              Phoenix connection
              error
            </strong>

            <p>
              {error}
            </p>

          </div>
        )}


        {activePage ===
          "Overview" && (
          <OverviewPage
            data={data}
            products={products}
            finance={finance}
            recommendations={
              recommendations
            }
            marketData={
              marketData
            }
          />
        )}


        {activePage ===
          "Market Intelligence" && (
          <MarketIntelligencePage
            data={marketData}
            loading={loading}
            refresh={refresh}
            startDemo={
              startDemo
            }
          />
        )}


        {activePage ===
          "Products" && (
          <ProductsPage
            products={products}
            loading={loading}
            refresh={refresh}
            startDemo={
              startDemo
            }
          />
        )}


        {activePage ===
          "Sales" && (
          <SalesPage
            salesData={
              salesData
            }
            loading={loading}
            refresh={refresh}
            startDemo={
              startDemo
            }
          />
        )}


        {activePage ===
          "Finance" && (
          <FinancePage
            finance={finance}
            loading={loading}
            refresh={refresh}
            startDemo={
              startDemo
            }
          />
        )}


        {activePage ===
          "Strategies" && (
          <ComingSoon
            title="Strategies"
            icon={
              <Target size={34} />
            }
          />
        )}


        {activePage ===
          "Reports" && (
          <ReportsPage
            data={data}
            loading={loading}
            refresh={refresh}
            startDemo={
              startDemo
            }
          />
        )}

        {activePage === "Settings" && user && (
          <SettingsPage user={user} />
        )}


        <footer>
          <span>
            Phoenix AI v0.1.0
          </span>

          <span>
            READ ONLY · Human
            controlled
          </span>
        </footer>

      </main>
    </div>
  );
}


/* ========================================================= */
/* PHOENIX SIGNAL ENGINE */
/* ========================================================= */

function buildPhoenixSignals(
  products: Product[],
  finance: Dashboard["finance"],
  recommendations: Dashboard["recommendations"],
  marketData: MarketIntelligence | null
): PhoenixSignal[] {
  const signals: PhoenixSignal[] = [];

  const recommendationSignals =
    (recommendations ?? []).map(
      (recommendation) => {
        const level =
          recommendation.level?.toLowerCase();

        let signalLevel: PhoenixSignalLevel =
          "attention";

        if (
          level === "high" ||
          level === "critical" ||
          level === "risk"
        ) {
          signalLevel = "risk";
        } else if (
          level === "low" ||
          level === "positive" ||
          level === "good"
        ) {
          signalLevel = "positive";
        }

        return {
          title:
            recommendation.title,
          body:
            recommendation.body,
          level: signalLevel,
          icon:
            signalLevel === "risk" ? (
              <AlertTriangle size={18} />
            ) : signalLevel ===
              "positive" ? (
              <CheckCircle2 size={18} />
            ) : (
              <Activity size={18} />
            ),
        };
      }
    );

  signals.push(
    ...recommendationSignals
  );

  const profitableProducts =
    products.filter(
      (product) =>
        product.growth_percent != null
    );

  const strongestGrowth =
    profitableProducts.length > 0
      ? [...profitableProducts].sort(
          (a, b) =>
            (b.growth_percent ?? 0) -
            (a.growth_percent ?? 0)
        )[0]
      : null;

  if (
    strongestGrowth &&
    (strongestGrowth.growth_percent ?? 0) >
      10
  ) {
    signals.push({
      title:
        `${strongestGrowth.product} shows strong growth`,
      body:
        `${strongestGrowth.product} is currently showing ${strongestGrowth.growth_percent!.toFixed(
          1
        )}% growth. Phoenix detects positive product momentum.`,
      level: "positive",
      icon: (
        <TrendingUp size={18} />
      ),
    });
  }

  const lowInventoryProduct =
    products
      .filter(
        (product) =>
          product.inventory != null
      )
      .sort(
        (a, b) =>
          (a.inventory ?? 0) -
          (b.inventory ?? 0)
      )[0];

  if (
    lowInventoryProduct &&
    (lowInventoryProduct.inventory ?? 0) <=
      10
  ) {
    signals.push({
      title:
        "Inventory requires attention",
      body:
        `${lowInventoryProduct.product} has only ${lowInventoryProduct.inventory} units available. Phoenix recommends reviewing inventory before demand increases.`,
      level: "attention",
      icon: (
        <Package size={18} />
      ),
    });
  }

  const weakMarginProduct =
    products
      .filter(
        (product) =>
          product.margin_percent !=
          null
      )
      .sort(
        (a, b) =>
          (a.margin_percent ?? 999) -
          (b.margin_percent ?? 999)
      )[0];

  if (
    weakMarginProduct &&
    (weakMarginProduct.margin_percent ??
      100) < 15
  ) {
    signals.push({
      title:
        "Low product margin detected",
      body:
        `${weakMarginProduct.product} currently has a margin of ${weakMarginProduct.margin_percent!.toFixed(
          1
        )}%. Phoenix flags this as a profitability risk.`,
      level: "risk",
      icon: (
        <AlertTriangle size={18} />
      ),
    });
  }

  if (
    finance?.profit?.value != null &&
    finance.profit.value < 0
  ) {
    signals.push({
      title:
        "Current period is unprofitable",
      body:
        `Phoenix detects a negative profit of ${money(
          finance.profit.value
        )} for the current financial period.`,
      level: "risk",
      icon: (
        <AlertTriangle size={18} />
      ),
    });
  }

  if (
    finance?.profit?.value != null &&
    finance.profit.value >= 0 &&
    finance.profit_margin?.value !=
      null &&
    finance.profit_margin.value >= 20
  ) {
    signals.push({
      title:
        "Healthy profitability detected",
      body:
        `Phoenix currently detects a profit margin of ${finance.profit_margin.value.toFixed(
          1
        )}%, indicating a strong profitability signal.`,
      level: "positive",
      icon: (
        <CheckCircle2 size={18} />
      ),
    });
  }

  const strongestMarket =
    marketData?.countries?.length
      ? [...marketData.countries].sort(
          (a, b) =>
            b.opportunity_score -
            a.opportunity_score
        )[0]
      : null;

  if (
    strongestMarket &&
    strongestMarket.opportunity_score >=
      70
  ) {
    signals.push({
      title:
        `${strongestMarket.country} is a strong market opportunity`,
      body:
        `Phoenix currently assigns ${strongestMarket.opportunity_score.toFixed(
          1
        )} opportunity score to ${strongestMarket.country}, with ${strongestMarket.best_product} as the leading product.`,
      level: "positive",
      icon: (
        <Globe2 size={18} />
      ),
    });
  }

  const uniqueSignals =
    signals.filter(
      (signal, index, array) =>
        array.findIndex(
          (item) =>
            item.title ===
            signal.title
        ) === index
    );

  return uniqueSignals.slice(0, 5);
}


/* ========================================================= */
/* OVERVIEW */
/* ========================================================= */

function OverviewPage({
  data,
  products,
  finance,
  recommendations,
  marketData,
}: {
  data: Dashboard | null;
  products: Product[];
  finance: Dashboard["finance"];
  recommendations: Dashboard["recommendations"];
  marketData: MarketIntelligence | null;
}) {
  const signals = useMemo(
    () =>
      buildPhoenixSignals(
        products,
        finance,
        recommendations,
        marketData
      ),
    [
      products,
      finance,
      recommendations,
      marketData,
    ]
  );

  const strongestProduct =
    products.length > 0
      ? [...products].sort(
          (a, b) =>
            (b.phoenix_score ?? 0) -
            (a.phoenix_score ?? 0)
        )[0]
      : null;

  const strongestMarket =
    marketData?.countries?.length
      ? [...marketData.countries].sort(
          (a, b) =>
            b.opportunity_score -
            a.opportunity_score
        )[0]
      : null;

  return (
    <>
      <section className="hero-grid">
        <div className="hero-card">
          <div className="hero-icon">
            <Brain size={23} />
          </div>

          <div>
            <p className="eyebrow">
              PHOENIX INTELLIGENCE
            </p>

            <h2>
              Business intelligence
              at a glance.
            </h2>

            <p>
              Phoenix observes your
              business data, identifies
              important signals and
              turns them into clear
              recommendations.
            </p>
          </div>
        </div>

        <div className="status-card">
          <span className="online-dot" />

          SYSTEM ONLINE

          <small>
            {data?.system?.mode ??
              "READ_ONLY"}
          </small>
        </div>
      </section>

      <section className="cards">
        <Metric
          title="Revenue"
          value={money(
            finance?.revenue?.value
          )}
          icon={<Wallet />}
        />

        <Metric
          title="Orders"
          value={
            finance?.orders?.value != null
              ? String(
                  finance.orders.value
                )
              : "—"
          }
          icon={<ShoppingCart />}
        />

        <Metric
          title="Profit"
          value={money(
            finance?.profit?.value
          )}
          icon={<TrendingUp />}
        />

        <Metric
          title="Products"
          value={String(
            products.length
          )}
          icon={<Package />}
        />
      </section>

      <section className="panel phoenix-signals-panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              PHOENIX AI
            </p>

            <h2>
              Phoenix Signals
            </h2>

            <p className="panel-description">
              The most important signals
              Phoenix currently detects
              across your business.
            </p>
          </div>

          <div className="phoenix-signals-status">
            <span className="online-dot" />
            ANALYZING
          </div>
        </div>

        {signals.length > 0 ? (
          <div className="phoenix-signals-list">
            {signals.map(
              (signal, index) => (
                <div
                  className={`phoenix-signal ${signal.level}`}
                  key={`${signal.title}-${index}`}
                >
                  <div className="phoenix-signal-icon">
                    {signal.icon}
                  </div>

                  <div className="phoenix-signal-content">
                    <div className="phoenix-signal-top">
                      <strong>
                        {signal.title}
                      </strong>

                      <span>
                        {signal.level ===
                        "positive"
                          ? "POSITIVE"
                          : signal.level ===
                            "risk"
                          ? "RISK"
                          : "ATTENTION"}
                      </span>
                    </div>

                    <p>
                      {signal.body}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="phoenix-signal-arrow"
                  />
                </div>
              )
            )}
          </div>
        ) : (
          <div className="phoenix-signals-empty">
            <div className="phoenix-signal-icon">
              <CheckCircle2 size={20} />
            </div>

            <div>
              <strong>
                No critical signals detected
              </strong>

              <p>
                Phoenix currently has no
                major business signals
                requiring immediate
                attention.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="overview-intelligence-grid">
        <div className="panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">
                PRODUCTS
              </p>

              <h2>
                Product intelligence
              </h2>
            </div>

            <BarChart3 size={22} />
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
                Growth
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

            {products.length > 0 ? (
              products.map(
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
                      {score(
                        product.phoenix_score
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
                        "UNKNOWN"}
                    </span>
                  </div>
                )
              )
            ) : (
              <div className="empty">
                No product data available.
              </div>
            )}
          </div>
        </div>

        <div className="panel overview-focus-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">
                PHOENIX FOCUS
              </p>

              <h2>
                Current business focus
              </h2>
            </div>

            <Zap size={22} />
          </div>

          <div className="overview-focus-card">
            <div className="overview-focus-icon">
              <Target size={22} />
            </div>

            <div>
              <span>
                TOP PRODUCT
              </span>

              <strong>
                {strongestProduct
                  ?.product ??
                  "—"}
              </strong>

              <p>
                {strongestProduct
                  ? `Phoenix Score ${score(
                      strongestProduct.phoenix_score
                    )}`
                  : "No product intelligence available."}
              </p>
            </div>
          </div>

          <div className="overview-focus-card">
            <div className="overview-focus-icon">
              <Globe2 size={22} />
            </div>

            <div>
              <span>
                TOP MARKET
              </span>

              <strong>
                {strongestMarket
                  ?.country ??
                  "—"}
              </strong>

              <p>
                {strongestMarket
                  ? `${strongestMarket.opportunity_score.toFixed(
                      1
                    )} opportunity score`
                  : "No market intelligence available."}
              </p>
            </div>
          </div>

          <div className="overview-focus-card">
            <div className="overview-focus-icon">
              <CircleDollarSign size={22} />
            </div>

            <div>
              <span>
                PROFIT MARGIN
              </span>

              <strong>
                {percent(
                  finance?.profit_margin
                    ?.value
                )}
              </strong>

              <p>
                Current financial period
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ========================================================= */
/* SETTINGS PAGE */
/* ========================================================= */

function SettingsPage({
  user,
}: {
  user: AuthUser;
}) {
  const [settingsTab, setSettingsTab] =
    useState<"general" | "super-admin">(
      "general"
    );

  const isSuperAdmin =
    user.role === "super_admin";

  const [language, setLanguage] =
    useState<string>("English");
  const [currency, setCurrency] =
    useState<string>("EUR");

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <h2>Settings</h2>
          <p>Manage your Phoenix AI workspace.</p>
        </div>
      </div>

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <nav>
            <button
              type="button"
              className={`nav-item ${
                settingsTab === "general" ? "active" : ""
              }`}
              onClick={() => setSettingsTab("general")}
            >
              General
            </button>

            {isSuperAdmin && (
              <button
                type="button"
                className={`nav-item ${
                  settingsTab === "super-admin" ? "active" : ""
                }`}
                onClick={() => setSettingsTab("super-admin")}
              >
                <ShieldCheck size={14} />
                <span style={{ marginLeft: 8 }}>Super Admin Control</span>
              </button>
            )}
          </nav>
        </aside>

        <section className="settings-content">
          {settingsTab === "general" && (
            <div className="settings-section">
              <h3>General</h3>
              <p>Account and system information</p>

              <div className="settings-grid">
                <div className="settings-card">
                  <div className="settings-card-header">
                    <strong>General Settings</strong>
                  </div>

                  <div className="settings-card-body">
                    <div className="setting-row">
                      <div className="setting-item">Username</div>
                      <div className="setting-item">{user.username}</div>
                    </div>

                    <div className="setting-row">
                      <div className="setting-item">Role</div>
                      <div className="setting-item">{user.role}</div>
                    </div>

                    <div className="setting-row">
                      <div className="setting-item">Plan</div>
                      <div className="setting-item">{user.plan}</div>
                    </div>

                    <div className="setting-row">
                      <div className="setting-item">System Mode</div>
                      <div className="setting-item">READ ONLY</div>
                    </div>
                  </div>
                </div>

                <div className="settings-card">
                  <div className="settings-card-header">
                    <strong>Preferences</strong>
                  </div>

                  <div className="settings-card-body">
                    <div className="setting-row">
                      <div className="setting-item">Language</div>
                      <div className="setting-item">
                        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                          <option>English</option>
                          <option>Deutsch</option>
                        </select>
                      </div>
                    </div>

                    <div className="setting-row">
                      <div className="setting-item">Currency</div>
                      <div className="setting-item">
                        <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                          <option>EUR</option>
                          <option>USD</option>
                          <option>GBP</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {settingsTab === "super-admin" && isSuperAdmin && (
            <div className="settings-section admin-control">
              <div className="settings-card-header">
                <h3>Super Admin Control</h3>
                <p>Full control over Phoenix AI users, plans and administration.</p>
                <div className="admin-badge">👑 Super Admin</div>
              </div>

              <div className="admin-stats">
                <div className="admin-stat-card">
                  <Users size={22} />
                  <div>
                    <div>Total Customers</div>
                    <strong>—</strong>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <Crown size={22} />
                  <div>
                    <div>Pro Customers</div>
                    <strong>—</strong>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <UserPlus size={22} />
                  <div>
                    <div>Starter Customers</div>
                    <strong>—</strong>
                  </div>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <strong>Customer Management</strong>
                </div>

                <div className="settings-card-body">
                  <p>Create and manage Phoenix AI customer accounts.</p>

                  <button type="button" className="primary-btn">
                    <UserPlus size={16} />
                    <span style={{ marginLeft: 8 }}>Create Customer</span>
                  </button>

                  <div className="admin-empty-state">
                    <p>No customer data loaded</p>
                    <p>Customer management will connect to the Phoenix Admin API.</p>
                  </div>
                </div>
              </div>

              <div className="admin-control-grid">
                <div className="admin-control">
                  <ShieldCheck size={20} />
                  <div>
                    <strong>Roles</strong>
                    <p>Manage User, Admin and Super Admin access.</p>
                  </div>
                </div>

                <div className="admin-control">
                  <Crown size={20} />
                  <div>
                    <strong>Plans</strong>
                    <p>Assign Starter or Pro plans.</p>
                  </div>
                </div>

                <div className="admin-control">
                  <Users size={20} />
                  <div>
                    <strong>Customers</strong>
                    <p>View and manage customer accounts.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/* ========================================================= */
/* PHOENIX SIGNAL ENGINE */
/* ========================================================= */

export default App;
