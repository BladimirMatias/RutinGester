import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type UserRole = 'cliente' | 'entrenador';
export interface UserProfile {
  id: string;
  nombre: string;
  apellido?: string;
  email?: string;
  telefono?: string;
  role: UserRole;
  avatarUri?: string;
  accessToken?: string;
  idToken?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  loginWithTokens: (role: UserRole, tokens: { access_token: string; id_token?: string }) => Promise<void>;
  loginWithCredentials: (email: string, password: string, role: UserRole) => Promise<{ ok: boolean; error?: string }>;
  register: (email: string, password: string, role: UserRole) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const SECURE_KEY = 'auth_tokens_v1';

type StoredTokens = { access_token: string; id_token?: string; token_type?: string; refresh_token?: string };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Siempre mostrar login al iniciar: no restauramos sesión automáticamente
  useEffect(() => {
    setLoading(false);
  }, []);

  const updateProfile = (patch: Partial<UserProfile>) => setUser((prev) => (prev ? { ...prev, ...patch } : prev));

  const loginWithTokens = async (role: UserRole, tokens: { access_token: string; id_token?: string }) => {
    setLoading(true);
    try {
      let decoded: any = {};
      if (tokens.id_token) decoded = jwtDecode(tokens.id_token);
      console.log('[Auth] decoded id_token claims:', decoded);
      const profile: UserProfile = {
        id: decoded.sub || 'auth0-user',
        nombre: decoded.given_name || decoded.name || 'Usuario',
        apellido: decoded.family_name,
        email: decoded.email,
        role,
        avatarUri: decoded.picture,
        accessToken: tokens.access_token,
        idToken: tokens.id_token,
      };
      console.log('[Auth] setting user profile:', profile);
      setUser(profile);
      await SecureStore.setItemAsync(SECURE_KEY, JSON.stringify({ access_token: profile.accessToken, id_token: profile.idToken }));
      console.log('[Auth] tokens persisted in SecureStore');
    } catch (e) {
      console.warn('loginWithTokens error', e);
    } finally {
      setLoading(false);
      console.log('[Auth] loading false after loginWithTokens');
    }
  };

  const domain = process.env.EXPO_PUBLIC_AUTH0_DOMAIN;
  const clientId = process.env.EXPO_PUBLIC_AUTH0_CLIENT_ID;
  const connection = 'Username-Password-Authentication'; // ajustar si tu conexión tiene otro nombre

  const loginWithCredentials = async (email: string, password: string, role: UserRole) => {
    if (!domain || !clientId) return { ok: false, error: 'Faltan variables Auth0' };
    setLoading(true);
    try {
      const body = {
        grant_type: 'password',
        username: email,
        password,
        audience: `https://${domain}/api/v2/`,
        scope: 'openid profile email',
        client_id: clientId,
      };
      const res = await fetch(`https://${domain}/oauth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error_description || 'Credenciales inválidas' };
      }
      await loginWithTokens(role, { access_token: data.access_token, id_token: data.id_token });
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: e.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, role: UserRole) => {
    if (!domain || !clientId) return { ok: false, error: 'Faltan variables Auth0' };
    setLoading(true);
    try {
      const body = {
        client_id: clientId,
        email,
        password,
        connection,
        user_metadata: { role },
      };
      const res = await fetch(`https://${domain}/dbconnections/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        return { ok: false, error: data.description || data.error || 'Error registrando' };
      }
      // Auto-login tras registro
      return await loginWithCredentials(email, password, role);
    } catch (e: any) {
      return { ok: false, error: e.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await SecureStore.deleteItemAsync(SECURE_KEY);
      setUser(null);
      console.log('[Auth] user logged out, tokens cleared');
    } catch (e) {
      console.warn('Logout error', e);
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo(
    () => ({ user, loading, loginWithTokens, loginWithCredentials, register, logout, updateProfile }),
    [user, loading]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}