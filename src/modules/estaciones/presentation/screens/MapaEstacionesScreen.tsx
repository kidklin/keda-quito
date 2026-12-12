import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Callout, Marker } from "react-native-maps";
import { authStorage } from "../../../../core/auth/authStorage";
import { perifericosService } from "../../../../core/hardware/perifericosService";
import type { Estacion } from "../../domain/entities/Estacion";
import { ApiEstacionRepository } from "../../infrastructure/repositories/ApiEstacionRepository";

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
  const [estacionSeleccionada, setEstacionSeleccionada] =
    useState<Estacion | null>(null);

  useEffect(() => {
    async function cargarDatos() {
      try {
        const repo = new ApiEstacionRepository();
        const listaEstaciones = await repo.obtenerTodas();
        setEstaciones(listaEstaciones);

        const token = await authStorage.obtenerSesion();
        const respUnidades = await fetch(
          `${process.env.EXPO_PUBLIC_API_URL}/unidades/`,
          {
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : undefined,
          }
        );
        const listaUnidades = respUnidades.ok ? await respUnidades.json() : [];
        setUnidades(listaUnidades);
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
        onPress={() => setEstacionSeleccionada(null)}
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
              onPress={() => {
                perifericosService.vibrarImpacto();
                setEstacionSeleccionada(estacion);
              }}
            >
              <Callout>
                <View style={styles.globo}>
                  <Text style={styles.titulo}>
                    Parada #{estacion.orden}: {estacion.nombre}
                  </Text>
                  <Text>
                    Estado:{" "}
                    {estacion.disponible ? "Disponible" : "No disponible"}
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

      {estacionSeleccionada && (
        <View style={styles.tarjetaInferior}>
          <View style={styles.tarjetaHeader}>
            <Text style={styles.tarjetaTitulo}>
              Parada #{estacionSeleccionada.orden}: {estacionSeleccionada.nombre}
            </Text>
            <TouchableOpacity onPress={() => setEstacionSeleccionada(null)}>
              <Text style={styles.cerrarTexto}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.tarjetaSubtitulo}>
            Estado:{" "}
            {estacionSeleccionada.disponible ? "Disponible" : "No disponible"}
            {tieneEcoviaCerca(estacionSeleccionada)
              ? " • 🚌 Unidad a menos de 500m"
              : ""}
          </Text>

          <View style={styles.filaBotones}>
            <TouchableOpacity
              style={[styles.boton, styles.botonNotificar]}
              onPress={() =>
                perifericosService.enviarNotificacionArribo(
                  estacionSeleccionada.nombre
                )
              }
            >
              <Text style={styles.textoBoton}>🔔 Avisar Llegada</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.boton, styles.botonCompartir]}
              onPress={() =>
                perifericosService.compartirEstacion(
                  estacionSeleccionada.nombre,
                  estacionSeleccionada.orden,
                  estacionSeleccionada.latitud,
                  estacionSeleccionada.longitud
                )
              }
            >
              <Text style={styles.textoBoton}>📤 Compartir</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
  tarjetaInferior: {
    position: "absolute",
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  tarjetaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  tarjetaTitulo: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E3A8A",
    flex: 1,
  },
  cerrarTexto: {
    fontSize: 18,
    color: "#64748B",
    paddingLeft: 8,
  },
  tarjetaSubtitulo: {
    fontSize: 13,
    color: "#475569",
    marginBottom: 12,
  },
  filaBotones: {
    flexDirection: "row",
    gap: 10,
  },
  boton: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: "center",
  },
  botonNotificar: {
    backgroundColor: "#059669",
  },
  botonCompartir: {
    backgroundColor: "#2563EB",
  },
  textoBoton: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
});