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
        "Content-Type":
          "application/json",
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
