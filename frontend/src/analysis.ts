import type { Recommendation } from "./types";

export type Value = number | null;
export type Facts = {
  start: string; end: string; missing: string[]; orders: Value; revenue: Value;
  profit: Value; profit_margin: Value; total_costs: Value; product_cost: Value;
  marketing_spend: Value; other_costs: Value; aov: Value;
};
export type Item = {
  id: number; title: string; units: Value; revenue: Value; gross: Value; cost: Value;
  margin: Value; covered: number; inventory: number; capital: Value; days: Value;
  forecast: Value; risk: string; score: {value: number; parts: Record<string,number>} | null;
  series: {date:string; units:Value; revenue:Value; inventory:Value; score:Value}[];
};
export type Market = {
  country:string; orders:number; revenue:Value; prior:Value; growth:Value;
  products: {id:number; title:string; units:number; revenue:number}[];
};
export type Plan = {
  id:string; priority:number; title:string; reason:string; action:string;
  benefit:string; risk:string; alternative:string; revisit:boolean;
};
export type Review = {
  mode:string; generated:string; current:Facts; previous:Facts;
  changes: Record<string,Value>; signals:Recommendation[]; categories:Record<string,number>;
  daily:{date:string; orders:Value; revenue:Value; profit:Value; missing:string[]}[];
  products:Item[]; markets:Market[]; forecast:Value; weekdays:Value[];
  anomaly:{date:string; revenue:number; baseline:number} | null;
  comparable:boolean; plans:Plan[]; summary:string;
};
export const periods = {day:"Daily",week:"Weekly",month:"Monthly",year:"Annual","7d":"7 days","30d":"30 days","90d":"90 days"};
export const goals = ["profit","stock","growth","retention"];
export const risks = ["low","balanced","high"];
export const outcomes = ["Saved","Testing","Worked","Failed","Deferred"];
export type Profile = {goal:string; risk:string; capital:Value; target_margin:number};
export const initial: Profile = {goal:"profit",risk:"balanced",capital:null,target_margin:20};
export type Entry = {id:string; title:string; action:string; date:string; outcome:string; note:string};
export type Memory = {profile:Profile; entries:Entry[]};
export function readMemory(text:string, owner:number):Memory {
  const x = JSON.parse(text);
  if (x.version!==1 || x.owner!==owner || !Array.isArray(x.entries) || x.entries.length>100) throw Error();
  const {goal,risk,capital,target_margin} = x.profile;
  if (!goals.includes(goal) || !risks.includes(risk) ||
      !(capital===null || (Number.isFinite(capital) && capital>=0 && capital<=1e10)) ||
      !(Number.isFinite(target_margin) && target_margin>=0 && target_margin<=100)) throw Error();
  const entries = x.entries.map((entry:Entry) => {
    const {id,title,action,date,outcome,note} = entry;
    if (!["quality","margin","growth","stock","retention"].includes(id) ||
        !outcomes.includes(outcome) || ![title,action,note,date].every(v=>typeof v==="string" && v.length<=500) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error();
    return {id,title,action,date,outcome,note};
  });
  return {profile:{goal,risk,capital,target_margin},entries};
}
export function saveFile(name:string, text:string) {
  const url=URL.createObjectURL(new Blob([text],{type:name.endsWith(".json")?"application/json":"text/plain;charset=utf-8"}));
  const link=document.createElement("a");
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export const fmt=(n:Value,unit="")=>n==null?"—":n.toLocaleString("en-GB",{maximumFractionDigits:2})+unit;
export const eur=(n:Value)=>n==null?"—":n.toLocaleString("en-GB",{style:"currency",currency:"EUR"});
export const pct=(n:Value)=>fmt(n,"%");
export const reportText=(d:Review,period:keyof typeof periods,closed:boolean)=>[
  "PHOENIX AI · "+periods[period]+" · "+d.mode, d.current.start+" to "+d.current.end+
    (closed?" · closed":" · includes today so far"),"Prepared "+d.generated+" · decision support only",
  d.summary,"Compared with "+d.previous.start+" to "+d.previous.end,
  "Revenue "+eur(d.current.revenue)+" · change "+pct(d.changes.revenue),
  "Orders "+fmt(d.current.orders)+" · average "+eur(d.current.aov),
  "Costs "+eur(d.current.total_costs)+" · profit "+eur(d.current.profit)+" · margin "+pct(d.current.profit_margin),
  "Profit change "+eur(d.changes.profit)+" · margin change "+fmt(d.changes.profit_margin," pp"),
  "Record checks: "+(d.current.missing.join(", ")||"Required categories present"),
  "Missing or unconfirmed amounts are shown as —. No tax, cash or refund reconciliation implied.",
  "SIGNALS",...d.signals.map(s=>s.title+" · "+s.body+" "+s.review),
  "MARKETS · recorded destinations only",...d.markets.map(m=>m.country+" · "+fmt(m.orders)+" orders · "+eur(m.revenue)),
  "PRODUCTS · snapshot contribution before overhead",...d.products.map(p=>p.title+" · "+eur(p.gross)+" · current stock review: "+p.risk),
  "REVIEW PLAN · unpriced suggestions",...d.plans.map(p=>p.title+" · "+p.reason+" "+p.action+" Risk: "+p.risk+" Alternative: "+p.alternative)
].join("\n");
