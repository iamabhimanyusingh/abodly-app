"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  api,
  clearAuthStorage,
  getAccessToken,
  getActiveOrgId,
  getRefreshToken,
  setActiveOrgId,
  setTokens,
  setUnauthorizedHandler,
} from "@/lib/api";
import {
  type AuthTokens,
  type LoginInput,
  type Organization,
  type OrganizationMember,
  type RegisterInput,
  type RegisterResponse,
  type User,
} from "@/lib/schemas";

interface AuthContextValue {
  user: User | null;
  memberships: OrganizationMember[];
  activeOrg: Organization | null;
  activeMembership: OrganizationMember | null;
  activeRole: OrganizationMember["role"] | null;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
  switchOrg: (orgId: string) => void;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function pickActiveOrg(
  memberships: OrganizationMember[],
  preferredOrgId?: string | null
): Organization | null {
  const activeMemberships = memberships.filter((m) => m.is_active);
  if (activeMemberships.length === 0) return null;
  if (preferredOrgId) {
    const found = activeMemberships.find((m) => m.organization.id === preferredOrgId);
    if (found) return found.organization;
  }
  return activeMemberships[0].organization;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeOrg, setActiveOrg] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setActiveOrg(null);
      const currentPath =
        typeof window !== "undefined" ? window.location.pathname : "";
      if (!currentPath.startsWith("/login")) {
        router.replace("/login");
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [router]);

  const hydrate = useCallback(async (): Promise<User | null> => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setActiveOrg(null);
      return null;
    }

    try {
      const me = await api.get<User>("/auth/me/", { skipOrg: true });
      const chosen = pickActiveOrg(me.memberships, getActiveOrgId());
      setUser(me);
      setActiveOrg(chosen);
      setActiveOrgId(chosen?.id ?? null);
      return me;
    } catch {
      clearAuthStorage();
      setUser(null);
      setActiveOrg(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await hydrate();
      if (active) setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [hydrate]);

  const login = useCallback(
    async (input: LoginInput): Promise<User> => {
      const tokens = await api.post<AuthTokens>("/auth/login/", input, {
        skipAuth: true,
        skipOrg: true,
      });
      setTokens(tokens.access, tokens.refresh);
      const me = await api.get<User>("/auth/me/", { skipOrg: true });
      const chosen = pickActiveOrg(me.memberships, getActiveOrgId());
      setUser(me);
      setActiveOrg(chosen);
      setActiveOrgId(chosen?.id ?? null);
      return me;
    },
    []
  );

  const register = useCallback(async (input: RegisterInput) => {
    const data = await api.post<RegisterResponse>("/auth/register/", input, {
      skipAuth: true,
      skipOrg: true,
    });
    setTokens(data.tokens.access, data.tokens.refresh);
    setActiveOrgId(data.organization.id);
    const me = await api.get<User>("/auth/me/", { skipOrg: true });
    setUser(me);
    setActiveOrg(data.organization);
  }, []);

  const logout = useCallback(() => {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      void api
        .post(
          "/auth/logout/",
          { refresh: refreshToken },
          { skipOrg: true }
        )
        .catch(() => {
          // Best-effort server-side blacklist; clear client session regardless.
        });
    }
    clearAuthStorage();
    setUser(null);
    setActiveOrg(null);
    router.replace("/login");
  }, [router]);

  const switchOrg = useCallback(
    (orgId: string) => {
      if (!user) return;
      const match = user.memberships.find(
        (m) => m.organization.id === orgId && m.is_active
      );
      if (match) {
        setActiveOrgId(match.organization.id);
        setActiveOrg(match.organization);
      }
    },
    [user]
  );

  const memberships = useMemo(
    () => (user?.memberships ?? []).filter((m) => m.is_active),
    [user]
  );

  const activeMembership = useMemo(
    () => memberships.find((m) => m.organization.id === activeOrg?.id) ?? null,
    [memberships, activeOrg]
  );

  const activeRole = activeMembership?.role ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      memberships,
      activeOrg,
      activeMembership,
      activeRole,
      isLoading,
      login,
      register,
      logout,
      switchOrg,
      refreshUser: hydrate,
    }),
    [
      user,
      memberships,
      activeOrg,
      activeMembership,
      activeRole,
      isLoading,
      login,
      register,
      logout,
      switchOrg,
      hydrate,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
