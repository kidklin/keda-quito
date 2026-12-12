import AsyncStorage from '@react-native-async-storage/async-storage';
import { Estacion } from '../../domain/entities/Estacion';
import { EstacionRepository } from '../../domain/ports/EstacionRepository';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.100.22:8000/api';

export class ApiEstacionRepository implements EstacionRepository {
  obtenerPorId(id: string): Promise<Estacion | null> {
    throw new Error('Method not implemented.');
  }

  async obtenerTodas(): Promise<Estacion[]> {
    const token = await AsyncStorage.getItem('auth_token');
    if (!token) return [];

    const response = await fetch(`${API_URL}/estaciones/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Error al obtener las estaciones: ${response.status}`);
    }

    const data = await response.json();
    return data ?? [];
  }

  async crear(nueva: {
    nombre: string;
    orden: number;
    latitud: number;
    longitud: number;
    disponible: boolean;
  }) {
    const token = await AsyncStorage.getItem('auth_token');
    const response = await fetch(`${API_URL}/estaciones/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`,
      },
      body: JSON.stringify(nueva),
    });

    if (!response.ok) {
      throw new Error('No se pudo crear la parada');
    }
    return await response.json();
  }

  async eliminar(id: string) {
    const token = await AsyncStorage.getItem('auth_token');
    const response = await fetch(`${API_URL}/estaciones/${id}/`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Token ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('No se pudo eliminar la parada');
    }
  }
}