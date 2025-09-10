import axios, { AxiosRequestConfig } from "axios";

const rawBase =
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "";

const base = rawBase.replace(/\/$/, "");

export interface ApiOptions extends AxiosRequestConfig {
  body?: unknown;
}

export async function apiRequest(path: string, opts: ApiOptions = {}) {
  const method = (opts.method || "GET").toUpperCase();
  const headers = {
    "Content-Type": "application/json",
    ...(opts.headers || {}),
  };

  const url = path.startsWith("http")
    ? path
    : `${base}${path.startsWith("/") ? "" : "/"}${path}`;

  const data = opts.body ?? opts.data ?? undefined;

  try {
    const res = await axios.request({
      url,
      method,
      headers,
      withCredentials: true,
      data,
      params: opts.params,
      timeout: opts.timeout ?? 15000,
    });
    return res.data;
  } catch (err: unknown) {
    // Normalize error to include status/body for callers
    const axiosErr = err as {
      response?: { status?: number; data?: unknown };
      message?: string;
    };
    const status = axiosErr.response?.status;
    const body = axiosErr.response?.data;
    const message = axiosErr.message || "Request failed";
    const error = new Error(message) as Error & {
      status?: number;
      body?: unknown;
    };
    if (status) error.status = status;
    if (body) error.body = body;
    throw error;
  }
}

export async function apiGet(path: string, opts: ApiOptions = {}) {
  return apiRequest(path, { ...opts, method: "GET" });
}

export async function apiPost(
  path: string,
  body?: unknown,
  opts: ApiOptions = {}
) {
  return apiRequest(path, { ...opts, method: "POST", body });
}
