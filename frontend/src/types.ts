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
  product_id?: number;
  previous_units?: number | null;
  recent_units?: number | null;
  score_details?: {
    version: string;
    start: string | null;
    end: string | null;
    daily_units?: number[];
    stock_days?: number | null;
    weights: Record<string, number>;
    components: Record<string, number>;
    unavailable_reasons: string[];
    scale_blockers: string[];
  };
  product: string;
  phoenix_score?: number | null;
  investment_score?: number | null;
  growth_percent?: number | null;
  margin_percent?: number | null;
  inventory?: number;
  status?: string;

  data_available?: {
    trend: boolean;
    margin: boolean;
    inventory: boolean;
  };
}

export interface Intelligence {
  version: string;
  source: "DEMO" | "INTERNAL";
  read_only: true;
  signals: Recommendation[];
}

export interface Recommendation {
  window?: { start: string; end: string };
  id: string;
  kind: "positive" | "risk" | "attention";
  review: string;
  priority: number;
  evidence: Record<string, unknown>;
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
  can_seed_demo?: boolean;
  name: string;
  version: string;
  mode: string;
}

export type OverviewMetrics = Record<
  "revenue" | "orders" | "profit" | "profit_margin" | "total_costs", number | null
>;

export interface OverviewDay {
  date: string;
  revenue: number | null;
  profit: number | null;
  missing: string[];
}

export interface OverviewWindow {
  start: string;
  end: string;
  prior_start: string;
  prior_end: string;
  covered: number;
  previous_covered: number;
  current: OverviewMetrics;
  previous: OverviewMetrics;
  changes: OverviewMetrics;
  summary: string;
  health: { value: number; parts: Record<string, number> } | null;
  signals: Recommendation[];
}

export interface Dashboard {
  overview?: {
    version: string;
    daily: OverviewDay[];
    windows: Record<string, OverviewWindow>;
  };
  system?: SystemInfo;
  finance?: Finance;
  products?: Product[];
  daily_report?: DailyReport;
  intelligence?: Intelligence;
  recommendations?: Recommendation[];
  market_intelligence?: MarketIntelligence;
}

/* =========================
   SALES
========================= */

export interface SalesDaily {
  date: string;
  revenue: number | null;
  orders: number;
}

export interface SalesProduct {
  product_id: number;
  product: string;
  units_sold: number;
  revenue: number;
}

export interface SalesSummary {
  total_revenue: number;
  total_orders: number;
  average_order_value: number;
  today_revenue: number | null;
  today_orders: number;
  growth_percent: number | null;
}

export interface SalesData {
  status: "OK" | "NO_ORDERS" | "UNSUPPORTED_CURRENCY" | "AMBIGUOUS_SOURCE";
  mode: string;
  data_source: string;

  period: {
    start: string;
    end: string;
  };

  summary: SalesSummary | null;

  daily_sales: SalesDaily[];

  product_sales: SalesProduct[];
}

/* =========================
   STRATEGIES
========================= */

export interface StrategyMatchedProduct {
  product: string;
  score_bonus: number;
}

export interface StrategyResult {
  name: string;
  description: string;

  rules: Record<string, number>;

  enabled: boolean;

  created_at: string;

  matched_products: StrategyMatchedProduct[];
}

export interface StrategyProductRanking {
  product: string;

  base_score: number;

  strategy_bonus: number;

  final_score: number;

  status: string;
}

export interface StrategiesData {
  mode: string;

  data_source: string;

  strategies: StrategyResult[];

  product_ranking: StrategyProductRanking[];

  read_only: boolean;
}
