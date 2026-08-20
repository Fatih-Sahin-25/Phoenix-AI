export interface MetricValue {
  value: number | null;
  state?: "KNOWN" | "UNKNOWN";
}

export interface DataQuality {
  state: "KNOWN" | "UNKNOWN";
  missing: string[];
}


// ============================================================
// FINANCE
// ============================================================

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


// ============================================================
// PRODUCTS
// ============================================================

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


// ============================================================
// DAILY REPORT
// ============================================================

export interface DailyReport {
  date: string;

  finance: Finance;

  products: Product[];

  report: string;

  mode: string;
}


// ============================================================
// SYSTEM
// ============================================================

export interface SystemInfo {
  name: string;
  version: string;
  mode: string;
}


// ============================================================
// MARKET INTELLIGENCE
// ============================================================

export interface CountryOpportunity {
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

  recommendation?: string;
}


// ============================================================
// MARKET SIGNALS
// ============================================================

export interface MarketSignal {
  id: string;

  type: string;

  title: string;

  product: string;

  country: string;

  value?: number;

  unit?: string;

  severity?: string;
}


// ============================================================
// STRONGEST PRODUCTS
// ============================================================

export interface StrongestProduct {
  product: string;

  phoenix_score: number;

  success_probability: number;

  growth_percent: number;

  margin_percent: number | null;

  strong_markets: number;

  status: string;
}


// ============================================================
// MARKET API RESPONSES
// ============================================================

export interface MarketCountriesResponse {
  mode: string;

  data_source: string;

  count: number;

  countries: CountryOpportunity[];
}


export interface MarketCountryResponse {
  mode: string;

  data_source: string;

  country: CountryOpportunity;
}


export interface StrongestProductsResponse {
  mode: string;

  data_source: string;

  products: StrongestProduct[];
}


export interface MarketSignalsResponse {
  mode: string;

  data_source: string;

  signals: MarketSignal[];
}


export interface MarketIntelligenceResponse {
  mode: string;

  data_source: string;

  countries: CountryOpportunity[];

  strongest_products: StrongestProduct[];

  signals: MarketSignal[];
}


// ============================================================
// DASHBOARD
// ============================================================

export interface Dashboard {
  system?: SystemInfo;

  finance?: Finance;

  products?: Product[];

  daily_report?: DailyReport;
}
