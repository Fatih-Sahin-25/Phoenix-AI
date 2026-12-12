import "./experience.css";
import { useState, type ReactNode } from "react";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { Dashboard, Intelligence, OverviewDay, OverviewMetrics, Recommendation } from "./types";

const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
const decimal = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const money = (n: number | null) => n == null ? "—" : euro.format(n);
const labels = {
  revenue: "Revenue", orders: "Orders", total_costs: "Total costs",
  profit: "Profit", profit_margin: "Profit margin",
};
const issues: Record<string, string> = {
  currency: "Non-EUR orders", orders: "No order records", product_cost: "Product costs",
  costs: "Unconfirmed costs", duplicates: "Duplicate product snapshots",
  other_costs: "Other costs", marketing_spend: "Marketing spend",
};

function display(key: keyof OverviewMetrics, value: number | null, delta = false) {
  if (value == null) return "—";
  if (key === "profit_margin") return decimal.format(value) + (delta ? " pp" : "%");
  if (delta && key !== "profit") return decimal.format(value) + "%";
  return key === "orders" ? decimal.format(value) : money(value);
}

function Spark({rows, metric}: {rows: OverviewDay[]; metric: "profit" | "revenue"}) {
  const values = rows.flatMap(r => r[metric] == null ? [] : [r[metric]]);
  if (values.length < 2) return null;
  const min = Math.min(...values), span = Math.max(...values) - min;
  const path = rows.map((r,i) => r[metric] == null ? "" :
    (rows[i-1]?.[metric] == null ? "M" : "L") + (2 + 196*i/(rows.length-1)) + " " +
    (span ? 30 - 26*(r[metric]-min)/span : 17)).join(" ");
  return <svg aria-hidden="true" className={"spark "+metric} viewBox="0 0 200 34" preserveAspectRatio="none">
    <path d={path} fill="none" stroke="currentColor" strokeWidth="2" pathLength={1} className="flight"/>
  </svg>;
}

function Trend({ rows }: { rows: OverviewDay[] }) {
  const [position, pick] = useState(rows.length - 1);
  const [series, select] = useState("both");
  if (!rows.length) return <section className="panel" role="status">No daily records for this period.</section>;
  const picked = Math.max(0, Math.min(position, rows.length - 1));
  const inspect = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = ((event.clientX - rect.left) * 710 / rect.width - 68) / 615;
    pick(Math.round(Math.min(1, Math.max(0, fraction)) * (rows.length - 1)));
  };
  const lines = (["revenue", "profit"] as const).filter(k => series === "both" || k === series);
  const values = rows.flatMap(row => lines.map(k => row[k])).filter((v): v is number => v != null);
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values) || (lo < 0 ? 0 : 1);
  const x = (i: number) => rows.length === 1 ? 375 : 68 + i * 615 / (rows.length - 1);
  const y = (v: number) => 18 + 180 * (hi - v) / (hi - lo);
  const day = rows[picked];
  return <section className="panel p3-chart">
    <div className="p3-head">
      <h2>Revenue &amp; profit</h2>
      <select aria-label="Chart series" value={series} onChange={e => select(e.target.value)}>
        <option value="both">Both series</option><option value="revenue">Revenue</option>
        <option value="profit">Profit</option>
      </select>
    </div>
    {!values.length ? <p>No verified values in this series.</p> : <>
      <svg viewBox="0 0 710 230" role="img" aria-label="Daily amounts in EUR. Gaps indicate unavailable records."
        onPointerDown={inspect} onPointerMove={inspect}>
        {[hi, (hi + lo) / 2, lo].map(v => <g key={v}>
          <line x1="68" x2="683" y1={y(v)} y2={y(v)} stroke="#2c3d50" />
          <text x="60" y={y(v)+4} textAnchor="end">{compact.format(v)} €</text>
        </g>)}
        <path d={`M68 ${y(0)} H683`} stroke="#657991" strokeDasharray="4 5" />
        <path d={`M${x(picked)} 12 V202`} stroke="#94a7bf" />
        {lines.map(key => <g key={key} className={key}>
          <path className="flight" pathLength={1} strokeLinejoin="round" fill="none" stroke="currentColor" strokeWidth="2.5"
            d={rows.map((r,i) => r[key] == null ? "" : `${rows[i-1]?.[key] == null ? "M" : "L"}${x(i)} ${y(r[key])}`).join(" ")} />
          {rows.map((r,i) => r[key] == null ? null :
            <circle key={r.date} fill="currentColor" cx={x(i)} cy={y(r[key])} r={picked === i ? 5 : 2.4} />)}
        </g>)}
        {Array.from(new Set([0, Math.floor(rows.length/2), rows.length-1])).map(i =>
          <text key={i} x={x(i)} y="222" textAnchor="middle">{rows[i].date.slice(5)}</text>)}
      </svg>
      <input type="range" min={0} max={rows.length-1} aria-label="Inspect day" value={picked}
        aria-valuetext={day.date} onChange={e => pick(Number(e.target.value))} />
      <output><b>{day.date}</b> · <span className="revenue">Revenue {money(day.revenue)}</span>
        {" · "}<span className="profit">Profit {money(day.profit)}</span>
        {day.missing.length > 0 && <small>Check · {day.missing.map(k => issues[k] ?? k).join(", ")}</small>}
      </output>
    </>}
    <details><summary>Daily amounts and missing inputs</summary>
      <div className="p3-scroll"><table><thead><tr><th>Date</th><th>Revenue</th><th>Profit</th><th>Check</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.date}><td>{row.date}</td>
          <td>{money(row.revenue)}</td><td>{money(row.profit)}</td>
          <td>{row.missing.map(k => issues[k] ?? k).join(", ") || "Recorded"}</td></tr>)}</tbody>
      </table></div>
    </details>
  </section>;
}

type Props = {
  report: NonNullable<Dashboard["overview"]>;
  source?: Intelligence["source"];
  productSignals: Recommendation[];
  renderEvidence: (s: Recommendation, period: {start: string; end: string}) => ReactNode;
};

export default function Overview({ report, source, productSignals, renderEvidence }: Props) {
  const [size, setSize] = useState(7);
  const [closed, setClosed] = useState(false);
  const [filter, setFilter] = useState("all");
  const key = size + (closed ? "-closed" : "-live");
  const view = report.windows[key];
  if (!view) return <p role="status">No data for this interval.</p>;
  const rows = report.daily.filter(d => d.date >= view.start && d.date <= view.end);
  const checks = [...new Set(rows.flatMap(d => d.missing))];
  const signals = [...view.signals, ...productSignals].sort((a,b) => b.priority - a.priority || a.id.localeCompare(b.id));
  const shown = signals.filter(s => filter === "all" || s.kind === filter);
  const health = view.health;
  const first = shown[0];
  return <div className="p3 experience">
    <div className="p3-head">
      <div><p className="eyebrow">EXECUTIVE SUMMARY · {source === "DEMO" ? "SYNTHETIC DEMO" : "INTERNAL RECORDS"}</p>
        <h2>{view.start} – {view.end}</h2></div>
      <div className="p3-controls">
        {[7,30,90].map(days => <button key={days} aria-pressed={days === size}
          onClick={() => setSize(days)}>{days} days</button>)}
        <label><input type="checkbox" checked={closed} onChange={e => setClosed(e.target.checked)} /> Completed days only</label>
      </div>
    </div>
    <div className="p3-hero">
      <section className="panel" aria-live="polite">
        <p className="eyebrow">PERFORMANCE</p>
        <h2>{view.summary}</h2>
        <p>{closed ? "Completed calendar days." : "Includes today so far. Comparisons are provisional. Trend alerts require completed days."}</p>
        <p>Compared with {view.prior_start} – {view.prior_end} · {view.previous_covered}/{size} days pass all checks.</p>
      </section>
      <section className="panel p3-health">
        <h2>Business Health Score</h2>
        {health ? <div className="health-dial" key={key} role="meter" aria-label="Business Health Score"
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={health.value}>
          <svg viewBox="0 0 124 124" aria-hidden="true">
            <circle cx="62" cy="62" r="54" stroke="#29363d" />
            <circle cx="62" cy="62" r="54" pathLength="100" className="health-arc"
              stroke={health.value < 50 ? "var(--warning)" : "var(--phoenix)"}
              strokeDasharray={health.value+" 100"} strokeLinecap={health.value ? "round" : "butt"} />
          </svg>
          <div><strong>{decimal.format(health.value)}</strong><small>OUT OF 100</small></div>
        </div> : <strong className="unknown">Unavailable</strong>}
        <details><summary>How to read this score</summary>
          <p>Experimental financial indicator. Requires verified daily records, positive period revenue and no negative sales days. It does not measure liquidity.</p>
          <p>Margin {health?.parts.margin ?? "—"}/50 at a 20% target · Profitable days {health?.parts.profitable_days ?? "—"}/30 · Revenue stability {health?.parts.stability ?? "—"}/20.</p>
          <p>Margin points rise from zero at break-even to 50 at 20%. Profitable days contribute their share × 30. Stability is 20 divided by one plus the daily revenue standard deviation divided by its mean.</p>
        </details>
      </section>
    </div>
    <section className="p3-kpis" aria-label="Financial comparisons">
      {(Object.keys(labels) as Array<keyof OverviewMetrics>).map(k => {
        const d = view.changes[k];
        return <article className="panel" key={key+k}>
          <span>{labels[k]}</span><strong>{display(k, view.current[k])}</strong>
          <div className={d == null || d === 0 || k === "total_costs" ? "" : d > 0 ? "profit" : "negative"}>
            {d != null && d !== 0 && (d > 0 ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>)}
            {d == null ? "No comparison" : (d > 0 ? "+" : "") + display(k, d, true)}
          </div>
          <small>Prior {display(k, view.previous[k])}</small>
          {(k === "revenue" || k === "profit") && <Spark rows={rows} metric={k} />}
        </article>;
      })}
    </section>
    <div className="p3-hero">
      <Trend key={key} rows={rows} />
      <section className="panel p3-quality">
        <p className="eyebrow">DATA QUALITY</p><h2>{view.covered} / {size} days checked successfully</h2>
        <progress value={view.covered} max={size} aria-label="Days passing record checks" />
        {checks.length ? <ul>{checks.map(k =>
          <li key={k}>{issues[k] ?? k} · {rows.filter(r => r.missing.includes(k)).length} days</li>
        )}</ul> : <p>All expected record types are present.</p>}
        <p>Missing records are not zero. Coverage alone cannot confirm every transaction was imported.</p>
      </section>
    </div>
    <section className="panel">
      <div className="p3-head"><div><p className="eyebrow">PHOENIX SIGNALS V{report.version}</p>
        <h2>Decision Center</h2></div><span>Review only · {signals.length} signals</span></div>
      {first && <p className="p3-next"><b>First in this selection · {first.title}</b> {first.review}</p>}
      <p>Priority indicates review order, not probability. Financial signals follow the filter. Product checks use current stock and the latest product records.</p>
      <div className="p3-controls">
        {Object.entries({all:"All",risk:"Risks",attention:"Checks",positive:"Opportunities"}).map(([id,label]) =>
          <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label} ({signals.filter(s => id === "all" || s.kind === id).length})
          </button>)}
      </div>
      <div className="phoenix-signals-list">
        {!shown.length && <p role="status">No matching signals for the available evidence.</p>}
        {shown.map(s => <article key={s.id} className={`phoenix-signal ${s.kind}`}>
          <div className="phoenix-signal-icon">{s.kind === "risk" ? <AlertTriangle size={18}/> :
            s.kind === "positive" ? <CheckCircle2 size={18}/> : <Activity size={18}/>}</div>
          <div className="phoenix-signal-content">
            <div className="phoenix-signal-top"><strong>{s.title}</strong><span>{s.level} · Priority {s.priority}/100</span></div>
            <p>{s.body} {s.review}</p>
            <details><summary>Review evidence</summary>{renderEvidence(s, view)}</details>
          </div>
        </article>)}
      </div>
    </section>
  </div>;
}
