import { supabase } from "../../../../core/supabase/supabaseClient";
import type { Estacion } from "../../domain/entities/Estacion";
import type { EstacionRepository } from "../../domain/ports/EstacionRepository";

export class SupabaseEstacionRepository implements EstacionRepository {
  async obtenerTodas(): Promise<Estacion[]> {
    const { data, error } = await supabase
      .from("estaciones")
      .select("*")
      .order("orden", { ascending: true });

    if (error) {
      throw new Error(`Error al obtener las estaciones: ${error.message}`);
    }

    return data ?? [];
  }

  async obtenerPorId(id: string): Promise<Estacion | null> {
    const { data, error } = await supabase
      .from("estaciones")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return null;
    }

    return data;
  }
}