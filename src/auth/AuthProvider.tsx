import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '@juanarenas31/metrik-ui';
import { api } from '../services/api';
import { getToken, setToken, clearToken } from './token';

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
}

/**
 * Predicado puro de autorización (sin React) para poder testearlo aislado.
 * Regla: super admin puede todo; el resto, solo lo que esté en su lista.
 * Es solo UX — el backend valida de nuevo en cada request (401/403).
 */
export function hasPermission(
  isSuperAdmin: boolean,
  permissions: string[],
  permission: string,
): boolean {
  return isSuperAdmin || permissions.includes(permission);
}

interface AuthState {
  user: AuthUser | null;
  isSuperAdmin: boolean;
  permissions: string[];
  loading: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => void;
  /** true si es super admin o el permiso está en la lista. El backend igual valida (401/403). */
  can: (permission: string) => boolean;
}

const AuthContext = createContext<AuthState | null>(null);

// ── Preview sin backend ─────────────────────────────────────────────────
// Con VITE_ENABLE_MOCK_DATA=true la app entra como este usuario de permisos
// básicos (solo lecturas) y se salta /auth/login y /auth/me. Solo para ver
// el gateo de la UI; el backend real igual valida. ponytail: borrar el flag
// cuando exista la cuenta real en la API.
const MOCK = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';
const MOCK_ME = {
  user: { id: 0, email: 'investigador@usb.edu.co', full_name: 'Usuario Básico (mock)' },
  is_super_admin: false,
  permissions: [
    'publications:read',
    'authors:read',
    'catalogs:read',
    'sources:read',
    'stats:read',
  ],
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Aplica la respuesta de /auth/me al estado.
  const hydrate = async () => {
    const me = MOCK ? MOCK_ME : await api.getCurrentUser();
    setUser(me.user);
    setIsSuperAdmin(!!me.is_super_admin);
    setPermissions(me.permissions ?? []);
  };

  // Rehidrata al cargar la app si hay token guardado (o si estamos en modo mock).
  useEffect(() => {
    if (MOCK) {
      hydrate().finally(() => setLoading(false));
      return;
    }
    if (!getToken()) {
      setLoading(false);
      return;
    }
    hydrate()
      .catch(() => clearToken()) // token muerto → el interceptor 401 ya redirige
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string, remember = true) => {
    const { access_token } = await api.login(email, password);
    setToken(access_token, remember);
    await hydrate();
  };

  const logout = () => {
    clearToken();
    setUser(null);
    setIsSuperAdmin(false);
    setPermissions([]);
  };

  const can = (permission: string) => hasPermission(isSuperAdmin, permissions, permission);

  return (
    <AuthContext.Provider value={{ user, isSuperAdmin, permissions, loading, login, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}

/** Hook para gatear acciones: const canMerge = useCan('publications:merge'). */
export function useCan(permission: string): boolean {
  return useAuth().can(permission);
}

/** Muestra children solo si el usuario tiene el permiso. */
export function Can({ permission, children }: { permission: string; children: ReactNode }) {
  return useCan(permission) ? <>{children}</> : null;
}

/** Guard de rutas privadas: sin token → /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg">
        <Spinner size="lg" />
      </div>
    );
  }
  // user solo se llena tras un /auth/me válido (o el mock); si está vacío → a login.
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}
