export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://expense-tracker-api-v5i6.onrender.com";

const TOKEN_KEY = "goalstack_auth_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeStoredToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}

export interface ApiErrorResponse {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

export class ApiError extends Error {
  statusCode?: number;
  errors: string[];

  constructor(message: string, statusCode?: number, errors: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;

  const token = getStoredToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let data: any;
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    let errorMessage = "An unexpected error occurred.";
    let errorList: string[] = [];

    if (data && typeof data === "object") {
      if (Array.isArray(data.message)) {
        errorList = data.message;
        errorMessage = data.message.join(" • ");
      } else if (typeof data.message === "string") {
        errorMessage = data.message;
        errorList = [data.message];
      } else if (data.error) {
        errorMessage = data.error;
        errorList = [data.error];
      }
    } else if (typeof data === "string" && data.length > 0) {
      errorMessage = data;
      errorList = [data];
    }

    throw new ApiError(errorMessage, response.status, errorList);
  }

  return data as T;
}
