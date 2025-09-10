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
  // If a runtime token getter is registered (from AuthProvider), prefer it.
  let token: string | null = null;
  try {
    if (typeof getAuthToken === "function") {
      // call getter (may be async). race with timeout to avoid long blocking
      const getterPromise: Promise<string | null> = getAuthToken();
      const timeoutPromise = new Promise<string | null>((res) =>
        setTimeout(() => res(null), 1500)
      );
      token = await Promise.race([getterPromise, timeoutPromise]);
    }
  } catch (err) {
    console.warn("getAuthToken failed", err);
  }
  if (!token && typeof window !== "undefined") {
    token = localStorage.getItem("auth_token");
  }
  const headers = {
    "Content-Type": "application/json",
    ...(opts.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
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

// Helper that allows explicitly passing a token (useful for server-side flows)
export async function apiRequestWithToken(
  path: string,
  token: string | null,
  opts: ApiOptions = {}
) {
  const headers = {
    ...(opts.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  return apiRequest(path, { ...opts, headers });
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

// ---------- runtime token getter support ----------
let getAuthToken: (() => Promise<string | null>) | null = null;

export function setAuthTokenGetter(fn: (() => Promise<string | null>) | null) {
  getAuthToken = fn;
}
