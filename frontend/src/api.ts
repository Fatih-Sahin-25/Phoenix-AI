import type {
  Dashboard,
  MarketIntelligence,
  SalesData,
} from "./types";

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
    const text = await response.text();

    throw new Error(
      text || `API error: ${response.status}`
    );
  }

  return response.json();
}


/* ========================================================= */
/* AUTH */
/* ========================================================= */

export type AuthUser = {
  id: number;
  username: string;
  role: "user" | "admin" | "super_admin";
  plan: "Starter" | "Pro";
  is_active: boolean;
  autonomy_level?: number;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
  user: AuthUser;
};

export async function login(
  username: string,
  password: string
): Promise<LoginResponse> {
  const body = new URLSearchParams();

  body.append("username", username);
  body.append("password", password);

  const response = await fetch(
    `${API_URL}/api/auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },
      body,
    }
  );

  if (!response.ok) {
    const text = await response.text();

    throw new Error(
      text || "Login failed."
    );
  }

  return response.json();
}


export async function getMe(): Promise<AuthUser> {
  const token =
    localStorage.getItem(
      "phoenix_token"
    );

  if (!token) {
    throw new Error(
      "No authentication token."
    );
  }

  return request<AuthUser>(
    "/api/auth/me",
    {
      headers: {
        Authorization:
          `Bearer ${token}`,
      },
    }
  );
}


export function logout() {
  localStorage.removeItem(
    "phoenix_token"
  );

  localStorage.removeItem(
    "phoenix_user"
  );
}


/* ========================================================= */
/* PHOENIX API */
/* ========================================================= */

function authRequestInit(
  options?: RequestInit
): RequestInit {
  const token =
    localStorage.getItem(
      "phoenix_token"
    );

  return {
    ...options,
    headers: {
      "Content-Type":
        "application/json",

      ...(token
        ? {
            Authorization:
              `Bearer ${token}`,
          }
        : {}),

      ...(options?.headers || {}),
    },
  };
}


export async function authRequest<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  return request<T>(
    path,
    authRequestInit(options)
  );
}


export async function getDashboard(): Promise<Dashboard> {
  return authRequest<Dashboard>(
    "/api/dashboard"
  );
}


export async function getMarketIntelligence(): Promise<MarketIntelligence> {
  return authRequest<MarketIntelligence>(
    "/api/market-intelligence"
  );
}


export async function getSales(): Promise<SalesData> {
  return authRequest<SalesData>(
    "/api/sales"
  );
}


export async function seedDemo(): Promise<unknown> {
  return authRequest(
    "/api/demo/seed",
    {
      method: "POST",
    }
  );
}
