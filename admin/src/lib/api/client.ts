// src/lib/api/client.ts
import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";

import { env } from "@/lib/env";
import { HTTP } from "@/lib/constants";
import { ENDPOINTS } from "./endPoints";
import { sessionEvents } from "@/lib/auth/sessionEvents";
import type { ApiErrorShape, Envelope } from "@/types/api";

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
  _skipAuthRefresh?: boolean;
}

export const api: AxiosInstance = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
  timeout: HTTP.timeoutMs,
});

// ─────────────────────────────
// Endpoints that must NEVER trigger a silent refresh retry
// ─────────────────────────────
const NO_REFRESH_PATHS = [
  ENDPOINTS.auth.refresh,   // "/auth/refresh"
  ENDPOINTS.auth.me,        // "/auth/me"
  ENDPOINTS.auth.login,     // "/auth/admin-login"
  ENDPOINTS.auth.logout,    // "/auth/admin-logout"
];

function isNoRefreshPath(url: string | undefined): boolean {
  if (!url) return false;
  return NO_REFRESH_PATHS.some((p) => url.includes(p));
}

// ─────────────────────────────
// Silent refresh — single-flight
// ─────────────────────────────
let refreshPromise: Promise<void> | null = null;

async function runRefresh(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<Envelope<unknown>>(ENDPOINTS.auth.refresh, null, {
        _skipAuthRefresh: true,
      } as RetriableConfig)
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// ─────────────────────────────
// Response interceptor
// ─────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ error?: { message?: string; details?: unknown; code?: string } }>) => {
    const config = error.config as RetriableConfig | undefined;
    const status = error.response?.status ?? 0;
    const url = config?.url ?? "";

    // 🔑 KEY FIX: only attempt refresh when:
    //   - 401 (not 500, 429, etc.)
    //   - the request is NOT an auth endpoint (me/refresh/login/logout)
    //   - we haven't already retried this exact request
    const shouldTryRefresh =
      status === 401 &&
      config &&
      !config._retried &&
      !config._skipAuthRefresh &&
      !isNoRefreshPath(url);

    if (shouldTryRefresh) {
      config._retried = true;
      try {
        await runRefresh();
        return api.request(config);
      } catch {
        // Refresh itself failed → tell the app to log out
        sessionEvents.emitExpired();
      }
    }

    // If /auth/me returns 401, DON'T emit expired here — AuthProvider
    // treats a 401 from /auth/me as "user is null", not as a session event.
    // (Emitting here would cause the exact loop you're seeing.)
    if (status === 401 && !isNoRefreshPath(url)) {
      sessionEvents.emitExpired();
    }

    const data = error.response?.data;
    const apiError: ApiErrorShape = {
      status,
      message:
        data?.error?.message ??
        (error.code === "ECONNABORTED"
          ? "Request timed out. Please try again."
          : error.message) ??
        "Something went wrong",
      details: data?.error?.details,
      code: data?.error?.code,
    };

    if (status === 403) apiError.message = "You don't have permission to do that.";
    if (status === 429) apiError.message = "Too many requests. Try again in a moment.";
    if (status >= 500) apiError.message = "Server error. Please try again later.";

    return Promise.reject(apiError);
  }
);

// ─────────────────────────────
// Typed helpers
// ─────────────────────────────
export async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const { data } = await api.get<T>(url, { params });
  return data;
}

export async function post<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const { data } = await api.post<T>(url, body, config);
  return data;
}

export async function patch<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.patch<T>(url, body);
  return data;
}

export async function del<T>(url: string): Promise<T> {
  const { data } = await api.delete<T>(url);
  return data;
}

export async function upload<T>(
  url: string,
  formData: FormData,
  method: "post" | "patch" = "post",
): Promise<T> {
  const { data } = await api[method]<T>(url, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export function triggerSilentRefresh(): Promise<void> {
  return runRefresh();
}