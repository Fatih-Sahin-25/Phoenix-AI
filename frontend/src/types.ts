export interface SalesDaily {
  date: string;
  revenue: number;
  orders: number;
}

export interface SalesProduct {
  product: string;
  units_sold: number;
  revenue: number;
}

export interface SalesSummary {
  total_revenue: number;
  total_orders: number;
  today_revenue: number;
  today_orders: number;
  growth_percent: number;
}

export interface SalesData {
  mode: string;
  data_source: string;
  period: {
    start: string;
    end: string;
  };
  summary: SalesSummary;
  daily_sales: SalesDaily[];
  product_sales: SalesProduct[];
}


export interface StrategyResult {
  name: string;
  description: string;
  rules: Record<string, number>;
  enabled: boolean;
  created_at: string;
  matched_products: {
    product: string;
    score_bonus: number;
  }[];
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
