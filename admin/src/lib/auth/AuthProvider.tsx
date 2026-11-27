// src/lib/auth/AuthProvider.tsx

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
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
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─────────── API ───────────

async function loginRequest(input: LoginInput): Promise<AuthUser> {
  const { data } = await api.post<Envelope<{ user: AuthUser }>>(
    ENDPOINTS.auth.login,
    input
  );

  return data.data.user;
}

async function meRequest(): Promise<AuthUser> {
  const { data } = await api.get<Envelope<{ user: AuthUser }>>(
    ENDPOINTS.auth.me
  );

  return data.data.user;
}

async function logoutRequest(): Promise<void> {
  await api.post(ENDPOINTS.auth.logout);
}

// ─────────── AUTH PROVIDER ───────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();

  // ─────────── BOOTSTRAP SESSION ───────────

  const meQuery = useQuery<AuthUser | null, ApiErrorShape>({
    queryKey: qk.auth.me,
    queryFn: async () => {
      try {
        return await meRequest();
      } catch (err) {
        if ((err as ApiErrorShape)?.status === 401) {
          return null;
        }

        throw err;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // ─────────── LOGIN ───────────

  const loginMutation = useMutation<AuthUser, ApiErrorShape, LoginInput>({
    mutationFn: loginRequest,
    onSuccess: (user) => {
      qc.setQueryData(qk.auth.me, user);
    },
  });

  // ─────────── LOGOUT ───────────

  const logoutMutation = useMutation<void, ApiErrorShape, void>({
    mutationFn: logoutRequest,
    onSettled: () => {
      qc.clear();
    },
  });

  const login = useCallback(
    async (input: LoginInput) => {
      await loginMutation.mutateAsync(input);
    },
    [loginMutation.mutateAsync]
  );

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      qc.clear();
    }
  }, [logoutMutation.mutateAsync, qc]);

  // ─────────── SESSION EXPIRED ───────────

  useEffect(() => {
    return sessionEvents.onExpired(() => {
      qc.clear();
    });
  }, [qc]);

  // ─────────── CONTEXT VALUE ───────────

  const value = useMemo<AuthContextValue>(
    () => ({
      user: meQuery.data ?? null,
      isLoading: meQuery.isLoading,
      isAuthenticated: !!meQuery.data,
      login,
      logout,
    }),
    [meQuery.data, meQuery.isLoading, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ─────────── AUTH HOOK ───────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return ctx;
}