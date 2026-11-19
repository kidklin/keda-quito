import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import MapView, { Callout, Marker } from "react-native-maps";
import { supabase } from "../../../../core/supabase/supabaseClient";
import type { Estacion } from "../../domain/entities/Estacion";
import { SupabaseEstacionRepository } from "../../infrastructure/repositories/SupabaseEstacionRepository";

interface Unidad {
  id: string;
  numero_unidad: string;
  latitud: number;
  longitud: number;
  activa: boolean;
}

// Calcula la distancia en metros entre dos coordenadas GPS
function calcularDistanciaMetros(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Radio de la Tierra en metros
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) *
      Math.cos(lat2 * rad) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function MapaEstacionesScreen() {
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function cargarDatos() {
      try {
        const repo = new SupabaseEstacionRepository();
        const listaEstaciones = await repo.obtenerTodas();
        setEstaciones(listaEstaciones);

        const { data: listaUnidades } = await supabase
          .from("unidades")
          .select("*")
          .eq("activa", true);

        setUnidades(listaUnidades ?? []);
      } catch (error) {
        console.error(error);
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, []);

  // Revisa si alguna unidad activa está a menos de 500 metros de la estación
  const tieneEcoviaCerca = (estacion: Estacion): boolean => {
    return unidades.some(
      (bus) =>
        calcularDistanciaMetros(
          estacion.latitud,
          estacion.longitud,
          bus.latitud,
          bus.longitud
        ) < 500
    );
  };

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Cargando mapa de la Ecovía...</Text>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <MapView
        style={styles.mapa}
        initialRegion={{
          latitude: -0.2201, // Sector La Marín, Quito
          longitude: -78.5123,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {estaciones.map((estacion) => {
          const cerca = tieneEcoviaCerca(estacion);

          return (
            <Marker
              key={estacion.id}
              coordinate={{
                latitude: estacion.latitud,
                longitude: estacion.longitud,
              }}
              pinColor={estacion.disponible ? "green" : "red"}
            >
              <Callout>
                <View style={styles.globo}>
                  <Text style={styles.titulo}>
                    Parada #{estacion.orden}: {estacion.nombre}
                  </Text>
                  <Text>
                    Estado: {estacion.disponible ? "Disponible" : "No disponible"}
                  </Text>
                  {cerca && (
                    <Text style={styles.alertaCerca}>Ecovía cerca</Text>
                  )}
                </View>
              </Callout>
            </Marker>
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1 },
  mapa: { width: "100%", height: "100%" },
  centrado: { flex: 1, justifyContent: "center", alignItems: "center" },
  globo: { padding: 6, minWidth: 160 },
  titulo: { fontWeight: "bold", marginBottom: 4 },
  alertaCerca: {
    marginTop: 4,
    color: "#0f766e",
    fontWeight: "bold",
  },
});