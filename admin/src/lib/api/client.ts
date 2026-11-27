
 // src/lib/api/client.ts

import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";

import { env } from "@/lib/env";
import { HTTP } from "@/lib/constants";
import { ENDPOINTS } from "./endPoints";
import { sessionEvents } from "@/lib/auth/sessionEvents";
import type { ApiErrorShape, Envelope } from "@/types/api";

// ─────────── REQUEST CONFIG ───────────

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

// ─────────── AXIOS INSTANCE ───────────

export const api: AxiosInstance = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: HTTP.timeoutMs,
});

// ─────────── AUTH ENDPOINTS ───────────

const NO_REFRESH_PATHS = [
  ENDPOINTS.auth.refresh,
  ENDPOINTS.auth.login,
  ENDPOINTS.auth.logout,
];

function isNoRefreshPath(url?: string): boolean {
  if (!url) return false;

  return NO_REFRESH_PATHS.some((path) => url.includes(path));
}

// ─────────── SINGLE REFRESH REQUEST ───────────

let refreshPromise: Promise<void> | null = null;

function runRefresh(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<Envelope<unknown>>(ENDPOINTS.auth.refresh)
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

// ─────────── API ERROR HANDLER ───────────

function normalizeApiError(
  error: AxiosError<{
    error?: {
      message?: string;
      details?: unknown;
      code?: string;
    };
  }>
): ApiErrorShape {
  const status = error.response?.status ?? 0;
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

  if (status === 403) {
    apiError.message = "You don't have permission to do that.";
  }

  if (status === 422) {
    apiError.message =
      data?.error?.message ?? "Validation failed. Check your input.";
  }

  if (status === 429) {
    apiError.message = "Too many requests. Try again in a moment.";
  }

  if (status >= 500) {
    apiError.message = "Server error. Please try again later.";
  }

  return apiError;
}

// ─────────── RESPONSE INTERCEPTOR ───────────

api.interceptors.response.use(
  (response) => response,

  async (
    error: AxiosError<{
      error?: {
        message?: string;
        details?: unknown;
        code?: string;
      };
    }>
  ) => {
    const config = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    // ─────────── HANDLE 401 ───────────

    if (
      status === 401 &&
      config &&
      !isNoRefreshPath(config.url)
    ) {
      // If this original request has already been retried,
      // do not attempt refresh again.
      if (config._retried) {
        sessionEvents.emitExpired();
        return Promise.reject(normalizeApiError(error));
      }

      // Mark request to prevent infinite retry.
      config._retried = true;

      try {
        // Refresh access token.
        // Concurrent requests share the same refresh promise.
        await runRefresh();

        // Retry original request with the new access token cookie.
        return api.request(config);
      } catch {
        // Refresh failed.
        // Emit session expired only once in this error path.
        sessionEvents.emitExpired();

        // Reject the original request.
        return Promise.reject(normalizeApiError(error));
      }
    }

    // ─────────── API ERROR ───────────

    return Promise.reject(normalizeApiError(error));
  }
);

// ─────────── API HELPERS ───────────

type QueryParams = object;

export async function get<T>(
  url: string,
  params?: QueryParams
): Promise<T> {
  const { data } = await api.get<T>(url, { params });
  return data;
}

export async function post<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const { data } = await api.post<T>(url, body, config);
  return data;
}

export async function patch<T>(
  url: string,
  body?: unknown
): Promise<T> {
  const { data } = await api.patch<T>(url, body);
  return data;
}

export async function del<T>(
  url: string
): Promise<T> {
  const { data } = await api.delete<T>(url);
  return data;
}

export async function upload<T>(
  url: string,
  formData: FormData,
  method: "post" | "patch" = "post"
): Promise<T> {
  const { data } = await api[method]<T>(url, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
}
