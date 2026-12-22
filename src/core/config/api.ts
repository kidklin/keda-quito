import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * URL pública del backend que se usa por defecto en la app instalada.
 *
 * - En builds de EAS (APK) no se sube el archivo .env, así que se usa esta URL.
 * - Se puede sobreescribir en tiempo de compilación con EXPO_PUBLIC_API_URL
 *   (útil solo para desarrollo local con la IP de tu Wi-Fi).
 * - También se puede cambiar en tiempo de ejecución desde
 *   Configuración → Servidor, sin reconstruir el APK.
 */
export const DEFAULT_API_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'https://keda-quito-backend.onrender.com/api'
).replace(/\/+$/, '');

const STORAGE_KEY = 'keda_api_url';

let urlEnMemoria: string | null = null;
let cargada = false;

/** Acepta "mi-servidor.com", "https://mi-servidor.com" o ".../api" y lo normaliza. */
export function normalizarApiUrl(url: string): string {
  let limpia = url.trim();
  if (!limpia) return '';

  if (!/^https?:\/\//i.test(limpia)) {
    limpia = limpia.includes('localhost') || /^\d+\.\d+\.\d+\.\d+/.test(limpia)
      ? `http://${limpia}`
      : `https://${limpia}`;
  }

  limpia = limpia.replace(/\/+$/, '');
  if (!/\/api$/i.test(limpia)) {
    limpia = `${limpia}/api`;
  }
  return limpia;
}

export async function getApiUrl(): Promise<string> {
  if (!cargada) {
    try {
      const guardada = await AsyncStorage.getItem(STORAGE_KEY);
      urlEnMemoria = guardada ? normalizarApiUrl(guardada) : DEFAULT_API_URL;
    } catch {
      urlEnMemoria = DEFAULT_API_URL;
    }
    cargada = true;
  }
  return urlEnMemoria || DEFAULT_API_URL;
}

export async function setApiUrl(url: string): Promise<string> {
  const normalizada = normalizarApiUrl(url);
  if (!normalizada) {
    throw new Error('La URL del servidor no puede estar vacía.');
  }
  await AsyncStorage.setItem(STORAGE_KEY, normalizada);
  urlEnMemoria = normalizada;
  cargada = true;
  return normalizada;
}

export async function resetApiUrl(): Promise<string> {
  await AsyncStorage.removeItem(STORAGE_KEY);
  urlEnMemoria = null;
  cargada = false;
  return getApiUrl();
}

export async function probarConexion(
  url: string
): Promise<{ ok: boolean; mensaje: string }> {
  const normalizada = normalizarApiUrl(url);
  if (!normalizada) {
    return { ok: false, mensaje: 'Escribe una URL válida.' };
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 10000);

  try {
    const respuesta = await fetch(`${normalizada}/health/`, {
      method: 'GET',
      signal: controlador.signal,
    });
    if (respuesta.ok) {
      return { ok: true, mensaje: 'Conectado al servidor correctamente.' };
    }
    return {
      ok: false,
      mensaje: `El servidor respondió con error ${respuesta.status}.`,
    };
  } catch {
    return {
      ok: false,
      mensaje: 'No se pudo conectar. Revisa la URL o tu conexión a internet.',
    };
  } finally {
    clearTimeout(temporizador);
  }
}
