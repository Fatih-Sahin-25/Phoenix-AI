import type {
  Dashboard,
  MarketCountriesResponse,
  MarketCountryResponse,
  MarketSignalsResponse,
  StrongestProductsResponse,
} from "./types";


// ============================================================
// API CONFIG
// ============================================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";


// ============================================================
// GENERIC REQUEST
// ============================================================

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


// ============================================================
// DASHBOARD
// ============================================================

export async function
getDashboard(): Promise<Dashboard> {

  return request<Dashboard>(
    "/api/dashboard"
  );
}


// ============================================================
// DEMO
// ============================================================

export async function
seedDemo(): Promise<unknown> {

  return request(
    "/api/demo/seed",
    {
      method: "POST",
    }
  );
}


// ============================================================
// MARKET INTELLIGENCE
// ============================================================

export async function
getMarketCountries(): Promise<MarketCountriesResponse> {

  return request<MarketCountriesResponse>(
    "/api/market/countries"
  );
}


export async function
getMarketCountry(
  countryCode: string
): Promise<MarketCountryResponse> {

  return request<MarketCountryResponse>(
    `/api/market/country/${encodeURIComponent(
      countryCode
    )}`
  );
}


export async function
getStrongestProducts(): Promise<StrongestProductsResponse> {

  return request<StrongestProductsResponse>(
    "/api/market/strongest-products"
  );
}


export async function
getMarketSignals(): Promise<MarketSignalsResponse> {

  return request<MarketSignalsResponse>(
    "/api/market/signals"
  );
}


// ============================================================
// COMPLETE MARKET INTELLIGENCE
// ============================================================

export async function
getMarketIntelligence() {

  return request(
    "/api/market/intelligence"
  );
}
