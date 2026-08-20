export interface MetricValue {
  value: number;
}

export interface Finance {
  revenue?: MetricValue;
  profit?: MetricValue;
  total_costs?: MetricValue;
  orders?: MetricValue;
}

export interface Product {
  product: string;
  investment_score?: number;
  growth_percent?: number;
  margin_percent?: number;
  status?: string;
}

export interface Recommendation {
  title: string;
  body: string;
  score: number;
  level: string;
  action: string;
}

export interface Dashboard {
  finance?: Finance;
  products?: Product[];
  recommendations?: Recommendation[];
}
