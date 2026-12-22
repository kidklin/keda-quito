import { authStorage } from '../../../../core/auth/authStorage';
import { getApiUrl } from '../../../../core/config/api';
import { Estacion } from '../../domain/entities/Estacion';
import { EstacionRepository } from '../../domain/ports/EstacionRepository';

function normalizarEstacion(item: any): Estacion {
  return {
    ...item,
    orden: Number(item.orden),
    latitud: Number(item.latitud),
    longitud: Number(item.longitud),
    disponible: Boolean(item.disponible),
  };
}

export class ApiEstacionRepository implements EstacionRepository {
  async obtenerPorId(id: string): Promise<Estacion | null> {
    const { token } = await authStorage.obtenerSesion();
    if (!token) return null;

    const API_URL = await getApiUrl();
    const response = await fetch(`${API_URL}/estaciones/${id}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) return null;
    const data = await response.json();
    return normalizarEstacion(data);
  }

  async obtenerTodas(): Promise<Estacion[]> {
    const { token } = await authStorage.obtenerSesion();
    if (!token) return [];

    const API_URL = await getApiUrl();
    const response = await fetch(`${API_URL}/estaciones/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Error al obtener las estaciones: ${response.status}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data.map(normalizarEstacion) : [];
  }

  async crear(nueva: {
    nombre: string;
    orden: number;
    latitud: number;
    longitud: number;
    disponible: boolean;
  }) {
    const { token } = await authStorage.obtenerSesion();
    const API_URL = await getApiUrl();
    const response = await fetch(`${API_URL}/estaciones/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(nueva),
    });

    if (!response.ok) {
      throw new Error('No se pudo crear la parada');
    }
    const data = await response.json();
    return normalizarEstacion(data);
  }

  async eliminar(id: string) {
    const { token } = await authStorage.obtenerSesion();
    const API_URL = await getApiUrl();
    const response = await fetch(`${API_URL}/estaciones/${id}/`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('No se pudo eliminar la parada');
    }
  }
}