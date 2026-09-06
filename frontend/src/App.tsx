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
  Globe2,
  MapPin,
  Package,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Target,
  TrendingUp,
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

type Settings = {
  theme: "dark" | "light";
  systemMode: "READ_ONLY" | "LIVE";
  enableReports: boolean;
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

  const [settings, setSettings] =
    useState<Settings>(() => {
      try {
        const raw =
          localStorage.getItem(
            "phoenix_settings"
          );
        if (raw) return JSON.parse(raw);
      } catch {}
      return {
        theme: "dark",
        systemMode: "READ_ONLY",
        enableReports: true,
      };
    });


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
  /* SYNC SETTINGS -> localStorage and optional data update */
  /* ========================================================= */

  useEffect(() => {
    try {
      localStorage.setItem(
        "phoenix_settings",
        JSON.stringify(settings)
      );
    } catch {}
  }, [settings]);

  useEffect(() => {
    // if backend provides system mode, keep settings.systemMode in sync
    if (data?.system?.mode && data.system.mode !== settings.systemMode) {
      setSettings((s) => ({ ...s, systemMode: data.system.mode }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);


  const updateSettings = (patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(
          "phoenix_settings",
          JSON.stringify(next)
        );
      } catch {}
      // if we changed systemMode, update data.system.mode locally as well
      if (patch.systemMode && data) {
        setData((d) =>
          d
            ? {
                ...d,
                system: {
                  ...d.system,
                  mode: patch.systemMode,
                },
              }
            : d
        );
      }
      return next;
    });
  };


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
    <div className="app" data-theme={settings.theme}>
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
                {item}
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

        {activePage === "Settings" && (
          <SettingsPage
            settings={settings}
            onChange={updateSettings}
            isAdmin={isAdmin}
            onSeedDemo={startDemo}
            refresh={refresh}
            clearLocalCache={() => {
              localStorage.removeItem("phoenix_settings");
              localStorage.removeItem("phoenix_user");
              localStorage.removeItem("phoenix_token");
              localStorage.removeItem("phoenix_users");
              setSettings({
                theme: "dark",
                systemMode: data?.system?.mode ?? "READ_ONLY",
                enableReports: true,
              });
            }}
          />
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
/* METRIC */
/* ========================================================= */

function Metric({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: ReactNode;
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


/* ========================================================= */
/* SETTINGS + ADMIN PANEL */
/* ========================================================= */

function SettingsPage({
  settings,
  onChange,
  isAdmin,
  onSeedDemo,
  refresh,
  clearLocalCache,
}: {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  isAdmin: boolean;
  onSeedDemo: () => void;
  refresh: () => void;
  clearLocalCache: () => void;
}) {
  return (
    <div style={{ padding: 10 }}>
      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">SETTINGS</p>
            <h2>Application settings</h2>
            <p className="panel-description">Change theme and system behavior. Settings are persisted locally.</p>
          </div>
        </div>

        <div style={{ padding: 12 }}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", marginBottom: 6 }}>Theme</label>

            <select
              value={settings.theme}
              onChange={(e) => onChange({ theme: e.target.value as Settings["theme"] })}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", marginBottom: 6 }}>System Mode</label>

            <select
              value={settings.systemMode}
              onChange={(e) => onChange({ systemMode: e.target.value as Settings["systemMode"] })}
            >
              <option value="READ_ONLY">READ_ONLY</option>
              <option value="LIVE">LIVE</option>
            </select>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <input
                type="checkbox"
                checked={settings.enableReports}
                onChange={(e) => onChange({ enableReports: e.target.checked })}
              />
              Enable Reports
            </label>
          </div>
        </div>
      </section>

      {isAdmin && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="panel-head">
            <div>
              <p className="eyebrow">ADMIN</p>
              <h2>Admin control panel</h2>
              <p className="panel-description">Tools for administrators: manage demo data, cache and local test users.</p>
            </div>
          </div>

          <div style={{ padding: 12, display: "grid", gap: 12 }}>
            <AdminUsers />
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={onSeedDemo}>Seed Demo Data</button>
              <button type="button" onClick={refresh}>Refresh Data</button>
              <button type="button" onClick={clearLocalCache}>Clear Local Cache</button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function AdminUsers() {
  type LocalUser = { username: string; role: string; plan?: string };
  const [users, setUsers] = useState<LocalUser[]>(() => {
    try {
      const raw = localStorage.getItem("phoenix_users");
      if (raw) return JSON.parse(raw);
    } catch {}
    // default demo users
    return [
      { username: "alice", role: "admin", plan: "Pro" },
      { username: "bob", role: "starter", plan: "Starter" },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem("phoenix_users", JSON.stringify(users));
    } catch {}
  }, [users]);

  const addUser = (username: string) => {
    if (!username) return;
    setUsers((u) => [...u, { username, role: "starter", plan: "Starter" }]);
  };

  const promote = (i: number) => {
    setUsers((u) => u.map((user, idx) => (idx === i ? { ...user, role: "admin" } : user)));
  };

  const removeUser = (i: number) => {
    setUsers((u) => u.filter((_, idx) => idx !== i));
  };

  return (
    <div>
      <strong>Local users</strong>
      <div style={{ marginTop: 8 }}>
        {users.map((u, i) => (
          <div key={`${u.username}-${i}`} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px dashed #2b3440" }}>
            <div>
              <div style={{ fontWeight: 700 }}>{u.username}</div>
              <div style={{ fontSize: 12, color: "#9da8b8" }}>{u.role} · {u.plan}</div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              {u.role !== "admin" && <button onClick={() => promote(i)}>Promote</button>}
              <button onClick={() => removeUser(i)}>Remove</button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10 }}>
        <AddUserForm onAdd={addUser} />
      </div>
    </div>
  );
}

function AddUserForm({ onAdd }: { onAdd: (username: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onAdd(value.trim()); setValue(""); }}>
      <input placeholder="username" value={value} onChange={(e) => setValue(e.target.value)} />
      <button type="submit">Add</button>
    </form>
  );
}


/* ========================================================= */
/* MARKET INTELLIGENCE */
/* ========================================================= */

function MarketIntelligencePage({
  data,
  loading,
  refresh,
  startDemo,
}: {
  data: MarketIntelligence | null;
  loading: boolean;
  refresh: () => void;
  startDemo: () => void;
}) {
  const countries =
    data?.countries ?? [];

  const strongest =
    countries.length > 0
      ? [...countries].sort(
          (a, b) =>
            b.opportunity_score -
            a.opportunity_score
        )[0]
      : null;

  if (!data) {
    return (
      <div className="market-page">
        <section className="panel empty">
          <Globe2 size={40} />

          <p>
            No market intelligence
            available yet.
          </p>

          <button
            type="button"
            onClick={startDemo}
            disabled={loading}
          >
            Start Demo Data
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
    <div className="market-page">
      <section className="market-intelligence-hero">
        <div className="market-hero-content">
          <div className="hero-icon">
            <Globe2 size={25} />
          </div>

          <div>
            <p className="eyebrow">
              PHOENIX MARKET INTELLIGENCE
            </p>

            <h2>
              Global market
              opportunities.
            </h2>

            <p>
              Phoenix analyzes market
              signals, product demand,
              growth, competition and
              opportunity potential.
            </p>
          </div>
        </div>

        <div className="market-live-status">
          <span className="online-dot" />

          <div>
            <strong>
              INTELLIGENCE ONLINE
            </strong>

            <small>
              {data.count} markets
              analyzed
            </small>
          </div>
        </div>
      </section>

      <section className="market-kpis">
        <div className="market-kpi">
          <div className="market-kpi-icon">
            <Globe2 />
          </div>

          <div>
            <span>
              MARKETS
            </span>

            <strong>
              {data.count}
            </strong
# (file truncated: the remainder of the original file continues unchanged)
          </div>
        </div>

        <div className="market-kpi">
          <div className="market-kpi-icon">
            <Target />
          </div>

          <div>
            <span>
              TOP OPPORTUNITY
            </span>

            <strong>
              {strongest
                ? strongest.opportunity_score.toFixed(
                    1
                  )
                : "—"}
            </strong>
          </div>
        </div>

        <div className="market-kpi">
          <div className="market-kpi-icon">
            <TrendingUp />
          </div>

          <div>
            <span>
              TOP GROWTH
            </span>

            <strong>
              {strongest
                ? `${strongest.growth_percent.toFixed(
                    1
                  )}%`
                : "—"}
            </strong>
          </div>
        </div>

        <div className="market-kpi">
          <div className="market-kpi-icon">
            <Package />
          </div>

          <div>
            <span>
              BEST PRODUCT
            </span>

            <strong>
              {strongest?.best_product ??
                "—"}
            </strong>
          </div>
        </div>
      </section>

      <section className="market-grid">
        <div className="panel map-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">
                GLOBAL OPPORTUNITY MAP
              </p>

              <h2>
                Market potential
              </h2>
            </div>

            <MapPin size={22} />
          </div>

          <div className="real-world-map">
            <ComposableMap
              projectionConfig={{
                scale: 145,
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
                        fill="#141b26"
                        stroke="#263143"
                        strokeWidth={
                          0.45
                        }
                      />
                    )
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
                      coordinates={
                        coordinates
                      }
                    >
                      <circle
                        r={8}
                        className="map-pulse"
                      />

                      <circle
                        r={3}
                        className="map-core"
                      />

                      <text
                        textAnchor="middle"
                        y={-9}
                        className="map-label"
                      >
                        {
                          country.country_code
                        }
                      </text>
                    </Marker>
                  );
                }
              )}
            </ComposableMap>

            <div className="map-overlay">
              <div>
                <span>
                  <i className="legend-dot" />
                  Opportunity
                </span>

                <span>
                  <i className="legend-dot weak" />
                  Other markets
                </span>
              </div>
            </div>
          </div>

          <div className="map-footer">
            <Globe2 size={14} />
            Phoenix global market
            intelligence
          </div>

          <p className="map-disclaimer">
            Market opportunity scores are
            analytical indicators and do
            not represent guaranteed
            business outcomes.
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

            <span className="tag">
              LIVE
            </span>
          </div>

          <div className="strongest-list">
            {[...countries]
              .sort(
                (a, b) =>
                  b.opportunity_score -
                  a.opportunity_score
              )
              .slice(0, 6)
              .map(
                (
                  country,
                  index
                ) => (
                  <div
                    className="opportunity-card"
                    key={
                      country.country_code
                    }
                  >
                    <span className="rank">
                      #{index + 1}
                    </span>

                    <div className="opportunity-icon">
                      <Globe2 size={17} />
                    </div>

                    <div className="opportunity-info">
                      <span>
                        {
                          country.country_code
                        }
                      </span>

                      <strong>
                        {
                          country.country
                        }
                      </strong>

                      <small>
                        {
                          country.best_product
                        }
                      </small>
                    </div>

                    <div className="opportunity-score-box">
                      <strong>
                        {country.opportunity_score.toFixed(
                          1
                        )}
                      </strong>

                      <span>
                        SCORE
                      </span>
                    </div>

                    <ArrowUpRight
                      size={15}
                      className="arrow"
                    />
                  </div>
                )
              )}
          </div>
        </div>
      </section>

      <section className="panel live-intelligence">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              MARKET SIGNALS
            </p>

            <h2>
              Live market intelligence
            </h2>

            <p className="panel-description">
              Phoenix combines market
              indicators to identify
              attractive expansion
              opportunities.
            </p>
          </div>

          <div className="live-badge">
            <span className="online-dot" />
            ANALYZING
          </div>
        </div>

        <div className="intelligence-grid">
          <div className="intelligence-item">
            <div className="intelligence-icon">
              <TrendingUp />
            </div>

            <div>
              <strong>
                Demand
              </strong>

              <p>
                Phoenix evaluates
                current demand signals
                for each market.
              </p>
            </div>
          </div>

          <div className="intelligence-item">
            <div className="intelligence-icon">
              <Activity />
            </div>

            <div>
              <strong>
                Growth
              </strong>

              <p>
                Growth indicators help
                identify markets with
                positive momentum.
              </p>
            </div>
          </div>

          <div className="intelligence-item">
            <div className="intelligence-icon">
              <Target />
            </div>

            <div>
              <strong>
                Opportunity
              </strong>

              <p>
                Phoenix ranks markets
                according to overall
                opportunity potential.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              MARKET DATABASE
            </p>

            <h2>
              Market intelligence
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
              Product
            </span>

            <span>
              Opportunity
            </span>

            <span>
              Growth
            </span>

            <span>
              Demand
            </span>

            <span>
              Status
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

                <span className="score opportunity-score">
                  {country.opportunity_score.toFixed(
                    1
                  )}
                </span>

                <span>
                  {country.growth_percent.toFixed(
                    1
                  )}
                  %
                </span>

                <span>
                  {country.demand}
                </span>

                <span>
                  {country.status}
                </span>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
}


/* ========================================================= */
/* COUNTRY COORDINATES */
/* ========================================================= */

function getCountryCoordinates(
  code: string
): [number, number] | null {
  const coordinates: Record<
    string,
    [number, number]
  > = {
    DE: [10.45, 51.16],
    US: [-100, 38],
    GB: [-3.4, 55.3],
    FR: [2.2, 46.2],
    IT: [12.5, 42.8],
    ES: [-3.7, 40.4],
    NL: [5.3, 52.1],
    BE: [4.6, 50.8],
    AT: [14.5, 47.5],
    CH: [8.2, 46.8],
    PL: [19.1, 52.1],
    TR: [35.2, 39],
    AE: [54.3, 24.4],
    CA: [-106.3, 56.1],
    AU: [133.8, -25.3],
    JP: [138.2, 36.2],
    KR: [127.8, 36.5],
    IN: [78.9, 20.6],
    BR: [-51.9, -14.2],
  };

  return (
    coordinates[code] ?? null
  );
}


/* ========================================================= */
/* PRODUCTS */
/* ========================================================= */

function ProductsPage({
  products,
  loading,
  refresh,
  startDemo,
}: {
  products: Product[];
  loading: boolean;
  refresh: () => void;
  startDemo: () => void;
}) {
  const [search, setSearch] =
    useState("");

  const filteredProducts =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      if (!query) {
        return products;
      }

      return products.filter(
        (product) =>
          product.product
            .toLowerCase()
            .includes(query)
      );
    }, [products, search]);

  if (
    products.length === 0
  ) {
    return (
      <section className="panel empty">
        <Package size={40} />

        <h2>
          No products available
        </h2>

        <p>
          Start the demo to load
          Phoenix product
          intelligence.
        </p>

        <button
          type="button"
          onClick={startDemo}
          disabled={loading}
        >
          Start Demo Data
        </button>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
        >
          Refresh
        </button>
      </section>
    );
  }

  return (
    <div>
      <section className="hero-grid">
        <div className="hero-card">
          <div className="hero-icon">
            <Package size={23} />
          </div>

          <div>
            <p className="eyebrow">
              PHOENIX PRODUCT INTELLIGENCE
            </p>

            <h2>
              Understand your
              products.
            </h2>

            <p>
              Phoenix scores product
              performance using
              available growth,
              margin and inventory
              signals.
            </p>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              PRODUCT DATABASE
            </p>

            <h2>
              Products
            </h2>
          </div>

          <div className="actions">
            <div
              style={{
                display: "flex",
                alignItems:
                  "center",
                gap: "8px",
              }}
            >
              <Search size={15} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target
                      .value
                  )
                }
                placeholder="Search products..."
                style={{
                  background:
                    "#0a0f16",
                  border:
                    "1px solid #273243",
                  borderRadius:
                    "9px",
                  padding:
                    "9px 11px",
                  color:
                    "#ffffff",
                  outline:
                    "none",
                }}
              />
            </div>
          </div>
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

          {filteredProducts.map(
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
                    "UNKNOWN"}
                </span>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
}


/* ========================================================= */
/* SALES */
/* ========================================================= */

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
            No sales data is
            available yet. Start
            the demo to load
            Phoenix sales
            intelligence.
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
            orders, daily
            performance and
            product sales to show
            what is actually
            happening inside your
            business.
          </p>
        </div>

        <div className="sales-mode">
          <ShoppingCart size={22} />
          READ ONLY
        </div>
      </section>

      <section className="sales-cards">
        <SalesCard
          title="7 Day Revenue"
          value={money(
            summary?.total_revenue
          )}
          icon={
            <CircleDollarSign />
          }
        />

        <SalesCard
          title="7 Day Orders"
          value={String(
            summary?.total_orders ??
              "—"
          )}
          icon={
            <ShoppingCart />
          }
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
            summary?.growth_percent !=
            null
              ? `${summary.growth_percent.toFixed(
                  1
                )}%`
              : "—"
          }
          icon={<Activity />}
        />
      </section>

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
              {salesData.data_source}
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
              Phoenix compares
              daily revenue and
              order volume across
              the current reporting
              period.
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
                    {day.orders} orders
                  </small>
                </div>
              );
            }
          )}
        </div>
      </section>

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
                    )}
                    %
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
                {summary?.growth_percent !=
                  null &&
                summary.growth_percent >
                  0
                  ? "Positive sales momentum"
                  : "Sales require attention"}
              </strong>

              <p>
                {summary?.growth_percent !=
                  null &&
                summary.growth_percent >
                  0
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
                  )}{" "}
                  revenue
                </span>
              </div>
            </div>
          ) : (
            <div className="empty">
              No product sales
              available.
            </div>
          )}
        </div>
      </section>

      <div className="sales-disclaimer">
        <ShieldCheck size={17} />

        <span>
          Phoenix is currently
          operating in READ ONLY
          mode. Sales data is
          analyzed for decision
          support. Phoenix does
          not place orders or make
          sales automatically.
        </span>
      </div>
    </div>
  );
}


/* ========================================================= */
/* SALES CARD */
/* ========================================================= */

function SalesCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: ReactNode;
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


/* ========================================================= */
/* FINANCE */
/* ========================================================= */

function FinancePage({
  finance,
  loading,
  refresh,
  startDemo,
}: {
  finance: Dashboard["finance"];
  loading: boolean;
  refresh: () => void;
  startDemo: () => void;
}) {
  if (!finance) {
    return (
      <section className="panel empty">
        <Wallet size={40} />

        <h2>
          No finance data
        </h2>

        <p>
          Start the demo to load
          Phoenix financial
          intelligence.
        </p>

        <button
          type="button"
          onClick={startDemo}
          disabled={loading}
        >
          Start Demo Data
        </button>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
        >
          Refresh
        </button>
      </section>
    );
  }

  const known =
    finance.data_quality?.state ===
    "KNOWN";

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
            Phoenix monitors revenue,
            costs, profit and margin
            to provide a clear
            financial overview.
          </p>
        </div>

        <div className="finance-mode">
          <ShieldCheck size={18} />
          READ ONLY
        </div>
      </section>

      <section className="finance-cards">
        <FinanceCard
          title="Revenue"
          value={money(
            finance.revenue?.value
          )}
          state={
            finance.revenue?.state
          }
          icon={
            <CircleDollarSign />
          }
        />

        <FinanceCard
          title="Product Cost"
          value={money(
            finance.product_cost?.value
          )}
          state={
            finance.product_cost?.state
          }
          icon={<Package />}
        />

        <FinanceCard
          title="Total Costs"
          value={money(
            finance.total_costs?.value
          )}
          state={
            finance.total_costs?.state
          }
          icon={<Receipt />}
        />

        <FinanceCard
          title="Profit"
          value={money(
            finance.profit?.value
          )}
          state={
            finance.profit?.state
          }
          icon={<TrendingUp />}
        />
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              FINANCIAL PERIOD
            </p>

            <h2>
              {finance.period?.start ??
                "—"}
              {" → "}
              {finance.period?.end ??
                "—"}
            </h2>
          </div>

          <span
            className={`quality ${
              known
                ? "good"
                : "warning"
            }`}
          >
            {known
              ? "DATA COMPLETE"
              : "DATA INCOMPLETE"}
          </span>
        </div>

        <div className="period">
          <div>
            <span>
              Orders
            </span>

            <strong>
              {finance.orders?.value ??
                "—"}
            </strong>
          </div>

          <div>
            <span>
              Marketing Spend
            </span>

            <strong>
              {money(
                finance.marketing_spend
                  ?.value
              )}
            </strong>
          </div>

          <div>
            <span>
              Profit Margin
            </span>

            <strong>
              {percent(
                finance.profit_margin
                  ?.value
              )}
            </strong>
          </div>
        </div>
      </section>

      {!known && (
        <section className="missing-data">
          <strong>
            Some financial data is
            missing.
          </strong>

          <p>
            Phoenix can continue to
            analyze the available
            data, but some financial
            conclusions may be
            limited.
          </p>

          {finance.data_quality
            ?.missing && (
            <ul>
              {finance.data_quality.missing.map(
                (item) => (
                  <li key={item}>
                    {item}
                  </li>
                )
              )}
            </ul>
          )}
        </section>
      )}

      {known && (
        <section className="complete-data">
          <strong>
            Financial dataset complete.
          </strong>

          <p>
            Phoenix has sufficient
            financial information
            for the current analysis.
          </p>
        </section>
      )}
    </div>
  );
}


/* ========================================================= */
/* FINANCE CARD */
/* ========================================================= */

function FinanceCard({
  title,
  value,
  state,
  icon,
}: {
  title: string;
  value: string;
  state:
    | "KNOWN"
    | "UNKNOWN"
    | undefined;
  icon: ReactNode;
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
        {state === "KNOWN"
          ? "DATA AVAILABLE"
          : "DATA UNKNOWN"}
      </small>
    </div>
  );
}


/* ========================================================= */
/* REPORTS */
/* ========================================================= */

function ReportsPage({
  data,
  loading,
  refresh,
  startDemo,
}: {
  data: Dashboard | null;
  loading: boolean;
  refresh: () => void;
  startDemo: () => void;
}) {
  const report =
    data?.daily_report;

  const finance =
    data?.finance;

  const products =
    data?.products ?? [];

  const recommendations =
    data?.recommendations ?? [];

  const market =
    data?.market_intelligence;

  if (!data || !report) {
    return (
      <div className="reports-page">
        <section className="panel reports-empty">
          <div className="reports-empty-icon">
            <Receipt size={38} />
          </div>

          <p className="eyebrow">
            PHOENIX REPORTS
          </p>

          <h2>
            Business Reports
          </h2>

          <p>
            Phoenix has no report
            data available yet.
            Start the demo to
            generate your first
            business intelligence
            report.
          </p>

          <div className="reports-empty-actions">
            <button
              type="button"
              onClick={startDemo}
              disabled={loading}
            >
              {loading
                ? "Generating..."
                : "Generate Demo Report"}
            </button>

            <button
              type="button"
              onClick={refresh}
              disabled={loading}
            >
              Refresh
            </button>
          </div>
        </section>
      </div>
    );
  }

  const knownFinance =
    finance?.data_quality?.state ===
    "KNOWN";

  const profit =
    finance?.profit?.value ?? null;

  const revenue =
    finance?.revenue?.value ?? null;

  const margin =
    finance?.profit_margin?.value ??
    null;

  const totalCosts =
    finance?.total_costs?.value ??
    null;

  const bestProduct =
    products.length > 0
      ? [...products].sort(
          (a, b) =>
            (b.phoenix_score ?? 0) -
            (a.phoenix_score ?? 0)
        )[0]
      : null;

  const strongestProduct =
    products.length > 0
      ? [...products].sort(
          (a, b) =>
            (b.growth_percent ?? 0) -
            (a.growth_percent ?? 0)
        )[0]
      : null;

  const strongestMarket =
    market?.countries?.length
      ? [...market.countries].sort(
          (a, b) =>
            b.opportunity_score -
            a.opportunity_score
        )[0]
      : null;

  const highPriorityRecommendations =
    recommendations.filter(
      (item) =>
        item.level?.toLowerCase() ===
        "high"
    );

  return (
    <div className="reports-page">
      <section className="reports-hero">
        <div className="reports-hero-content">
          <div className="reports-hero-icon">
            <Receipt size={28} />
          </div>

          <div>
            <p className="eyebrow">
              PHOENIX BUSINESS REPORT
            </p>

            <h2>
              Daily Intelligence
              Report
            </h2>

            <p>
              Phoenix transforms
              your business data
              into a clear
              operational overview
              — so you can
              understand what is
              happening and decide
              what to do next.
            </p>
          </div>
        </div>

        <div className="reports-hero-actions">
          <div className="reports-readonly">
            <ShieldCheck size={18} />
            READ ONLY
          </div>

          <button
            type="button"
            className="reports-refresh"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={
                loading
                  ? "reports-spin"
                  : ""
              }
            />

            {loading
              ? "Updating..."
              : "Update Report"}
          </button>
        </div>
      </section>

      <section className="reports-meta">
        <div className="reports-meta-item">
          <span>
            REPORT DATE
          </span>

          <strong>
            {report.date || "—"}
          </strong>
        </div>

        <div className="reports-meta-item">
          <span>
            DATA MODE
          </span>

          <strong>
            {report.mode ||
              "READ_ONLY"}
          </strong>
        </div>

        <div className="reports-meta-item">
          <span>
            DATA SOURCE
          </span>

          <strong>
            {market?.data_source ||
              "Phoenix Analytics"}
          </strong>
        </div>

        <div className="reports-meta-item">
          <span>
            REPORT STATUS
          </span>

          <strong className="report-status-online">
            <span />
            READY
          </strong>
        </div>
      </section>

      <section className="panel reports-summary">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              EXECUTIVE SUMMARY
            </p>

            <h2>
              Business at a glance
            </h2>

            <p className="panel-description">
              The most important
              financial, product and
              market signals detected
              by Phoenix.
            </p>
          </div>

          <Brain size={22} />
        </div>

        <div className="reports-kpi-grid">
          <div className="report-kpi">
            <div className="report-kpi-icon">
              <CircleDollarSign
                size={19}
              />
            </div>

            <span>
              REVENUE
            </span>

            <strong>
              {money(revenue)}
            </strong>

            <small>
              {finance?.revenue
                ?.state ===
              "KNOWN"
                ? "Data available"
                : "Data unavailable"}
            </small>
          </div>

          <div className="report-kpi">
            <div className="report-kpi-icon">
              <TrendingUp
                size={19}
              />
            </div>

            <span>
              PROFIT
            </span>

            <strong>
              {money(profit)}
            </strong>

            <small
              className={
                profit != null &&
                profit >= 0
                  ? "positive"
                  : "negative"
              }
            >
              {profit != null
                ? profit >= 0
                  ? "Positive"
                  : "Negative"
                : "Unknown"}
            </small>
          </div>

          <div className="report-kpi">
            <div className="report-kpi-icon">
              <Target size={19} />
            </div>

            <span>
              PROFIT MARGIN
            </span>

            <strong>
              {percent(margin)}
            </strong>

            <small>
              Current period
            </small>
          </div>

          <div className="report-kpi">
            <div className="report-kpi-icon">
              <Receipt size={19} />
            </div>

            <span>
              TOTAL COSTS
            </span>

            <strong>
              {money(totalCosts)}
            </strong>

            <small>
              Current period
            </small>
          </div>
        </div>
      </section>

      <section className="panel phoenix-report">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              PHOENIX AI ANALYSIS
            </p>

            <h2>
              What Phoenix sees
            </h2>
          </div>

          <div className="phoenix-report-badge">
            <Brain size={15} />
            AI INSIGHT
          </div>
        </div>

        <div className="phoenix-report-body">
          <div className="phoenix-report-mark">
            <Zap size={22} />
          </div>

          <div>
            <p>
              {report.report ||
                "Phoenix has analyzed the available business data and generated the current daily report."}
            </p>
          </div>
        </div>
      </section>

      <section className="reports-two-column">
        <div className="panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">
                PRODUCT INTELLIGENCE
              </p>

              <h2>
                Product performance
              </h2>
            </div>

            <Package size={22} />
          </div>

          <div className="report-insight-list">
            <div className="report-insight">
              <div className="report-insight-icon">
                <Target size={17} />
              </div>

              <div>
                <span>
                  TOP PHOENIX SCORE
                </span>

                <strong>
                  {bestProduct
                    ? bestProduct.product
                    : "—"}
                </strong>

                <small>
                  {bestProduct
                    ? `Phoenix Score ${score(
                        bestProduct.phoenix_score
                      )}`
                    : "No product data"}
                </small>
              </div>
            </div>

            <div className="report-insight">
              <div className="report-insight-icon">
                <TrendingUp size={17} />
              </div>

              <div>
                <span>
                  STRONGEST GROWTH
                </span>

                <strong>
                  {strongestProduct
                    ? strongestProduct.product
                    : "—"}
                </strong>

                <small>
                  {strongestProduct
                    ?.growth_percent !=
                  null
                    ? `${strongestProduct.growth_percent.toFixed(
                        1
                      )}% growth`
                    : "Growth data unavailable"}
                </small>
              </div>
            </div>

            <div className="report-insight">
              <div className="report-insight-icon">
                <Package size={17} />
              </div>

              <div>
                <span>
                  PRODUCTS ANALYZED
                </span>

                <strong>
                  {products.length}
                </strong>

                <small>
                  Current Phoenix
                  product dataset
                </small>
              </div>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">
                MARKET INTELLIGENCE
              </p>

              <h2>
                Market opportunity
              </h2>
            </div>

            <Globe2 size={22} />
          </div>

          <div className="report-market-highlight">
            <div className="report-market-icon">
              <MapPin size={21} />
            </div>

            <div>
              <span>
                STRONGEST OPPORTUNITY
              </span>

              <strong>
                {strongestMarket
                  ? strongestMarket.country
                  : "—"}
              </strong>

              <p>
                {strongestMarket
                  ? `${strongestMarket.opportunity_score.toFixed(
                      1
                    )} opportunity score`
                  : "No market data available"}
              </p>
            </div>
          </div>

          <div className="report-market-stats">
            <div>
              <span>
                MARKETS
              </span>

              <strong>
                {market?.count ?? 0}
              </strong>
            </div>

            <div>
              <span>
                TOP DEMAND
              </span>

              <strong>
                {strongestMarket?.demand ||
                  "—"}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <section className="panel reports-finance-status">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              FINANCIAL DATA QUALITY
            </p>

            <h2>
              Finance reliability
            </h2>
          </div>

          {knownFinance ? (
            <span className="report-quality good">
              <CheckCircle2 size={14} />
              DATA COMPLETE
            </span>
          ) : (
            <span className="report-quality warning">
              <AlertTriangle size={14} />
              DATA INCOMPLETE
            </span>
          )}
        </div>

        {knownFinance ? (
          <div className="report-quality-box complete">
            <CheckCircle2 size={20} />

            <div>
              <strong>
                Financial data is
                available
              </strong>

              <p>
                Phoenix has
                sufficient financial
                information to
                calculate the current
                revenue, cost, profit
                and margin indicators.
              </p>
            </div>
          </div>
        ) : (
          <div className="report-quality-box incomplete">
            <AlertTriangle size={20} />

            <div>
              <strong>
                Some financial
                information is missing
              </strong>

              <p>
                Phoenix can still
                generate a report,
                but financial
                conclusions may be
                limited until the
                missing data is
                connected.
              </p>

              {finance?.data_quality
                ?.missing &&
                finance.data_quality
                  .missing.length >
                  0 && (
                  <div className="report-missing-list">
                    {finance.data_quality.missing.map(
                      (item) => (
                        <span key={item}>
                          {item}
                        </span>
                      )
                    )}
                  </div>
                )}
            </div>
          </div>
        )}
      </section>

      <section className="panel reports-recommendations">
        <div className="panel-head">
          <div>
            <p className="eyebrow">
              PHOENIX RECOMMENDATIONS
            </p>

            <h2>
              Recommended actions
            </h2>

            <p className="panel-description">
              Phoenix highlights the
              decisions that deserve
              your attention. No
              action is executed
              automatically.
            </p>
          </div>

          <Target size={22} />
        </div>

        {recommendations.length >
        0 ? (
          <div className="report-recommendation-list">
            {recommendations.map(
              (
                recommendation,
                index
              ) => {
                const level =
                  recommendation.level
                    ?.toLowerCase() ||
                  "medium";

                return (
                  <div
                    className="report-recommendation"
                    key={`${recommendation.title}-${index}`}
                  >
                    <div
                      className={`report-recommendation-dot ${level}`}
                    />

                    <div className="report-recommendation-content">
                      <div className="report-recommendation-top">
                        <strong>
                          {
                            recommendation.title
                          }
                        </strong>

                        <span>
                          {level.toUpperCase()}
                        </span>
                      </div>

                      <p>
                        {
                          recommendation.body
                        }
                      </p>
                    </div>

                    <ArrowUpRight
                      size={17}
                      className="report-recommendation-arrow"
                    />
                  </div>
                );
              }
            )}
          </div>
        ) : (
          <div className="reports-no-recommendations">
            <CheckCircle2 size={22} />

            <div>
              <strong>
                No critical
                recommendations
              </strong>

              <p>
                Phoenix currently has
                no major
                recommendations
                requiring immediate
                attention.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="reports-priority">
        <div className="reports-priority-icon">
          <Activity size={21} />
        </div>

        <div className="reports-priority-content">
          <span>
            CURRENT PRIORITY
          </span>

          <strong>
            {highPriorityRecommendations.length >
            0
              ? "High-priority business signals detected"
              : "Monitor business performance"}
          </strong>

          <p>
            {highPriorityRecommendations.length >
            0
              ? `${highPriorityRecommendations.length} high-priority recommendation${
                  highPriorityRecommendations.length ===
                  1
                    ? ""
                    : "s"
                } require your attention.`
              : "Phoenix recommends continuing to monitor revenue, product performance and market opportunities."}
          </p>
        </div>

        <div className="reports-priority-status">
          <span />
          HUMAN DECISION REQUIRED
        </div>
      </section>

      <div className="reports-disclaimer">
        <ShieldCheck size={17} />

        <span>
          Phoenix is currently
          operating in READ ONLY
          mode. This report provides
          analysis and decision
          support only. Phoenix does
          not place orders, purchase
          products, change prices or
          execute business actions
          automatically.
        </span>
      </div>
    </div>
  );
}


/* ========================================================= */
/* COMING SOON */
/* ========================================================= */

function ComingSoon({
  title,
  icon,
}: {
  title: string;
  icon: ReactNode;
}) {
  return (
    <section className="coming-soon">
      <div className="coming-icon">
        {icon}
      </div>

      <p className="eyebrow">
        PHOENIX AI
      </p>

      <h2>
        {title}
      </h2>

      <p>
        This Phoenix module is
        currently under active
        development.
      </p>

      <span>
        Coming soon
      </span>
    </section>
  );
}

export default App;
