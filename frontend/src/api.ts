import type {
  Dashboard,
  MarketIntelligence,
  SalesData,
  StrategiesData,
} from "./types";

const API_URL =
  "https://phoenix-ai-backend-q9i1.onrender.com";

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
    const text = await response.text();

    throw new Error(
      text || `API error: ${response.status}`
    );
  }

  return response.json();
}


export async function getDashboard(): Promise<Dashboard> {
  return request<Dashboard>("/api/dashboard");
}


export async function getMarketIntelligence(): Promise<MarketIntelligence> {
  return request<MarketIntelligence>(
    "/api/market-intelligence"
  );
}


export async function getSales(): Promise<SalesData> {
  return request<SalesData>(
    "/api/sales"
  );
}


export async function getStrategies(): Promise<StrategiesData> {
  return request<StrategiesData>(
    "/api/strategies"
  );
}


export async function getDailyReport(): Promise<any> {
  return request(
    "/api/report/daily"
  );
}


export async function seedDemo(): Promise<unknown> {
  return request(
    "/api/demo/seed",
    {
      method: "POST",
    }
  );
}
