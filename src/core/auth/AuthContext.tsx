import React, { createContext, useContext, useEffect, useState } from 'react';
import { getApiUrl } from '../config/api';
import { authStorage } from './authStorage';

interface AuthContextType {
  token: string | null;
  username: string | null;
  isAdmin: boolean;
  cargandoAuth: boolean;
  login: (username: string, password: string) => Promise<string | null>;
  registrar: (username: string, email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [cargandoAuth, setCargandoAuth] = useState<boolean>(true);

  useEffect(() => {
    async function cargarSesion() {
      try {
        const sesion = await authStorage.obtenerSesion();
        if (sesion.token) {
          setToken(sesion.token);
          setUsername(sesion.username);
          setIsAdmin(sesion.isAdmin);
        }
      } catch (e) {
        console.error('Error cargando sesión segura:', e);
      } finally {
        setCargandoAuth(false);
      }
    }
    cargarSesion();
  }, []);

  const login = async (user: string, password: string): Promise<string | null> => {
    try {
      const API_URL = await getApiUrl();
      const response = await fetch(`${API_URL}/usuarios/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        return data.error || 'Usuario o contraseña incorrectos.';
      }

      const adminFlag = Boolean(data.is_admin);
      await authStorage.guardarSesion(data.token, data.username || user, adminFlag);
      setToken(data.token);
      setUsername(data.username || user);
      setIsAdmin(adminFlag);
      return null; // Sin errores
    } catch (error) {
      return 'No se pudo conectar con el servidor.';
    }
  };

  const registrar = async (
    user: string,
    email: string,
    password: string
  ): Promise<string | null> => {
    try {
      const API_URL = await getApiUrl();
      const response = await fetch(`${API_URL}/usuarios/registro/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        return data.error || 'No se pudo registrar el usuario.';
      }

      const adminFlag = Boolean(data.is_admin);
      await authStorage.guardarSesion(data.token, data.username || user, adminFlag);
      setToken(data.token);
      setUsername(data.username || user);
      setIsAdmin(adminFlag);
      return null; // Sin errores
    } catch (error) {
      return 'No se pudo conectar con el servidor.';
    }
  };

  const logout = async () => {
    await authStorage.limpiarSesion();
    setToken(null);
    setUsername(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ token, username, isAdmin, cargandoAuth, login, registrar, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);