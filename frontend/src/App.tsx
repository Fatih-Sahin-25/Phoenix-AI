import Workspace from "./Workspace";
import worldAtlas from "world-atlas/countries-110m.json";
import Overview from "./Overview";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  Sparkles as AdvisorIcon, BookOpen as MemoryIcon, SlidersHorizontal as TeachIcon,
  LayoutDashboard,
  ChartNoAxesCombined,
  FileText,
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
  getSales,
  seedDemo,
  login,
  getMe,
  logout,
  type AuthUser,
} from "./api";

import type {
  Dashboard,
  Recommendation,
  MarketIntelligence,
  Product,
  SalesData,
} from "./types";

import { Settings2, Bell, PanelLeft, X } from "lucide-react";

type Page =
  | "Settings"
  | "Overview"
  | "Market Intelligence"
  | "Products"
  | "Sales"
  | "Finance"
  | "Strategies"
  | "Reports"
  | "Phoenix AI"
  | "Business Memory"
  | "Teach Phoenix";

import "./style.css";
import "./phoenix.css";
import "./personal.css";

const navigationIcons = {
  Settings: Settings2,
  Overview: LayoutDashboard,
  "Market Intelligence": Globe2,
  Products: Package,
  Sales: ChartNoAxesCombined,
  Finance: Wallet,
  Strategies: Target,
  Reports: FileText,
  "Phoenix AI": AdvisorIcon,
  "Business Memory": MemoryIcon,
  "Teach Phoenix": TeachIcon,
};

const pageDescriptions: Record<Page, string> = {
  Settings: "Customize your workspace and review your account.",
  Overview: "Your business at a glance. Observe, analyze and decide.",
  "Market Intelligence": "Explore your markets and discover where your customers are.",
  Products: "Understand product performance, profitability and inventory.",
  Sales: "Track revenue, demand and sales development.",
  Finance: "Understand your costs, margins and financial performance.",
  Strategies: "Turn business insights into informed decisions.",
  "Phoenix AI": "Explore the evidence behind your next decision.",
  "Business Memory": "Review saved decisions and record what worked.",
  "Teach Phoenix": "Set your objectives, limits and risk preferences.",
  Reports: "Review business performance and strategic recommendations.",
};

function PhoenixMark() {
  return (
    <svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="phoenix-wing" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D7FFA4" />
          <stop offset="55%" stopColor="#B7FA79" />
          <stop offset="100%" stopColor="#5DDCA8" />
        </linearGradient>
      </defs>
      <path d="M2 5 L22 18 L28 9 L41 13 L32 16 L23 31 Z" fill="url(#phoenix-wing)" />
      <path d="M9 21 L22 34 L21 45 Z" fill="#A4EB6F" />
      <path d="M26 30 L35 18 L47 11 L38 28 L25 42 Z" fill="#5DDCA8" />
    </svg>
  );
}

const GEO_URL = worldAtlas;

function money(value: number | null | undefined) {
  if (value == null) {
    return "—";
  }

  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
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
    <div className="phoenix-login">
      <div className="phoenix-login-card">
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 32 }}>
          <PhoenixMark />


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
            htmlFor="phoenix-username"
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
            id="phoenix-username"
            required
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
            htmlFor="phoenix-password"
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
            id="phoenix-password"
            required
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

type DisplayOptions = {theme:"Dark"|"Light"|"System"; reduced:boolean; compact:boolean};
const displayKey="phoenix.display.v1";
function loadDisplay():DisplayOptions {
  try {
    const v=JSON.parse(localStorage.getItem(displayKey)||"{}");
    return {theme:v.theme==="Light"||v.theme==="System"?v.theme:"Dark",
      reduced:v.reduced===true,compact:v.compact===true};
  } catch {return {theme:"Dark",reduced:false,compact:false};}
}

function signalKey(s:Recommendation) {
  return JSON.stringify([s.id,s.kind,s.priority,s.title,s.body,s.review,s.window,s.evidence]);
}

function Preferences({options,change,user,data,saved}:{
  options:DisplayOptions;change:(v:DisplayOptions)=>void;user:AuthUser;data:Dashboard|null;saved:boolean
}){
  return <section className="settings-grid">
    <article className="panel appearance">
      <p className="eyebrow">PERSONALIZATION</p><h2>Appearance</h2>
      <div className="theme-grid">
        {(["Dark","Light","System"] as const).map(t=>
          <button key={t} aria-pressed={t===options.theme} onClick={()=>change({...options,theme:t})}>
            <span className={"preview preview-"+t} aria-hidden="true"><i/><i/><i/></span>{t}
          </button>)}
      </div>
      <label><input type="checkbox" checked={options.reduced} onChange={e=>change({...options,reduced:e.target.checked})}/> Reduce motion</label>
      <label><input type="checkbox" checked={options.compact} onChange={e=>change({...options,compact:e.target.checked})}/> Compact desktop sidebar</label>
      <p role="status">{saved?"Display preferences are shared on this browser. System motion restrictions always apply.":"Browser storage unavailable. Changes apply until reload."}</p>
    </article>
    <article className="panel"><p className="eyebrow">ACCOUNT</p><h2>{user.username}</h2>
      <dl>{Object.entries({"Assigned plan":user.plan,Role:user.role.replace(/_/g," "),"Data mode":data?.system?.mode??"Unavailable",
        "System version":data?.system?.version??"Unavailable","Intelligence version":data?.intelligence?.version??"Unavailable"}).map(([label,v])=>
        <div key={label}><dt>{label}</dt><dd>{v}</dd></div>)}</dl>
      <p>Billing and payment status are unavailable.</p>
    </article>
    <article className="panel privacy"><h2>Privacy & session</h2>
      <p>Use synthetic data only. Search runs in this page. Read markers and business memory reset on reload or logout. Export memory privately before leaving. Session preferences can be sent to the analysis API. Memory exports are unencrypted.</p>
    </article>
  </section>;
}

function App() {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [display,change]=useState(loadDisplay);
  const [saved,persisted]=useState(true);
  const [popup,open]=useState<"Search"|"Notifications"|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const [query,search]=useState("");
  const [category,filter]=useState("all");
  const [unreadOnly,limit]=useState(false);
  const [read,mark]=useState<Set<string>>(()=>new Set());
  useEffect(()=>{
    const root=document.documentElement;
    const scheme=window.matchMedia("(prefers-color-scheme: light)");
    const apply=()=>{root.dataset.theme=display.theme==="System"?(scheme.matches?"Light":"Dark"):display.theme;};
    apply();
    root.classList.toggle("less-motion",display.reduced);
    scheme.addEventListener("change",apply);
    try {localStorage.setItem(displayKey,JSON.stringify(display));persisted(true);} catch {persisted(false);}
    return ()=>scheme.removeEventListener("change",apply);
  },[display]);
  useEffect(()=>{
    if(!popup)return;
    const box=dialog.current;
    box?.showModal();
    box?.querySelector("input")?.focus();
    return ()=>box?.close();
  },[popup]);
  function launch(mode:"Search"|"Notifications"){
    search("");filter("all");limit(false);open(mode);
  }
  useEffect(()=>{
    if(!user)return;
    function keys(e:KeyboardEvent){
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){
        e.preventDefault();launch("Search");
      }
    }
    window.addEventListener("keydown",keys);
    return ()=>window.removeEventListener("keydown",keys);
  },[user]);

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
    let cancelled = false;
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

        if (!cancelled) setUser(currentUser);
      } catch {
        if (cancelled) return;
        logout();
        setUser(null);
      } finally {
        if (!cancelled) setAuthChecking(false);
      }
    };

    checkAuth();
    return () => {
      cancelled = true;
    };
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

  const requestId = useRef(0);

  const handleLogout = () => {
    mark(new Set()); open(null); search("");
    requestId.current++;
    setLoading(false);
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

  const hasProAccess =
    user?.plan === "Pro" ||
    user?.role === "admin" || user?.role === "super_admin";

  const loadData = async (seed: boolean) => {
    if (!user) return;
    const id = ++requestId.current;
    try {
      setLoading(true);
      setError("");
      if (seed) await seedDemo();
      if (id !== requestId.current) return;
      const dashboard = await getDashboard();
      if (id !== requestId.current) return;
      setData(dashboard);
      setMarketData(
        hasProAccess
          ? dashboard.market_intelligence ?? null
          : null
      );
      if (hasProAccess) {
        setSalesData(null);
        try {
          const sales = await getSales();
          if (id === requestId.current) {
            setSalesData(sales);
          }
        } catch {
          if (id === requestId.current) {
            setError(
              "Sales could not be refreshed. The dashboard is still available."
            );
          }
        }
      } else {
        setSalesData(null);
      }
    } catch (err) {
      if (id === requestId.current) {
        setData(null);
        setSalesData(null);
        setMarketData(null);
        setError(
          seed
            ? "Demo setup or refresh failed. Check the database and refresh."
            : "Unable to load Phoenix data. Refresh or sign in again."
        );
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const refresh = () => loadData(false);
  const startDemo = () => {
    if (
      !data?.system?.can_seed_demo ||
      user?.role !== "super_admin"
    ) {
      setError("Demo data is unavailable for this account or database.");
      return;
    }
    return loadData(true);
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

  const allowedPages: Page[] =
    !hasProAccess
      ? ["Overview","Settings"]
      : [
          "Overview",
          "Market Intelligence",
          "Products",
          "Sales",
          "Finance",
          "Strategies",
          "Reports",
          "Phoenix AI",
          "Business Memory",
          "Teach Phoenix",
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
    data?.intelligence?.signals ?? [];

  const uniqueSignals=new Map<string,Recommendation>();
  for(const s of [...recommendations,...(data?.overview?.windows["7-live"]?.signals??[])]){
    const prior=uniqueSignals.get(s.id);
    if(!prior||prior.priority<s.priority)uniqueSignals.set(s.id,s);
  }
  const signals=Array.from(uniqueSignals.values())
    .sort((a,b)=>b.priority-a.priority);
  const unread=signals.filter(s=>!read.has(signalKey(s))).length;
  const matches=(value:string)=>value.toLowerCase().includes(query.trim().toLowerCase());
  const pages=allowedPages.filter(p=>matches(p+" "+pageDescriptions[p]));
  const results=signals.filter(s=>matches([s.title,s.body,s.review,s.kind].join(" "))&&
    (category==="all"||s.kind===category)&&(!unreadOnly||!read.has(signalKey(s))));
  function go(p:Page){
    open(null); setPage(p);
    window.scrollTo({top:0,behavior:"instant"});
    requestAnimationFrame(()=>document.querySelector(".sidebar [aria-current]")?.scrollIntoView({block:"nearest",inline:"nearest"}));
  }


  /* ========================================================= */
  /* RENDER */
  /* ========================================================= */

  return (
    <div className={display.compact?"app compact-nav":"app"}>
      {popup&&<dialog ref={dialog} className="command-box" aria-label={popup} onCancel={()=>open(null)} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();open(null);}}}>
        <div className="command-head"><h2>{popup}</h2><button aria-label="Close" onClick={()=>open(null)}><X size={18}/></button></div>
        <input type="search" aria-label="Search workspace" placeholder={popup==="Search"?"Find pages and signals":"Find signals"}
          value={query} onChange={e=>search(e.target.value)}/>
        {popup==="Search"&&<div className="quick-links">{pages.map(p=><button key={p} onClick={()=>go(p)}>{p}</button>)}</div>}
        <p>Dashboard and seven-day signals · includes today · highest priority first</p>
        <div className="signal-tools">
          <select aria-label="Signal category" value={category} onChange={e=>filter(e.target.value)}>
            <option value="all">All categories</option><option value="risk">Risks</option>
            <option value="attention">Checks</option><option value="positive">Opportunities</option>
          </select>
          <label><input type="checkbox" checked={unreadOnly} onChange={e=>limit(e.target.checked)}/> Unread only</label>
          <button disabled={!results.some(s=>!read.has(signalKey(s)))} onClick={()=>mark(new Set([...read,...results.map(signalKey)]))}>Mark shown as read</button>
        </div>
        <p role="status">{!data?"Signals unavailable":results.length+" shown · "+unread+" unread overall"}</p>
        {results.map(s=>{
          const id=signalKey(s),seen=read.has(id);
          return <article key={s.id} data-kind={s.kind}>
            <small>{seen?"Read":"Unread"} · {s.level} · Priority {s.priority}/100</small>
            <h3>{s.title}</h3><p>{s.body} {s.review}</p>
            {s.window&&<p>{s.window.start} – {s.window.end}</p>}
            <button onClick={()=>{const next=new Set(read);if(seen)next.delete(id);else next.add(id);mark(next);}}>
              {seen?"Mark unread":"Mark read"}</button>
          </article>;
        })}
        <p>Read status lasts until reload or logout.</p>
      </dialog>}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-mark"><PhoenixMark /></div>
          <div>
            <strong>Phoenix <span style={{ color: "var(--phoenix)" }}>AI</span></strong>
            <small>Decision Intelligence</small>
          </div>
        </div>

        <button className="rail-toggle" aria-label="Compact sidebar" aria-pressed={display.compact}
          onClick={()=>change({...display,compact:!display.compact})}><PanelLeft size={18}/>{!display.compact&&"Collapse"}</button>
        <nav aria-label="Main navigation">
          {allowedPages.map((item) => {
            const NavigationIcon = navigationIcons[item];
            return (
              <button
                key={item} title={item} aria-label={item}
                type="button"
                className={activePage === item ? "nav-item active" : "nav-item"}
                aria-current={activePage === item ? "page" : undefined}
                onClick={({currentTarget:eventTarget}) => {
                  setPage(item);
                  eventTarget.scrollIntoView({block:"nearest",inline:"nearest"});
                  window.scrollTo({ top: 0, behavior: "auto" });
                }}
              >
                <NavigationIcon size={19} strokeWidth={1.8} aria-hidden="true" />
                <span>{item}</span>
              </button>
            );
          })}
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
              {pageDescriptions[activePage]}
            </p>
          </div>


          <div className="actions">
            <button className="icon-btn" title="Search (Ctrl / ⌘ K)" aria-label="Search" onClick={()=>launch("Search")}><Search size={18}/></button>
            <button className="icon-btn inbox" aria-label={"Notifications · "+unread+" unread"} onClick={()=>launch("Notifications")}><Bell size={18}/>{unread>0&&<b>{unread}</b>}</button>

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

            {data?.system?.mode === "DEMO MODE" && <span>DEMO MODE</span>}

            {data?.system?.can_seed_demo && user.role === "super_admin" && (
              <button type="button" onClick={startDemo} disabled={loading}>
                Demo Data
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>
        </header>


        {!hasProAccess && (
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
          <div className="error" role="alert">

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


        {activePage==="Settings"&&<Preferences options={display} change={change} user={user} data={data} saved={saved}/>}
        {hasProAccess && <Workspace key={user.id} user={user.id} page={activePage==="Settings"?"Overview":activePage} dashboard={data} />}

        {activePage === "Market Intelligence" && marketData?.mode === "DEMO" &&
          <details className="lab panel">
            <summary>Synthetic market examples · unrelated to recorded destinations</summary>
            <MarketIntelligencePage data={marketData} loading={loading} refresh={refresh} />
          </details>}

        {activePage ===
          "Products" && (
          <ProductsPage
            products={products}
            loading={loading}
            refresh={refresh}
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
          />
        )}


        {activePage ===
          "Finance" && (
          <FinancePage
            finance={finance}
            loading={loading}
            refresh={refresh}
          />
        )}


        {activePage ===
          "Reports" && (
          <ReportsPage
            data={data}
            loading={loading}
            refresh={refresh}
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
/* OVERVIEW */
/* ========================================================= */

const evidenceLabels: Record<string, string> = {
  coverage_days: "Days of stock",
  threshold_days: "Threshold in days",
  reasons: "Data checks",
  prior_margin_pct: "Previous margin",
  change_pct: "Revenue change",
  currencies: "Order currencies",
  missing: "Missing records",
  profit_eur: "Period result",
  margin_pct: "Margin",
  threshold_pct: "Threshold",
  units: "Available units",
  threshold: "Stock threshold",
  growth_pct: "Change in units sold",
  previous_units: "Previous window",
  recent_units: "Recent window",
  samples_per_window: "Snapshots per window",
};

const costLabels: Record<string, string> = {
  INSUFFICIENT_COMPLETED_DAYS: "Six completed days required",
  IRREGULAR_HISTORY: "Missing or duplicate daily observations",
  STALE_OR_FUTURE_HISTORY: "Check observation dates",
  INVALID_UNITS: "Invalid unit count",
  NO_POSITIVE_BASELINE: "No positive comparison volume",
  MISSING_OR_INVALID_MARGIN: "Check price and unit cost",
  MISSING_OR_INVALID_INVENTORY: "Check inventory",
  INCOMPLETE_INPUTS: "Missing product inputs",
  LOW_MARGIN: "Unit margin below 15%",
  LOW_STOCK: "Ten or fewer units available",
  SHORT_COVERAGE: "Less than three days of stock",
  WEAK_GROWTH: "Growth at or below 10%",
  product_cost: "Product costs",
  marketing_spend: "Marketing spend",
  other_costs: "Other costs",
  currency: "Currency consistency",
};

function formatEvidence(
  key: string,
  value: unknown
): string {
  if (Array.isArray(value)) {
    const labels = value
      .filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0
      )
      .map((item) => costLabels[item] ?? item);

    return labels.length
      ? labels.join(", ")
      : "Details unavailable";
  }

  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "Unknown";
  }

  if (key === "profit_eur") {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(value);
  }

  const formatted = new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: 2,
  }).format(value);

  if (key.endsWith("_pct")) {
    return formatted + "%";
  }

  if (key === "previous_units" || key === "recent_units") {
    return formatted + " units";
  }

  return formatted;
}

function SignalEvidence({
  signal,
  source,
  period,
}: {
  signal: Recommendation;
  source?: "INTERNAL" | "DEMO";
  period?: {
    start: string;
    end: string;
  };
}) {
  const evidence = Object.entries(signal.evidence ?? {});
  const productRule = signal.id.includes(":");
  const sourceLabel =
    source === "DEMO"
      ? "Synthetic demo data"
      : source === "INTERNAL"
        ? "Internal records"
        : "Source unavailable";

  return (
    <details
      style={{
        marginTop: 10,
        fontSize: 13,
        lineHeight: 1.55,
        overflowWrap: "anywhere",
      }}
    >
      <summary
        style={{
          cursor: "pointer",
          color: "#b5c8e1",
          paddingBlock: 5,
        }}
      >
        Evidence and priority
      </summary>
      <dl
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          gap: "6px 12px",
          marginBlock: 10,
        }}
      >
        <dt>Source</dt>
        <dd style={{ margin: 0 }}>{sourceLabel}</dd>
        <dt>Review priority</dt>
        <dd style={{ margin: 0 }}>
          {signal.priority} / 100
        </dd>
        {signal.window && (
          <>
            <dt>Sales observations</dt>
            <dd style={{ margin: 0 }}>{signal.window.start} – {signal.window.end}</dd>
          </>
        )}
        {!productRule && period && (
          <>
            <dt>Finance period</dt>
            <dd style={{ margin: 0 }}>
              {period.start === period.end
                ? period.start
                : period.start + " – " + period.end}
            </dd>
          </>
        )}
        {evidence.map(([key, value]) => (
          <div
            key={key}
            style={{ display: "contents" }}
          >
            <dt>{evidenceLabels[key] ?? key}</dt>
            <dd style={{ margin: 0 }}>
              {formatEvidence(key, value)}
            </dd>
          </div>
        ))}
      </dl>
      {productRule && (
        <p>
          Product signals use the latest available records.
          Growth comparisons assume regularly spaced snapshots.
        </p>
      )}
      <p>
        Priority determines review order. It does not estimate
        probability or financial impact. No action has been taken.
      </p>
    </details>
  );
}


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
  recommendations: NonNullable<Dashboard["intelligence"]>["signals"];
  marketData: MarketIntelligence | null;
}) {
  const strongestProduct =
    products.length > 0
      ? products.filter(p => p.phoenix_score != null).sort(
          (a, b) =>
            (b.phoenix_score ?? 0) -
            (a.phoenix_score ?? 0)
        )[0]
      : null;

  const strongestMarket =
    marketData?.mode !== "DEMO" && marketData?.countries?.length
      ? [...marketData.countries].sort(
          (a, b) =>
            b.opportunity_score -
            a.opportunity_score
        )[0]
      : null;

  return (
    <>
      {data?.overview ? (
        <Overview
          report={data.overview}
          source={data.intelligence?.source}
          productSignals={recommendations.filter(item => item.id.includes(":"))}
          renderEvidence={(signal, period) => (
            <SignalEvidence signal={signal} period={period} source={data.intelligence?.source} />
          )}
        />
      ) : (
        <section className="panel" role="status">
          {data ? "Overview requires the Phase 3 API. Refresh after updating the backend."
                : "Waiting for dashboard data. Check the connection if this persists."}
        </section>
      )}

      {data?.products && (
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
                      product.product_id ?? product.product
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
                Today · independent of the Overview filter
              </p>
            </div>
          </div>
        </div>
      </section>
      )}
    </>
  );
}


function MarketIntelligencePage({
  data,
  loading,
  refresh,
}: {
  data: MarketIntelligence | null;
  loading: boolean;
  refresh: () => void;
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

  if (!data || !countries.length) {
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
              {data.mode === "DEMO" ? "DEMO DATA" : "MARKET DATA"}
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
            </strong>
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
              {data.mode === "DEMO" ? "DEMO DATA" : "MARKET DATA"}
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
              {data.mode === "DEMO" ? "Sample market indicators" : "Market intelligence"}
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
            {data.mode === "DEMO" ? "DEMO DATA" : "MARKET DATA"}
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
    SA: [45.08, 23.89],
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

const componentNames: Record<string, string> = {
  growth: "Unit growth", margin: "Unit margin", stock: "Stock coverage",
  demand: "Sales frequency", stability: "Sales stability",
};

function ProductEvidence({ item }: { item: Product }) {
  const details = item.score_details;
  if (!details) return null;
  const checks = [...details.unavailable_reasons, ...details.scale_blockers];
  const scored = item.phoenix_score != null;
  return (
    <details className="score-review">
      <summary>{scored ? "How this score was calculated" : "Why this score is unavailable"}</summary>
      <div className="score-body">
        <p>Product #{item.product_id} · Phoenix Score v{details.version}
          {details.start && details.end && ` · ${details.start} – ${details.end}`}
        </p>
        <dl className="score-stats">
          <div><dt>Stock</dt><dd>{item.inventory ?? "—"}</dd></div>
          <div><dt>Days of stock</dt><dd>{details.stock_days?.toFixed(1) ?? "—"}</dd></div>
          <div><dt>Previous units</dt><dd>{item.previous_units ?? "—"}</dd></div>
          <div><dt>Recent units</dt><dd>{item.recent_units ?? "—"}</dd></div>
        </dl>
        {details.daily_units && (
          <p>Daily units, oldest first · {details.daily_units.slice(0, 3).join(" / ")}
            {" → "}{details.daily_units.slice(3).join(" / ")}</p>
        )}
        {Object.entries(details.components).map(([key, value]) => (
          <div className="score-component" key={key}>
            <span>{componentNames[key] ?? key} · {details.weights[key]}%</span>
            <meter min={0} max={100} value={value} aria-label={componentNames[key] ?? key} />
            <strong>{value.toFixed(1)} / 100</strong>
          </div>
        ))}
        {checks.length > 0 && (
          <ul>{checks.map(key => <li key={key}>{costLabels[key] ?? key}</li>)}</ul>
        )}
        <p>{scored
          ? "Weighted average before rounding. SCALE requires 70 points and all growth, stock and margin checks."
          : "Short trends may include today. No score until all inputs are available."}</p>
        <p>Unit margin excludes shipping, advertising and overhead. Stock coverage assumes the latest three days continue. Review only.</p>
      </div>
    </details>
  );
}

function ProductsPage({
  products,
  loading,
  refresh,
}: {
  products: Product[];
  loading: boolean;
  refresh: () => void;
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
          Refresh once data is available.
        </p>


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
              Open a score to review margin, growth, sales frequency, stability and inventory.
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
                aria-label="Search products"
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

        {filteredProducts.length === 0 && <p role="status">No matching products. Try another name.</p>}
        <div className="table product-table">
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
              <article key={product.product_id ?? product.product}>
                <div className="row">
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
                <ProductEvidence item={product} />
              </article>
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
}: {
  salesData: SalesData | null;
  loading: boolean;
  refresh: () => void;
}) {
  const summary =
    salesData?.summary;

  // Missing daily revenue stays unknown in labels. Only the chart maps it
  // to a zero-height bar so the seven calendar dates stay aligned.
  const dailySales =
    salesData?.daily_sales ?? [];

  const productSales =
    salesData?.product_sales ?? [];

  const maxRevenue =
    Math.max(
      ...dailySales.map(
        (day) => day.revenue ?? 0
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

  if (!salesData || !summary) {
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
            {salesData?.status === "UNSUPPORTED_CURRENCY"
              ? "Revenue is unavailable because the period includes non-EUR orders."
              : salesData?.status === "AMBIGUOUS_SOURCE"
                ? "Check the demo configuration and order sources before comparing sales."
                : salesData?.status === "NO_ORDERS"
                  ? "No orders recorded in the last seven days."
                  : "Sales data is unavailable."}
          </p>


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
          title="Today vs. 6-day average"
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
            <span>Average Order Value</span>
            <strong>{money(summary.average_order_value)}</strong>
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
              Recorded orders only. A dash means no orders were recorded that day. Today is still in progress.
            </p>
          </div>

          <BarChart3 size={22} />
        </div>

        <div className="sales-chart">
          {dailySales.map(
            (day) => {
              const height =
                Math.max(
                  0,
                  ((day.revenue ?? 0) /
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
                  key={product.product_id}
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
                {summary.growth_percent == null
                  ? "Comparison unavailable"
                  : summary.growth_percent > 0
                    ? "Above the daily average"
                    : summary.growth_percent < 0
                      ? "Below the daily average"
                      : "In line with the daily average"}
              </strong>

              <p>
                {summary.growth_percent == null
                  ? "A comparison needs orders on all seven days and a positive baseline."
                  : "Today so far compared with average daily revenue over the previous six days. This is a partial-day comparison."}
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
              No reconciled product breakdown available.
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
}: {
  finance: Dashboard["finance"];
  loading: boolean;
  refresh: () => void;
}) {
  if (!finance) {
    return (
      <section className="panel empty">
        <Wallet size={40} />

        <h2>
          No finance data
        </h2>

        <p>
          Refresh once data is available.
        </p>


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
}: {
  data: Dashboard | null;
  loading: boolean;
  refresh: () => void;
}) {
  const report =
    data?.daily_report;

  const finance =
    data?.finance;

  const products =
    data?.products ?? [];

  const recommendations =
    data?.intelligence?.signals ?? [];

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
          </p>

          <div className="reports-empty-actions">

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
      ? products.filter(p => p.phoenix_score != null).sort(
          (a, b) =>
            (b.phoenix_score ?? 0) -
            (a.phoenix_score ?? 0)
        )[0]
      : null;

  const strongestProduct =
    products.length > 0
      ? products.filter(p => p.growth_percent != null).sort(
          (a, b) =>
            (b.growth_percent ?? 0) -
            (a.growth_percent ?? 0)
        )[0]
      : null;

  const strongestMarket =
    market?.mode !== "DEMO" && market?.countries?.length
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
                        {recommendation.body} {recommendation.review}
                      </p>
                      <SignalEvidence
                        signal={recommendation}
                        source={data?.intelligence?.source}
                        period={finance?.period}
                      />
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
                No recommendations available
              </strong>

              <p>
                Review the available metrics and data quality.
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

export default App;
