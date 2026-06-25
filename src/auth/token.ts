// Almacenamiento del JWT. localStorage = "recordar sesión"; sessionStorage = solo esta pestaña.
// ponytail: dos storages en vez de un módulo de sesión; sube a cookie httpOnly solo si el backend lo expone.
const KEY = 'metrik_token';

export function getToken(): string | null {
  return localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);
}

export function setToken(token: string, remember: boolean): void {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
}
