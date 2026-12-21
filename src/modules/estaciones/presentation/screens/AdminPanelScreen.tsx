import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "../../../../constants/Colors";
import { useAuth } from "../../../../core/auth/AuthContext";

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

  const API_URL = process.env.EXPO_PUBLIC_API_URL;
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const cargarDatos = async () => {
    setCargando(true);
    try {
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
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.titulo}>Panel Administrador</Text>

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
            color={tab === "paradas" ? "#FFF" : Colors.primary}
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
            color={tab === "unidades" ? "#FFF" : Colors.primary}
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
              placeholderTextColor={Colors.textMuted}
              value={nombre}
              onChangeText={setNombre}
            />
            <TextInput
              style={styles.input}
              placeholder="Orden en la ruta (ej. 6)"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              value={orden}
              onChangeText={setOrden}
            />
            <TextInput
              style={styles.input}
              placeholder="Latitud (ej. -0.2974)"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={latParada}
              onChangeText={setLatParada}
            />
            <TextInput
              style={styles.input}
              placeholder="Longitud (ej. -78.5542)"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={lngParada}
              onChangeText={setLngParada}
            />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Parada disponible</Text>
              <Switch
                value={disponible}
                onValueChange={setDisponible}
                trackColor={{ false: "#D1D5DB", true: Colors.accentSoft }}
                thumbColor={disponible ? Colors.accent : "#9CA3AF"}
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
          {cargando ? (
            <ActivityIndicator color={Colors.accent} />
          ) : (
            estaciones.map((est) => (
              <View key={est.id} style={styles.itemRow}>
                <View style={styles.badgeOrden}>
                  <Text style={styles.badgeOrdenText}>{est.orden}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemNombre}>{est.nombre}</Text>
                  <Text style={styles.itemMeta}>
                    <Text
                      style={{
                        color: est.disponible ? Colors.success : "#DC2626",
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
                  <Ionicons name="create-outline" size={16} color={Colors.primary} />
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
              placeholderTextColor={Colors.textMuted}
              value={numeroUnidad}
              onChangeText={setNumeroUnidad}
            />
            <TextInput
              style={styles.input}
              placeholder="Latitud inicial (ej. -0.229850)"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={latUnidad}
              onChangeText={setLatUnidad}
            />
            <TextInput
              style={styles.input}
              placeholder="Longitud inicial (ej. -78.512340)"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={lngUnidad}
              onChangeText={setLngUnidad}
            />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Unidad activa en ruta</Text>
              <Switch
                value={activa}
                onValueChange={setActiva}
                trackColor={{ false: "#D1D5DB", true: Colors.accentSoft }}
                thumbColor={activa ? Colors.accent : "#9CA3AF"}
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
          {unidades.map((u) => (
            <View key={u.id} style={styles.itemRow}>
              <View style={styles.badgeBus}>
                <Ionicons name="bus" size={18} color={Colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemNombre}>Unidad {u.numero_unidad}</Text>
                <Text style={styles.itemMeta}>
                  <Text
                    style={{
                      color: u.activa ? Colors.success : Colors.textMuted,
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
                <Ionicons name="create-outline" size={16} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnEliminar}
                onPress={() => eliminarUnidad(u.id, u.numero_unidad)}
              >
                <Ionicons name="trash-outline" size={16} color="#B91C1C" />
              </TouchableOpacity>
            </View>
          ))}
        </>
      )}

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
                <Ionicons name="close-circle" size={26} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Nombre</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre de la parada"
              placeholderTextColor={Colors.textMuted}
              value={editNombre}
              onChangeText={setEditNombre}
            />

            <Text style={styles.modalLabel}>Orden en la ruta</Text>
            <TextInput
              style={styles.input}
              placeholder="Orden"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              value={editOrden}
              onChangeText={setEditOrden}
            />

            <Text style={styles.modalLabel}>Latitud</Text>
            <TextInput
              style={styles.input}
              placeholder="Latitud"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={editLat}
              onChangeText={setEditLat}
            />

            <Text style={styles.modalLabel}>Longitud</Text>
            <TextInput
              style={styles.input}
              placeholder="Longitud"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={editLng}
              onChangeText={setEditLng}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Parada disponible</Text>
              <Switch
                value={editDisponible}
                onValueChange={setEditDisponible}
                trackColor={{ false: "#D1D5DB", true: Colors.accentSoft }}
                thumbColor={editDisponible ? Colors.accent : "#9CA3AF"}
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
                <Ionicons name="close-circle" size={26} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Número de unidad</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. ECO-104"
              placeholderTextColor={Colors.textMuted}
              value={editNumeroUnidad}
              onChangeText={setEditNumeroUnidad}
            />

            <Text style={styles.modalLabel}>Latitud</Text>
            <TextInput
              style={styles.input}
              placeholder="Latitud"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={editLatUnidad}
              onChangeText={setEditLatUnidad}
            />

            <Text style={styles.modalLabel}>Longitud</Text>
            <TextInput
              style={styles.input}
              placeholder="Longitud"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={editLngUnidad}
              onChangeText={setEditLngUnidad}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Unidad activa en ruta</Text>
              <Switch
                value={editActiva}
                onValueChange={setEditActiva}
                trackColor={{ false: "#D1D5DB", true: Colors.accentSoft }}
                thumbColor={editActiva ? Colors.accent : "#9CA3AF"}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: 20 },
  titulo: { fontSize: 24, fontWeight: "800", color: Colors.primary, marginBottom: 16 },
  tabs: { flexDirection: "row", gap: 10, marginBottom: 18 },
  tab: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  tabActivo: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabTexto: { fontWeight: "700", color: Colors.primary, fontSize: 14 },
  tabTextoActivo: { color: "#FFFFFF" },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 18,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  subtitulo: { fontSize: 17, fontWeight: "800", color: Colors.primary, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    backgroundColor: Colors.background,
    color: Colors.textDark,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 10,
  },
  switchLabel: { fontSize: 14, color: Colors.primary, fontWeight: "600" },
  btnGuardar: {
    backgroundColor: Colors.accent,
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: "center",
    marginTop: 8,
  },
  btnGuardarTexto: { color: "#FFFFFF", fontWeight: "800", fontSize: 14, letterSpacing: 0.6 },
  listaTitulo: { fontSize: 16, fontWeight: "800", color: Colors.primary, marginBottom: 12 },
  itemRow: {
    backgroundColor: Colors.card,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  badgeOrden: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.accentSoft,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  badgeOrdenText: { color: Colors.accent, fontWeight: "800", fontSize: 14 },
  badgeBus: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  itemNombre: { fontSize: 15, fontWeight: "700", color: Colors.primary },
  itemMeta: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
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
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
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
    color: Colors.textMuted,
    marginBottom: 4,
  },
  modalBotones: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  btnCancelarModal: {
    flex: 1,
    backgroundColor: "#E5E7EB",
    paddingVertical: 13,
    borderRadius: 24,
    alignItems: "center",
  },
  btnCancelarModalTexto: {
    color: Colors.primary,
    fontWeight: "800",
    fontSize: 13,
  },
  btnActualizarModal: {
    flex: 1,
    backgroundColor: Colors.accent,
    paddingVertical: 13,
    borderRadius: 24,
    alignItems: "center",
  },
});