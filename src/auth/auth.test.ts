import { describe, it, expect, beforeEach } from 'vitest';
import { hasPermission } from './AuthProvider';
import { getToken, setToken, clearToken } from './token';

describe('hasPermission', () => {
  it('super admin puede todo, aunque la lista esté vacía', () => {
    expect(hasPermission(true, [], 'publications:merge')).toBe(true);
  });

  it('usuario normal solo lo que tiene en su lista', () => {
    expect(hasPermission(false, ['authors:read'], 'authors:read')).toBe(true);
    expect(hasPermission(false, ['authors:read'], 'authors:merge')).toBe(false);
  });

  it('falla cerrado sin permisos (estado inicial mientras carga /auth/me)', () => {
    expect(hasPermission(false, [], 'publications:write')).toBe(false);
  });
});

describe('token storage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('remember=true persiste en localStorage; false en sessionStorage', () => {
    setToken('abc', true);
    expect(localStorage.getItem('metrik_token')).toBe('abc');
    expect(getToken()).toBe('abc');

    setToken('xyz', false); // reemplaza y limpia el anterior
    expect(localStorage.getItem('metrik_token')).toBeNull();
    expect(sessionStorage.getItem('metrik_token')).toBe('xyz');
    expect(getToken()).toBe('xyz');
  });

  it('clearToken borra ambos storages', () => {
    setToken('abc', true);
    clearToken();
    expect(getToken()).toBeNull();
  });
});
