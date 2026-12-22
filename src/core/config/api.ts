import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * URL del backend que usa la app.
 *
 * No depende de EXPO_PUBLIC_API_URL ni de archivos .env: la URL se obtiene en
 * este orden:
 *   1. La que el usuario guardó manualmente en Configuración → Servidor.
 *   2. La que se publica en backend-url.json del repo de GitHub (se puede
 *      cambiar sin reconstruir el APK).
 *   3. La URL por defecto (Render).
 */
export const DEFAULT_API_URL = 'https://keda-quito-backend.onrender.com/api';

const REMOTE_CONFIG_URL =
  'https://raw.githubusercontent.com/kidklin/keda-quito/main/backend-url.json';

const STORAGE_KEY = 'keda_api_url';
const REMOTE_CACHE_KEY = 'keda_api_url_remota';

let urlEnMemoria: string | null = null;
let promesaCarga: Promise<string> | null = null;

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

async function cargarApiUrl(): Promise<string> {
  let url = DEFAULT_API_URL;

  try {
    const guardada = await AsyncStorage.getItem(STORAGE_KEY);
    if (guardada) {
      return normalizarApiUrl(guardada) || DEFAULT_API_URL;
    }

    const cache = await AsyncStorage.getItem(REMOTE_CACHE_KEY);
    if (cache) {
      url = normalizarApiUrl(cache) || DEFAULT_API_URL;
    }
  } catch {
    // Si falla el almacenamiento usamos la URL por defecto.
  }

  // Intentar leer la URL pública actual desde GitHub (sin reconstruir el APK).
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 4000);
  try {
    const respuesta = await fetch(`${REMOTE_CONFIG_URL}?t=${Date.now()}`, {
      method: 'GET',
      signal: controlador.signal,
    });
    if (respuesta.ok) {
      const data = await respuesta.json();
      if (data && typeof data.apiUrl === 'string' && data.apiUrl.trim()) {
        const remota = normalizarApiUrl(data.apiUrl);
        if (remota) {
          url = remota;
          await AsyncStorage.setItem(REMOTE_CACHE_KEY, remota);
        }
      }
    }
  } catch {
    // Sin internet o GitHub no disponible: usamos la última URL conocida.
  } finally {
    clearTimeout(temporizador);
  }

  return url;
}

export async function getApiUrl(): Promise<string> {
  if (urlEnMemoria) return urlEnMemoria;

  if (!promesaCarga) {
    promesaCarga = cargarApiUrl()
      .then((url) => {
        urlEnMemoria = url;
        return url;
      })
      .finally(() => {
        promesaCarga = null;
      });
  }
  return promesaCarga;
}

export async function setApiUrl(url: string): Promise<string> {
  const normalizada = normalizarApiUrl(url);
  if (!normalizada) {
    throw new Error('La URL del servidor no puede estar vacía.');
  }
  await AsyncStorage.setItem(STORAGE_KEY, normalizada);
  urlEnMemoria = normalizada;
  return normalizada;
}

export async function resetApiUrl(): Promise<string> {
  await AsyncStorage.removeItem(STORAGE_KEY);
  await AsyncStorage.removeItem(REMOTE_CACHE_KEY);
  urlEnMemoria = null;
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
