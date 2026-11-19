import type { Estacion } from "../entities/Estacion";

export interface EstacionRepository {
  obtenerTodas(): Promise<Estacion[]>;
  obtenerPorId(id: string): Promise<Estacion | null>;
}