import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "../../../../constants/Colors";
import { authStorage } from "../../../../core/auth/authStorage";
import { getApiUrl } from "../../../../core/config/api";
import { perifericosService } from "../../../../core/hardware/perifericosService";
import type { Estacion } from "../../domain/entities/Estacion";
import { ApiEstacionRepository } from "../../infrastructure/repositories/ApiEstacionRepository";
import { Callout, MapView, Marker, Polyline, type MapViewRef } from "../components/MapaComponentes";

interface Unidad {
  id: number | string;
  numero_unidad: string;
  latitud: number;
  longitud: number;
  activa: boolean;
}

interface UnidadEnRuta extends Unidad {
  indiceTramo: number; // Índice de la estación actual en la ruta ordenada
  progresoTramo: number; // 0.0 a 1.0 entre estación actual y siguiente
  direccion: 1 | -1; // 1 = Ida, -1 = Vuelta
}

interface InfoLlegada {
  unidad: UnidadEnRuta;
  distanciaMetros: number;
  minutosEstimados: number;
}

function calcularDistanciaMetros(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3;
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

// Velocidad promedio comercial de la Ecovía (~22 km/h ≈ 366 m/min)
const VELOCIDAD_METROS_POR_MINUTO = 366;

export function MapaEstacionesScreen() {
  const mapRef = useRef<MapViewRef | null>(null);
  const alertaMostradaRef = useRef(false);
  const yaCentroEnUsuarioRef = useRef(false);

  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [unidadesEnRuta, setUnidadesEnRuta] = useState<UnidadEnRuta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [estacionSeleccionada, setEstacionSeleccionada] =
    useState<Estacion | null>(null);
  const [ubicacionUsuario, setUbicacionUsuario] =
    useState<Location.LocationObjectCoords | null>(null);
  const [gpsApagado, setGpsApagado] = useState(false);

  const centrarSiEsPrimeraVez = (coords: Location.LocationObjectCoords) => {
    if (!yaCentroEnUsuarioRef.current && mapRef.current) {
      yaCentroEnUsuarioRef.current = true;
      mapRef.current.animateToRegion(
        {
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        600
      );
    }
  };

  const verificarYActivarGps = async (mostrarModal = true): Promise<boolean> => {
    const servicioActivo = await Location.hasServicesEnabledAsync();

    if (!servicioActivo) {
      setGpsApagado(true);
      setUbicacionUsuario(null);

      if (mostrarModal && !alertaMostradaRef.current) {
        alertaMostradaRef.current = true;
        Alert.alert(
          "GPS apagado",
          "Para ver tu ubicación en tiempo real y el tiempo de llegada de las unidades a tu parada, enciende el GPS de tu celular.",
          [
            {
              text: "Cancelar",
              style: "cancel",
              onPress: () => {
                alertaMostradaRef.current = false;
              },
            },
            {
              text: "Encender GPS",
              onPress: async () => {
                alertaMostradaRef.current = false;
                try {
                  if (Platform.OS === "android") {
                    await Location.enableNetworkProviderAsync();
                    const ahoraActivo = await Location.hasServicesEnabledAsync();
                    setGpsApagado(!ahoraActivo);
                  } else {
                    await Linking.openSettings();
                  }
                } catch {
                  await Linking.openSettings();
                }
              },
            },
          ]
        );
      }
      return false;
    }

    setGpsApagado(false);
    alertaMostradaRef.current = false;
    return true;
  };

  // 1. GPS en tiempo real del usuario
  useEffect(() => {
    let suscripcionGps: Location.LocationSubscription | null = null;
    let vigilanteGps: ReturnType<typeof setInterval> | null = null;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setGpsApagado(true);
        Alert.alert(
          "Permiso de ubicación requerido",
          "Activa el permiso de ubicación para detectar tu parada más cercana.",
          [
            { text: "Cerrar", style: "cancel" },
            { text: "Ir a Ajustes", onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }

      const encendido = await verificarYActivarGps(true);
      if (encendido) {
        try {
          const posicionInicial = await Location.getCurrentPositionAsync({});
          setUbicacionUsuario(posicionInicial.coords);
          centrarSiEsPrimeraVez(posicionInicial.coords);
        } catch {}
      }

      suscripcionGps = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 3000,
          distanceInterval: 5,
        },
        (nuevaUbicacion) => {
          setGpsApagado(false);
          setUbicacionUsuario(nuevaUbicacion.coords);
          centrarSiEsPrimeraVez(nuevaUbicacion.coords);
        }
      );

      vigilanteGps = setInterval(() => {
        verificarYActivarGps(true);
      }, 5000);
    })();

    return () => {
      if (suscripcionGps) suscripcionGps.remove();
      if (vigilanteGps) clearInterval(vigilanteGps);
    };
  }, []);

  // 2. Cargar estaciones y unidades activas desde Django
  useEffect(() => {
    let activo = true;

    async function inicializarDatos() {
      try {
        const repo = new ApiEstacionRepository();
        const listaEstaciones = await repo.obtenerTodas();
        const ordenadas = [...listaEstaciones].sort((a, b) => a.orden - b.orden);

        const sesion = await authStorage.obtenerSesion();
        const API_URL = await getApiUrl();
        const respUnidades = await fetch(
          `${API_URL}/unidades/`,
          {
            headers: sesion?.token
              ? { Authorization: `Bearer ${sesion.token}` }
              : undefined,
          }
        );

        const listaUnidades: Unidad[] = respUnidades.ok
          ? await respUnidades.json()
          : [];
        const activas = listaUnidades.filter((u) => u.activa !== false);

        if (!activo) return;
        setEstaciones(ordenadas);

        // Ubica cada unidad activa en un punto distinto de la línea naranja (ida y vuelta)
        if (ordenadas.length >= 2) {
          const totalTramos = ordenadas.length - 1;
          const inicializadas: UnidadEnRuta[] = activas.map((u, idx) => {
            const indiceTramo = idx % totalTramos;
            const direccion: 1 | -1 = idx % 2 === 0 ? 1 : -1;
            const tramoAjustado =
              direccion === -1 && indiceTramo === 0 ? totalTramos : indiceTramo;

            return {
              ...u,
              latitud: ordenadas[tramoAjustado].latitud,
              longitud: ordenadas[tramoAjustado].longitud,
              indiceTramo: tramoAjustado,
              progresoTramo: 0,
              direccion,
            };
          });
          setUnidadesEnRuta(inicializadas);
        } else {
          setUnidadesEnRuta(
            activas.map((u) => ({
              ...u,
              indiceTramo: 0,
              progresoTramo: 0,
              direccion: 1,
            }))
          );
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (activo) setCargando(false);
      }
    }

    inicializarDatos();
    return () => {
      activo = false;
    };
  }, []);

  // 3. Desplazar todas las unidades por toda la línea naranja en sentido de ida y vuelta
  useEffect(() => {
    if (estaciones.length < 2 || unidadesEnRuta.length === 0) return;

    const intervalo = setInterval(() => {
      setUnidadesEnRuta((prevUnidades) =>
        prevUnidades.map((bus) => {
          let { indiceTramo, progresoTramo, direccion } = bus;

          // Asegura límites válidos
          if (direccion === 1 && indiceTramo >= estaciones.length - 1) {
            indiceTramo = estaciones.length - 1;
            direccion = -1;
          } else if (direccion === -1 && indiceTramo <= 0) {
            indiceTramo = 0;
            direccion = 1;
          }

          // Avanza un 8% del tramo cada segundo para movimiento fluido sobre la línea naranja
          progresoTramo += 0.08;

          if (progresoTramo >= 1) {
            progresoTramo = 0;
            indiceTramo += direccion;

            // Al llegar a un extremo de la ruta, invierte el sentido (ida <-> vuelta)
            if (indiceTramo >= estaciones.length - 1) {
              indiceTramo = estaciones.length - 1;
              direccion = -1;
            } else if (indiceTramo <= 0) {
              indiceTramo = 0;
              direccion = 1;
            }
          }

          const origen = estaciones[indiceTramo];
          const destino =
            estaciones[
              Math.min(
                estaciones.length - 1,
                Math.max(0, indiceTramo + direccion)
              )
            ];

          const nuevaLat =
            origen.latitud + (destino.latitud - origen.latitud) * progresoTramo;
          const nuevaLng =
            origen.longitud +
            (destino.longitud - origen.longitud) * progresoTramo;

          return {
            ...bus,
            latitud: nuevaLat,
            longitud: nuevaLng,
            indiceTramo,
            progresoTramo,
            direccion,
          };
        })
      );
    }, 1000);

    return () => clearInterval(intervalo);
  }, [estaciones, unidadesEnRuta.length]);

  // Encuentra la estación más cercana a la ubicación actual del usuario
  const obtenerParadaDelUsuario = (): {
    estacion: Estacion;
    distanciaUsuario: number;
  } | null => {
    if (!ubicacionUsuario || estaciones.length === 0) return null;

    let masCercana = estaciones[0];
    let menorDistancia = calcularDistanciaMetros(
      ubicacionUsuario.latitude,
      ubicacionUsuario.longitude,
      estaciones[0].latitud,
      estaciones[0].longitud
    );

    for (const est of estaciones) {
      const d = calcularDistanciaMetros(
        ubicacionUsuario.latitude,
        ubicacionUsuario.longitude,
        est.latitud,
        est.longitud
      );
      if (d < menorDistancia) {
        menorDistancia = d;
        masCercana = est;
      }
    }

    return {
      estacion: masCercana,
      distanciaUsuario: Math.round(menorDistancia),
    };
  };

  // Calcula la distancia siguiendo la ruta naranja y el tiempo aproximado de TODAS las unidades
  const calcularTiemposTodasLasUnidades = (
    estacionObjetivo: Estacion
  ): InfoLlegada[] => {
    if (unidadesEnRuta.length === 0 || estaciones.length === 0) return [];

    const idxObjetivo = estaciones.findIndex(
      (e) => e.id === estacionObjetivo.id
    );

    const lista = unidadesEnRuta.map((bus) => {
      // Distancia directa + ajuste según si va de ida o vuelta hacia esa parada
      let distancia = calcularDistanciaMetros(
        bus.latitud,
        bus.longitud,
        estacionObjetivo.latitud,
        estacionObjetivo.longitud
      );

      // Si el bus ya pasó la parada en su sentido actual, suma el tramo hasta el retorno
      if (idxObjetivo !== -1) {
        const yaPasoEnIda = bus.direccion === 1 && bus.indiceTramo > idxObjetivo;
        const yaPasoEnVuelta =
          bus.direccion === -1 && bus.indiceTramo < idxObjetivo;

        if (yaPasoEnIda) {
          const ultima = estaciones[estaciones.length - 1];
          distancia =
            calcularDistanciaMetros(
              bus.latitud,
              bus.longitud,
              ultima.latitud,
              ultima.longitud
            ) +
            calcularDistanciaMetros(
              ultima.latitud,
              ultima.longitud,
              estacionObjetivo.latitud,
              estacionObjetivo.longitud
            );
        } else if (yaPasoEnVuelta) {
          const primera = estaciones[0];
          distancia =
            calcularDistanciaMetros(
              bus.latitud,
              bus.longitud,
              primera.latitud,
              primera.longitud
            ) +
            calcularDistanciaMetros(
              primera.latitud,
              primera.longitud,
              estacionObjetivo.latitud,
              estacionObjetivo.longitud
            );
        }
      }

      const distanciaRedondeada = Math.round(distancia);
      const minutos = Math.max(
        1,
        Math.round(distanciaRedondeada / VELOCIDAD_METROS_POR_MINUTO)
      );

      return {
        unidad: bus,
        distanciaMetros: distanciaRedondeada,
        minutosEstimados: minutos,
      };
    });

    // Ordena de la unidad más próxima a llegar a la más lejana
    return lista.sort((a, b) => a.distanciaMetros - b.distanciaMetros);
  };

  const tieneEcoviaCerca = (estacion: Estacion): boolean => {
    return unidadesEnRuta.some(
      (bus) =>
        calcularDistanciaMetros(
          estacion.latitud,
          estacion.longitud,
          bus.latitud,
          bus.longitud
        ) < 500
    );
  };

  const manejarBotonUbicacion = async () => {
    const encendido = await verificarYActivarGps(true);
    if (!encendido || !ubicacionUsuario || !mapRef.current) return;

    mapRef.current.animateToRegion(
      {
        latitude: ubicacionUsuario.latitude,
        longitude: ubicacionUsuario.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },
      600
    );
  };

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.textoCargando}>Cargando mapa de la Ecovía...</Text>
      </View>
    );
  }

  const coordenadasRuta = estaciones.map((e) => ({
    latitude: e.latitud,
    longitude: e.longitud,
  }));

  const paradaActualUsuario = obtenerParadaDelUsuario();
  const paradaActivaTarjeta =
    estacionSeleccionada || paradaActualUsuario?.estacion || estaciones[0] || null;
  const tiemposUnidades = paradaActivaTarjeta
    ? calcularTiemposTodasLasUnidades(paradaActivaTarjeta)
    : [];

  return (
    <View style={styles.contenedor}>
      <MapView
        ref={mapRef}
        style={styles.mapa}
        showsUserLocation={!gpsApagado}
        showsMyLocationButton={false}
        initialRegion={{
          latitude: -0.2201,
          longitude: -78.5123,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        onPress={() => setEstacionSeleccionada(null)}
      >
        {/* Línea naranja de la ruta */}
        {coordenadasRuta.length > 1 && (
          <Polyline
            coordinates={coordenadasRuta}
            strokeColor={Colors.accent}
            strokeWidth={5}
          />
        )}

        {/* Paradas / Estaciones colores */}
        {estaciones.map((estacion) => {
          const cerca = tieneEcoviaCerca(estacion);

          return (
            <Marker
              key={`est-${estacion.id}`}
              coordinate={{
                latitude: estacion.latitud,
                longitude: estacion.longitud,
              }}
              pinColor={estacion.disponible ? Colors.accent : undefined}
              tracksViewChanges={false}
              onPress={() => {
                perifericosService.vibrarImpacto();
                setEstacionSeleccionada(estacion);
              }}
            >
              {/* Si está cerrada, dibuja un pin gris sólido personalizado */}
              {!estacion.disponible && (
                <Ionicons name="location" size={38} color="#6B7280" />
              )}

              <Callout>
                <View style={styles.globo}>
                  <Text style={styles.titulo}>
                    Parada #{estacion.orden}: {estacion.nombre}
                  </Text>
                  <Text style={{ color: Colors.textMuted, fontSize: 12 }}>
                    Estado:{" "}
                    {estacion.disponible ? "Disponible" : "No disponible"}
                  </Text>
                  {cerca && (
                    <Text style={styles.alertaCerca}>● Ecovía cerca</Text>
                  )}
                </View>
              </Callout>
            </Marker>
          );
        })}

        {/* Busesitos desplazándose de ida y vuelta sobre toda la línea naranja */}
        {unidadesEnRuta.map((bus) => (
          <Marker
            key={`bus-${bus.id}`}
            coordinate={{
              latitude: bus.latitud,
              longitude: bus.longitud,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
            tracksViewChanges={false}
          >
            <View style={styles.busMarker}>
              <Ionicons name="bus" size={18} color={Colors.accent} />
            </View>
            <Callout>
              <View style={styles.globo}>
                <Text style={styles.titulo}>Unidad {bus.numero_unidad}</Text>
                <Text
                  style={{
                    color: Colors.success,
                    fontWeight: "700",
                    fontSize: 12,
                  }}
                >
                  ● Sentido {bus.direccion === 1 ? "Ida →" : "← Vuelta"}
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* Indicador superior de unidades activas */}
      <View style={styles.pillUnidades}>
        <View style={styles.puntoVerde} />
        <Text style={styles.pillTexto}>
          {unidadesEnRuta.length}{" "}
          {unidadesEnRuta.length === 1 ? "unidad activa" : "unidades activas"}
        </Text>
      </View>

      {/* Botón flotante para centrar en el usuario o encender GPS */}
      <TouchableOpacity
        style={[styles.btnUbicacion, gpsApagado && styles.btnUbicacionApagado]}
        onPress={manejarBotonUbicacion}
        activeOpacity={0.85}
      >
        <Ionicons
          name={gpsApagado ? "location-outline" : "locate"}
          size={24}
          color={gpsApagado ? "#FFFFFF" : Colors.accent}
        />
      </TouchableOpacity>

      {/* Banner si el GPS está apagado */}
      {gpsApagado && (
        <TouchableOpacity
          style={styles.bannerGps}
          onPress={() => verificarYActivarGps(true)}
          activeOpacity={0.9}
        >
          <Ionicons
            name="warning"
            size={20}
            color="#FFFFFF"
            style={{ marginRight: 10 }}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerGpsTitulo}>GPS del celular apagado</Text>
            <Text style={styles.bannerGpsSub}>
              Toca aquí para encender tu ubicación y detectar tu parada.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      {/* Tarjeta inferior: Muestra el tiempo de TODAS las unidades hacia tu parada o la seleccionada */}
      {paradaActivaTarjeta && (
        <View style={styles.tarjetaInferior}>
          <View style={styles.tarjetaHeader}>
            <View style={styles.badgeParada}>
              <Text style={styles.badgeParadaText}>
                #{paradaActivaTarjeta.orden}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.etiquetaTuParada}>
                {estacionSeleccionada
                  ? "PARADA SELECCIONADA"
                  : paradaActualUsuario
                  ? `TU PARADA MÁS CERCANA (${paradaActualUsuario.distanciaUsuario} m)`
                  : "PARADA DE REFERENCIA"}
              </Text>
              <Text style={styles.tarjetaTitulo} numberOfLines={1}>
                {paradaActivaTarjeta.nombre}
              </Text>
            </View>
            {estacionSeleccionada && (
              <TouchableOpacity onPress={() => setEstacionSeleccionada(null)}>
                <Ionicons
                  name="close-circle"
                  size={24}
                  color={Colors.textMuted}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* Lista con el tiempo aproximado de TODAS las unidades */}
          {tiemposUnidades.length > 0 ? (
            <ScrollView
              style={styles.listaUnidadesScroll}
              nestedScrollEnabled={true}
            >
              {tiemposUnidades.map((item, idx) => (
                <View
                  key={`eta-${item.unidad.id}`}
                  style={[
                    styles.etaBox,
                    idx === 0 && styles.etaBoxProxima,
                  ]}
                >
                  <Ionicons
                    name="bus"
                    size={20}
                    color={idx === 0 ? Colors.accent : "#FFFFFF"}
                  />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.etaTitulo}>
                      Unidad {item.unidad.numero_unidad}{" "}
                      <Text style={styles.etaSentido}>
                        ({item.unidad.direccion === 1 ? "Ida →" : "← Vuelta"})
                      </Text>
                    </Text>
                    <Text style={styles.etaDetalle}>
                      {idx === 0 ? "Más próxima • " : ""}A{" "}
                      {item.distanciaMetros} m de la parada
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.etaBadgeTiempo,
                      idx > 0 && styles.etaBadgeSecundaria,
                    ]}
                  >
                    <Text style={styles.etaTiempoNum}>
                      {item.distanciaMetros < 80
                        ? "Llegando"
                        : `~${item.minutosEstimados} min`}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          ) : (
            <Text style={styles.tarjetaSubtitulo}>
              No hay unidades activas circulando en este momento.
            </Text>
          )}

          {/* Botones de acción */}
          <View style={styles.filaBotones}>
            <TouchableOpacity
              style={[styles.boton, styles.botonNotificar]}
              onPress={() =>
                perifericosService.enviarNotificacionArribo(
                  paradaActivaTarjeta.nombre
                )
              }
              activeOpacity={0.85}
            >
              <Ionicons
                name="notifications-outline"
                size={18}
                color="#FFF"
                style={{ marginRight: 6 }}
              />
              <Text style={styles.textoBoton}>Avisar Llegada</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.boton, styles.botonCompartir]}
              onPress={() =>
                perifericosService.compartirEstacion(
                  paradaActivaTarjeta.nombre,
                  paradaActivaTarjeta.orden,
                  paradaActivaTarjeta.latitud,
                  paradaActivaTarjeta.longitud
                )
              }
              activeOpacity={0.85}
            >
              <Ionicons
                name="share-social-outline"
                size={18}
                color="#FFF"
                style={{ marginRight: 6 }}
              />
              <Text style={styles.textoBoton}>Compartir</Text>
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
  centrado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.primary,
  },
  textoCargando: {
    color: "#FFFFFF",
    marginTop: 12,
    fontWeight: "600",
  },
  globo: { padding: 6, minWidth: 160 },
  titulo: { fontWeight: "800", color: Colors.primary, marginBottom: 3 },
  alertaCerca: {
    marginTop: 4,
    color: Colors.accent,
    fontWeight: "800",
    fontSize: 12,
  },
  busMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    borderWidth: 2.5,
    borderColor: Colors.accent,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 5,
  },
  pillUnidades: {
    position: "absolute",
    top: 16,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  puntoVerde: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
    marginRight: 8,
  },
  pillTexto: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  btnUbicacion: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
  btnUbicacionApagado: {
    backgroundColor: "#DC2626",
  },
  bannerGps: {
    position: "absolute",
    top: 72,
    left: 16,
    right: 16,
    backgroundColor: "#DC2626",
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  bannerGpsTitulo: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
  },
  bannerGpsSub: {
    color: "#FEE2E2",
    fontSize: 11,
    marginTop: 1,
  },
  tarjetaInferior: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  tarjetaHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  badgeParada: {
    backgroundColor: Colors.accentSoft,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
    marginRight: 10,
  },
  badgeParadaText: {
    color: Colors.accent,
    fontWeight: "800",
    fontSize: 13,
  },
  etiquetaTuParada: {
    fontSize: 10,
    fontWeight: "800",
    color: Colors.accent,
    letterSpacing: 0.6,
  },
  tarjetaTitulo: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.primary,
  },
  tarjetaSubtitulo: {
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 12,
  },
  listaUnidadesScroll: {
    maxHeight: 145,
    marginBottom: 12,
  },
  etaBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    borderRadius: 14,
    padding: 11,
    marginBottom: 8,
  },
  etaBoxProxima: {
    borderWidth: 1.5,
    borderColor: Colors.accent,
  },
  etaTitulo: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
  etaSentido: {
    color: Colors.accent,
    fontWeight: "700",
    fontSize: 12,
  },
  etaDetalle: {
    color: "#D1D5DB",
    fontSize: 11,
    marginTop: 2,
  },
  etaBadgeTiempo: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
  },
  etaBadgeSecundaria: {
    backgroundColor: "#3D3B5E",
  },
  etaTiempoNum: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 12,
  },
  filaBotones: {
    flexDirection: "row",
    gap: 10,
  },
  boton: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  botonNotificar: {
    backgroundColor: Colors.accent,
  },
  botonCompartir: {
    backgroundColor: Colors.primary,
  },
  textoBoton: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
  },
});