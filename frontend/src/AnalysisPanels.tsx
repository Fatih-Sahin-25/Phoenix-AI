import { useState } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import atlas from "world-atlas/countries-110m.json";
import { authRequest } from "./api";
import { eur, fmt, pct, type Review, type Value, type Item } from "./analysis";

export function Stats({values}:{values:Record<string,string>}) {
  return <dl className="lab-stats">{Object.entries(values).map(([label,value])=>
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function History({rows,label,format}:{rows:{date:string;value:Value}[];label:string;format:(v:Value)=>string}) {
  const [picked,set]=useState(rows.length-1);
  const index=Math.max(0,Math.min(picked,rows.length-1));
  const values=rows.flatMap(r=>r.value==null?[]:[r.value]);
  if(!values.length) return <p>No verified {label.toLowerCase()} series for this period.</p>;
  const max=Math.max(0,...values), min=Math.min(0,...values);
  const step=600/rows.length;
  const y=(n:number)=>8+110*(max-n)/(max-min||1);
  return <div className="lab-history">
    <strong>{label} · {rows[index].date} · {format(rows[index].value)}</strong>
    <svg viewBox="0 0 600 130" role="img" aria-label={label+" by date. Missing dates have no bar."}
      onPointerMove={e=>{const box=e.currentTarget.getBoundingClientRect();
        set(Math.max(0,Math.min(rows.length-1,Math.floor((e.clientX-box.left)*rows.length/box.width))));}}>
      <path d={`M0 ${y(0)} H600`} stroke="#697f93"/>
      {rows.map((r,i)=>r.value==null?null:<rect key={r.date} x={i*step+step*.1} y={Math.min(y(0),y(r.value))}
        width={step*.8} height={Math.max(1,Math.abs(y(r.value)-y(0)))}
        fill={i===index?"#baff6d":r.value<0?"#f98582":"#659ae2"}><title>{r.date+" · "+format(r.value)}</title></rect>)}
    </svg>
    <input type="range" min={0} max={rows.length-1} aria-label={"Inspect "+label} value={index} onChange={e=>set(+e.target.value)}/>
    <div className="lab-head"><small>{rows[0].date}</small><small>{rows[rows.length-1]?.date}</small></div>
  </div>;
}

const sortKeys = {revenue:"Revenue", gross:"Contribution", units:"Units", margin:"Margin",capital:"Stock value",days:"Days left",score:"Score V2"};
export function Products({d}:{d:Review}) {
  const [sort,setSort]=useState<keyof typeof sortKeys>("revenue");
  const [metric,setMetric]=useState<"units"|"score"|"revenue"|"inventory">("units");
  const [query,search]=useState("");
  const [selected,select]=useState(0),[other,compare]=useState(0);
  const val=(p:Item)=>sort==="score"?p.score?.value:p[sort];
  const items=d.products.filter(p=>p.title.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>(val(b)??-Infinity)-(val(a)??-Infinity));
  const item=items.find(p=>p.id===selected)??items[0];
  const peer=d.products.find(p=>p.id===other && p.id!==item?.id);
  const options=(list:Item[])=>list.map(p=><option key={p.id} value={p.id}>{p.title} · #{p.id}</option>);
  return <>
    <div className="lab-head"><h2>Product comparison</h2>
      <input aria-label="Filter comparison" placeholder="Find a product" value={query} onChange={e=>search(e.target.value)}/>
      <select aria-label="Rank products by" value={sort} onChange={e=>{setSort(e.target.value as typeof sort);select(0);}}>
        {Object.entries(sortKeys).map(([k,v])=><option key={k} value={k}>{v} ↓</option>)}</select></div>
    {!item?<p>No matching product records.</p>:<>
      <div className="product-deck" aria-label="Top products by selected metric" role="group">
        {items.slice(0,6).map((p,i)=><button type="button" key={p.id} aria-pressed={p.id===item.id}
          onClick={()=>select(p.id)}>
          <small>#{i+1} · {sortKeys[sort]}</small>
          <strong>{p.title}</strong>
          <b>{sort==="margin"?pct(p.margin):sort==="revenue"||sort==="gross"||sort==="capital"
            ?eur(p[sort]):fmt(val(p)??null)}</b>
          <span>Stock · {fmt(p.inventory)}</span>
        </button>)}
      </div>
      <div className="lab-head"><select aria-label="First product" value={item.id} onChange={e=>select(+e.target.value)}>{options(items)}</select>
        <select aria-label="Compare product" value={peer?.id??0} onChange={e=>compare(+e.target.value)}>
          <option value={0}>Compare with…</option>{options(d.products.filter(p=>p.id!==item.id))}</select>
        <select aria-label="Product history" value={metric} onChange={e=>setMetric(e.target.value as typeof metric)}>
          <option value="units">Units</option><option value="revenue">Revenue</option><option value="inventory">Inventory</option>
          <option value="score">Historical V2</option></select></div>
      <div className="lab-columns">{[item,...(peer?[peer]:[])].map(p=><article key={p.id} className="lab-box">
        <h3>{p.title} · #{p.id}</h3>
        <p>{p.covered}/{d.daily.length} unique daily snapshots · {p.risk}</p>
        <Stats values={{Revenue:eur(p.revenue),"Product cost":eur(p.cost),Contribution:eur(p.gross),
          "Gross margin":pct(p.margin),Units:fmt(p.units),"Stock now":fmt(p.inventory),
          "Capital at cost":eur(p.capital),"Days left":fmt(p.days),"Next 7 days*":fmt(p.forecast),"Phoenix V2 now":fmt(p.score?.value??null," / 100")}}/>
        <History label={metric==="score"?"Historical V2":metric} format={metric==="revenue"?eur:fmt}
          rows={p.series.map(row=>({date:row.date,value:row[metric]}))}/>
        <details><summary>Score V2 and review</summary>
          {p.score?<Stats values={Object.fromEntries(Object.entries(p.score.parts).map(([k,v])=>[k,fmt(v," pts")]))}/>:
            <p>Requires six complete days of revenue, cost and units, positive baseline sales and verified stock.</p>}
          <p>Review {p.gross!=null && p.gross<0?"pricing and sourcing before promotion":p.risk==="Review overstock"?"slow stock and purchase commitments":
            p.risk==="Short coverage"||p.inventory===0?"incoming inventory and supplier timing":"recurring demand and fulfillment costs"}.</p>
        </details>
      </article>)}</div>
    </>}
    <details><summary>Product opportunities and risks</summary>
      {d.products.filter(p=>p.gross!=null).sort((a,b)=>(b.gross??0)-(a.gross??0)).map(p=>
        <p key={p.id}><strong>{p.title}</strong> · {eur(p.gross)} · {p.gross!<0?"Negative contribution. Review pricing and costs.":
          p.risk!=="Monitor"?p.risk:p.score&&p.score.value>=70&&p.gross!>0?"Review growth capacity after overhead.":"Monitor contribution."}</p>)}
      {!d.products.some(p=>p.gross!=null)&&<p>No verified contribution values.</p>}
    </details>
    <p>Snapshot contribution excludes shared expenses. V2 uses recorded margin, growth, sales frequency, stability and stock coverage. Historical points require dated stock. Current coverage uses six completed days. *Estimate from 14 complete days. The original V1 breakdown remains below.</p>
  </>;
}

export function Sales({d}:{d:Review}) {
  const [key,set]=useState<"revenue"|"profit"|"orders">("revenue");
  const c=d.current;
  return <>
    <h2>Sales comparison</h2>
    <Stats values={{Revenue:eur(c.revenue),Orders:fmt(c.orders),"Average order":eur(c.aov),
      "Revenue change":pct(d.changes.revenue),"Order change":pct(d.changes.orders),"AOV change":pct(d.changes.aov),
      "7-day revenue estimate":eur(d.forecast)}}/>
    <select aria-label="Sales series" value={key} onChange={e=>set(e.target.value as typeof key)}>
      <option value="revenue">Revenue</option><option value="orders">Orders</option><option value="profit">Profit</option></select>
    <History label={key} rows={d.daily.map(r=>({date:r.date,value:r[key]}))} format={key==="orders"?fmt:eur}/>
    {d.anomaly&&<p role="status">{d.anomaly.date} · {eur(d.anomaly.revenue)} differs by at least 30% from the prior 13-day median of {eur(d.anomaly.baseline)}. Check promotions and imports.</p>}
    <details><summary>Weekday averages and forecast method</summary>
      <Stats values={Object.fromEntries(d.weekdays.map((n,i)=>[["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i],eur(n)]))}/>
      <p>Each weekday needs two or more closed observations without gaps. The estimate projects the mean of the last 14 complete sales days over seven days after the observed window. It does not adjust for seasonality.</p>
    </details>
    <p>The existing seven-day sales view below stays independent of this period.</p>
  </>;
}

const inputs={gross:"Gross receipts before adjustments",discounts:"Discounts",refunds:"Refunds",tax:"Included sales tax",goods:"Product costs",shipping:"Shipping and returns",fees:"Platform fees",marketing:"Marketing",fixed:"Fixed costs",opening:"Opening cash",receipts:"Cash in",payments:"Cash out"};
export function Finance({d}:{d:Review}) {
  const [result,set]=useState<Record<string,Value>>(),[error,fail]=useState(false),[busy,wait]=useState(false);
  const c=d.current;
  return <>
    <h2>Financial bridge</h2>
    <Stats values={{Revenue:eur(c.revenue),Products:eur(c.product_cost),Marketing:eur(c.marketing_spend),
      Other:eur(c.other_costs),"Total cost":eur(c.total_costs),Profit:eur(c.profit),Margin:pct(c.profit_margin),
      "Profit change":eur(d.changes.profit),"Margin change":fmt(d.changes.profit_margin," pp")}}/>
    {Object.keys(d.categories).length>0&&<details><summary>Other cost categories</summary>
      <Stats values={Object.fromEntries(Object.entries(d.categories).map(([k,v])=>[k,eur(v)]))}/></details>}
    <details><summary>Model net sales, break-even and cash flow</summary>
      <p>Separate EUR scenario. Enter explicit zeros where applicable. Do not deduct discounts or tax twice. All variable costs are assumed proportional to net sales.</p>
      <form onChange={()=>set(undefined)} onSubmit={async e=>{
        e.preventDefault();const inputs=Object.fromEntries(new FormData(e.currentTarget));
        fail(false);wait(true);set(undefined);
        try{set(await authRequest<Record<string,Value>>("/api/scenario",{method:"POST",body:JSON.stringify(inputs)}));}
        catch{fail(true);}finally{wait(false);}
      }}><fieldset disabled={busy} className="lab-fields">{Object.entries(inputs).map(([k,label])=>
          <label key={k}>{label}<input required name={k} type="number" step=".01" min={k==="opening"?-1e10:0} max={1e10}/></label>)}
          <button>Calculate scenario</button></fieldset></form>
      {error&&<p role="alert">Could not calculate. Verify inputs and session.</p>}
      {result&&<Stats values={{"Net sales":eur(result.net),Contribution:eur(result.contribution),Profit:eur(result.profit),
        Margin:pct(result.margin),"Break-even sales":eur(result.break_even),"Cash flow":eur(result.flow),"Closing cash":eur(result.closing)}}/>}
    </details>
    <p>Recorded totals do not establish tax liability or cash balance. The daily finance view remains below.</p>
  </>;
}

const normalize=(s:string)=>({usa:"united states of america",us:"united states of america","united states":"united states of america",uk:"united kingdom",de:"germany",fr:"france",gb:"united kingdom"}[s.toLowerCase()]??s.toLowerCase());
export function Markets({d,capital}:{d:Review;capital:Value}) {
  const [choice,choose]=useState(""),[query,filter]=useState("");
  const [sortMarket,rank]=useState<"orders"|"revenue">("orders");
  const match=d.markets.filter(m=>m.country.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>(b[sortMarket]??-Infinity)-(a[sortMarket]??-Infinity));
  const active=match.find(m=>m.country===choice)??match[0];
  return <>
    <h2>Destination markets</h2>
    <p>Internal order destinations · {d.markets.length} recorded. External demand, competition and market size are unavailable.</p>
    <div className="lab-columns"><div>
      <div className="market-stage">
      {active && <div className="market-readout"><strong>{active.country}</strong>
        <span>{active.orders} orders · {eur(active.revenue)}</span></div>}
      <ComposableMap projectionConfig={{scale:135}} aria-label="Recorded order destinations">
        <Geographies geography={atlas}>{({geographies})=>geographies.map(geo=>{
          const name=String(geo.properties.name);
          const m=d.markets.find(row=>normalize(row.country)===normalize(name));
          return <Geography key={geo.rsmKey} geography={geo} stroke="#101c29" fill={!m?"#263549":m===active?"#baff6d":"#70b5ff"}
            onClick={()=>{if(m){filter("");choose(m.country);}}} style={{default:{outline:"none"},hover:{fill:m?"#baff6d":"#304258"}}}/>;
        })}</Geographies>
      </ComposableMap></div>
      <p>Choose a highlighted country or use the table. Unmatched names remain in the table.</p>
    </div><div>
      <div className="lab-head"><select aria-label="Sort markets" value={sortMarket}
        onChange={e=>rank(e.target.value as typeof sortMarket)}>
        <option value="orders">Orders ↓</option><option value="revenue">Revenue ↓</option>
      </select><input aria-label="Filter markets" placeholder="Find a country" value={query} onChange={e=>filter(e.target.value)}/></div>
      <div className="lab-scroll"><table><thead><tr><th>Market</th><th>Orders</th><th>Revenue</th><th>Change</th></tr></thead>
        <tbody>{match.map(m=><tr key={m.country}><td><button aria-pressed={m===active} onClick={()=>choose(m.country)}>{m.country}</button></td>
          <td>{m.orders}</td><td>{eur(m.revenue)}</td><td>{pct(m.growth)}</td></tr>)}</tbody></table></div>
      {active?<><h3>{active.country} · prior {eur(active.prior)}</h3>
        {active.products.length?active.products.map(p=><p key={p.id}>{p.title} · {p.units} units · {eur(p.revenue)}</p>):
          <p>Product split unavailable. All order lines must reconcile before ranking.</p>}</>:<p>No matching destinations.</p>}
    </div></div>
    <Investment capital={capital}/>
  </>;
}

function Investment({capital}:{capital:Value}){
  const [rows,set]=useState<{name:string;roi:number;months:Value;score:number;cost:number;source:string}[]>([]);
  return <details><summary>Compare expansion assumptions</summary>
    <p>Manual scenario only. Deduct ongoing costs before entering the monthly benefit. The alternative return represents forgone monthly income. The provisional index weights annual benefit versus capital 40%, demand 20%, safety 20% and evidence 20%. It uses no external market facts.</p>
    <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);
      const cost=Number(f.get("cost")), benefit=Number(f.get("benefit"))-Number(f.get("alternative")),roi=1200*benefit/cost;
      const score=benefit<=0?0:.4*Math.min(100,roi)+.2*(Number(f.get("demand"))+100-Number(f.get("risk"))+Number(f.get("certainty")));
      set(old=>[...old,{name:String(f.get("name")),roi,months:benefit>0?cost/benefit:null,score,cost,source:String(f.get("source"))}].sort((a,b)=>b.score-a.score));
      e.currentTarget.reset();
    }}><div className="lab-fields"><label>Market / option<input required name="name" maxLength={70}/></label>
      <label>Capital (€)<input name="cost" required type="number" min=".01" max="1000000000" step=".01"/></label>
      <label>Monthly benefit (€)<input name="benefit" required type="number" min=".01" max="1000000000" step=".01"/></label>
      <label>Alternative return / month (€)<input name="alternative" required type="number" min="0" max="1000000000" step=".01"/></label>
      <label>Source and date<input name="source" required maxLength={120}/></label>
      {["demand","risk","certainty"].map(k=><label key={k}>{k} (0–100)<input name={k} type="number" min="0" max="100" required/></label>)}
      <button>Add option</button></div></form>
    {rows.map((r,i)=><p key={i}>{r.name} · index {fmt(r.score)} / 100 · {eur(r.cost)} · annual excess benefit/capital {pct(r.roi)} · payback {r.months==null?"not reached":fmt(r.months," months")} · {r.source} {capital!=null&&r.cost>capital?" · exceeds capital ceiling":""}</p>)}
    {rows.length>0&&<button onClick={()=>set([])}>Clear options</button>}
  </details>;
}
