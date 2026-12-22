import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../../../core/auth/AuthContext";
import { getApiUrl } from "../../../../core/config/api";

interface Estacion {
  id: number;
  nombre: string;
  orden: number;
  latitud: number;
  longitud: number;
  disponible: boolean;
}

interface Unidad {
  id: number;
  numero_unidad: string;
  latitud: number;
  longitud: number;
  activa: boolean;
}

// Paleta unificada de la app
const NAVY = "#00224D";
const NAVY_SOFT = "#12386B";
const ORANGE = "#FF9538";
const ORANGE_SOFT = "#FFEAD5";
const BG = "#F3F6FA";
const BORDER = "#E5EBF2";
const TEXT_MUTED = "#64748B";
const SUCCESS = "#16A34A";

// Convierte comas a puntos y elimina espacios antes de parsear
function parseCoordenada(valor: string): number {
  const limpio = valor.trim().replace(",", ".");
  return parseFloat(limpio);
}

export function AdminPanelScreen() {
  const { token, isAdmin } = useAuth();
  const [tab, setTab] = useState<"paradas" | "unidades">("paradas");
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Buscadores
  const [busquedaParada, setBusquedaParada] = useState("");
  const [busquedaUnidad, setBusquedaUnidad] = useState("");

  // Campos para NUEVA parada (formulario fijo arriba)
  const [nombre, setNombre] = useState("");
  const [orden, setOrden] = useState("");
  const [latParada, setLatParada] = useState("");
  const [lngParada, setLngParada] = useState("");
  const [disponible, setDisponible] = useState(true);

  // Campos para EDITAR parada (Modal)
  const [modalVisible, setModalVisible] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editOrden, setEditOrden] = useState("");
  const [editLat, setEditLat] = useState("");
  const [editLng, setEditLng] = useState("");
  const [editDisponible, setEditDisponible] = useState(true);

  // Campos para NUEVA unidad (formulario fijo arriba)
  const [numeroUnidad, setNumeroUnidad] = useState("");
  const [latUnidad, setLatUnidad] = useState("");
  const [lngUnidad, setLngUnidad] = useState("");
  const [activa, setActiva] = useState(true);

  // Campos para EDITAR unidad (Modal)
  const [modalUnidadVisible, setModalUnidadVisible] = useState(false);
  const [editUnidadId, setEditUnidadId] = useState<number | null>(null);
  const [editNumeroUnidad, setEditNumeroUnidad] = useState("");
  const [editLatUnidad, setEditLatUnidad] = useState("");
  const [editLngUnidad, setEditLngUnidad] = useState("");
  const [editActiva, setEditActiva] = useState(true);

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const API_URL = await getApiUrl();
      const [resEst, resUni] = await Promise.all([
        fetch(`${API_URL}/estaciones/`, { headers }),
        fetch(`${API_URL}/unidades/`, { headers }),
      ]);
      if (resEst.ok) {
        const listaEst: Estacion[] = await resEst.json();
        setEstaciones(listaEst.sort((a, b) => a.orden - b.orden));
      }
      if (resUni.ok) {
        setUnidades(await resUni.json());
      }
    } catch {
      Alert.alert("Error", "No se pudieron cargar los datos");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      router.replace("/");
      return;
    }
    cargarDatos();
  }, [isAdmin]);

  // Filtros en tiempo real
  const estacionesFiltradas = useMemo(() => {
    const q = busquedaParada.trim().toLowerCase();
    if (!q) return estaciones;
    return estaciones.filter(
      (est) =>
        est.nombre.toLowerCase().includes(q) ||
        String(est.orden).includes(q)
    );
  }, [estaciones, busquedaParada]);

  const unidadesFiltradas = useMemo(() => {
    const q = busquedaUnidad.trim().toLowerCase();
    if (!q) return unidades;
    return unidades.filter((u) =>
      u.numero_unidad.toLowerCase().includes(q)
    );
  }, [unidades, busquedaUnidad]);

  // --- PARADAS ---
  const abrirModalEdicion = (est: Estacion) => {
    setEditandoId(est.id);
    setEditNombre(est.nombre);
    setEditOrden(String(est.orden));
    setEditLat(String(est.latitud));
    setEditLng(String(est.longitud));
    setEditDisponible(est.disponible);
    setModalVisible(true);
  };

  const cerrarModalEdicion = () => {
    setModalVisible(false);
    setEditandoId(null);
  };

  const crearParada = async () => {
    if (guardando) return;

    if (!nombre.trim() || !orden.trim() || !latParada.trim() || !lngParada.trim()) {
      Alert.alert("Campos incompletos", "Completa nombre, orden, latitud y longitud.");
      return;
    }

    const ordenNum = parseInt(orden.trim(), 10);
    const latNum = parseCoordenada(latParada);
    const lngNum = parseCoordenada(lngParada);

    if (isNaN(ordenNum) || ordenNum <= 0) {
      Alert.alert("Orden inválido", "El número de orden debe ser mayor a 0.");
      return;
    }

    if (isNaN(latNum) || isNaN(lngNum) || latNum === 0 || lngNum === 0) {
      Alert.alert(
        "Coordenadas inválidas",
        "Verifica que la latitud y longitud tengan decimales válidos (ej. -0.2974 y -78.5542)."
      );
      return;
    }

    setGuardando(true);
    try {
      const API_URL = await getApiUrl();
      const resp = await fetch(`${API_URL}/estaciones/`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          nombre: nombre.trim(),
          orden: ordenNum,
          latitud: latNum,
          longitud: lngNum,
          disponible,
        }),
      });

      if (!resp.ok) {
        const errText = await resp.text();
        Alert.alert("Error al crear parada", errText);
        return;
      }

      setNombre("");
      setOrden("");
      setLatParada("");
      setLngParada("");
      setDisponible(true);
      Alert.alert("Éxito", "Parada agregada correctamente");
      cargarDatos();
    } catch {
      Alert.alert("Error de red", "No se pudo conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  };

  const actualizarParada = async () => {
    if (guardando || !editandoId) return;

    if (!editNombre.trim() || !editOrden.trim() || !editLat.trim() || !editLng.trim()) {
      Alert.alert("Campos incompletos", "Completa nombre, orden, latitud y longitud.");
      return;
    }

    const ordenNum = parseInt(editOrden.trim(), 10);
    const latNum = parseCoordenada(editLat);
    const lngNum = parseCoordenada(editLng);

    if (isNaN(ordenNum) || ordenNum <= 0) {
      Alert.alert("Orden inválido", "El número de orden debe ser mayor a 0.");
      return;
    }

    if (isNaN(latNum) || isNaN(lngNum) || latNum === 0 || lngNum === 0) {
      Alert.alert(
        "Coordenadas inválidas",
        "Verifica que la latitud y longitud tengan decimales válidos (ej. -0.2974 y -78.5542)."
      );
      return;
    }

    setGuardando(true);
    try {
      const API_URL = await getApiUrl();
      const resp = await fetch(`${API_URL}/estaciones/${editandoId}/`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          nombre: editNombre.trim(),
          orden: ordenNum,
          latitud: latNum,
          longitud: lngNum,
          disponible: editDisponible,
        }),
      });

      if (!resp.ok) {
        const errText = await resp.text();
        Alert.alert("Error al actualizar parada", errText);
        return;
      }

      cerrarModalEdicion();
      Alert.alert("Éxito", "Parada actualizada correctamente");
      cargarDatos();
    } catch {
      Alert.alert("Error de red", "No se pudo conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  };

  const eliminarParada = (id: number, nombreEstacion: string) => {
    Alert.alert("Eliminar parada", `¿Seguro que deseas eliminar "${nombreEstacion}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            const API_URL = await getApiUrl();
            const resp = await fetch(`${API_URL}/estaciones/${id}/`, {
              method: "DELETE",
              headers,
            });
            if (resp.ok || resp.status === 204) {
              cargarDatos();
            } else {
              const errText = await resp.text();
              Alert.alert("Error", `No se pudo eliminar la parada (${resp.status}): ${errText}`);
            }
          } catch {
            Alert.alert("Error de red", "No se pudo conectar con el servidor");
          }
        },
      },
    ]);
  };

  // --- UNIDADES ---
  const abrirModalEdicionUnidad = (u: Unidad) => {
    setEditUnidadId(u.id);
    setEditNumeroUnidad(u.numero_unidad);
    setEditLatUnidad(String(u.latitud));
    setEditLngUnidad(String(u.longitud));
    setEditActiva(u.activa);
    setModalUnidadVisible(true);
  };

  const cerrarModalEdicionUnidad = () => {
    setModalUnidadVisible(false);
    setEditUnidadId(null);
  };

  const agregarUnidad = async () => {
    if (guardando) return;

    if (!numeroUnidad.trim() || !latUnidad.trim() || !lngUnidad.trim()) {
      Alert.alert("Campos incompletos", "Completa número de unidad, latitud y longitud.");
      return;
    }

    const latNum = parseCoordenada(latUnidad);
    const lngNum = parseCoordenada(lngUnidad);

    if (isNaN(latNum) || isNaN(lngNum) || latNum === 0 || lngNum === 0) {
      Alert.alert("Coordenadas inválidas", "Usa números con punto decimal (ej. -0.2298).");
      return;
    }

    setGuardando(true);
    try {
      const API_URL = await getApiUrl();
      const resp = await fetch(`${API_URL}/unidades/`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          numero_unidad: numeroUnidad.trim(),
          latitud: latNum,
          longitud: lngNum,
          activa,
        }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        Alert.alert("Error al crear unidad", JSON.stringify(err));
        return;
      }
      setNumeroUnidad("");
      setLatUnidad("");
      setLngUnidad("");
      setActiva(true);
      Alert.alert("Éxito", "Unidad agregada correctamente");
      cargarDatos();
    } catch {
      Alert.alert("Error de red", "No se pudo conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  };

  const actualizarUnidad = async () => {
    if (guardando || !editUnidadId) return;

    if (!editNumeroUnidad.trim() || !editLatUnidad.trim() || !editLngUnidad.trim()) {
      Alert.alert("Campos incompletos", "Completa número de unidad, latitud y longitud.");
      return;
    }

    const latNum = parseCoordenada(editLatUnidad);
    const lngNum = parseCoordenada(editLngUnidad);

    if (isNaN(latNum) || isNaN(lngNum) || latNum === 0 || lngNum === 0) {
      Alert.alert("Coordenadas inválidas", "Usa números con punto decimal (ej. -0.2298).");
      return;
    }

    setGuardando(true);
    try {
      const API_URL = await getApiUrl();
      const resp = await fetch(`${API_URL}/unidades/${editUnidadId}/`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          numero_unidad: editNumeroUnidad.trim(),
          latitud: latNum,
          longitud: lngNum,
          activa: editActiva,
        }),
      });

      if (!resp.ok) {
        const errText = await resp.text();
        Alert.alert("Error al actualizar unidad", errText);
        return;
      }

      cerrarModalEdicionUnidad();
      Alert.alert("Éxito", "Unidad actualizada correctamente");
      cargarDatos();
    } catch {
      Alert.alert("Error de red", "No se pudo conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  };

  const eliminarUnidad = (id: number, num: string) => {
    Alert.alert("Eliminar unidad", `¿Eliminar la unidad "${num}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            const API_URL = await getApiUrl();
            const resp = await fetch(`${API_URL}/unidades/${id}/`, {
              method: "DELETE",
              headers,
            });
            if (resp.ok || resp.status === 204) {
              cargarDatos();
            } else {
              Alert.alert("Error", "No se pudo eliminar la unidad");
            }
          } catch {
            Alert.alert("Error de red", "No se pudo conectar con el servidor");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />

      {/* ENCABEZADO AZUL MARINO */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Panel Administrador</Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Selector de pestañas */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === "paradas" && styles.tabActivo]}
            onPress={() => setTab("paradas")}
            activeOpacity={0.85}
          >
            <Ionicons
              name="location"
              size={16}
              color={tab === "paradas" ? "#FFF" : NAVY}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabTexto, tab === "paradas" && styles.tabTextoActivo]}>
              Paradas ({estaciones.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === "unidades" && styles.tabActivo]}
            onPress={() => setTab("unidades")}
            activeOpacity={0.85}
          >
            <Ionicons
              name="bus"
              size={16}
              color={tab === "unidades" ? "#FFF" : NAVY}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabTexto, tab === "unidades" && styles.tabTextoActivo]}>
              Unidades ({unidades.length})
            </Text>
          </TouchableOpacity>
        </View>

        {tab === "paradas" ? (
          <>
            {/* Formulario fijo solo para NUEVA parada */}
            <View style={styles.card}>
              <Text style={styles.subtitulo}>+ Nueva Parada</Text>
              <TextInput
                style={styles.input}
                placeholder="Nombre (ej. Estación El Recreo)"
                placeholderTextColor={TEXT_MUTED}
                value={nombre}
                onChangeText={setNombre}
              />
              <TextInput
                style={styles.input}
                placeholder="Orden en la ruta (ej. 6)"
                placeholderTextColor={TEXT_MUTED}
                keyboardType="numeric"
                value={orden}
                onChangeText={setOrden}
              />
              <TextInput
                style={styles.input}
                placeholder="Latitud (ej. -0.2974)"
                placeholderTextColor={TEXT_MUTED}
                keyboardType="numbers-and-punctuation"
                value={latParada}
                onChangeText={setLatParada}
              />
              <TextInput
                style={styles.input}
                placeholder="Longitud (ej. -78.5542)"
                placeholderTextColor={TEXT_MUTED}
                keyboardType="numbers-and-punctuation"
                value={lngParada}
                onChangeText={setLngParada}
              />
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Parada disponible</Text>
                <Switch
                  value={disponible}
                  onValueChange={setDisponible}
                  trackColor={{ false: "#CBD5E1", true: ORANGE_SOFT }}
                  thumbColor={disponible ? ORANGE : "#94A3B8"}
                />
              </View>
              <TouchableOpacity
                style={[styles.btnGuardar, guardando && { opacity: 0.65 }]}
                onPress={crearParada}
                disabled={guardando}
                activeOpacity={0.85}
              >
                {guardando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnGuardarTexto}>GUARDAR PARADA</Text>
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.listaTitulo}>Paradas registradas</Text>

            {/* Buscador de paradas */}
            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={18}
                color={TEXT_MUTED}
                style={{ marginRight: 8 }}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar parada o número..."
                placeholderTextColor="#94A3B8"
                value={busquedaParada}
                onChangeText={setBusquedaParada}
                autoCorrect={false}
              />
              {busquedaParada.length > 0 && (
                <TouchableOpacity onPress={() => setBusquedaParada("")}>
                  <Ionicons name="close-circle" size={18} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            {cargando ? (
              <ActivityIndicator color={ORANGE} />
            ) : estacionesFiltradas.length === 0 ? (
              <Text style={styles.emptyText}>No se encontraron paradas.</Text>
            ) : (
              estacionesFiltradas.map((est) => (
                <View key={est.id} style={styles.itemRow}>
                  <View style={styles.badgeOrden}>
                    <Text style={styles.badgeOrdenText}>{est.orden}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemNombre}>{est.nombre}</Text>
                    <Text style={styles.itemMeta}>
                      <Text
                        style={{
                          color: est.disponible ? SUCCESS : "#DC2626",
                          fontWeight: "700",
                        }}
                      >
                        {est.disponible ? "● Disponible" : "● No disponible"}
                      </Text>{" "}
                      ({est.latitud}, {est.longitud})
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.btnEditar}
                    onPress={() => abrirModalEdicion(est)}
                  >
                    <Ionicons name="create-outline" size={16} color={NAVY} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.btnEliminar}
                    onPress={() => eliminarParada(est.id, est.nombre)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#B91C1C" />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.subtitulo}>+ Nueva Unidad Ecovía</Text>
              <TextInput
                style={styles.input}
                placeholder="Número de unidad (ej. ECO-104)"
                placeholderTextColor={TEXT_MUTED}
                value={numeroUnidad}
                onChangeText={setNumeroUnidad}
              />
              <TextInput
                style={styles.input}
                placeholder="Latitud inicial (ej. -0.229850)"
                placeholderTextColor={TEXT_MUTED}
                keyboardType="numbers-and-punctuation"
                value={latUnidad}
                onChangeText={setLatUnidad}
              />
              <TextInput
                style={styles.input}
                placeholder="Longitud inicial (ej. -78.512340)"
                placeholderTextColor={TEXT_MUTED}
                keyboardType="numbers-and-punctuation"
                value={lngUnidad}
                onChangeText={setLngUnidad}
              />
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Unidad activa en ruta</Text>
                <Switch
                  value={activa}
                  onValueChange={setActiva}
                  trackColor={{ false: "#CBD5E1", true: ORANGE_SOFT }}
                  thumbColor={activa ? ORANGE : "#94A3B8"}
                />
              </View>
              <TouchableOpacity
                style={[styles.btnGuardar, guardando && { opacity: 0.65 }]}
                onPress={agregarUnidad}
                disabled={guardando}
                activeOpacity={0.85}
              >
                {guardando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnGuardarTexto}>GUARDAR UNIDAD</Text>
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.listaTitulo}>Unidades registradas</Text>

            {/* Buscador de unidades */}
            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={18}
                color={TEXT_MUTED}
                style={{ marginRight: 8 }}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar unidad (ej. ECO-14)..."
                placeholderTextColor="#94A3B8"
                value={busquedaUnidad}
                onChangeText={setBusquedaUnidad}
                autoCorrect={false}
              />
              {busquedaUnidad.length > 0 && (
                <TouchableOpacity onPress={() => setBusquedaUnidad("")}>
                  <Ionicons name="close-circle" size={18} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            {unidadesFiltradas.length === 0 ? (
              <Text style={styles.emptyText}>No se encontraron unidades.</Text>
            ) : (
              unidadesFiltradas.map((u) => (
                <View key={u.id} style={styles.itemRow}>
                  <View style={styles.badgeBus}>
                    <Ionicons name="bus" size={18} color={ORANGE} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemNombre}>Unidad {u.numero_unidad}</Text>
                    <Text style={styles.itemMeta}>
                      <Text
                        style={{
                          color: u.activa ? SUCCESS : TEXT_MUTED,
                          fontWeight: "700",
                        }}
                      >
                        {u.activa ? "● En ruta" : "● Inactiva"}
                      </Text>{" "}
                      ({u.latitud}, {u.longitud})
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.btnEditar}
                    onPress={() => abrirModalEdicionUnidad(u)}
                  >
                    <Ionicons name="create-outline" size={16} color={NAVY} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.btnEliminar}
                    onPress={() => eliminarUnidad(u.id, u.numero_unidad)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#B91C1C" />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* Ventana emergente (Modal) para EDITAR parada */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={cerrarModalEdicion}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.subtitulo}>Editar Parada</Text>
              <TouchableOpacity onPress={cerrarModalEdicion}>
                <Ionicons name="close-circle" size={26} color={TEXT_MUTED} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Nombre</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre de la parada"
              placeholderTextColor={TEXT_MUTED}
              value={editNombre}
              onChangeText={setEditNombre}
            />

            <Text style={styles.modalLabel}>Orden en la ruta</Text>
            <TextInput
              style={styles.input}
              placeholder="Orden"
              placeholderTextColor={TEXT_MUTED}
              keyboardType="numeric"
              value={editOrden}
              onChangeText={setEditOrden}
            />

            <Text style={styles.modalLabel}>Latitud</Text>
            <TextInput
              style={styles.input}
              placeholder="Latitud"
              placeholderTextColor={TEXT_MUTED}
              keyboardType="numbers-and-punctuation"
              value={editLat}
              onChangeText={setEditLat}
            />

            <Text style={styles.modalLabel}>Longitud</Text>
            <TextInput
              style={styles.input}
              placeholder="Longitud"
              placeholderTextColor={TEXT_MUTED}
              keyboardType="numbers-and-punctuation"
              value={editLng}
              onChangeText={setEditLng}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Parada disponible</Text>
              <Switch
                value={editDisponible}
                onValueChange={setEditDisponible}
                trackColor={{ false: "#CBD5E1", true: ORANGE_SOFT }}
                thumbColor={editDisponible ? ORANGE : "#94A3B8"}
              />
            </View>

            <View style={styles.modalBotones}>
              <TouchableOpacity
                style={styles.btnCancelarModal}
                onPress={cerrarModalEdicion}
                activeOpacity={0.85}
              >
                <Text style={styles.btnCancelarModalTexto}>CANCELAR</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnActualizarModal, guardando && { opacity: 0.65 }]}
                onPress={actualizarParada}
                disabled={guardando}
                activeOpacity={0.85}
              >
                {guardando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnGuardarTexto}>ACTUALIZAR</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Ventana emergente (Modal) para EDITAR unidad */}
      <Modal
        visible={modalUnidadVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={cerrarModalEdicionUnidad}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.subtitulo}>Editar Unidad</Text>
              <TouchableOpacity onPress={cerrarModalEdicionUnidad}>
                <Ionicons name="close-circle" size={26} color={TEXT_MUTED} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Número de unidad</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. ECO-104"
              placeholderTextColor={TEXT_MUTED}
              value={editNumeroUnidad}
              onChangeText={setEditNumeroUnidad}
            />

            <Text style={styles.modalLabel}>Latitud</Text>
            <TextInput
              style={styles.input}
              placeholder="Latitud"
              placeholderTextColor={TEXT_MUTED}
              keyboardType="numbers-and-punctuation"
              value={editLatUnidad}
              onChangeText={setEditLatUnidad}
            />

            <Text style={styles.modalLabel}>Longitud</Text>
            <TextInput
              style={styles.input}
              placeholder="Longitud"
              placeholderTextColor={TEXT_MUTED}
              keyboardType="numbers-and-punctuation"
              value={editLngUnidad}
              onChangeText={setEditLngUnidad}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Unidad activa en ruta</Text>
              <Switch
                value={editActiva}
                onValueChange={setEditActiva}
                trackColor={{ false: "#CBD5E1", true: ORANGE_SOFT }}
                thumbColor={editActiva ? ORANGE : "#94A3B8"}
              />
            </View>

            <View style={styles.modalBotones}>
              <TouchableOpacity
                style={styles.btnCancelarModal}
                onPress={cerrarModalEdicionUnidad}
                activeOpacity={0.85}
              >
                <Text style={styles.btnCancelarModalTexto}>CANCELAR</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnActualizarModal, guardando && { opacity: 0.65 }]}
                onPress={actualizarUnidad}
                disabled={guardando}
                activeOpacity={0.85}
              >
                {guardando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnGuardarTexto}>ACTUALIZAR</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: NAVY,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: NAVY,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: NAVY_SOFT,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
  },
  container: { flex: 1, backgroundColor: BG },
  tabs: { flexDirection: "row", gap: 10, marginBottom: 16 },
  tab: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
  },
  tabActivo: { backgroundColor: NAVY, borderColor: NAVY },
  tabTexto: { fontWeight: "700", color: NAVY, fontSize: 14 },
  tabTextoActivo: { color: "#FFFFFF" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  subtitulo: { fontSize: 17, fontWeight: "800", color: NAVY, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    backgroundColor: "#F8FAFC",
    color: NAVY,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 10,
  },
  switchLabel: { fontSize: 14, color: NAVY, fontWeight: "600" },
  btnGuardar: {
    backgroundColor: ORANGE,
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: "center",
    marginTop: 8,
  },
  btnGuardarTexto: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 0.6,
  },
  listaTitulo: { fontSize: 16, fontWeight: "800", color: NAVY, marginBottom: 10 },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: NAVY,
  },
  emptyText: {
    textAlign: "center",
    color: TEXT_MUTED,
    fontSize: 14,
    paddingVertical: 20,
  },
  itemRow: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: BORDER,
  },
  badgeOrden: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: NAVY,
    borderWidth: 2,
    borderColor: ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  badgeOrdenText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  badgeBus: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: NAVY,
    borderWidth: 1.5,
    borderColor: ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  itemNombre: { fontSize: 15, fontWeight: "700", color: NAVY },
  itemMeta: { fontSize: 12, color: TEXT_MUTED, marginTop: 2 },
  btnEditar: {
    backgroundColor: "#E0E7FF",
    padding: 10,
    borderRadius: 10,
    marginLeft: 8,
  },
  btnEliminar: {
    backgroundColor: "#FEE2E2",
    padding: 10,
    borderRadius: 10,
    marginLeft: 8,
  },
  // Estilos del Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: TEXT_MUTED,
    marginBottom: 4,
  },
  modalBotones: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  btnCancelarModal: {
    flex: 1,
    backgroundColor: "#E2E8F0",
    paddingVertical: 13,
    borderRadius: 24,
    alignItems: "center",
  },
  btnCancelarModalTexto: {
    color: NAVY,
    fontWeight: "800",
    fontSize: 13,
  },
  btnActualizarModal: {
    flex: 1,
    backgroundColor: ORANGE,
    paddingVertical: 13,
    borderRadius: 24,
    alignItems: "center",
  },
});