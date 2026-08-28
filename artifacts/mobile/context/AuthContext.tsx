import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setBaseUrl, setAuthTokenGetter } from '@workspace/api-client-react';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'parent' | 'admin';
  playerIds: string[];
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  token: string | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = 'eco_jwt_token';

// Determine base URL: in Expo, use the public domain env var pointing at the dev server
function getApiBaseUrl(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) {
    return `https://${domain}`;
  }
  // Fallback for local development
  return '';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Configure API client base URL once
    const baseUrl = getApiBaseUrl();
    if (baseUrl) {
      setBaseUrl(baseUrl);
    }
    // Set auth token getter for API client
    setAuthTokenGetter(async () => {
      return await AsyncStorage.getItem(TOKEN_KEY);
    });
    bootstrap();
  }, []);

  async function bootstrap() {
    try {
      const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
      if (!storedToken) return;
      
      setToken(storedToken);
      // Fetch current user
      const profile = await fetchMe(storedToken);
      if (profile) {
        setUser(profile);
      } else {
        // Token invalid — clear it
        await AsyncStorage.removeItem(TOKEN_KEY);
        setToken(null);
      }
    } finally {
      setLoading(false);
    }
  }

  async function fetchMe(authToken: string): Promise<User | null> {
    try {
      const base = getApiBaseUrl();
      const res = await fetch(`${base}/api/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) return null;
      const data = await res.json() as User;
      return data;
    } catch {
      return null;
    }
  }

  async function login(email: string, password: string) {
    try {
      const base = getApiBaseUrl();
      const res = await fetch(`${base}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json() as { user?: User; token?: string; error?: string };
      if (!res.ok || !data.token || !data.user) {
        return { success: false, error: data.error ?? 'Invalid email or password.' };
      }
      await AsyncStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error. Please try again.' };
    }
  }

  async function logout() {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }

  async function register(name: string, email: string, password: string) {
    try {
      const base = getApiBaseUrl();
      const res = await fetch(`${base}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json() as { user?: User; token?: string; error?: string };
      if (!res.ok || !data.token || !data.user) {
        return { success: false, error: data.error ?? 'Registration failed.' };
      }
      await AsyncStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      return { success: true };
    } catch {
      return { success: false, error: 'Network error. Please try again.' };
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, token, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
