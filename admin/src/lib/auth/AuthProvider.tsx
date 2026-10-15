import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, triggerSilentRefresh } from "@/lib/api/client";

import { qk } from "@/lib/query/keys";
import { HTTP } from "@/lib/constants";
import { sessionEvents } from "./sessionEvents";
import type { ApiErrorShape, Envelope } from "@/types/api";
import type { AuthUser, LoginInput } from "@/types/auth";
import { ENDPOINTS } from "../api/endPoints";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─────────── API ───────────
async function loginRequest(input: LoginInput): Promise<AuthUser> {
  const { data } = await api.post<Envelope<{ user: AuthUser }>>(ENDPOINTS.auth.login, input);
  return data.data.user;
}

async function meRequest(): Promise<AuthUser> {
  const { data } = await api.get<Envelope<{ user: AuthUser }>>(ENDPOINTS.auth.me);
  return data.data.user;
}

async function logoutRequest(): Promise<void> {
  await api.post(ENDPOINTS.auth.logout);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─────────── Bootstrap session ───────────
  const meQuery = useQuery<AuthUser | null, ApiErrorShape>({
    queryKey: qk.auth.me,
    queryFn: async () => {
      try {
        return await meRequest();
      } catch (err) {
        if ((err as ApiErrorShape)?.status === 401) return null;
        throw err;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // ─────────── Mutations ───────────
  const loginMutation = useMutation<AuthUser, ApiErrorShape, LoginInput>({
    mutationFn: loginRequest,
    onSuccess: (user) => qc.setQueryData(qk.auth.me, user),
  });

  const logoutMutation = useMutation<void, ApiErrorShape, void>({
    mutationFn: logoutRequest,
    onSettled: () => {
      qc.setQueryData(qk.auth.me, null);
      qc.clear();
    },
  });

  const login = useCallback(
    async (input: LoginInput) => {
      await loginMutation.mutateAsync(input);
    },
    [loginMutation],
  );

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Even if the logout endpoint fails, clear local state
      qc.setQueryData(qk.auth.me, null);
      qc.clear();
    }
  }, [logoutMutation, qc]);

  const refresh = useCallback(async () => {
    try {
      await triggerSilentRefresh();
    } catch {
      sessionEvents.emitExpired();
    }
  }, []);

  // ─────────── PROACTIVE REFRESH TIMER ───────────
  // Whenever the user becomes authenticated, schedule a silent refresh
  // BEFORE the 15-minute access token expires. Repeat on success.
  useEffect(() => {
    const isAuthed = !!meQuery.data;
    if (!isAuthed) {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
      return;
    }

    const scheduleRefresh = () => {
      const delay = HTTP.accessTokenLifetimeMs - HTTP.refreshLeadTimeMs;
      refreshTimerRef.current = setTimeout(async () => {
        try {
          await triggerSilentRefresh();
          // Schedule the next one
          scheduleRefresh();
        } catch {
          sessionEvents.emitExpired();
        }
      }, delay);
    };

    scheduleRefresh();

    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [meQuery.data]);

  // ─────────── REACTIVE LOGOUT ON EXPIRED SESSION ───────────
  useEffect(() => {
    return sessionEvents.onExpired(() => {
      qc.setQueryData(qk.auth.me, null);
      qc.clear();
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    });
  }, [qc]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: meQuery.data ?? null,
      isLoading: meQuery.isLoading,
      isAuthenticated: !!meQuery.data,
      login,
      logout,
      refresh,
    }),
    [meQuery.data, meQuery.isLoading, login, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}