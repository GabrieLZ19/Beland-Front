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
    // Prefer already-stored token in localStorage (fast, synchronous) when
    // running in the browser. This avoids race conditions where components
    // call the API before the runtime getter has been registered.
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("auth_token");
        if (stored) token = stored;
      } catch {
        // ignore localStorage access errors
      }
    }

    if (!token && typeof getAuthToken === "function") {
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
  // If still no token, try to read from localStorage again. In the browser
  // there is a race where the auth provider may mount slightly after a
  // component triggers an API call. To reduce 401s (e.g. for `/wallets/user`),
  // poll localStorage briefly (and re-check getAuthToken if it becomes
  // available) for a short timeout.
  if (!token && typeof window !== "undefined") {
    try {
      token = localStorage.getItem("auth_token");
    } catch {
      token = null;
    }
    if (!token) {
      const maxWait = 1500; // ms total
      const interval = 100; // ms between checks
      const start = Date.now();
      while (!token && Date.now() - start < maxWait) {
        // small sleep
        await new Promise((r) => setTimeout(r, interval));
        try {
          token = localStorage.getItem("auth_token");
        } catch {
          token = null;
        }
        // if a runtime getter was registered after we started, try it once
        if (!token && typeof getAuthToken === "function") {
          try {
            const t = await Promise.race([
              getAuthToken(),
              new Promise<string | null>((res) =>
                setTimeout(() => res(null), interval)
              ),
            ]);
            if (t) token = t;
          } catch {
            // ignore
          }
        }
      }
    }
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
    // debug: log request + masked token in dev
    try {
      if (
        typeof window !== "undefined" &&
        process.env.NODE_ENV !== "production"
      ) {
        const masked = token
          ? `${String(token).slice(0, 8)}...${String(token).slice(-8)}`
          : "<no-token>";
        // visible logs so they aren't hidden by debug filters
        console.log("apiRequest:", method, url, "token=", masked);
        try {
          // show headers but mask the Authorization value
          const displayed = { ...headers } as Record<string, unknown>;
          if (
            displayed.Authorization &&
            typeof displayed.Authorization === "string"
          ) {
            const v = String(displayed.Authorization).replace(
              /^Bearer\s*/i,
              ""
            );
            displayed.Authorization = `Bearer ${String(v).slice(
              0,
              8
            )}...${String(v).slice(-8)}`;
          }
          console.log("apiRequest headers:", displayed);
        } catch {}
      }
    } catch {}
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
    try {
      if (typeof window !== "undefined") {
        // mask headers for logs
        const displayed = { ...(headers as Record<string, unknown>) };
        if (
          displayed.Authorization &&
          typeof displayed.Authorization === "string"
        ) {
          const v = String(displayed.Authorization).replace(/^Bearer\s*/i, "");
          displayed.Authorization = `Bearer ${String(v).slice(0, 8)}...${String(
            v
          ).slice(-8)}`;
        }
        console.error("apiRequest error on:", method, url, {
          headers: displayed,
          // axios error details may follow
        });
      }
    } catch {}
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
