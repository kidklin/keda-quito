import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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

export function AdminPanelScreen() {
  const { token, isAdmin } = useAuth();
  const [tab, setTab] = useState<"paradas" | "unidades">("paradas");
  const [estaciones, setEstaciones] = useState<Estacion[]>([]);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [cargando, setCargando] = useState(false);

  // Campos nueva parada
  const [nombre, setNombre] = useState("");
  const [orden, setOrden] = useState("");
  const [latParada, setLatParada] = useState("");
  const [lngParada, setLngParada] = useState("");
  const [disponible, setDisponible] = useState(true);

  // Campos nueva unidad
  const [numeroUnidad, setNumeroUnidad] = useState("");
  const [latUnidad, setLatUnidad] = useState("");
  const [lngUnidad, setLngUnidad] = useState("");
  const [activa, setActiva] = useState(true);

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
      if (resEst.ok) setEstaciones(await resEst.json());
      if (resUni.ok) setUnidades(await resUni.json());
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

  const agregarParada = async () => {
    if (!nombre.trim() || !orden || !latParada || !lngParada) {
      Alert.alert("Campos incompletos", "Completa nombre, orden, latitud y longitud.");
      return;
    }
    try {
      const resp = await fetch(`${API_URL}/estaciones/`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          nombre: nombre.trim(),
          orden: parseInt(orden, 10),
          latitud: parseFloat(latParada),
          longitud: parseFloat(lngParada),
          disponible,
        }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        Alert.alert("Error al crear parada", JSON.stringify(err));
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
    }
  };

  const eliminarParada = (id: number, nombreEstacion: string) => {
    Alert.alert("Eliminar parada", `¿Seguro que deseas eliminar "${nombreEstacion}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const resp = await fetch(`${API_URL}/estaciones/${id}/`, {
            method: "DELETE",
            headers,
          });
          if (resp.ok || resp.status === 204) {
            cargarDatos();
          } else {
            Alert.alert("Error", "No se pudo eliminar la parada");
          }
        },
      },
    ]);
  };

  const agregarUnidad = async () => {
    if (!numeroUnidad.trim() || !latUnidad || !lngUnidad) {
      Alert.alert("Campos incompletos", "Completa número de unidad, latitud y longitud.");
      return;
    }
    try {
      const resp = await fetch(`${API_URL}/unidades/`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          numero_unidad: numeroUnidad.trim(),
          latitud: parseFloat(latUnidad),
          longitud: parseFloat(lngUnidad),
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
    }
  };

  const eliminarUnidad = (id: number, num: string) => {
    Alert.alert("Eliminar unidad", `¿Eliminar la unidad "${num}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const resp = await fetch(`${API_URL}/unidades/${id}/`, {
            method: "DELETE",
            headers,
          });
          if (resp.ok || resp.status === 204) cargarDatos();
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
              placeholder="Orden en la ruta (ej. 15)"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              value={orden}
              onChangeText={setOrden}
            />
            <TextInput
              style={styles.input}
              placeholder="Latitud (ej. -0.251234)"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={latParada}
              onChangeText={setLatParada}
            />
            <TextInput
              style={styles.input}
              placeholder="Longitud (ej. -78.521234)"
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
            <TouchableOpacity style={styles.btnGuardar} onPress={agregarParada} activeOpacity={0.85}>
              <Text style={styles.btnGuardarTexto}>GUARDAR PARADA</Text>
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
                    <Text style={{ color: est.disponible ? Colors.success : "#DC2626", fontWeight: "700" }}>
                      {est.disponible ? "● Disponible" : "● No disponible"}
                    </Text>{" "}
                    ({est.latitud}, {est.longitud})
                  </Text>
                </View>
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
            <TouchableOpacity style={styles.btnGuardar} onPress={agregarUnidad} activeOpacity={0.85}>
              <Text style={styles.btnGuardarTexto}>GUARDAR UNIDAD</Text>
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
                  <Text style={{ color: u.activa ? Colors.success : Colors.textMuted, fontWeight: "700" }}>
                    {u.activa ? "● En ruta" : "● Inactiva"}
                  </Text>{" "}
                  ({u.latitud}, {u.longitud})
                </Text>
              </View>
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
  subtitulo: { fontSize: 17, fontWeight: "800", color: Colors.primary, marginBottom: 14 },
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
  btnEliminar: {
    backgroundColor: "#FEE2E2",
    padding: 10,
    borderRadius: 10,
    marginLeft: 8,
  },
});