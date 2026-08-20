export interface MetricValue {
  value: number | null;
  state?: "KNOWN" | "UNKNOWN";
}

export interface DataQuality {
  state: "KNOWN" | "UNKNOWN";
  missing: string[];
}

export interface Finance {
  period?: {
    start: string;
    end: string;
  };

  revenue?: MetricValue;
  orders?: MetricValue;
  product_cost?: MetricValue;
  marketing_spend?: MetricValue;
  other_costs?: MetricValue;
  total_costs?: MetricValue;
  profit?: MetricValue;
  profit_margin?: MetricValue;

  data_quality?: DataQuality;
}

export interface Product {
  product: string;
  phoenix_score?: number;
  investment_score?: number;
  growth_percent?: number;
  margin_percent?: number | null;
  inventory?: number;
  status?: string;

  data_available?: {
    trend: boolean;
    margin: boolean;
    inventory: boolean;
  };
}

export interface Recommendation {
  title: string;
  body: string;
  level: string;
}

export interface MarketCountry {
  country: string;
  country_code: string;
  best_product: string;
  success_probability: number;
  opportunity_score: number;
  demand: string;
  growth_percent: number;
  margin_percent: number | null;
  competition: string;
  status: string;
  recommendation: string;
}

export interface MarketIntelligence {
  mode: string;
  data_source: string;
  count: number;
  countries: MarketCountry[];
}

export interface DailyReport {
  date: string;
  finance: Finance;
  products: Product[];
  report: string;
  mode: string;
}

export interface SystemInfo {
  name: string;
  version: string;
  mode: string;
}

export interface Dashboard {
  system?: SystemInfo;
  finance?: Finance;
  products?: Product[];
  daily_report?: DailyReport;
  recommendations?: Recommendation[];
  market_intelligence?: MarketIntelligence;
}
