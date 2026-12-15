import { useEffect, useState } from "react";
import { authRequest } from "./api";
import type { Dashboard } from "./types";
import { Finance, Markets, Products, Sales, Stats } from "./AnalysisPanels";
import { eur, fmt, goals, initial, outcomes, periods, readMemory, reportText, risks, saveFile,
         type Entry, type Memory, type Profile, type Review } from "./analysis";
import "./workspace.css";
import "./studio.css";
import "./advisor.css";
import { Package, Globe2, TrendingUp, Wallet, Target, FileText } from "lucide-react";

const styles = {
  Products: ["Product leaders", Package],
  "Market Intelligence": ["Destination mix", Globe2],
  Sales: ["Daily performance", TrendingUp],
  Finance: ["Cost structure", Wallet],
  Strategies: ["Decision queue", Target],
  Reports: ["Period brief", FileText],
} as const;

type Measure = { label:string; amount:number|null; unit:"eur"|"count"|"priority" };

function Spotlight({page,d}:{page:string;d:Review}) {
  const [alternate,toggle]=useState(false);
  const [index,inspect]=useState(0);
  if (!Object.hasOwnProperty.call(styles,page)) return null;
  const [title,Icon]=styles[page as keyof typeof styles];
  const c=d.current;
  let rows:Measure[]=[];
  let options:string[]=[];
  let note="";
  switch(page){
    case "Products":
      options=["Revenue","Units"];
      note="Top four recorded products · snapshot data";
      rows=d.products.map(p=>({label:p.title+" · #"+p.id,amount:alternate?p.units:p.revenue,unit:alternate?"count":"eur"}));
      break;
    case "Market Intelligence":
      options=["Revenue","Orders"];
      note="Top four recorded destinations · internal orders only";
      rows=d.markets.map(m=>({label:m.country,amount:alternate?m.orders:m.revenue,unit:alternate?"count":"eur"}));
      break;
    case "Sales":
      options=["Revenue","Profit"];
      note="Latest seven calendar entries · gaps indicate missing values";
      rows=d.daily.slice(-7).map(day=>({label:day.date,amount:alternate?day.profit:day.revenue,unit:"eur"}));
      break;
    case "Finance":
      note="Cost components in EUR · bar lengths relative to the largest absolute amount";
      rows=[{label:"Products",amount:c.product_cost,unit:"eur"},{label:"Marketing",amount:c.marketing_spend,unit:"eur"},{label:"Other",amount:c.other_costs,unit:"eur"}];
      break;
    case "Strategies":
      note="Top four by review priority · not a probability";
      rows=d.plans.map(p=>({label:p.title,amount:p.priority,unit:"priority"}));
      break;
    case "Reports":
      note="Current period · select a figure to see the previous period";
      rows=[{label:"Revenue",amount:c.revenue,unit:"eur"},{label:"Costs",amount:c.total_costs,unit:"eur"},{label:"Profit",amount:c.profit,unit:"eur"}];
  }
  const ranked=page==="Products"||page==="Market Intelligence"||page==="Strategies";
  if(ranked) rows=rows.filter(r=>r.amount!=null).sort((a,b)=>Number(b.amount)-Number(a.amount)).slice(0,4);
  const max=page==="Strategies"?100:Math.max(0,...rows.map(r=>Math.abs(r.amount??0)));
  const selected=Math.min(index,rows.length-1);
  const current=rows[selected];
  const format=(row:Measure)=>row.unit==="eur"?eur(row.amount):fmt(row.amount,row.unit==="priority"?" / 100":"");
  const plan=page==="Strategies"?[...d.plans].sort((a,b)=>b.priority-a.priority)[selected]:null;
  return <section className="studio" aria-label={title}>
    <div className="studio-copy">
      <div className="studio-tag"><Icon size={20} aria-hidden="true"/>{title}</div>
      {options.length>0&&<div className="studio-tabs">{options.map((label,i)=>
        <button type="button" key={label} aria-pressed={alternate===Boolean(i)}
          onClick={()=>{toggle(Boolean(i));inspect(0)}}>{label}</button>)}</div>}
      <div aria-live="polite">
        {current?<><h3>{current.label}</h3><b>{format(current)}</b></>:<p>No verified values in this selection.</p>}
        {plan&&<p>{plan.action}</p>}
        {page==="Reports"&&<p>Previous · {eur([d.previous.revenue,d.previous.total_costs,d.previous.profit][selected])}</p>}
      </div>
      <p>{note}</p>
    </div>
    <div className="studio-bars">
      {rows.map((r,i)=><button type="button" key={r.label+i} aria-pressed={selected===i} onClick={()=>inspect(i)}>
        <span>{r.label}</span><strong>{format(r)}</strong>
        <i aria-hidden="true"><em style={{width:(max&&r.amount!=null?Math.abs(r.amount)/max*100:0)+"%",
          background:r.amount!=null&&r.amount<0?"var(--danger)":undefined}}/></i>
      </button>)}
    </div>
  </section>;
}

type Props={user:number; page:string; dashboard:Dashboard|null};
const empty:Memory={profile:initial, entries:[]};

function Teach({owner,memory,update,transferOnly=false}:{transferOnly?:boolean;owner:number;memory:Memory;update:(next:Memory)=>void}){
  const [message,setMessage]=useState("");
  const profile=memory.profile;
  const [candidate,preview]=useState<Memory|null>(null);
  const [reset,ask]=useState(false);
  const [transfer,write]=useState("");
  const serialized=JSON.stringify({version:1,owner,...memory},null,2);
  function stage(text:string) {
    preview(null);
    try {
      if(text.length > 500000) throw Error();
      preview(readMemory(text,owner));
      setMessage("");
    } catch { setMessage("Invalid text or different account. Memory unchanged."); }
  }
  return <section className="lab-box">
    {!transferOnly?<><h3>Planning preferences</h3>
    <p>These are planning preferences for this session. They influence priorities and constraints. No transactions are authorized.</p>
    <form key={JSON.stringify(profile)} onSubmit={e=>{
      e.preventDefault();const f=new FormData(e.currentTarget);
      const next:Profile={goal:String(f.get("goal")),risk:String(f.get("risk")),
        target_margin:Number(f.get("target")),capital:f.get("capital")===""?null:Number(f.get("capital"))};
      update({...memory,profile:next});setMessage("Preferences applied.");
    }}>
      <div className="lab-fields">
        <label>Primary goal<select name="goal" defaultValue={profile.goal}>{goals.map(v=><option key={v}>{v}</option>)}</select></label>
        <label>Risk tolerance<select name="risk" defaultValue={profile.risk}>{risks.map(v=><option key={v}>{v}</option>)}</select></label>
        <label>Capital ceiling (€)<input type="number" step=".01" min="0" max="10000000000" name="capital" placeholder="Unknown" defaultValue={profile.capital??""}/></label>
        <label>Target margin (%)<input type="number" required min="0" max="100" step=".1" name="target" defaultValue={profile.target_margin}/></label>
        <button>Apply preferences</button>
      </div>
    </form>
    <p>Review your updated priorities in Phoenix AI or Strategies. Use Business Memory to export your preferences.</p></>:<>
    <h3>Backup & restore</h3>
    <p>Export before refreshing the browser or signing out. Files are unencrypted. Keep them private and use synthetic data only. Notes stay on this device.</p>
    <div className="lab-head">
      <button onClick={()=>saveFile("phoenix-memory.json",serialized)}>Export memory</button>
      <label>Import memory<input type="file" accept=".json" onChange={async e=>{
        const file=e.target.files?.[0];e.target.value="";preview(null);
        if(!file)return;
        try{if(file.size>500000)throw Error();preview(readMemory(await file.text(),owner));setMessage("");}
        catch{setMessage("Invalid file or different account. Memory unchanged.");}
      }}/></label>
      <button onClick={()=>ask(!reset)}>Reset memory</button>
    </div>
    <details><summary>Transfer as text on iPad</summary>
      <p>Copy your session to a private note. To restore, paste the complete JSON and preview before replacing.</p>
      <div className="lab-head">
        <button onClick={async()=>{
          write(serialized);preview(null);
          try{await navigator.clipboard.writeText(serialized);setMessage("Memory copied.");}
          catch{requestAnimationFrame(()=>{const box=document.querySelector<HTMLTextAreaElement>("#memory-text");box?.focus();box?.select();});setMessage("Choose Copy in the text menu.");}
        }}>Copy memory</button>
        <button onClick={()=>stage(transfer)}>Preview pasted memory</button>
      </div>
      <textarea id="memory-text" aria-label="Memory JSON" value={transfer}
        onChange={e=>{write(e.target.value);preview(null);}} maxLength={500000}/>
    </details>
    {candidate&&<div>Replace this session with {candidate.entries.length} entries and imported preferences?
      <button onClick={()=>{update(candidate);write("");preview(null);setMessage("Memory restored.");}}>Confirm import</button>
      <button onClick={()=>preview(null)}>Cancel</button></div>}
    {reset&&<button onClick={()=>{update(empty);write("");ask(false);preview(null);setMessage("Session cleared.");}}>Confirm reset</button>}
    </>}
    <p role="status">{message}</p>
  </section>;
}

function Library({memory,update}:{memory:Memory;update:(m:Memory)=>void}){
  const [category,choose]=useState("all");
  const [status,setStatus]=useState("all");
  const entries=memory.entries;
  const visible=entries.map((e,i)=>({e,i})).filter(({e})=>
    (category==="all"||category===e.id)&&(status==="all"||status===e.outcome))
    .sort((a,b)=>b.e.date.localeCompare(a.e.date));
  const change=(i:number,fields:Partial<Entry>)=>update({...memory,entries:entries.map((e,j)=>i===j?{...e,...fields}:e)});
  return <section className="lab-box">
    <div className="lab-head"><h3>Strategy Library · {entries.length}/100</h3>
      <select aria-label="Filter by outcome" value={status} onChange={e=>setStatus(e.target.value)}>
        <option value="all">All outcomes</option>{outcomes.map(o=><option key={o}>{o}</option>)}
      </select>
      <select aria-label="Strategy category" value={category} onChange={e=>choose(e.target.value)}>
        <option value="all">All categories</option>{[...new Set(entries.map(e=>e.id))].map(id=><option key={id}>{id}</option>)}
      </select>
    </div>
    <p>Outcomes are your own assessments. The most recent evaluated outcome per category informs future reviews.</p>
    {!entries.length&&<p>Save a recommendation in Strategies to track its result.</p>}
    {entries.length>0&&!visible.length&&<p>No entries match both filters.</p>}
    {visible.map(({e,i})=><article key={i} className="memory-event">
      <small>{e.id} · {e.outcome}</small><br/>
      <strong>{e.title} · {e.date}</strong><p>{e.action}</p>
      <div className="lab-head"><label>Outcome<select value={e.outcome} onChange={event=>change(i,{outcome:event.target.value})}>
        {outcomes.map(o=><option key={o}>{o}</option>)}</select></label>
        <label>Evidence or lesson<input maxLength={500} value={e.note} onChange={event=>change(i,{note:event.target.value})}/></label>
      </div>
    </article>)}
  </section>;
}

type Answer = {question:string; answer:string; evidence:string};

function localAnswers(d:Review, profile:Profile):Answer[] {
  const c=d.current;
  const first=[...d.plans].sort((a,b)=>b.priority-a.priority)[0];
  const stock=d.products.filter(p=>["Out of stock","Short coverage","Review overstock"].includes(p.risk));
  const lead=d.markets.filter(m=>m.revenue!=null).sort((a,b)=>Number(b.revenue)-Number(a.revenue))[0];
  return [
    {question:"What should I review first?",
      answer:first?.action??"No ranked recommendation is available.",
      evidence:first?first.reason+" · Priority "+first.priority+"/100 · "+first.risk:"Check coverage and your selected period."},
    {question:"Am I meeting my margin target?",
      answer:c.profit_margin==null?"Margin is unavailable.":c.profit_margin>=profile.target_margin?"Your recorded margin meets the target.":"Your recorded margin is below target.",
      evidence:"Margin "+fmt(c.profit_margin,"%")+" · Target "+fmt(profile.target_margin,"%")+" · Profit "+eur(c.profit)+" · Revenue "+eur(c.revenue)},
    {question:"How did profit change?",
      answer:!d.comparable?"These periods are not directly comparable.":d.changes.profit==null?"A verified change is unavailable.":"Profit change · "+eur(d.changes.profit),
      evidence:"Current "+eur(c.profit)+" · Previous "+eur(d.previous.profit)},
    {question:"Which stock needs review?",
      answer:stock.map(p=>p.title+" · "+p.risk).join(" / ")||"No confirmed stock warnings in the available records.",
      evidence:stock.map(p=>p.title+" · "+fmt(p.inventory)+" units").join(" / ")||"Check product coverage. Current stock is independent of the selected period."},
    {question:"Which destination leads on revenue?",
      answer:lead?lead.country+" · "+eur(lead.revenue):"No recorded destination revenue is available.",
      evidence:"Highest available revenue among recorded destinations. This does not measure external demand."},
    {question:"What limits these results?",
      answer:c.missing.length?"Check "+c.missing.join(", ").replace(/_/g," "):"No missing categories flagged. Check that all transactions were imported.",
      evidence:"Checked period · "+c.start+" – "+c.end+" · "+d.daily.length+" daily records."}
  ];
}

function Advisor({data,profile}:{data:Review;profile:Profile}){
  const [picked,ask]=useState(0);
  const items=localAnswers(data,profile);
  const item=items[picked];
  return <section className="advisor">
    <div className="ask-list" role="group" aria-label="Suggested questions">
      {items.map((q,i)=><button type="button" key={q.question} aria-pressed={i===picked}
        onClick={()=>ask(i)}>{q.question}</button>)}
    </div>
    <div className="answer-card" aria-live="polite">
      <div key={picked}><small>PHOENIX · RULE-BASED</small><h3>{item.question}</h3>
        <p>{item.answer}</p><div className="basis"><strong>Evidence & limits</strong><p>{item.evidence}</p></div>
        <p>Current inventory is separate from the analysis period. You decide what to do.</p>
      </div>
    </div>
  </section>;
}

function Banner({title,children}:{title:string;children:string}){
  return <div className="mind-banner">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="none" stroke="#a8f485" strokeDasharray="92 12 4 30"/>
      <circle cx="50" cy="50" r="36" fill="#162927" stroke="#489881"/>
      <path d="M22 30L48 46L55 35L72 40L60 43L49 62Z M31 49L47 65L46 78Z" fill="#b7fa79"/>
      <path d="M52 61L65 46L79 38L68 58L51 75Z" fill="#5ddca8"/>
    </svg>
    <div><h2>{title}</h2><p>{children}</p></div>
  </div>;
}

export default function Workspace({user,page,dashboard}:Props) {
  const [period,choose]=useState<keyof typeof periods>("7d");
  const [closed,close]=useState(false);
  const [memory,update]=useState<Memory>(empty);
  const [result,set]=useState<{key:string;dashboard:Dashboard;data:Review}|null>(null);
  const [failed,fail]=useState(false);
  const [retry,again]=useState(0);
  const [notice,notify]=useState("");
  const evaluated=new Map<string,string>();
  for (const e of memory.entries) if(["Worked","Failed"].includes(e.outcome)&&!evaluated.has(e.id)) evaluated.set(e.id,e.outcome);
  const worked=[...evaluated].filter(([,v])=>v==="Worked").map(([k])=>k);
  const avoid=[...evaluated].filter(([,v])=>v==="Failed").map(([k])=>k);
  const key=JSON.stringify({...memory.profile,period,closed,avoid,worked});
  const teach=page==="Teach Phoenix", archive=page==="Business Memory", advisor=page==="Phoenix AI";
  const visible=page!=="Overview"&&!teach&&!archive;
  useEffect(()=>{
    if(!dashboard||!visible)return;
    const controller=new AbortController();
    fail(false);
    authRequest<Review>("/api/analysis",{method:"POST",body:key,signal:controller.signal})
      .then(data=>{if(!controller.signal.aborted)set({key,dashboard,data});})
      .catch(()=>{if(!controller.signal.aborted)fail(true);});
    return ()=>controller.abort();
  },[key,dashboard,retry,visible]);
  if(teach||archive)return <section className="lab panel mind" key={page}>
    <Banner title={archive?"Decision timeline":"Your business profile"}>
      {archive?"Session only · Export before signing out or reloading. Synthetic data only.":"Applied preferences shape the next review. No purchase or budget change is authorized."}
    </Banner>
    {archive?<Stats values={Object.fromEntries(outcomes.map(o=>[o,String(memory.entries.filter(e=>e.outcome===o).length)]))}/>:
      <Stats values={{Goal:memory.profile.goal,Risk:memory.profile.risk,"Capital ceiling":eur(memory.profile.capital),"Target margin":fmt(memory.profile.target_margin,"%")}}/>}
    <Teach owner={user} memory={memory} update={update} transferOnly={archive}/>
    {archive&&<Library memory={memory} update={update}/>}
  </section>;
  if(!visible||!dashboard)return null;
  const d=result?.key===key&&result.dashboard===dashboard?result.data:null;
  const strategy=page==="Strategies";
  const report=d?reportText(d,period,closed):"";
  return <section className="lab panel studio-page" data-view={page}>
    <div className="lab-head">
      <div><p className="eyebrow">PHOENIX INTELLIGENCE · {dashboard.system?.mode} · READ ONLY</p><h2>{page} review</h2></div>
      <div className="lab-head">
        <select aria-label="Analysis period" value={period} onChange={e=>{choose(e.target.value as typeof period);notify("");}}>
          {Object.entries(periods).map(([k,v])=><option value={k} key={k}>{v}</option>)}
        </select>
        <label><input type="checkbox" checked={closed} onChange={e=>{close(e.target.checked);notify("");}}/> Last complete period</label>
      </div>
    </div>
    {d&&!failed&&<>
      <p className="lab-period">{d.current.start} – {d.current.end} · previous {d.previous.start} – {d.previous.end}
        {!d.comparable&&" · provisional or unequal periods"}</p>
      {!!d.current.missing.length&&<p className="lab-notice">Incomplete period · {d.current.missing.join(", ").replace(/_/g," ")}. Missing values are shown as —.</p>}
      <Spotlight key={page+key} d={d} page={page}/></>}
    {advisor&&<Banner title="Ask Phoenix">Choose a question. Answers use the selected period and local rules. No language model is connected.</Banner>}
    {failed?<p role="alert">Analysis unavailable. Check your session and backend. <button onClick={()=>again(retry+1)}>Retry</button></p>:
    !d?<p role="status">Checking records…</p>:<>
      {advisor&&<Advisor data={d} profile={memory.profile}/>}
      {page==="Products"&&<Products key={key} d={d}/>}
      {page==="Market Intelligence"&&<Markets d={d} capital={memory.profile.capital}/>}
      {page==="Finance"&&<Finance d={d}/>}
      {page==="Sales"&&<Sales key={key} d={d}/>}
      {strategy&&<>
        <p>Set preferences in Teach Phoenix. Track saved plans in Business Memory · {memory.entries.length}/100.</p><h3>Review priorities</h3><p>{d.summary}</p>
        <p>Risk tolerance · {memory.profile.risk}. Budget ceiling · {eur(memory.profile.capital)}. Costs and payback remain unknown until estimated separately.</p>
        <div className="lab-columns studio-plans">{d.plans.map(plan=><article key={plan.id} className="lab-box">
          <small>{plan.priority}/100 · {plan.id}{plan.revisit?" · previous attempt failed":""}</small>
          <h3>{plan.title}</h3><p>{plan.reason}</p><strong>{plan.action}</strong>
          <div className="plan-notes"><p>Potential benefit · {plan.benefit}</p><p>Risk · {plan.risk}</p><p>Alternative · {plan.alternative}</p></div>
          <button disabled={memory.entries.length>=100||memory.entries.some(e=>e.id===plan.id&&e.outcome==="Saved")}
            onClick={()=>update({...memory,entries:[{id:plan.id,title:plan.title,action:plan.action,date:d.generated,
              note:"",outcome:"Saved"},...memory.entries]})}>{memory.entries.some(e=>e.id===plan.id&&e.outcome==="Saved")?"Saved in Business Memory":"Save strategy"}</button>
        </article>)}</div>
      </>}
      {page==="Reports"&&<>
        <Stats values={{Revenue:eur(d.current.revenue),Orders:fmt(d.current.orders),Profit:eur(d.current.profit)}}/>
        <div className="lab-head">
          <button onClick={()=>saveFile("phoenix-"+period+"-"+d.current.end+".txt",report)}>Export report</button>
          <button onClick={async()=>{try{await navigator.clipboard.writeText(report);notify("Report copied.");}
            catch{const box=document.querySelector<HTMLTextAreaElement>("#report-copy");box?.focus();box?.select();notify("Select Copy in the text menu.");}}}>Copy report</button>
          <button onClick={()=>window.print()}>Print / PDF</button>
        </div>
        <p role="status">{notice}</p><textarea id="report-copy" aria-label="Period report" readOnly value={report}/>
        <pre className="lab-print">{report}</pre><p>The daily report below stays on today.</p>
      </>}
      {page!=="Reports"&&page!=="Strategies"&&d.signals.length>0&&<details><summary>Period signals · {d.signals.length}</summary>
        {d.signals.map(s=><p key={s.id}><strong>{s.title}</strong> · {s.body} {s.review}</p>)}</details>}
    </>}
  </section>;
}
