import type { Dashboard } from "./types";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";


async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {

  const response = await fetch(
    `${API_URL}${path}`,
    {
      ...options,

      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
    }
  );


  if (!response.ok) {

    const text =
      await response.text();

    throw new Error(
      text ||
      `API error: ${response.status}`
    );
  }


  return response.json();
}


export async function
getDashboard(): Promise<Dashboard> {

  return request<Dashboard>(
    "/api/dashboard"
  );
}


export async function
seedDemo(): Promise<unknown> {

  return request(
    "/api/demo/seed",
    {
      method: "POST",
    }
  );
}


/* ================================================= */
/* MARKET INTELLIGENCE */
/* ================================================= */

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


export interface MarketSignal {

  id: string;

  type: string;

  title: string;

  product: string;

  country: string;

  value: number;

  unit: string;

  severity: string;
}


export interface StrongestProduct {

  product: string;

  phoenix_score: number;

  success_probability: number;

  growth_percent: number;

  margin_percent: number | null;

  strong_markets: number;

  status: string;
}


export interface MarketIntelligence {

  mode: string;

  data_source: string;

  countries: MarketCountry[];

  strongest_products: StrongestProduct[];

  signals: MarketSignal[];
}


export async function
getMarketIntelligence(): Promise<MarketIntelligence> {

  return request<MarketIntelligence>(
    "/api/market/intelligence"
  );
}
