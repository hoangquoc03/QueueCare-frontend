"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ApiClientError } from "@/lib/api/api-client";
import {
  authenticateAccount,
  getCurrentAccount,
  revokeSession,
} from "@/lib/api/auth-api";
import type { Account } from "@/lib/auth/auth-types";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  account: Account | null;
  status: AuthStatus;
  notice: string | null;
  signIn: (credentials: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => Promise<Account>;
  signOut: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [notice, setNotice] = useState<string | null>(null);
  const authGeneration = useRef(0);

  useEffect(() => {
    let active = true;
    const generation = authGeneration.current;
    getCurrentAccount()
      .then((response) => {
        if (active && generation === authGeneration.current) {
          setAccount(response.data);
          setStatus("authenticated");
        }
      })
      .catch(() => {
        if (active && generation === authGeneration.current) {
          setAccount(null);
          setStatus("unauthenticated");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(
    async (credentials: {
      email: string;
      password: string;
      rememberMe: boolean;
    }) => {
      authGeneration.current += 1;
      setNotice(null);
      const response = await authenticateAccount(credentials);
      setAccount(response.data);
      setStatus("authenticated");
      return response.data;
    },
    [],
  );

  const signOut = useCallback(async () => {
    let confirmed = true;
    try {
      await revokeSession();
      setNotice(null);
    } catch (error) {
      confirmed = false;
      const detail =
        error instanceof ApiClientError
          ? error.message
          : "Không thể xác nhận yêu cầu với Backend.";
      setNotice(
        `Phiên trên trình duyệt đã được xóa, nhưng Backend chưa xác nhận thu hồi phiên: ${detail}`,
      );
    } finally {
      authGeneration.current += 1;
      setAccount(null);
      setStatus("unauthenticated");
    }
    return confirmed;
  }, []);

  const value = useMemo(
    () => ({ account, status, notice, signIn, signOut }),
    [account, status, notice, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext };
