'use client';

import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';

const TOKEN_KEY = 'shop_customer_token';

type Customer = {
  id: string;
  email: string;
  name: string | null;
  tenantId: string;
};

type AuthContextValue = {
  customer: Customer | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  setToken: (token: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  apiUrl,
  tenantId,
}: {
  children: React.ReactNode;
  apiUrl: string;
  tenantId: string;
}) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(
    async (t: string) => {
      try {
        const res = await fetch(`${apiUrl}/store/auth/me`, {
          headers: { Authorization: `Bearer ${t}` },
        });
        if (res.ok) {
          const data = await res.json();
          setCustomer(data);
        } else {
          setCustomer(null);
          setTokenState(null);
          if (typeof window !== 'undefined') localStorage.removeItem(TOKEN_KEY);
        }
      } catch {
        setCustomer(null);
        setTokenState(null);
        if (typeof window !== 'undefined') localStorage.removeItem(TOKEN_KEY);
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    const t = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
    if (t) {
      setTokenState(t);
      fetchMe(t).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [fetchMe]);

  const setToken = useCallback(
    async (t: string) => {
      if (typeof window !== 'undefined') localStorage.setItem(TOKEN_KEY, t);
      setTokenState(t);
      await fetchMe(t);
    },
    [fetchMe]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await fetch(`${apiUrl}/store/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      await setToken(data.accessToken);
    },
    [apiUrl, tenantId, setToken]
  );

  const register = useCallback(
    async (email: string, password: string, name?: string) => {
      const res = await fetch(`${apiUrl}/store/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId, email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      await setToken(data.accessToken);
    },
    [apiUrl, tenantId, setToken]
  );

  const logout = useCallback(() => {
    setCustomer(null);
    setTokenState(null);
    if (typeof window !== 'undefined') localStorage.removeItem(TOKEN_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        customer,
        token,
        loading,
        login,
        register,
        logout,
        setToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
