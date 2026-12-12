import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AuthContextType {
  token: string | null;
  username: string | null;
  isAdmin: boolean;
  cargandoAuth: boolean;
  login: (username: string, password: string) => Promise<string | null>;
  registrar: (username: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cargandoAuth, setCargandoAuth] = useState(true);

  useEffect(() => {
    (async () => {
      const savedToken = await AsyncStorage.getItem("auth_token");
      const savedUser = await AsyncStorage.getItem("auth_username");
      const savedAdmin = await AsyncStorage.getItem("auth_is_admin");
      if (savedToken) {
        setToken(savedToken);
        setUsername(savedUser);
        setIsAdmin(savedAdmin === "true");
      }
      setCargandoAuth(false);
    })();
  }, []);

  const guardarSesion = async (data: any) => {
    await AsyncStorage.setItem("auth_token", data.token);
    await AsyncStorage.setItem("auth_username", data.username);
    await AsyncStorage.setItem("auth_is_admin", String(data.is_admin));
    setToken(data.token);
    setUsername(data.username);
    setIsAdmin(Boolean(data.is_admin));
  };

  const login = async (user: string, password: string) => {
    try {
      const resp = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password }),
      });
      const data = await resp.json();
      if (!resp.ok) return data.error || "Error al iniciar sesión";
      await guardarSesion(data);
      return null;
    } catch {
      return "No se pudo conectar con el servidor";
    }
  };

  const registrar = async (user: string, password: string) => {
    try {
      const resp = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/registro/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password }),
      });
      const data = await resp.json();
      if (!resp.ok) return data.error || "Error al registrarse";
      await guardarSesion(data);
      return null;
    } catch {
      return "No se pudo conectar con el servidor";
    }
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(["auth_token", "auth_username", "auth_is_admin"]);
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